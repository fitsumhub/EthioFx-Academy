import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Send, Users, Crown, Globe, Trash2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/notifications")({
  component: AdminNotificationsPage,
});

interface Notification {
  id: string;
  title: string;
  body: string;
  audience: "all" | "vip" | "free";
  sentAt: string;
  reach: number;
}

const MOCK_NOTIFS: Notification[] = [
  { id: "n1", title: "New Live Session Tomorrow!", body: "Don't miss Friday's live trading session at 8 PM EAT. Be ready with your charts!", audience: "all", sentAt: "2026-05-16 18:00", reach: 1847 },
  { id: "n2", title: "New Premium Course Released 🎉", body: "ICT Inner Circle Trader course is now live. Access it now in the Courses section.", audience: "vip", sentAt: "2026-05-15 10:00", reach: 248 },
  { id: "n3", title: "Upgrade to VIP — Special Reminder", body: "Get lifetime access to all premium content for just 1,000 ETB. One-time payment.", audience: "free", sentAt: "2026-05-14 09:30", reach: 1599 },
  { id: "n4", title: "New Forex Signal Published", body: "EUR/USD BUY signal at 1.0845. Check the Signals page for full details.", audience: "all", sentAt: "2026-05-13 14:00", reach: 1847 },
];

const AUDIENCE_OPTS = [
  { value: "all" as const, label: "All Users", icon: Globe, desc: "Send to everyone" },
  { value: "vip" as const, label: "VIP Members", icon: Crown, desc: "Only paid members" },
  { value: "free" as const, label: "Free Users", icon: Users, desc: "Non-paying users" },
];

const AUDIENCE_COLORS: Record<string, string> = {
  all: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  vip: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  free: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

function AdminNotificationsPage() {
  const [notifs, setNotifs] = useState<Notification[]>(MOCK_NOTIFS);
  const [form, setForm] = useState({ title: "", body: "", audience: "all" as "all" | "vip" | "free" });
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!form.title.trim() || !form.body.trim()) { toast.error("Title and message are required"); return; }
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    const reach = form.audience === "all" ? 1847 : form.audience === "vip" ? 248 : 1599;
    const newNotif: Notification = {
      id: `n${Date.now()}`,
      title: form.title,
      body: form.body,
      audience: form.audience,
      sentAt: new Date().toLocaleString(),
      reach,
    };
    setNotifs((prev) => [newNotif, ...prev]);
    setForm({ title: "", body: "", audience: "all" });
    setSending(false);
    toast.success(`✅ Notification sent to ${reach.toLocaleString()} users`);
  };

  const deleteNotif = (id: string) => {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
    toast.success("Notification deleted");
  };

  return (
    <div className="space-y-5 max-w-[1000px]">
      <div>
        <h1 className="text-2xl font-bold text-white font-['Poppins']">Notifications</h1>
        <p className="text-sm text-slate-400">Broadcast push notifications to your users</p>
      </div>

      {/* Compose */}
      <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-6">
        <h2 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
          <Bell className="h-4 w-4 text-blue-400" /> Compose Notification
        </h2>

        <div className="space-y-4">
          {/* Audience */}
          <div>
            <label className="text-xs font-medium text-slate-400 mb-2 block">Target Audience</label>
            <div className="grid grid-cols-3 gap-2">
              {AUDIENCE_OPTS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setForm((f) => ({ ...f, audience: opt.value }))}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all",
                    form.audience === opt.value
                      ? "bg-blue-600/20 border-blue-500/40 text-blue-400"
                      : "bg-white/3 border-white/10 text-slate-400 hover:text-slate-200",
                  )}
                >
                  <opt.icon className="h-4 w-4" />
                  <span className="text-xs font-medium">{opt.label}</span>
                  <span className="text-[10px] text-slate-500">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Notification Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. New Signal Published!"
              maxLength={60}
              className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
            />
            <div className="text-right text-[10px] text-slate-600 mt-0.5">{form.title.length}/60</div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Message Body *</label>
            <textarea
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Write your notification message here…"
              rows={3}
              maxLength={200}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 resize-none"
            />
            <div className="text-right text-[10px] text-slate-600 mt-0.5">{form.body.length}/200</div>
          </div>

          {/* Preview */}
          {(form.title || form.body) && (
            <div className="rounded-xl bg-[#0F172A] border border-white/5 p-4">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Preview</p>
              <div className="flex gap-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shrink-0">
                  <Bell className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{form.title || "Notification title"}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{form.body || "Notification message"}</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={send}
            disabled={sending}
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {sending ? (
              <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {sending ? "Sending…" : "Send Notification"}
          </button>
        </div>
      </div>

      {/* History */}
      <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Sent Notifications ({notifs.length})</h2>
        <div className="space-y-3">
          {notifs.map((notif) => (
            <div key={notif.id} className="flex items-start justify-between gap-3 rounded-xl bg-white/3 border border-white/5 p-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-8 w-8 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Bell className="h-4 w-4 text-blue-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-200">{notif.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{notif.body}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize", AUDIENCE_COLORS[notif.audience])}>
                      {notif.audience === "all" ? "All Users" : notif.audience === "vip" ? "VIP Members" : "Free Users"}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Users className="h-2.5 w-2.5" /> {notif.reach.toLocaleString()} reached
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Clock className="h-2.5 w-2.5" /> {notif.sentAt}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteNotif(notif.id)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
