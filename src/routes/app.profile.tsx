import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useI18n, type Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useProfile, useProgress } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Flame, Trophy, BookOpen, Award, Crown, ChevronRight, LogOut, Globe } from "lucide-react";

export const Route = createFileRoute("/app/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang, setLang } = useI18n();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { completedIds } = useProgress();

  const name = profile?.display_name || user?.email?.split("@")[0] || "Trader";
  const initial = name.charAt(0).toUpperCase();

  return (
    <AppShell title={t("nav.profile")}>
      <div className="gradient-hero text-primary-foreground px-5 pt-2 pb-10">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-white/30">
            <AvatarFallback className="gradient-accent text-accent-foreground text-xl font-bold">{initial}</AvatarFallback>
          </Avatar>
          <div>
            <div className="text-lg font-bold">{name}</div>
            <div className="text-xs opacity-80 truncate">{user?.email}</div>
            {profile?.is_premium && (
              <span className="inline-flex items-center gap-1 mt-1.5 rounded-full bg-warning/30 px-2 py-0.5 text-[10px] font-bold uppercase">
                <Crown className="h-2.5 w-2.5" /> {t("profile.premium")}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          <Stat icon={Trophy} value={profile?.level ?? 1} label={t("profile.level")} />
          <Stat icon={Flame} value={profile?.streak_days ?? 0} label={t("profile.streak")} />
          <Stat icon={BookOpen} value={completedIds.size} label={t("profile.completed")} />
        </div>
      </div>

      <div className="px-5 py-5 space-y-3">
        {!profile?.is_premium && (
          <Link to="/app/premium" className="block rounded-2xl gradient-primary text-primary-foreground p-4 shadow-elegant active:scale-[0.99] transition-transform">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20"><Crown className="h-5 w-5" /></div>
              <div className="flex-1">
                <div className="font-semibold text-sm">{t("profile.upgrade")}</div>
                <div className="text-xs opacity-80 mt-0.5">Unlock all advanced content & signals</div>
              </div>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>
        )}

        <Row icon={Award} label={t("profile.certificates")} to="/app/certificates" />
        <Row icon={Crown} label={t("nav.premium")} to="/app/premium" />

        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary"><Globe className="h-4 w-4 text-muted-foreground" /></div>
            <div className="flex-1 text-sm font-medium">{t("profile.language")}</div>
            <div className="flex gap-1">
              {(["en", "am"] as Lang[]).map((l) => (
                <button key={l} onClick={() => setLang(l)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                    lang === l ? "bg-primary text-primary-foreground font-semibold" : "bg-secondary text-muted-foreground"
                  }`}>
                  {l === "en" ? "EN" : "አማ"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Button onClick={signOut} variant="outline" className="w-full mt-2">
          <LogOut className="h-4 w-4 mr-2" />{t("profile.signout")}
        </Button>
      </div>
    </AppShell>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Flame; value: number | string; label: string }) {
  return (
    <div className="rounded-xl bg-white/10 backdrop-blur p-3 text-center border border-white/15">
      <Icon className="h-4 w-4 mx-auto opacity-90" />
      <div className="mt-1 text-xl font-bold tabular-nums">{value}</div>
      <div className="text-[10px] opacity-80 uppercase tracking-wider">{label}</div>
    </div>
  );
}

function Row({ icon: Icon, label, to }: { icon: typeof Award; label: string; to: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 active:scale-[0.99] transition-transform">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground"><Icon className="h-4 w-4" /></div>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}
