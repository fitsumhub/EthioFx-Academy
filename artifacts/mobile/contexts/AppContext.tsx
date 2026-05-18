import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getApiOrigin } from "@/constants/api-origin";
import {
  BADGES,
  DAILY_MISSIONS,
  MODULES,
  SIGNALS,
  lessonsForAppLanguage,
  levelFromXp
} from "@/constants/data";
import { setBiometricEnabled } from "@/lib/biometric-auth";
import { clearAuthToken, getAuthToken, setAuthToken } from "@/lib/secure-token-store";

import type {
  DailyMission,
  Signal,
  Module,
  LibraryItem} from "@/constants/data";
import type {
  ReactNode} from "react";

const STORAGE_KEY = "fxacademypro:userstate:v1";

export const REFERRAL_REFEREE_WELCOME_ETB = 25;
export const REFERRAL_INVITER_REWARD_ETB = 50;
export const REFERRAL_MIN_PAYOUT_ETB = 100;

export type ReferralPayoutMethod = "telebirr" | "bank_transfer";

export interface PaymentRequest {
  id: string;
  method: string;
  plan: string;
  amount: number;
  reference: string;
  proofUri?: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
}

export interface WithdrawalRequest {
  id: string;
  amount: number;
  method: ReferralPayoutMethod;
  accountName: string;
  telebirrNumber: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
}

export interface UserState {
  name: string;
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  completedLessons: string[];
  passedQuizzes: string[];
  passedExams: string[];
  bookmarks: string[];
  downloads: string[];
  earnedBadges: string[];
  isPremium: boolean;
  notifications: boolean;
  language: "English" | "Amharic";
  missions: DailyMission[];
  missionsDate: string | null;
  paymentRequests: PaymentRequest[];
  referralCode: string;
  referredByCode: string | null;
  referralCount: number;
  referralEarnings: number;
  withdrawalRequests: WithdrawalRequest[];
  signals: Signal[];
  premiumActivatedAt: string | null;
  premiumPaymentId: string | null;
  isAuthenticated: boolean;
  user: any;
  authToken: string | null;
  // Content from CMS
  modules: Module[];
  library: LibraryItem[];
  videos: any[];
}

const defaultState: UserState = {
  name: "Trader",
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  completedLessons: [],
  passedQuizzes: [],
  passedExams: [],
  bookmarks: [],
  downloads: [],
  earnedBadges: [],
  isPremium: false,
  notifications: true,
  language: "English",
  missions: DAILY_MISSIONS.map((m) => ({ ...m, progress: 0 })),
  missionsDate: null,
  paymentRequests: [],
  referralCode: `FX${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  referredByCode: null,
  referralCount: 0,
  referralEarnings: 0,
  withdrawalRequests: [],
  signals: SIGNALS,
  premiumActivatedAt: null,
  premiumPaymentId: null,
  isAuthenticated: false,
  user: null,
  authToken: null,
  modules: [],
  library: [],
  videos: [],
};

interface AppContextValue {
  state: UserState;
  ready: boolean;
  totalLessons: number;
  completedLessonCount: number;
  level: ReturnType<typeof levelFromXp>;
  completeLesson: (lessonId: string, xp: number) => void;
  passQuiz: (quizId: string, xp: number) => void;
  passExam: (moduleId: string, xp: number) => void;
  toggleBookmark: (id: string) => void;
  toggleDownload: (id: string) => void;
  bumpMission: (type: DailyMission["type"]) => void;
  setName: (name: string) => void;
  setLanguage: (lang: UserState["language"]) => void;
  setNotifications: (enabled: boolean) => void;
  setPremium: (premium: boolean) => void;
  submitPayment: (req: Omit<PaymentRequest, "id" | "submittedAt" | "status">) => PaymentRequest;
  applyReferralCode: (code: string) => { ok: boolean; message: string };
  requestWithdrawal: (req: {
    amount: number;
    method: ReferralPayoutMethod;
    accountName: string;
    telebirrNumber?: string;
    bankName?: string;
    bankAccountNumber?: string;
  }) => {
    ok: boolean;
    message: string;
    request?: WithdrawalRequest;
  };
  approvePayment: (id: string) => void;
  rejectPayment: (id: string) => void;
  updateWithdrawalStatus: (id: string, status: "approved" | "rejected") => void;
  addSignal: (signal: Omit<Signal, "id" | "postedAt">) => void;
  updateSignal: (id: string, signal: Partial<Signal>) => void;
  deleteSignal: (id: string) => void;
  syncWithCloud: () => Promise<{ ok: boolean; message: string }>;
  login: (user: any, token: string) => void;
  resetProgress: () => void;
  resetAll: () => void;
  logout: () => void;
  refreshContent: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function readJwtExp(token: string): number | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  const payload = parts[1] ?? "";
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  try {
    if (!globalThis.atob) return null;
    const json = globalThis.atob(base64 + pad);
    const parsed = JSON.parse(json) as { exp?: unknown };
    return typeof parsed.exp === "number" ? parsed.exp : null;
  } catch {
    return null;
  }
}

function isJwtExpired(token: string): boolean {
  const exp = readJwtExp(token);
  if (!exp) return false;
  return Math.floor(Date.now() / 1000) >= exp;
}

function normalizeWithdrawalRequests(raw: unknown): WithdrawalRequest[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((row) => {
    const w = row as Partial<WithdrawalRequest> & { telebirrNumber?: string | null };
    const method: ReferralPayoutMethod =
      w.method === "bank_transfer" ? "bank_transfer" : "telebirr";
    const tel =
      typeof w.telebirrNumber === "string" ? w.telebirrNumber.replace(/\s+/g, "").trim() : "";
    return {
      id:
        String(w.id ?? "").length > 0
          ? String(w.id)
          : `payout-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      amount: typeof w.amount === "number" ? w.amount : 0,
      method,
      accountName: typeof w.accountName === "string" ? w.accountName : "",
      telebirrNumber: method === "telebirr" ? (tel.length > 0 ? tel : "") : null,
      bankName: typeof w.bankName === "string" && w.bankName.length > 0 ? w.bankName : null,
      bankAccountNumber:
        typeof w.bankAccountNumber === "string" && w.bankAccountNumber.length > 0
          ? w.bankAccountNumber
          : null,
      requestedAt: typeof w.requestedAt === "string" ? w.requestedAt : new Date().toISOString(),
      status:
        w.status === "approved" || w.status === "rejected" || w.status === "pending"
          ? w.status
          : "pending",
    };
  });
}

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayDiff(a: string, b: string) {
  const da = new Date(a);
  const db = new Date(b);
  const ms = db.getTime() - da.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function recomputeBadges(state: UserState): string[] {
  const earned = new Set(state.earnedBadges);
  if (state.completedLessons.length >= 1) earned.add("first_step");
  if (state.passedQuizzes.length >= 10) earned.add("quiz_master");
  if (state.streak >= 7) earned.add("streak_7");
  if (state.streak >= 30) earned.add("streak_30");
  const currentModules = state.modules && state.modules.length > 0 ? state.modules : MODULES;
  const basics = currentModules.find((m) => m.id === "basics");
  const basicsTrack = basics ? lessonsForAppLanguage(basics.lessons, state.language) : [];
  if (basicsTrack.length > 0 && basicsTrack.every((l) => state.completedLessons.includes(l.id))) {
    earned.add("module_basics");
  }
  const risk = currentModules.find((m) => m.id === "risk");
  const riskTrack = risk ? lessonsForAppLanguage(risk.lessons, state.language) : [];
  if (riskTrack.length > 0 && riskTrack.every((l) => state.completedLessons.includes(l.id))) {
    earned.add("risk_manager");
  }
  return BADGES.filter((b) => earned.has(b.id)).map((b) => b.id);
}

function applyDailyVisit(state: UserState): UserState {
  const today = todayString();
  let { streak, lastActiveDate, missions, missionsDate } = state;

  if (lastActiveDate !== today) {
    if (lastActiveDate) {
      const diff = dayDiff(lastActiveDate, today);
      if (diff === 1) streak += 1;
      else if (diff > 1) streak = 1;
    } else {
      streak = 1;
    }
    lastActiveDate = today;
  }

  if (missionsDate !== today) {
    missions = DAILY_MISSIONS.map((m) => ({ ...m, progress: 0 }));
    missionsDate = today;
  }

  return { ...state, streak, lastActiveDate, missions, missionsDate };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(defaultState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [raw, secureToken] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          getAuthToken(),
        ]);
        let merged: UserState;
        if (raw) {
          const parsed = JSON.parse(raw) as UserState;
          merged = { ...defaultState, ...parsed };
          merged.withdrawalRequests = normalizeWithdrawalRequests(merged.withdrawalRequests);
          if (!merged.signals || merged.signals.length === 0) {
            merged.signals = SIGNALS;
          }
        } else {
          merged = { ...defaultState };
        }

        // Token is the source of truth for auth; it lives in SecureStore on
        // native and never inside the AsyncStorage blob.
        if (secureToken && !isJwtExpired(secureToken)) {
          merged.authToken = secureToken;
          merged.isAuthenticated = Boolean(merged.user);
        } else {
          if (secureToken) {
            // Stored token is expired — drop it.
            await clearAuthToken();
          }
          merged.authToken = null;
          merged.isAuthenticated = false;
          merged.user = null;
        }

        setState(applyDailyVisit(merged));
      } catch {
        setState(applyDailyVisit(defaultState));
      } finally {
        setReady(true);
      }
    })();
    // Hydrate exactly once on mount; auth changes are handled inline by login/logout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const response = await fetch(`${getApiOrigin()}/api/public/data`);
      if (response.ok) {
        const data = await response.json();
        setState((prev) => ({
          ...prev,
          modules: data.courses || [],
          library: data.library || [],
          videos: data.videos || [],
          signals: data.signals || prev.signals,
        }));
      }
    } catch (err) {
      console.log("Failed to refresh content from API:", err);
    }
  }, []);

  useEffect(() => {
    if (ready) {
      refreshContent();
      // Poll every 60 seconds for CMS updates
      const timer = setInterval(refreshContent, 60000);
      return () => { clearInterval(timer); };
    }
  }, [ready, refreshContent]);

  useEffect(() => {
    if (!ready) return;
    // Never persist the JWT in the AsyncStorage blob — it lives in SecureStore.
    const { authToken: _omittedToken, ...stateForPersist } = state;
    void _omittedToken;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stateForPersist)).catch(() => {});
  }, [state, ready]);

  const update = useCallback((fn: (s: UserState) => UserState) => {
    setState((prev) => {
      const next = fn(prev);
      next.earnedBadges = recomputeBadges(next);
      return next;
    });
  }, []);

  const completeLesson = useCallback(
    (lessonId: string, xp: number) => {
      update((s) => {
        if (s.completedLessons.includes(lessonId)) return s;
        const missions = s.missions.map((m) =>
          m.type === "complete_lesson" && m.progress < m.target
            ? { ...m, progress: m.progress + 1 }
            : m,
        );
        return {
          ...s,
          completedLessons: [...s.completedLessons, lessonId],
          xp: s.xp + xp,
          missions,
        };
      });
    },
    [update],
  );

  const passQuiz = useCallback(
    (quizId: string, xp: number) => {
      update((s) => {
        if (s.passedQuizzes.includes(quizId)) return s;
        const missions = s.missions.map((m) =>
          m.type === "take_quiz" && m.progress < m.target ? { ...m, progress: m.progress + 1 } : m,
        );
        return { ...s, passedQuizzes: [...s.passedQuizzes, quizId], xp: s.xp + xp, missions };
      });
    },
    [update],
  );

  const passExam = useCallback(
    (moduleId: string, xp: number) => {
      update((s) => {
        if (s.passedExams.includes(moduleId)) return s;
        return { ...s, passedExams: [...s.passedExams, moduleId], xp: s.xp + xp };
      });
    },
    [update],
  );

  const toggleBookmark = useCallback(
    (id: string) => {
      update((s) => ({
        ...s,
        bookmarks: s.bookmarks.includes(id)
          ? s.bookmarks.filter((x) => x !== id)
          : [...s.bookmarks, id],
      }));
    },
    [update],
  );

  const toggleDownload = useCallback(
    (id: string) => {
      update((s) => ({
        ...s,
        downloads: s.downloads.includes(id)
          ? s.downloads.filter((x) => x !== id)
          : [...s.downloads, id],
      }));
    },
    [update],
  );

  const bumpMission = useCallback(
    (type: DailyMission["type"]) => {
      update((s) => ({
        ...s,
        missions: s.missions.map((m) =>
          m.type === type && m.progress < m.target ? { ...m, progress: m.progress + 1 } : m,
        ),
      }));
    },
    [update],
  );

  const setName = useCallback((name: string) => { update((s) => ({ ...s, name })); }, [update]);
  const setLanguage = useCallback(
    (lang: UserState["language"]) => { update((s) => ({ ...s, language: lang })); },
    [update],
  );
  const setNotifications = useCallback(
    (enabled: boolean) => { update((s) => ({ ...s, notifications: enabled })); },
    [update],
  );
  const setPremium = useCallback(
    (premium: boolean) => { update((s) => ({ ...s, isPremium: premium })); },
    [update],
  );

  const submitPayment = useCallback(
    (req: Omit<PaymentRequest, "id" | "submittedAt" | "status">) => {
      const newReq: PaymentRequest = {
        ...req,
        id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
        submittedAt: new Date().toISOString(),
        status: "pending",
      };
      update((s) => ({ ...s, paymentRequests: [newReq, ...s.paymentRequests] }));
      return newReq;
    },
    [update],
  );

  const applyReferralCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (normalized.length < 4) {
        return { ok: false, message: "Enter a valid referral code." };
      }

      let result = { ok: false, message: "Could not apply referral code." };
      update((s) => {
        if (s.referredByCode) {
          result = { ok: false, message: "Referral code already used on this account." };
          return s;
        }
        if (normalized === s.referralCode) {
          result = { ok: false, message: "You cannot use your own referral code." };
          return s;
        }
        result = {
          ok: true,
          message: `Code accepted. A ${REFERRAL_REFEREE_WELCOME_ETB} ETB welcome credit was added to your referral wallet.`,
        };
        return {
          ...s,
          referredByCode: normalized,
          referralEarnings: Number((s.referralEarnings + REFERRAL_REFEREE_WELCOME_ETB).toFixed(2)),
        };
      });
      return result;
    },
    [update],
  );

  const requestWithdrawal = useCallback(
    (req: {
      amount: number;
      method: ReferralPayoutMethod;
      accountName: string;
      telebirrNumber?: string;
      bankName?: string;
      bankAccountNumber?: string;
    }) => {
      const cleanName = req.accountName.trim();
      if (req.amount < REFERRAL_MIN_PAYOUT_ETB) {
        return {
          ok: false,
          message: `Minimum payout is ${REFERRAL_MIN_PAYOUT_ETB} ETB.`,
        };
      }
      if (!cleanName || cleanName.length < 2) {
        return { ok: false, message: "Enter the beneficiary name as registered on the account." };
      }

      let telebirrNumber: string | null = null;
      let bankName: string | null = null;
      let bankAccountNumber: string | null = null;

      if (req.method === "telebirr") {
        const n = (req.telebirrNumber ?? "").replace(/\s+/g, "").trim();
        if (n.length < 9 || !/^\d+$/.test(n)) {
          return { ok: false, message: "Enter a valid Telebirr wallet number (digits only)." };
        }
        telebirrNumber = n;
      } else {
        const bank = (req.bankName ?? "").trim();
        const acct = (req.bankAccountNumber ?? "").replace(/\s+/g, "").trim();
        if (bank.length < 2) {
          return { ok: false, message: "Enter your bank name." };
        }
        if (acct.length < 5) {
          return { ok: false, message: "Enter a valid bank account number." };
        }
        bankName = bank;
        bankAccountNumber = acct;
      }

      let output: { ok: boolean; message: string; request?: WithdrawalRequest } = {
        ok: false,
        message: "Payout request could not be submitted.",
      };

      update((s) => {
        if (req.amount > s.referralEarnings) {
          output = { ok: false, message: "Insufficient available referral balance." };
          return s;
        }
        const withdrawal: WithdrawalRequest = {
          id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
          amount: Number(req.amount.toFixed(2)),
          method: req.method,
          accountName: cleanName,
          telebirrNumber,
          bankName,
          bankAccountNumber,
          requestedAt: new Date().toISOString(),
          status: "pending",
        };
        output = {
          ok: true,
          message:
            "Payout request submitted. Our finance team will review it within 1–3 business days.",
          request: withdrawal,
        };
        return {
          ...s,
          referralEarnings: Number((s.referralEarnings - req.amount).toFixed(2)),
          withdrawalRequests: [withdrawal, ...s.withdrawalRequests],
        };
      });
      return output;
    },
    [update],
  );

  const approvePayment = useCallback(
    (id: string) => {
      update((s) => ({
        ...s,
        paymentRequests: s.paymentRequests.map((p) =>
          p.id === id ? { ...p, status: "approved" } : p,
        ),
        isPremium: true,
        premiumActivatedAt: s.premiumActivatedAt ?? new Date().toISOString(),
        premiumPaymentId: s.premiumPaymentId ?? id,
      }));
    },
    [update],
  );

  const rejectPayment = useCallback(
    (id: string) => {
      update((s) => ({
        ...s,
        paymentRequests: s.paymentRequests.map((p) =>
          p.id === id ? { ...p, status: "rejected" } : p,
        ),
      }));
    },
    [update],
  );

  const updateWithdrawalStatus = useCallback(
    (id: string, status: "approved" | "rejected") => {
      update((s) => ({
        ...s,
        withdrawalRequests: s.withdrawalRequests.map((w) => (w.id === id ? { ...w, status } : w)),
      }));
    },
    [update],
  );

  const addSignal = useCallback(
    (signal: Omit<Signal, "id" | "postedAt">) => {
      update((s) => {
        const newSignal: Signal = {
          ...signal,
          id: "sig-" + Date.now().toString() + Math.random().toString(36).slice(2, 5),
          postedAt: new Date().toISOString(),
        };
        return { ...s, signals: [newSignal, ...s.signals] };
      });
    },
    [update],
  );

  const updateSignal = useCallback(
    (id: string, signal: Partial<Signal>) => {
      update((s) => ({
        ...s,
        signals: s.signals.map((sig) => (sig.id === id ? { ...sig, ...signal } : sig)),
      }));
    },
    [update],
  );

  const deleteSignal = useCallback(
    (id: string) => {
      update((s) => ({
        ...s,
        signals: s.signals.filter((sig) => sig.id !== id),
      }));
    },
    [update],
  );

  const syncWithCloud = useCallback(async () => {
    return { ok: false, message: "Cloud sync is not available in this build." };
  }, [state]);

  const resetProgress = useCallback(() => {
    setState((s) => ({
      ...defaultState,
      name: s.name,
      language: s.language,
      notifications: s.notifications,
      isPremium: s.isPremium,
      premiumActivatedAt: s.premiumActivatedAt,
      premiumPaymentId: s.premiumPaymentId,
      paymentRequests: s.paymentRequests,
      referralCode: s.referralCode,
      referredByCode: s.referredByCode,
      referralCount: s.referralCount,
      referralEarnings: s.referralEarnings,
      withdrawalRequests: s.withdrawalRequests,
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState({ ...defaultState });
  }, []);

  const login = useCallback(
    (user: any, token: string) => {
      void setAuthToken(token);
      update((s) => ({ ...s, isAuthenticated: true, user, authToken: token }));
    },
    [update],
  );

  const logout = useCallback(() => {
    void clearAuthToken();
    // Disable biometric quick-unlock on logout so the next user has to opt in again.
    void setBiometricEnabled(false);
    update((s) => ({ ...s, isAuthenticated: false, user: null, authToken: null }));
  }, [update]);

  const totalLessons = useMemo(() => {
    const currentModules = state.modules && state.modules.length > 0 ? state.modules : MODULES;
    return currentModules.reduce(
      (acc, m) => acc + lessonsForAppLanguage(m.lessons, state.language).length,
      0,
    );
  }, [state.language, state.modules]);

  const completedLessonCount = useMemo(() => {
    const currentModules = state.modules && state.modules.length > 0 ? state.modules : MODULES;
    const inLang = new Set(
      currentModules.flatMap((m) =>
        lessonsForAppLanguage(m.lessons, state.language).map((l) => l.id),
      ),
    );
    return state.completedLessons.filter((id) => inLang.has(id)).length;
  }, [state.language, state.completedLessons, state.modules]);

  const level = useMemo(() => levelFromXp(state.xp), [state.xp]);

  const value: AppContextValue = {
    state,
    ready,
    totalLessons,
    completedLessonCount,
    level,
    completeLesson,
    passQuiz,
    passExam,
    toggleBookmark,
    toggleDownload,
    bumpMission,
    setName,
    setLanguage,
    setNotifications,
    setPremium,
    submitPayment,
    applyReferralCode,
    requestWithdrawal,
    approvePayment,
    rejectPayment,
    updateWithdrawalStatus,
    addSignal,
    updateSignal,
    deleteSignal,
    syncWithCloud,
    resetProgress,
    resetAll,
    login,
    logout,
    refreshContent,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
