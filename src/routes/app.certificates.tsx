import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useModules, useAllLessons, useProgress } from "@/lib/data";
import { Award, Lock } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/certificates")({
  component: CertificatesPage,
});

function CertificatesPage() {
  const { t } = useI18n();
  const { modules } = useModules();
  const { lessons } = useAllLessons();
  const { completedIds } = useProgress();

  return (
    <AppShell hideHeader>
      <div className="px-5 pt-4 pb-2 flex items-center gap-2" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}>
        <Button asChild variant="ghost" size="icon"><Link to="/app/profile"><ArrowLeft className="h-5 w-5" /></Link></Button>
        <h1 className="text-xl font-bold">{t("nav.certificates")}</h1>
      </div>
      <div className="px-5 py-4 space-y-3">
        {modules.map((m) => {
          const ml = lessons.filter((l) => l.module_id === m.id);
          const done = ml.filter((l) => completedIds.has(l.id)).length;
          const earned = ml.length > 0 && done === ml.length;
          return (
            <div key={m.id} className={`rounded-2xl border p-4 ${earned ? "border-accent bg-accent/5" : "border-border bg-card"}`}>
              <div className="flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${earned ? "gradient-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>
                  {earned ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{m.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{earned ? "Certificate earned" : `${done}/${ml.length} lessons`}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
