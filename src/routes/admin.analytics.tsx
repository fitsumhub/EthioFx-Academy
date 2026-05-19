import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { TrendingUp, Users, Crown, BarChart2, Eye } from "lucide-react";
import { USER_GROWTH_DATA, REVENUE_DATA, DAILY_ACTIVE_DATA, ENGAGEMENT_DATA, ADMIN_STATS } from "@/lib/admin-data";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalyticsPage,
});

const PIE_COLORS = ["#2563EB", "#F59E0B", "#10B981", "#8B5CF6"];

const CONVERSION_DATA = [
  { month: "Nov", rate: 11.0 },
  { month: "Dec", rate: 12.6 },
  { month: "Jan", rate: 13.2 },
  { month: "Feb", rate: 13.5 },
  { month: "Mar", rate: 13.7 },
  { month: "Apr", rate: 13.8 },
  { month: "May", rate: 13.4 },
];

const WATCH_TIME_DATA = [
  { day: "Mon", minutes: 1840 },
  { day: "Tue", minutes: 2200 },
  { day: "Wed", minutes: 2650 },
  { day: "Thu", minutes: 3100 },
  { day: "Fri", minutes: 3400 },
  { day: "Sat", minutes: 2900 },
  { day: "Sun", minutes: 2100 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E293B] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

const RANGES = ["7 days", "30 days", "All time"] as const;

function AdminAnalyticsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("30 days");

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Poppins']">Analytics</h1>
          <p className="text-sm text-slate-400">Platform metrics, growth, and engagement insights</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-[#1E293B] border border-white/10 p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${range === r ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "User Growth Rate", value: "+14.2%", sub: "vs last month", icon: TrendingUp, color: "text-blue-400", bg: "from-blue-600/20 to-blue-600/5", border: "border-blue-500/20" },
          { label: "VIP Conversion", value: "13.4%", sub: "free → paid", icon: Crown, color: "text-amber-400", bg: "from-amber-600/20 to-amber-600/5", border: "border-amber-500/20" },
          { label: "Avg Daily Users", value: "265", sub: "unique visitors", icon: Users, color: "text-emerald-400", bg: "from-emerald-600/20 to-emerald-600/5", border: "border-emerald-500/20" },
          { label: "Video Watch Time", value: "18.4K min", sub: "this week", icon: Eye, color: "text-violet-400", bg: "from-violet-600/20 to-violet-600/5", border: "border-violet-500/20" },
        ].map((card) => (
          <div key={card.label} className={`rounded-2xl border ${card.border} bg-gradient-to-br ${card.bg} p-4`}>
            <card.icon className={`h-5 w-5 ${card.color} mb-3`} />
            <div className="text-2xl font-bold text-white font-['Poppins']">{card.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{card.label}</div>
            <div className="text-[10px] text-slate-500 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* User growth */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-1">User Growth</h2>
          <p className="text-xs text-slate-500 mb-4">Cumulative total & VIP members over time</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={USER_GROWTH_DATA}>
              <defs>
                <linearGradient id="gu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px", color: "#94A3B8" }} />
              <Area type="monotone" dataKey="users" stroke="#2563EB" fill="url(#gu)" strokeWidth={2} name="Total Users" dot={false} />
              <Area type="monotone" dataKey="vip" stroke="#F59E0B" fill="url(#gv)" strokeWidth={2} name="VIP" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-1">VIP Revenue</h2>
          <p className="text-xs text-slate-500 mb-4">Cumulative revenue at 1,000 ETB/member</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue (ETB)" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* VIP conversion rate */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-1">VIP Conversion Rate</h2>
          <p className="text-xs text-slate-500 mb-4">Monthly Free→VIP %</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={CONVERSION_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[10, 15]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="rate" stroke="#F59E0B" strokeWidth={2.5} dot={{ fill: "#F59E0B", r: 4 }} name="Conversion %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Watch time */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-1">Video Watch Time</h2>
          <p className="text-xs text-slate-500 mb-4">Total minutes watched daily</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WATCH_TIME_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="minutes" name="Minutes" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Content engagement pie */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-1">Content Engagement</h2>
          <p className="text-xs text-slate-500 mb-4">Distribution by content type</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={ENGAGEMENT_DATA} cx="50%" cy="50%" outerRadius={60} paddingAngle={3} dataKey="value">
                {ENGAGEMENT_DATA.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {ENGAGEMENT_DATA.map((item, i) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs">
                <div className="h-2 w-2 rounded-full shrink-0" style={{ background: PIE_COLORS[i] }} />
                <span className="text-slate-400 truncate">{item.name}</span>
                <span className="text-slate-200 font-medium ml-auto">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily active users */}
      <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
        <h2 className="text-sm font-semibold text-white mb-1">Daily Active Users — This Week</h2>
        <p className="text-xs text-slate-500 mb-4">Unique users who accessed the platform</p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={DAILY_ACTIVE_DATA}>
            <defs>
              <linearGradient id="gd" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
            <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="users" stroke="#10B981" fill="url(#gd)" strokeWidth={2.5} name="Active Users" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
