import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useI18n, type Lang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Globe, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  return (
    <AppShell hideHeader>
      <div className="px-5 pt-4 pb-2 flex items-center gap-2" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}>
        <Button asChild variant="ghost" size="icon"><Link to="/app/profile"><ArrowLeft className="h-5 w-5" /></Link></Button>
        <h1 className="text-xl font-bold">{t("nav.settings")}</h1>
      </div>
      <div className="px-5 py-4 space-y-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary"><Globe className="h-4 w-4 text-muted-foreground" /></div>
            <div className="flex-1 text-sm font-medium">{t("profile.language")}</div>
            <div className="flex gap-1">
              {(["en", "am"] as Lang[]).map((l) => (
                <button key={l} onClick={() => setLang(l)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors ${lang === l ? "bg-primary text-primary-foreground font-semibold" : "bg-secondary text-muted-foreground"}`}>
                  {l === "en" ? "English" : "አማርኛ"}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* Admin panel link */}
        <Link
          to="/admin"
          className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:bg-primary/10 transition-colors"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20">
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-primary">Admin Panel</p>
            <p className="text-xs text-muted-foreground">Manage users, content & payments</p>
          </div>
          <span className="text-primary text-sm">→</span>
        </Link>

        <p className="text-[11px] text-muted-foreground text-center pt-4">{t("risk.disclaimer")}</p>
      </div>
    </AppShell>
  );
}
