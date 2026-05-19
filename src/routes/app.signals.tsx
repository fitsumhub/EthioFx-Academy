import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useSignals, useProfile } from "@/lib/data";
import { TrendingUp, TrendingDown, Lock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/signals")({
  component: SignalsPage,
});

function SignalsPage() {
  const { t } = useI18n();
  const { signals } = useSignals();
  const { profile } = useProfile();
  const isPremium = !!profile?.is_premium;

  return (
    <AppShell title={t("nav.signals")}>
      <div className="px-5 py-4">
        <h1 className="text-2xl font-bold">{t("signals.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("signals.subtitle")}</p>

        <div className="mt-4 rounded-xl border-l-4 border-warning bg-warning/10 p-3 text-xs flex gap-2">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <span>{t("signals.disclaimer")}</span>
        </div>

        <div className="mt-4 space-y-3">
          {signals.map((s) => {
            const locked = s.is_premium && !isPremium;
            const isBuy = s.direction === "buy";
            return (
              <div key={s.id} className="rounded-2xl border border-border bg-card p-4 shadow-card relative overflow-hidden">
                {locked && (
                  <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2 p-4">
                    <Lock className="h-5 w-5 text-warning" />
                    <p className="text-xs text-center text-muted-foreground">{t("signals.premiumLocked")}</p>
                    <Button asChild size="sm" className="gradient-primary text-primary-foreground"><Link to="/app/premium">Upgrade</Link></Button>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg tracking-tight">{s.pair}</span>
                    {s.is_premium && <span className="text-[10px] font-bold uppercase tracking-wider text-warning bg-warning/15 px-1.5 py-0.5 rounded">Pro</span>}
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${isBuy ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                    {isBuy ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {s.direction.toUpperCase()}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-secondary py-2">
                    <div className="text-[10px] uppercase text-muted-foreground font-semibold">{t("signals.entry")}</div>
                    <div className="text-sm font-bold tabular-nums mt-0.5">{s.entry_price}</div>
                  </div>
                  <div className="rounded-lg bg-success/10 py-2">
                    <div className="text-[10px] uppercase text-success font-semibold">{t("signals.tp")}</div>
                    <div className="text-sm font-bold tabular-nums mt-0.5 text-success">{s.take_profit}</div>
                  </div>
                  <div className="rounded-lg bg-destructive/10 py-2">
                    <div className="text-[10px] uppercase text-destructive font-semibold">{t("signals.sl")}</div>
                    <div className="text-sm font-bold tabular-nums mt-0.5 text-destructive">{s.stop_loss}</div>
                  </div>
                </div>

                {s.notes && <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{s.notes}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
