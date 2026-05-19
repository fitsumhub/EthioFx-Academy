import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useModules, useAllLessons, useProgress } from "@/lib/data";
import { useProfile } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { Progress } from "@/components/ui/progress";
import { Lock, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/app/learn/")({
  component: LearnPage,
});

function LearnPage() {
  const { t } = useI18n();
  const { modules } = useModules();
  const { lessons } = useAllLessons();
  const { completedIds } = useProgress();
  const { profile } = useProfile();
  const isPremium = !!profile?.is_premium;

  return (
    <AppShell title={t("nav.learn")}>
      <div className="px-5 py-4">
        <h1 className="text-2xl font-bold">{t("learn.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("learn.subtitle")}</p>

        <div className="mt-5 space-y-3">
          {modules.map((m, i) => {
            const ml = lessons.filter((l) => l.module_id === m.id);
            const done = ml.filter((l) => completedIds.has(l.id)).length;
            const pct = ml.length ? Math.round((done / ml.length) * 100) : 0;
            const locked = m.is_premium && !isPremium;
            const hexColor = m.color?.startsWith("#") ? m.color : "#2563EB";
            const isEmoji = m.icon && !/^[A-Za-z]/.test(m.icon);

            return (
              <Link
                key={m.id}
                to="/app/learn/$moduleId"
                params={{ moduleId: m.id }}
                className="block rounded-2xl border border-border bg-card p-4 shadow-card active:scale-[0.99] transition-transform"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl"
                    style={{ backgroundColor: `${hexColor}22`, color: hexColor }}
                  >
                    {isEmoji ? (
                      <span className="leading-none">{m.icon}</span>
                    ) : (
                      <span className="text-base font-bold">{i + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground">MODULE {i + 1}</span>
                      {locked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 text-warning px-1.5 py-0.5 text-[10px] font-semibold">
                          <Lock className="h-2.5 w-2.5" /> {t("learn.locked")}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold mt-0.5">{m.title}</div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.description}</p>

                    <div className="mt-3 flex items-center gap-3">
                      <Progress value={pct} className="h-1.5 flex-1" />
                      <span className="text-[11px] text-muted-foreground font-medium tabular-nums">{pct}%</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1">
                      {done}/{ml.length} {t("learn.lessons")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground self-center" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
