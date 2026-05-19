import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useModules, useLessonsByModule, useProgress, useProfile } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Clock, Lock, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/learn/$moduleId")({
  component: ModulePage,
});

function ModulePage() {
  const { moduleId } = useParams({ from: "/app/learn/$moduleId" });
  const { t } = useI18n();
  const { modules } = useModules();
  const { lessons } = useLessonsByModule(moduleId);
  const { completedIds } = useProgress();
  const { profile } = useProfile();
  const isPremium = !!profile?.is_premium;

  const mod = modules.find((m) => m.id === moduleId);
  const done = lessons.filter((l) => completedIds.has(l.id)).length;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;

  return (
    <AppShell hideHeader>
      <div className="gradient-hero text-primary-foreground px-5 pt-4 pb-8 relative" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}>
        <Button asChild variant="ghost" size="icon" className="text-primary-foreground -ml-2 mb-2 hover:bg-white/10">
          <Link to="/app/learn"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <div className="text-xs opacity-80 uppercase tracking-wider font-semibold">Module</div>
        <h1 className="text-2xl font-bold mt-1">{mod?.title}</h1>
        <p className="text-sm opacity-85 mt-1.5 leading-relaxed">{mod?.description}</p>

        <div className="mt-5 rounded-xl bg-white/10 backdrop-blur p-3 border border-white/15">
          <div className="flex items-center justify-between text-xs">
            <span>{done}/{lessons.length} {t("learn.lessons")}</span>
            <span className="font-semibold">{pct}%</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-2">
        {lessons.map((l, idx) => {
          const completed = completedIds.has(l.id);
          const locked = l.is_premium && !isPremium;
          return (
            <Link
              key={l.id}
              to="/app/lesson/$lessonId"
              params={{ lessonId: l.id }}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 active:scale-[0.99] transition-transform"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-muted-foreground">
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm leading-snug flex items-center gap-1.5">
                  {l.title}
                  {locked && <Lock className="h-3 w-3 text-warning" />}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  {l.duration_min} {t("lesson.duration")}
                  <span className="opacity-50">·</span>
                  <span>+{l.xp_reward} XP</span>
                </div>
              </div>
              {completed ? (
                <CheckCircle2 className="h-5 w-5 text-success" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </Link>
          );
        })}
        {lessons.length === 0 && (
          <div className="text-center py-12 text-sm text-muted-foreground">No lessons yet.</div>
        )}
      </div>
    </AppShell>
  );
}
