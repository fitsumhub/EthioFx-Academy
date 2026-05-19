import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "am";

const dict = {
  en: {
    "app.name": "EthioForex Academy",
    "app.tagline": "Master Forex, the right way",

    "nav.home": "Home",
    "nav.learn": "Learn",
    "nav.library": "Library",
    "nav.book": "Book",
    "nav.video": "Video",
    "nav.profile": "Profile",
    "nav.signals": "Signals",
    "nav.certificates": "Certificates",
    "nav.premium": "Premium",
    "nav.settings": "Settings",
    "nav.admin": "Admin",
    "nav.logout": "Log out",

    "auth.signin": "Sign in",
    "auth.signup": "Create account",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Display name",
    "auth.google": "Continue with Google",
    "auth.haveAccount": "Already have an account?",
    "auth.noAccount": "Don't have an account?",
    "auth.welcome": "Welcome back",
    "auth.start": "Start your trading journey",

    "home.greeting": "Hello",
    "home.streak": "day streak",
    "home.continue": "Continue learning",
    "home.dailyMission": "Daily mission",
    "home.completeLesson": "Complete 1 lesson today",
    "home.marketInsight": "Market insight",
    "home.marketInsightText": "High-impact USD news expected this week. Reduce position sizes around major events and wait for confirmation before entries.",
    "home.viewAll": "View all",
    "home.xpToNext": "XP to next level",

    "learn.title": "Learning path",
    "learn.subtitle": "From basics to mastery",
    "learn.progress": "complete",
    "learn.locked": "Premium",
    "learn.lessons": "lessons",

    "lesson.tips": "Pro tips",
    "lesson.warnings": "Risk warning",
    "lesson.complete": "Mark as complete",
    "lesson.completed": "Completed",
    "lesson.duration": "min read",

    "library.title": "Library",
    "library.search": "Search resources…",
    "library.pdfs": "PDFs",
    "library.videos": "Videos",
    "library.notes": "Notes",
    "library.empty": "No resources yet. Check back soon.",
    "library.upload": "Upload resource",
    "library.uploadTitle": "Upload to Library",
    "library.uploadSubtitle": "Add PDFs, videos or notes (admin only)",
    "library.type": "Resource type",
    "library.titleEn": "Title (English)",
    "library.titleAm": "Title (አማርኛ)",
    "library.descEn": "Description (English)",
    "library.descAm": "Description (አማርኛ)",
    "library.file": "File",
    "library.premiumOnly": "Premium only",
    "library.uploading": "Uploading…",
    "library.submit": "Publish",
    "library.uploadSuccess": "Resource published",
    "library.deleteConfirm": "Delete this resource?",
    "library.adminBadge": "Admin",
    "library.thumbnail": "Thumbnail (cover image)",
    "library.thumbnailHint": "Optional. Shown in the grid — tap to open.",
    "library.openPdf": "Open PDF",
    "library.close": "Close",
    "library.tapToOpen": "Tap to open",
    "library.locked.title": "Premium content locked",
    "library.locked.reason": "This resource is part of EthioForex Academy Premium. Upgrade to unlock all PDFs, videos and signals.",
    "library.locked.cta": "Upgrade to Premium",
    "library.locked.later": "Maybe later",
    "library.locked.badge": "Premium",

    "signals.title": "Forex signals",
    "signals.subtitle": "Educational examples — not financial advice",
    "signals.entry": "Entry",
    "signals.tp": "Take profit",
    "signals.sl": "Stop loss",
    "signals.disclaimer": "For educational use only. Forex trading carries high risk.",
    "signals.premiumLocked": "Upgrade to view premium signals",

    "profile.level": "Level",
    "profile.xp": "XP",
    "profile.streak": "Streak",
    "profile.completed": "Completed",
    "profile.certificates": "Certificates",
    "profile.upgrade": "Upgrade to Premium",
    "profile.premium": "Premium member",
    "profile.language": "Language",
    "profile.signout": "Sign out",

    "premium.title": "EthioForex Academy Premium",
    "premium.subtitle": "Unlock everything",
    "premium.f1": "All advanced modules",
    "premium.f2": "Premium trading signals",
    "premium.f3": "Certificates of completion",
    "premium.f4": "Priority support",
    "premium.cta": "Choose payment method",
    "premium.monthly": "Monthly",
    "premium.yearly": "Yearly",
    "premium.bestValue": "Best value",

    "pay.title": "Complete payment",
    "pay.cbe": "Bank transfer (CBE)",
    "pay.telebirr": "Telebirr",
    "pay.chapa": "Chapa",
    "pay.account": "Account number",
    "pay.amount": "Amount (ETB)",
    "pay.txnRef": "Transaction reference / ID",
    "pay.instructions": "Send the amount to the account below, then enter your transaction reference. We verify within 5–15 minutes.",
    "pay.submit": "Submit payment",
    "pay.success": "Payment submitted — we'll review shortly.",
    "pay.proof": "Upload payment screenshot (optional)",
    "pay.proofHint": "PNG/JPG, up to 5 MB. Speeds up verification.",
    "pay.proofUploaded": "Screenshot attached",
    "pay.requests": "Your payment requests",
    "pay.noRequests": "No payment requests yet.",
    "pay.status.pending": "Pending review",
    "pay.status.approved": "Approved",
    "pay.status.rejected": "Rejected",
    "pay.support": "Need help? Contact support",
    "pay.disclaimer": "Forex trading carries significant risk. Educational use only.",

    "risk.disclaimer": "Forex trading is high risk. Past performance does not guarantee future results.",
  },
  am: {
    "app.name": "ኢትዮፎሬክስ አካዳሚ",
    "app.tagline": "ፎሬክስን በትክክለኛው መንገድ ይማሩ",

    "nav.home": "መነሻ",
    "nav.learn": "መማር",
    "nav.library": "ቤተ መጻሕፍት",
    "nav.book": "መጽሐፍ",
    "nav.video": "ቪዲዮ",
    "nav.profile": "መገለጫ",
    "nav.signals": "ምልክቶች",
    "nav.certificates": "ሰርተፍኬቶች",
    "nav.premium": "ፕሪሚየም",
    "nav.settings": "ቅንብሮች",
    "nav.admin": "አስተዳዳሪ",
    "nav.logout": "ውጣ",

    "auth.signin": "ግባ",
    "auth.signup": "መለያ ይፍጠሩ",
    "auth.email": "ኢሜይል",
    "auth.password": "የይለፍ ቃል",
    "auth.name": "ስም",
    "auth.google": "በ Google ይቀጥሉ",
    "auth.haveAccount": "መለያ አለዎት?",
    "auth.noAccount": "መለያ የለዎትም?",
    "auth.welcome": "እንኳን ደህና መጡ",
    "auth.start": "የንግድ ጉዞዎን ይጀምሩ",

    "home.greeting": "ሰላም",
    "home.streak": "ቀናት ተከታታይ",
    "home.continue": "መማር ይቀጥሉ",
    "home.dailyMission": "ዕለታዊ ተግባር",
    "home.completeLesson": "ዛሬ 1 ትምህርት ያጠናቅቁ",
    "home.marketInsight": "የገበያ ግንዛቤ",
    "home.marketInsightText": "በዚህ ሳምንት ከፍተኛ ተጽዕኖ ያለው USD ዜና ይጠበቃል። በዋና ዜናዎች ዙሪያ የቦታዎን መጠን ይቀንሱ እና ከመግባትዎ በፊት ማረጋገጫ ይጠብቁ።",
    "home.viewAll": "ሁሉንም ይዩ",
    "home.xpToNext": "ለቀጣይ ደረጃ የሚቀር XP",

    "learn.title": "የመማሪያ መንገድ",
    "learn.subtitle": "ከመሰረታዊ እስከ ጥልቀት",
    "learn.progress": "ተጠናቋል",
    "learn.locked": "ፕሪሚየም",
    "learn.lessons": "ትምህርቶች",

    "lesson.tips": "ምክሮች",
    "lesson.warnings": "የአደጋ ማስጠንቀቂያ",
    "lesson.complete": "እንደተጠናቀቀ ምልክት ያድርጉ",
    "lesson.completed": "ተጠናቋል",
    "lesson.duration": "ደቂቃ",

    "library.title": "ቤተ መጻሕፍት",
    "library.search": "ይፈልጉ…",
    "library.pdfs": "ፒዲኤፎች",
    "library.videos": "ቪዲዮዎች",
    "library.notes": "ማስታወሻዎች",
    "library.empty": "ምንም ሀብቶች አሉም።",
    "library.upload": "ሀብት ጫን",
    "library.uploadTitle": "ወደ ቤተ መጻሕፍት ጫን",
    "library.uploadSubtitle": "ፒዲኤፍ፣ ቪዲዮ ወይም ማስታወሻ ያክሉ (አስተዳዳሪ ብቻ)",
    "library.type": "የሀብት ዓይነት",
    "library.titleEn": "ርዕስ (English)",
    "library.titleAm": "ርዕስ (አማርኛ)",
    "library.descEn": "መግለጫ (English)",
    "library.descAm": "መግለጫ (አማርኛ)",
    "library.file": "ፋይል",
    "library.premiumOnly": "ለፕሪሚየም ብቻ",
    "library.uploading": "በመጫን ላይ…",
    "library.submit": "አሳትም",
    "library.uploadSuccess": "ሀብት ታትሟል",
    "library.deleteConfirm": "ይህን ሀብት ይሰረዝ?",
    "library.adminBadge": "አስተዳዳሪ",
    "library.thumbnail": "ሽፋን ምስል",
    "library.thumbnailHint": "አማራጭ። በዝርዝሩ ይታያል — ለመክፈት ይንኩ።",
    "library.openPdf": "ፒዲኤፍ ክፈት",
    "library.close": "ዝጋ",
    "library.tapToOpen": "ለመክፈት ይንኩ",
    "library.locked.title": "ፕሪሚየም ይዘት ተቆልፏል",
    "library.locked.reason": "ይህ ሀብት የኢትዮፎሬክስ አካዳሚ ፕሪሚየም አካል ነው። ሁሉንም ፒዲኤፎች፣ ቪዲዮዎች እና ምልክቶችን ለመክፈት ያሻሽሉ።",
    "library.locked.cta": "ወደ ፕሪሚየም ያሻሽሉ",
    "library.locked.later": "በኋላ",
    "library.locked.badge": "ፕሪሚየም",

    "signals.title": "የፎሬክስ ምልክቶች",
    "signals.subtitle": "ለትምህርት ብቻ — የገንዘብ ምክር አይደለም",
    "signals.entry": "መግቢያ",
    "signals.tp": "ትርፍ ወሰድ",
    "signals.sl": "ኪሳራ አቁም",
    "signals.disclaimer": "ለትምህርት ብቻ። ፎሬክስ ከፍተኛ አደጋ አለው።",
    "signals.premiumLocked": "ፕሪሚየም ምልክቶችን ለማየት ያሻሽሉ",

    "profile.level": "ደረጃ",
    "profile.xp": "XP",
    "profile.streak": "ተከታታይ ቀናት",
    "profile.completed": "ተጠናቋል",
    "profile.certificates": "ሰርተፍኬቶች",
    "profile.upgrade": "ወደ ፕሪሚየም ያሻሽሉ",
    "profile.premium": "ፕሪሚየም አባል",
    "profile.language": "ቋንቋ",
    "profile.signout": "ውጣ",

    "premium.title": "ኢትዮፎሬክስ አካዳሚ ፕሪሚየም",
    "premium.subtitle": "ሁሉንም ይክፈቱ",
    "premium.f1": "ሁሉም የላቁ ሞዱሎች",
    "premium.f2": "ፕሪሚየም የንግድ ምልክቶች",
    "premium.f3": "የማጠናቀቂያ ሰርተፍኬቶች",
    "premium.f4": "ቅድሚያ ድጋፍ",
    "premium.cta": "የክፍያ ዘዴ ይምረጡ",
    "premium.monthly": "ወርሃዊ",
    "premium.yearly": "ዓመታዊ",
    "premium.bestValue": "ምርጥ ዋጋ",

    "pay.title": "ክፍያ ያጠናቅቁ",
    "pay.cbe": "የባንክ ዝውውር (CBE)",
    "pay.telebirr": "ቴሌብር",
    "pay.chapa": "ቻፓ",
    "pay.account": "የሂሳብ ቁጥር",
    "pay.amount": "መጠን (ብር)",
    "pay.txnRef": "የግብይት ማጣቀሻ",
    "pay.instructions": "መጠኑን ወደ ታች ወዳለው ሂሳብ ይላኩ፣ ከዚያም የግብይት ማጣቀሻዎን ያስገቡ። በ5–15 ደቂቃ ውስጥ እናረጋግጣለን።",
    "pay.submit": "ክፍያ ያስገቡ",
    "pay.success": "ክፍያ ተልኳል — በቅርቡ እንገመግማለን።",
    "pay.proof": "የክፍያ ቅጽበታዊ ገጽ ያንሱ (አማራጭ)",
    "pay.proofHint": "PNG/JPG፣ እስከ 5 MB። ማረጋገጫን ያፋጥናል።",
    "pay.proofUploaded": "ቅጽበታዊ ገጽ ተያይዟል",
    "pay.requests": "የክፍያ ጥያቄዎችዎ",
    "pay.noRequests": "እስካሁን የክፍያ ጥያቄ የለም።",
    "pay.status.pending": "በመገምገም ላይ",
    "pay.status.approved": "ጸድቋል",
    "pay.status.rejected": "ተቀባይነት አላገኘም",
    "pay.support": "እርዳታ ይፈልጋሉ? ድጋፍ ያግኙ",
    "pay.disclaimer": "የፎሬክስ ንግድ ከፍተኛ አደጋ አለው። ለትምህርት ብቻ።",

    "risk.disclaimer": "ፎሬክስ ንግድ ከፍተኛ አደጋ አለው። ያለፈ አፈጻጸም የወደፊትን ውጤት አያረጋግጥም።",
  },
} as const;

type Key = keyof typeof dict.en;

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key) => string;
}

const I18nContext = createContext<I18nCtx | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? (localStorage.getItem("fxap-lang") as Lang | null) : null;
    if (saved === "en" || saved === "am") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("fxap-lang", l);
  };

  const t = (key: Key) => dict[lang][key] ?? dict.en[key] ?? key;

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
