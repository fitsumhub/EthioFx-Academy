import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useProfile, useModules, useAllLessons, useProgress } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Progress } from "@/components/ui/progress";
import { Flame, Target, ArrowRight, TrendingUp, BookOpen } from "lucide-react";
import { useMemo } from "react";

export const Route = createFileRoute("/app/")({
  component: HomePage,
});

function HomePage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { profile } = useProfile();
  const { modules } = useModules();
  const { lessons } = useAllLessons();
  const { completedIds } = useProgress();

  const greeting = profile?.display_name || user?.email?.split("@")[0] || "trader";
  const xp = profile?.xp ?? 0;
  const xpForNext = 100;
  const xpProgress = xp % xpForNext;
  const level = profile?.level ?? 1;

  const continueLesson = useMemo(
    () => lessons.find((l) => !completedIds.has(l.id)),
    [lessons, completedIds],
  );

  const continueModule = continueLesson
    ? modules.find((m) => m.id === continueLesson.module_id)
    : undefined;

  const dailyDone = useMemo(
    () =>
      completedIds.size > 0 &&
      profile?.last_active_date === new Date().toISOString().slice(0, 10),
    [completedIds, profile],
  );

  return (
    <AppShell title={t("app.name")} headerVariant="primary">
      {/* Hero strip */}
      <section className="gradient-hero text-primary-foreground px-5 pt-2 pb-8 -mt-px relative overflow-hidden">
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative">
          <div className="text-sm opacity-80">{t("home.greeting")},</div>
          <div className="text-2xl font-bold mt-0.5">{greeting} 👋</div>

          <div className="mt-5 rounded-2xl bg-white/10 backdrop-blur p-4 border border-white/15">
            <div className="flex items-center justify-between text-xs">
              <span className="opacity-90">
                {t("profile.level")} {level}
              </span>
              <span className="opacity-90">
                {xpProgress}/{xpForNext} XP
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center gap-4 text-xs opacity-90">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-warning" />
                {profile?.streak_days ?? 0} {t("home.streak")}
              </span>
              <span className="opacity-60">·</span>
              <span>
                {completedIds.size} {t("learn.lessons")} ✓
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="px-5 py-5 space-y-5">
        {/* Continue learning */}
        {continueLesson && continueModule && (
          <Link
            to="/app/lesson/$lessonId"
            params={{ lessonId: continueLesson.id }}
            className="block rounded-2xl bg-card border border-border shadow-card p-4 active:scale-[0.99] transition-transform"
          >
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              {t("home.continue")}
            </div>
            <div className="mt-1 flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="text-xs text-accent-foreground font-medium">
                  {continueModule.title}
                </div>
                <div className="font-semibold mt-0.5 leading-snug">
                  {continueLesson.title}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {continueLesson.duration_min} {t("lesson.duration")}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-primary text-primary-foreground shrink-0">
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        )}

        {/* Daily mission */}
        <div className="rounded-2xl bg-secondary p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-accent">
              <Target className="h-5 w-5 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                {t("home.dailyMission")}
              </div>
              <div className="text-sm font-medium mt-0.5">
                {t("home.completeLesson")}
              </div>
            </div>
            <div
              className={`text-xs font-semibold ${
                dailyDone ? "text-success" : "text-muted-foreground"
              }`}
            >
              {dailyDone ? "✓" : "+15 XP"}
            </div>
          </div>
        </div>

        {/* Modules quick-access */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">{t("learn.title")}</h2>
            <Link to="/app/learn" className="text-xs text-primary font-semibold">
              {t("home.viewAll")}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {modules.slice(0, 4).map((m) => {
              const moduleLessons = lessons.filter((l) => l.module_id === m.id);
              const completed = moduleLessons.filter((l) =>
                completedIds.has(l.id),
              ).length;
              const pct = moduleLessons.length
                ? Math.round((completed / moduleLessons.length) * 100)
                : 0;
              const hexColor = m.color?.startsWith("#") ? m.color : "#2563EB";
              const isEmoji = m.icon && !/^[A-Za-z]/.test(m.icon);
              return (
                <Link
                  key={m.id}
                  to="/app/learn/$moduleId"
                  params={{ moduleId: m.id }}
                  className="rounded-2xl border border-border bg-card p-3 active:scale-[0.98] transition-transform"
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-base"
                    style={{ backgroundColor: `${hexColor}22`, color: hexColor }}
                  >
                    {isEmoji ? (
                      <span className="leading-none">{m.icon}</span>
                    ) : (
                      <BookOpen className="h-4 w-4" />
                    )}
                  </div>
                  <div className="mt-2.5 text-sm font-semibold leading-tight">
                    {m.title}
                  </div>
                  <div className="mt-2">
                    <Progress value={pct} className="h-1" />
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      {pct}% {t("learn.progress")}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Market insight */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-accent-foreground" />
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              {t("home.marketInsight")}
            </div>
          </div>
          <p className="text-sm leading-relaxed">{t("home.marketInsightText")}</p>
        </div>

        <p className="text-[11px] text-muted-foreground text-center pt-2">
          {t("risk.disclaimer")}
        </p>
      </div>
    </AppShell>
  );
}
