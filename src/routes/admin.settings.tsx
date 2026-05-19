import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Palette, CreditCard, Shield, Bell, Key, UserCog, Save, Eye, EyeOff, RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

const TABS = [
  { id: "branding", label: "Branding", icon: Palette },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "roles", label: "Admin Roles", icon: UserCog },
  { id: "security", label: "Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "api", label: "API Keys", icon: Key },
];

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={cn("relative h-6 w-11 rounded-full transition-colors", value ? "bg-blue-600" : "bg-white/10")}
    >
      <div className={cn("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform", value ? "translate-x-5" : "translate-x-0")} />
    </button>
  );
}

function Field({ label, children, desc }: { label: string; children: React.ReactNode; desc?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-white/5">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 font-medium">{label}</p>
        {desc && <p className="text-xs text-slate-500 mt-0.5">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function AdminSettingsPage() {
  const [tab, setTab] = useState("branding");
  const [saving, setSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const [branding, setBranding] = useState({
    appName: "EthioForex Academy",
    tagline: "Master Forex, the right way",
    primaryColor: "#2563EB",
    accentColor: "#F59E0B",
    darkMode: true,
    maintenanceMode: false,
  });

  const [payments, setPayments] = useState({
    chapaEnabled: true,
    telebirrEnabled: true,
    cbeEnabled: true,
    stripeEnabled: false,
    price: "1000",
    currency: "ETB",
    autoApprove: false,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    emailVerification: true,
    sessionTimeout: "24",
    maxLoginAttempts: "5",
    ipWhitelist: false,
  });

  const [notifSettings, setNotifSettings] = useState({
    newUserEmail: true,
    paymentEmail: true,
    weeklyReport: true,
    systemAlerts: true,
  });

  const save = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    toast.success("Settings saved");
  };

  const MOCK_ADMINS = [
    { name: "Super Admin", email: "admin@ethioforexacademy.com", role: "Super Admin", since: "2025-10-01" },
    { name: "Abebe Girma", email: "abebe@gmail.com", role: "Content Manager", since: "2026-01-15" },
  ];

  return (
    <div className="space-y-5 max-w-[900px]">
      <div>
        <h1 className="text-2xl font-bold text-white font-['Poppins']">Settings</h1>
        <p className="text-sm text-slate-400">Configure platform, payments, security, and more</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Tab sidebar */}
        <div className="lg:w-44 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-all",
                  tab === t.id ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent",
                )}
              >
                <t.icon className="h-4 w-4 shrink-0" />
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab content */}
        <div className="flex-1 rounded-2xl bg-[#1E293B]/60 border border-white/5 p-6">
          {/* Branding */}
          {tab === "branding" && (
            <div>
              <h2 className="text-base font-semibold text-white mb-5">Platform Branding</h2>
              <Field label="App Name" desc="Displayed in the browser tab and login screen">
                <input value={branding.appName} onChange={(e) => setBranding((b) => ({ ...b, appName: e.target.value }))} className="h-9 w-48 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50" />
              </Field>
              <Field label="Tagline" desc="Short description shown on the landing page">
                <input value={branding.tagline} onChange={(e) => setBranding((b) => ({ ...b, tagline: e.target.value }))} className="h-9 w-56 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50" />
              </Field>
              <Field label="Primary Color" desc="Main brand color for buttons and accents">
                <div className="flex items-center gap-2">
                  <input type="color" value={branding.primaryColor} onChange={(e) => setBranding((b) => ({ ...b, primaryColor: e.target.value }))} className="h-9 w-12 rounded-xl cursor-pointer border-0 bg-transparent" />
                  <code className="text-xs text-slate-400">{branding.primaryColor}</code>
                </div>
              </Field>
              <Field label="Accent / Gold Color" desc="VIP badge and premium highlight color">
                <div className="flex items-center gap-2">
                  <input type="color" value={branding.accentColor} onChange={(e) => setBranding((b) => ({ ...b, accentColor: e.target.value }))} className="h-9 w-12 rounded-xl cursor-pointer border-0 bg-transparent" />
                  <code className="text-xs text-slate-400">{branding.accentColor}</code>
                </div>
              </Field>
              <Field label="Force Dark Mode" desc="Users cannot switch to light mode">
                <Toggle value={branding.darkMode} onChange={(v) => setBranding((b) => ({ ...b, darkMode: v }))} />
              </Field>
              <Field label="Maintenance Mode" desc="Show maintenance screen to all users">
                <Toggle value={branding.maintenanceMode} onChange={(v) => setBranding((b) => ({ ...b, maintenanceMode: v }))} />
              </Field>
            </div>
          )}

          {/* Payments */}
          {tab === "payments" && (
            <div>
              <h2 className="text-base font-semibold text-white mb-5">Payment Gateway Configuration</h2>
              <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 px-4 py-3 text-sm text-amber-400">
                💎 VIP Access is a <strong>one-time lifetime payment</strong> — currently set at {payments.price} {payments.currency}
              </div>
              <Field label="VIP Price" desc="One-time payment amount for lifetime access">
                <div className="flex items-center gap-2">
                  <input value={payments.price} onChange={(e) => setPayments((p) => ({ ...p, price: e.target.value }))} type="number" className="h-9 w-24 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50" />
                  <span className="text-sm text-slate-400">{payments.currency}</span>
                </div>
              </Field>
              <Field label="Chapa" desc="Accept Chapa payments">
                <Toggle value={payments.chapaEnabled} onChange={(v) => setPayments((p) => ({ ...p, chapaEnabled: v }))} />
              </Field>
              <Field label="Telebirr" desc="Accept Telebirr mobile money">
                <Toggle value={payments.telebirrEnabled} onChange={(v) => setPayments((p) => ({ ...p, telebirrEnabled: v }))} />
              </Field>
              <Field label="CBE Birr" desc="Accept Commercial Bank of Ethiopia transfers">
                <Toggle value={payments.cbeEnabled} onChange={(v) => setPayments((p) => ({ ...p, cbeEnabled: v }))} />
              </Field>
              <Field label="Stripe" desc="Accept international card payments">
                <Toggle value={payments.stripeEnabled} onChange={(v) => setPayments((p) => ({ ...p, stripeEnabled: v }))} />
              </Field>
              <Field label="Auto-approve Payments" desc="Automatically grant VIP after payment (no manual review)">
                <Toggle value={payments.autoApprove} onChange={(v) => setPayments((p) => ({ ...p, autoApprove: v }))} />
              </Field>
            </div>
          )}

          {/* Roles */}
          {tab === "roles" && (
            <div>
              <h2 className="text-base font-semibold text-white mb-5">Admin Role Management</h2>
              <div className="space-y-3 mb-5">
                {MOCK_ADMINS.map((admin) => (
                  <div key={admin.email} className="flex items-center justify-between gap-3 rounded-xl bg-white/3 border border-white/5 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-sm">
                        {admin.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm text-slate-200 font-medium">{admin.name}</p>
                        <p className="text-xs text-slate-500">{admin.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 text-[11px] font-medium text-blue-400">{admin.role}</span>
                      <button onClick={() => toast.success("Edit role")} className="text-xs text-slate-500 hover:text-slate-300">Edit</button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => toast.success("Invite admin (connect to backend)")}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 text-blue-400 text-sm font-medium transition-colors"
              >
                + Invite Admin
              </button>
            </div>
          )}

          {/* Security */}
          {tab === "security" && (
            <div>
              <h2 className="text-base font-semibold text-white mb-5">Security Settings</h2>
              <Field label="Two-Factor Authentication" desc="Require 2FA for admin accounts">
                <Toggle value={security.twoFactor} onChange={(v) => setSecurity((s) => ({ ...s, twoFactor: v }))} />
              </Field>
              <Field label="Email Verification" desc="Users must verify email to access platform">
                <Toggle value={security.emailVerification} onChange={(v) => setSecurity((s) => ({ ...s, emailVerification: v }))} />
              </Field>
              <Field label="IP Whitelist" desc="Restrict admin panel to specific IPs">
                <Toggle value={security.ipWhitelist} onChange={(v) => setSecurity((s) => ({ ...s, ipWhitelist: v }))} />
              </Field>
              <Field label="Session Timeout" desc="Hours before users are logged out">
                <input value={security.sessionTimeout} onChange={(e) => setSecurity((s) => ({ ...s, sessionTimeout: e.target.value }))} type="number" className="h-9 w-20 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50" />
              </Field>
              <Field label="Max Login Attempts" desc="Block account after N failed logins">
                <input value={security.maxLoginAttempts} onChange={(e) => setSecurity((s) => ({ ...s, maxLoginAttempts: e.target.value }))} type="number" className="h-9 w-20 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50" />
              </Field>
            </div>
          )}

          {/* Notification settings */}
          {tab === "notifications" && (
            <div>
              <h2 className="text-base font-semibold text-white mb-5">Notification Preferences</h2>
              <Field label="New User Registration Email" desc="Get emailed when a new user signs up">
                <Toggle value={notifSettings.newUserEmail} onChange={(v) => setNotifSettings((n) => ({ ...n, newUserEmail: v }))} />
              </Field>
              <Field label="Payment Request Email" desc="Get emailed on new VIP payment requests">
                <Toggle value={notifSettings.paymentEmail} onChange={(v) => setNotifSettings((n) => ({ ...n, paymentEmail: v }))} />
              </Field>
              <Field label="Weekly Summary Report" desc="Receive a weekly analytics digest">
                <Toggle value={notifSettings.weeklyReport} onChange={(v) => setNotifSettings((n) => ({ ...n, weeklyReport: v }))} />
              </Field>
              <Field label="System Alerts" desc="Critical system errors and warnings">
                <Toggle value={notifSettings.systemAlerts} onChange={(v) => setNotifSettings((n) => ({ ...n, systemAlerts: v }))} />
              </Field>
            </div>
          )}

          {/* API Keys */}
          {tab === "api" && (
            <div>
              <h2 className="text-base font-semibold text-white mb-5">API Key Management</h2>
              {[
                { label: "Supabase Anon Key", key: "sb_publishable_quUmqsLLX7o7rooxs5g7JA_mhQCJJc9", env: "VITE_SUPABASE_PUBLISHABLE_KEY" },
                { label: "Supabase URL", key: "https://veadwisqsvxablavodoh.supabase.co", env: "VITE_SUPABASE_URL" },
                { label: "Chapa Secret Key", key: "sk_test_••••••••••••••••••••••••••", env: "CHAPA_SECRET_KEY" },
                { label: "Stripe Secret Key", key: "sk_live_••••••••••••••••••••••••", env: "STRIPE_SECRET_KEY" },
              ].map((apiKey) => (
                <div key={apiKey.env} className="py-4 border-b border-white/5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm text-slate-200 font-medium">{apiKey.label}</p>
                    <code className="text-[10px] text-slate-500 bg-white/5 px-2 py-0.5 rounded">{apiKey.env}</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-9 px-3 flex items-center rounded-xl bg-[#0F172A] border border-white/10 font-mono text-xs text-slate-400 overflow-hidden">
                      {showApiKey ? apiKey.key : apiKey.key.replace(/./g, "•").slice(0, 32)}
                    </div>
                    <button onClick={() => setShowApiKey((v) => !v)} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button onClick={() => { navigator.clipboard.writeText(apiKey.key); toast.success("Copied"); }} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Save button */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={save}
              disabled={saving}
              className="flex items-center gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {saving ? <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
