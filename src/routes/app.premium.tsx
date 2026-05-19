import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useProfile } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Crown,
  CheckCircle2,
  Building2,
  Smartphone,
  CreditCard,
  Loader2,
  Copy,
  Upload,
  ImageIcon,
  X,
  Clock,
  XCircle,
  ShieldCheck,
  Sparkles,
  Infinity,
} from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/app/premium")({
  component: PremiumPage,
});

type Method = "cbe" | "telebirr" | "chapa";
type Payment = Database["public"]["Tables"]["payments"]["Row"];

const CBE_ACCOUNT = "10000506280358";
const TELEBIRR_NUMBER = "+251 9XX XXX XXX";
const PRICE = 1000;

const txnSchema = z.string().trim().min(3).max(80);
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

const FEATURES = [
  "All premium lessons & modules",
  "Live trading signals",
  "Completion certificates",
  "Full eBook & video library",
  "Lifetime access — pay once",
];

function PremiumPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { profile, refresh } = useProfile();
  const [method, setMethod] = useState<Method>("cbe");
  const [txn, setTxn] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [requests, setRequests] = useState<Payment[]>([]);

  const loadRequests = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);
    setRequests(data ?? []);
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const onProof = (f: File | null) => {
    if (!f) {
      setProof(null);
      return;
    }
    if (f.size > MAX_PROOF_BYTES) {
      toast.error("File too large (max 5 MB)");
      return;
    }
    if (!/^image\//.test(f.type)) {
      toast.error("Please choose an image");
      return;
    }
    setProof(f);
  };

  const submit = async () => {
    if (!user) return;
    const parsed = txnSchema.safeParse(txn);
    if (!parsed.success) {
      toast.error("Enter a valid transaction reference");
      return;
    }
    setBusy(true);
    try {
      let proof_url: string | null = null;
      if (proof) {
        const ext = proof.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("payment-proofs")
          .upload(path, proof, { contentType: proof.type, upsert: false });
        if (upErr) throw upErr;
        proof_url = path;
      }
      const { error } = await supabase.from("payments").insert({
        user_id: user.id,
        method,
        plan: "lifetime",
        amount_etb: PRICE,
        transaction_ref: parsed.data,
        proof_url,
        notes: "Lifetime plan — one-time payment",
      });
      if (error) throw error;
      toast.success("Payment submitted! We'll activate your access within 15 minutes.");
      setTxn("");
      setProof(null);
      await Promise.all([loadRequests(), refresh()]);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (profile?.is_premium) {
    return (
      <AppShell hideHeader>
        <div className="px-5 pt-4">
          <Button asChild variant="ghost" size="icon">
            <Link to="/app/profile">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
        </div>
        <div className="px-6 py-12 text-center space-y-4">
          <div className="mx-auto h-20 w-20 rounded-full gradient-accent flex items-center justify-center text-accent-foreground shadow-glow">
            <Crown className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-bold">You're Premium! 🎉</h2>
          <p className="text-sm text-muted-foreground">You have lifetime access to all content.</p>
          {profile.premium_until && (
            <p className="text-xs text-muted-foreground">
              Active until {new Date(profile.premium_until).toLocaleDateString()}
            </p>
          )}
          <Button
            asChild
            className="gradient-primary text-primary-foreground border-0 shadow-elegant"
          >
            <Link to="/app/learn">Continue learning →</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell hideHeader>
      {/* Hero */}
      <div
        className="gradient-hero text-primary-foreground px-5 pt-3 pb-8"
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="text-primary-foreground -ml-2 hover:bg-white/10"
        >
          <Link to="/app/profile">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>

        <div className="mt-3 flex items-center gap-2">
          <Crown className="h-5 w-5 text-warning" />
          <span className="text-xs font-semibold uppercase tracking-wider opacity-90">
            Lifetime Access
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-bold">Unlock Everything</h1>
        <p className="mt-2 text-sm opacity-85">One payment. Full access. Forever.</p>

        {/* Price badge */}
        <div className="mt-5 inline-flex items-baseline gap-2 rounded-2xl bg-white/10 border border-white/20 backdrop-blur px-5 py-3">
          <span className="text-4xl font-black tabular-nums">{PRICE.toLocaleString()}</span>
          <span className="text-lg font-semibold opacity-80">ETB</span>
          <span className="ml-1 text-sm opacity-70">one-time</span>
        </div>

        {/* Features */}
        <ul className="mt-5 space-y-2 text-sm">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="px-5 py-5 space-y-5">
        {/* Value callout */}
        <div className="flex items-center gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/20">
            <Infinity className="h-5 w-5 text-accent" />
          </div>
          <div>
            <p className="text-sm font-bold text-accent">Lifetime Deal</p>
            <p className="text-xs text-muted-foreground">
              Pay once — access all future content updates too
            </p>
          </div>
        </div>

        {/* Payment method */}
        <div>
          <h3 className="font-semibold text-sm pb-3">Choose payment method</h3>
          <Tabs value={method} onValueChange={(v) => setMethod(v as Method)}>
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="cbe">
                <Building2 className="h-3.5 w-3.5 mr-1" />
                CBE
              </TabsTrigger>
              <TabsTrigger value="telebirr">
                <Smartphone className="h-3.5 w-3.5 mr-1" />
                Telebirr
              </TabsTrigger>
              <TabsTrigger value="chapa">
                <CreditCard className="h-3.5 w-3.5 mr-1" />
                Chapa
              </TabsTrigger>
            </TabsList>

            <TabsContent value="cbe" className="mt-4">
              <PaymentDetail
                label="CBE Account Number"
                value={CBE_ACCOUNT}
                name="EthioForex Academy"
                amount={PRICE}
                instruction="Transfer exactly 1,000 ETB to the account below, then paste your transaction reference number."
              />
            </TabsContent>
            <TabsContent value="telebirr" className="mt-4">
              <PaymentDetail
                label="Telebirr Number"
                value={TELEBIRR_NUMBER}
                name="EthioForex Academy"
                amount={PRICE}
                instruction="Send exactly 1,000 ETB to the number below via Telebirr, then paste your transaction reference."
              />
            </TabsContent>
            <TabsContent value="chapa" className="mt-4">
              <div className="rounded-xl bg-secondary p-4 space-y-2 text-sm">
                <p className="text-muted-foreground">
                  Pay via Chapa (card, bank, or wallet). After paying, copy your Chapa transaction
                  ID and paste it below.
                </p>
                <div className="font-semibold">
                  Amount: <span className="text-primary">{PRICE.toLocaleString()} ETB</span>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Transaction ref */}
        <div className="space-y-1.5">
          <Label htmlFor="txn">Transaction Reference Number</Label>
          <Input
            id="txn"
            value={txn}
            onChange={(e) => setTxn(e.target.value)}
            className="h-12"
            placeholder="e.g. FT12345678"
          />
        </div>

        <ProofPicker proof={proof} onChange={onProof} />

        <Button
          onClick={submit}
          disabled={busy || !txn.trim()}
          className="w-full h-12 gradient-primary text-primary-foreground shadow-elegant font-semibold"
        >
          {busy ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Submit Payment — {PRICE.toLocaleString()} ETB
            </span>
          )}
        </Button>

        <div className="flex items-start gap-2 rounded-lg bg-secondary/60 p-3 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-4 w-4 mt-0.5 text-primary shrink-0" />
          <p>
            Verified within 5–15 minutes during business hours. Your premium access will be
            activated immediately upon confirmation.
          </p>
        </div>

        {/* Past requests */}
        {requests.length > 0 && (
          <div className="pt-2">
            <h3 className="font-semibold text-sm mb-3">Your Payment Requests</h3>
            <ul className="space-y-2">
              {requests.map((r) => (
                <RequestRow key={r.id} r={r} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function PaymentDetail({
  label,
  value,
  name,
  amount,
  instruction,
}: {
  label: string;
  value: string;
  name: string;
  amount: number;
  instruction: string;
}) {
  return (
    <div className="rounded-xl bg-secondary p-4 space-y-3">
      <p className="text-xs text-muted-foreground leading-relaxed">{instruction}</p>
      <div className="rounded-lg bg-background p-3 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-0.5">
              {label}
            </div>
            <div className="font-mono font-bold tabular-nums text-lg">{value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Name: {name}</div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => {
              navigator.clipboard.writeText(value);
              toast.success("Copied to clipboard");
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
        <div className="border-t border-border pt-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Amount to send</span>
          <span className="font-bold text-primary">{amount.toLocaleString()} ETB</span>
        </div>
      </div>
    </div>
  );
}

function ProofPicker({
  proof,
  onChange,
}: {
  proof: File | null;
  onChange: (f: File | null) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="proof">
        Payment Screenshot <span className="text-muted-foreground font-normal">(optional)</span>
      </Label>
      {proof ? (
        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm truncate">{proof.name}</span>
          </div>
          <Button size="icon" variant="ghost" onClick={() => onChange(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label
          htmlFor="proof"
          className="flex flex-col items-center justify-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-border bg-card hover:bg-secondary/50 transition-colors p-5"
        >
          <Upload className="h-5 w-5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Tap to upload screenshot (max 5 MB)</span>
        </label>
      )}
      <input
        id="proof"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}

function RequestRow({ r }: { r: Payment }) {
  const map = {
    pending: {
      label: "Pending",
      Icon: Clock,
      cls: "bg-warning/15 text-warning border-warning/30",
    },
    approved: {
      label: "Approved",
      Icon: CheckCircle2,
      cls: "bg-success/15 text-success border-success/30",
    },
    rejected: {
      label: "Rejected",
      Icon: XCircle,
      cls: "bg-destructive/15 text-destructive border-destructive/30",
    },
  } as const;
  const meta = map[r.status as keyof typeof map] ?? map.pending;
  const M = meta.Icon;
  return (
    <li className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold">
            {r.amount_etb.toLocaleString()} ETB · {r.method.toUpperCase()}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Ref: {r.transaction_ref ?? "—"} · {new Date(r.created_at).toLocaleDateString()}
          </div>
        </div>
        <Badge variant="outline" className={`gap-1 shrink-0 ${meta.cls}`}>
          <M className="h-3 w-3" />
          <span className="text-[10px] font-semibold">{meta.label}</span>
        </Badge>
      </div>
    </li>
  );
}
