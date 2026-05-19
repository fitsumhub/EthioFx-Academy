import { createFileRoute, Link, useParams, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useProfile, useProgress } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Lightbulb, AlertTriangle, CheckCircle2, Loader2, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Lesson } from "@/lib/data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/lesson/$lessonId")({
  component: LessonPage,
});

function LessonPage() {
  const { lessonId } = useParams({ from: "/app/lesson/$lessonId" });
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { profile, refresh: refreshProfile } = useProfile();
  const { completedIds, refresh: refreshProgress } = useProgress();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("lessons").select("*").eq("id", lessonId).maybeSingle();
      setLesson(data);
      setLoading(false);
    })();
  }, [lessonId]);

  if (loading) {
    return <AppShell hideNav hideHeader><div className="flex items-center justify-center min-h-[100dvh]"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div></AppShell>;
  }
  if (!lesson) return <AppShell hideNav><div className="p-6 text-center text-muted-foreground">Lesson not found.</div></AppShell>;

  const completed = completedIds.has(lesson.id);
  const locked = lesson.is_premium && !profile?.is_premium;

  const markComplete = async () => {
    if (!user || completed) return;
    setBusy(true);
    const { error } = await supabase.from("lesson_progress").insert({ user_id: user.id, lesson_id: lesson.id });
    if (!error) {
      const newXp = (profile?.xp ?? 0) + lesson.xp_reward;
      await supabase.from("profiles").update({
        xp: newXp,
        level: Math.floor(newXp / 100) + 1,
        last_active_date: new Date().toISOString().slice(0, 10),
      }).eq("id", user.id);
      await Promise.all([refreshProgress(), refreshProfile()]);
      toast.success(`+${lesson.xp_reward} XP earned!`);
    }
    setBusy(false);
  };

  if (locked) {
    return (
      <AppShell hideNav hideHeader>
        <div className="px-5 pt-4">
          <Button asChild variant="ghost" size="icon"><Link to="/app/learn"><ArrowLeft className="h-5 w-5" /></Link></Button>
        </div>
        <div className="px-6 py-12 text-center">
          <div className="mx-auto h-16 w-16 rounded-full gradient-primary flex items-center justify-center text-primary-foreground">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold">Premium lesson</h2>
          <p className="mt-2 text-sm text-muted-foreground">Upgrade to access advanced content.</p>
          <Button asChild className="mt-6 gradient-primary text-primary-foreground"><Link to="/app/premium">Upgrade now</Link></Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell hideHeader hideNav>
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-3 py-2 flex items-center" style={{ paddingTop: "max(0.5rem, env(safe-area-inset-top))" }}>
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: "/app/learn/$moduleId", params: { moduleId: lesson.module_id } })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="text-xs text-muted-foreground ml-1 flex items-center gap-1.5">
          <Clock className="h-3 w-3" />{lesson.duration_min} {t("lesson.duration")}
        </div>
      </div>

      <article className="px-5 py-5">
        <h1 className="text-2xl font-bold leading-tight">{lesson.title}</h1>

        <div className="prose prose-sm mt-5 max-w-none text-foreground">
          {lesson.content.split("\n\n").map((para, i) => (
            <p key={i} className="text-[15px] leading-relaxed mb-4 whitespace-pre-line">{para}</p>
          ))}
        </div>

        {lesson.tips && lesson.tips.length > 0 && (
          <div className="mt-6 rounded-2xl border-l-4 border-accent bg-accent/10 p-4">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Lightbulb className="h-4 w-4 text-accent-foreground" />
              {t("lesson.tips")}
            </div>
            <ul className="mt-2 space-y-1.5 text-sm">
              {lesson.tips.map((tip, i) => (<li key={i} className="flex gap-2"><span className="text-accent-foreground">•</span><span>{tip}</span></li>))}
            </ul>
          </div>
        )}

        {lesson.warnings && lesson.warnings.length > 0 && (
          <div className="mt-3 rounded-2xl border-l-4 border-destructive bg-destructive/10 p-4">
            <div className="flex items-center gap-2 font-semibold text-sm text-destructive">
              <AlertTriangle className="h-4 w-4" />
              {t("lesson.warnings")}
            </div>
            <ul className="mt-2 space-y-1.5 text-sm">
              {lesson.warnings.map((w, i) => (<li key={i} className="flex gap-2"><span>•</span><span>{w}</span></li>))}
            </ul>
          </div>
        )}

        <div className="mt-8">
          <Button onClick={markComplete} disabled={busy || completed} className="w-full h-12 gradient-primary text-primary-foreground shadow-elegant">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : completed ? (<><CheckCircle2 className="h-4 w-4 mr-2" />{t("lesson.completed")}</>) : `${t("lesson.complete")} · +${lesson.xp_reward} XP`}
          </Button>
        </div>

        <p className="mt-6 text-[11px] text-muted-foreground text-center">{t("risk.disclaimer")}</p>
      </article>
    </AppShell>
  );
}
