import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Crown, CheckCircle2, XCircle, Clock, TrendingUp, DollarSign, X, Copy } from "lucide-react";
import { MOCK_PAYMENTS } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payments")({
  component: AdminPaymentsPage,
});

type Payment = (typeof MOCK_PAYMENTS)[number] & { status: "pending" | "approved" | "rejected" };

function AdminPaymentsPage() {
  const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [payments, setPayments] = useState<Payment[]>(MOCK_PAYMENTS as Payment[]);
  const [selected, setSelected] = useState<Payment | null>(null);

  const byTab = useMemo(() => payments.filter((p) => p.status === tab), [payments, tab]);
  const totalRevenue = payments.filter((p) => p.status === "approved").length * 1000;
  const pendingCount = payments.filter((p) => p.status === "pending").length;

  const decide = (id: string, status: "approved" | "rejected") => {
    setPayments((prev) => prev.map((p) => p.id === id ? { ...p, status } : p));
    toast.success(status === "approved" ? "✅ Payment approved — user VIP access granted" : "❌ Payment rejected");
    setSelected(null);
  };

  const TAB_ITEMS = [
    { key: "pending" as const, label: "Pending", icon: Clock, color: "text-amber-400" },
    { key: "approved" as const, label: "Approved", icon: CheckCircle2, color: "text-emerald-400" },
    { key: "rejected" as const, label: "Rejected", icon: XCircle, color: "text-red-400" },
  ];

  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white font-['Poppins']">VIP Payments</h1>
        <p className="text-sm text-slate-400">Review and approve one-time lifetime VIP access payments (1,000 ETB)</p>
      </div>

      {/* Revenue summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-amber-600/20 to-amber-600/5 border border-amber-500/20 p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-4 w-4 text-amber-400" />
            <span className="text-xs text-slate-400 font-medium">Total Revenue</span>
          </div>
          <div className="text-2xl font-bold text-white font-['Poppins']">{totalRevenue.toLocaleString()} ETB</div>
          <div className="text-xs text-amber-400 mt-1">
            {payments.filter((p) => p.status === "approved").length} lifetime members
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-amber-600/10 to-transparent border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <span className="text-xs text-slate-400 font-medium">Pending Review</span>
          </div>
          <div className="text-2xl font-bold text-white font-['Poppins']">{pendingCount}</div>
          <div className="text-xs text-slate-400 mt-1">Awaiting your action</div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-emerald-600/10 to-transparent border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span className="text-xs text-slate-400 font-medium">Conversion Rate</span>
          </div>
          <div className="text-2xl font-bold text-white font-['Poppins']">13.4%</div>
          <div className="text-xs text-slate-400 mt-1">Free → VIP this month</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl bg-[#1E293B] border border-white/10 p-1 w-fit">
        {TAB_ITEMS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all",
              tab === t.key ? "bg-[#0F172A] text-white shadow-sm" : "text-slate-400 hover:text-slate-200",
            )}
          >
            <t.icon className={cn("h-4 w-4", tab === t.key ? t.color : "")} />
            {t.label}
            <span className={cn(
              "ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
              tab === t.key ? "bg-white/10" : "bg-white/5",
              t.color,
            )}>
              {payments.filter((p) => p.status === t.key).length}
            </span>
          </button>
        ))}
      </div>

      {/* Payment list */}
      {byTab.length === 0 ? (
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-12 text-center text-slate-400 text-sm">
          No {tab} payments
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {byTab.map((payment) => (
            <button
              key={payment.id}
              onClick={() => setSelected(payment)}
              className="w-full text-left rounded-2xl bg-[#1E293B]/60 border border-white/5 hover:border-white/15 p-4 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-600/30 to-amber-600/10 flex items-center justify-center text-amber-400 font-bold text-sm shrink-0">
                    {payment.user.charAt(0)}
                  </div>
                  <div>
                    <div className="text-slate-200 font-semibold text-sm">{payment.user}</div>
                    <div className="text-slate-500 text-xs">{payment.email}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-white font-bold">{payment.amount.toLocaleString()} ETB</div>
                  <div className={cn(
                    "text-[10px] font-semibold uppercase mt-0.5",
                    payment.status === "approved" ? "text-emerald-400" :
                    payment.status === "rejected" ? "text-red-400" : "text-amber-400",
                  )}>
                    {payment.status}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[10px] font-medium text-blue-400 uppercase">
                  {payment.method}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">ref: {payment.ref}</span>
                <span className="text-[10px] text-slate-500 ml-auto">{payment.date}</span>
              </div>
              {tab === "pending" && (
                <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-blue-400">Click to review →</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl overflow-hidden">
            {/* Gold header */}
            <div className="bg-gradient-to-r from-amber-600/20 to-amber-500/10 border-b border-amber-500/20 px-6 py-5">
              <button onClick={() => setSelected(null)} title="Close" className="absolute top-4 right-4 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Crown className="h-6 w-6 text-amber-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Payment Request</h2>
                  <p className="text-xs text-amber-400">VIP Lifetime Access — 1,000 ETB</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {[
                { label: "User", value: selected.user },
                { label: "Email", value: selected.email },
                { label: "Payment Method", value: selected.method },
                { label: "Amount", value: `${selected.amount.toLocaleString()} ETB` },
                { label: "Date", value: selected.date },
                { label: "Status", value: selected.status.toUpperCase() },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center py-2 border-b border-white/5 text-sm">
                  <span className="text-slate-400">{row.label}</span>
                  <span className="text-slate-200 font-medium">{row.value}</span>
                </div>
              ))}

              <div className="flex items-center justify-between py-2 border-b border-white/5 text-sm">
                <span className="text-slate-400">Transaction Ref</span>
                <button
                  onClick={() => { navigator.clipboard.writeText(selected.ref); toast.success("Copied"); }}
                  className="flex items-center gap-1.5 font-mono text-xs text-blue-400 hover:text-blue-300"
                >
                  {selected.ref} <Copy className="h-3.5 w-3.5" />
                </button>
              </div>

              {selected.status === "pending" && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => decide(selected.id, "rejected")}
                    className="flex items-center justify-center gap-2 h-11 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-sm font-semibold transition-all"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                  <button
                    onClick={() => decide(selected.id, "approved")}
                    className="flex items-center justify-center gap-2 h-11 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 text-sm font-semibold transition-all"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve VIP
                  </button>
                </div>
              )}

              {selected.status !== "pending" && (
                <div className={cn(
                  "rounded-xl p-3 text-center text-sm font-semibold",
                  selected.status === "approved"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-red-500/10 text-red-400",
                )}>
                  Payment {selected.status}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
