import { createFileRoute, Navigate } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2, ShieldCheck, CheckCircle2, XCircle, Clock, ImageIcon, ExternalLink, Copy } from "lucide-react";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/app/admin/payments")({
  component: AdminPaymentsPage,
});

type Payment = Database["public"]["Tables"]["payments"]["Row"];
type PaymentWithProfile = Payment & {
  profile?: { email: string | null; display_name: string | null } | null;
};

function AdminPaymentsPage() {
  const { isAdmin, loading: roleLoading } = useIsAdmin();
  const { t } = useI18n();
  const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [items, setItems] = useState<PaymentWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PaymentWithProfile | null>(null);
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofLoading, setProofLoading] = useState(false);
  const [note, setNote] = useState("");
  const [acting, setActing] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data: payments, error } = await supabase
      .from("payments")
      .select("*")
      .eq("status", tab)
      .order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    const ids = Array.from(new Set((payments ?? []).map((p) => p.user_id)));
    let profilesById = new Map<string, { email: string | null; display_name: string | null }>();
    if (ids.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("id,email,display_name")
        .in("id", ids);
      profilesById = new Map((profs ?? []).map((p) => [p.id, { email: p.email, display_name: p.display_name }]));
    }
    setItems((payments ?? []).map((p) => ({ ...p, profile: profilesById.get(p.user_id) ?? null })));
    setLoading(false);
  };

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, tab]);

  const openDetail = async (p: PaymentWithProfile) => {
    setSelected(p);
    setNote(p.notes ?? "");
    setProofUrl(null);
    if (p.proof_url) {
      setProofLoading(true);
      const { data, error } = await supabase.storage
        .from("payment-proofs")
        .createSignedUrl(p.proof_url, 60 * 10);
      if (error) toast.error(error.message);
      setProofUrl(data?.signedUrl ?? null);
      setProofLoading(false);
    }
  };

  const decide = async (status: "approved" | "rejected") => {
    if (!selected) return;
    setActing(true);
    const { error } = await supabase
      .from("payments")
      .update({
        status,
        notes: note.trim() || null,
        reviewed_by: (await supabase.auth.getUser()).data.user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", selected.id);
    setActing(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(status === "approved" ? "Payment approved" : "Payment rejected");
    setSelected(null);
    load();
  };

  if (roleLoading) {
    return (
      <AppShell title="Admin">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }
  if (!isAdmin) return <Navigate to="/app" />;

  return (
    <AppShell title="Payments review">
      <div className="px-4 py-4 space-y-4 pb-24">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>Admin · review and approve user payment requests</span>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending"><Clock className="h-3.5 w-3.5 mr-1" />Pending</TabsTrigger>
            <TabsTrigger value="approved"><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Approved</TabsTrigger>
            <TabsTrigger value="rejected"><XCircle className="h-3.5 w-3.5 mr-1" />Rejected</TabsTrigger>
          </TabsList>

          <TabsContent value={tab} className="mt-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                No {tab} payments.
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => openDetail(p)}
                      className="w-full text-left rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium truncate">
                            {p.profile?.display_name || p.profile?.email || p.user_id.slice(0, 8)}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {p.profile?.email}
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                            <Badge variant="secondary" className="uppercase">{p.method}</Badge>
                            <Badge variant="outline">{p.plan}</Badge>
                            {p.proof_url && (
                              <Badge variant="outline" className="gap-1">
                                <ImageIcon className="h-3 w-3" /> proof
                              </Badge>
                            )}
                          </div>
                          {p.transaction_ref && (
                            <div className="mt-1.5 text-xs text-muted-foreground font-mono truncate">
                              ref: {p.transaction_ref}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-semibold">{Number(p.amount_etb).toLocaleString()} ETB</div>
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {new Date(p.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Payment request</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
                <Row label="User" value={selected.profile?.display_name || selected.profile?.email || selected.user_id} />
                <Row label="Email" value={selected.profile?.email ?? "—"} />
                <Row label="Method" value={selected.method.toUpperCase()} />
                <Row label="Plan" value={selected.plan} />
                <Row label="Amount" value={`${Number(selected.amount_etb).toLocaleString()} ETB`} />
                {selected.transaction_ref && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Txn ref</span>
                    <button
                      className="font-mono text-xs flex items-center gap-1 hover:text-primary"
                      onClick={() => {
                        navigator.clipboard.writeText(selected.transaction_ref!);
                        toast.success("Copied");
                      }}
                    >
                      {selected.transaction_ref} <Copy className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <Row label="Submitted" value={new Date(selected.created_at).toLocaleString()} />
                <Row label="Status" value={selected.status} />
              </div>

              <div>
                <div className="text-xs font-medium text-muted-foreground mb-2">Payment proof</div>
                {!selected.proof_url ? (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    No proof uploaded
                  </div>
                ) : proofLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                ) : proofUrl ? (
                  <div className="space-y-2">
                    <a href={proofUrl} target="_blank" rel="noreferrer" className="block">
                      <img
                        src={proofUrl}
                        alt="Payment proof"
                        className="w-full max-h-72 object-contain rounded-lg border border-border bg-black/5"
                      />
                    </a>
                    <a
                      href={proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      Open original <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ) : (
                  <div className="text-xs text-destructive">Could not load proof</div>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Reviewer note (optional, shown to user)
                </label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 500))}
                  placeholder="e.g. Verified on CBE statement."
                  rows={3}
                  disabled={selected.status !== "pending"}
                />
              </div>

              {selected.status === "pending" ? (
                <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
                  <Button
                    variant="outline"
                    onClick={() => decide("rejected")}
                    disabled={acting}
                    className="border-destructive/50 text-destructive hover:bg-destructive/10"
                  >
                    {acting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><XCircle className="h-4 w-4 mr-1" />Reject</>}
                  </Button>
                  <Button onClick={() => decide("approved")} disabled={acting}>
                    {acting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle2 className="h-4 w-4 mr-1" />Approve</>}
                  </Button>
                </DialogFooter>
              ) : (
                <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                  Already {selected.status}
                  {selected.reviewed_at && ` on ${new Date(selected.reviewed_at).toLocaleString()}`}.
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium truncate max-w-[60%] text-right">{value}</span>
    </div>
  );
}
