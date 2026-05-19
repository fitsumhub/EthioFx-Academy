import { createFileRoute, Link } from "@tanstack/react-router";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  Users, Crown, TrendingUp, DollarSign, BookOpen, Eye,
  ArrowUpRight, Activity, Clock,
} from "lucide-react";
import {
  ADMIN_STATS, USER_GROWTH_DATA, REVENUE_DATA,
  DAILY_ACTIVE_DATA, ENGAGEMENT_DATA, ACTIVITY_FEED,
} from "@/lib/admin-data";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const PIE_COLORS = ["#2563EB", "#F59E0B", "#10B981", "#8B5CF6"];

const KPI_CARDS = [
  {
    label: "Total Users",
    value: ADMIN_STATS.totalUsers.toLocaleString(),
    icon: Users,
    color: "from-blue-600/20 to-blue-600/5",
    iconColor: "text-blue-400",
    border: "border-blue-500/20",
    change: "+12% this month",
    up: true,
  },
  {
    label: "Active Today",
    value: ADMIN_STATS.activeToday.toLocaleString(),
    icon: Activity,
    color: "from-emerald-600/20 to-emerald-600/5",
    iconColor: "text-emerald-400",
    border: "border-emerald-500/20",
    change: "+8% vs yesterday",
    up: true,
  },
  {
    label: "VIP Members",
    value: ADMIN_STATS.vipUsers.toLocaleString(),
    icon: Crown,
    color: "from-amber-600/20 to-amber-600/5",
    iconColor: "text-amber-400",
    border: "border-amber-500/20",
    change: "+6 this week",
    up: true,
  },
  {
    label: "Total Revenue",
    value: `${(ADMIN_STATS.totalRevenue / 1000).toFixed(0)}K ETB`,
    icon: DollarSign,
    color: "from-violet-600/20 to-violet-600/5",
    iconColor: "text-violet-400",
    border: "border-violet-500/20",
    change: "+24K this month",
    up: true,
  },
  {
    label: "Total Courses",
    value: ADMIN_STATS.totalCourses.toString(),
    icon: BookOpen,
    color: "from-pink-600/20 to-pink-600/5",
    iconColor: "text-pink-400",
    border: "border-pink-500/20",
    change: "2 added this month",
    up: true,
  },
  {
    label: "Video Views",
    value: `${(ADMIN_STATS.totalVideoViews / 1000).toFixed(1)}K`,
    icon: Eye,
    color: "from-cyan-600/20 to-cyan-600/5",
    iconColor: "text-cyan-400",
    border: "border-cyan-500/20",
    change: "+15% this week",
    up: true,
  },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E293B] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {typeof p.value === "number" && p.value > 999
            ? `${(p.value / 1000).toFixed(0)}K`
            : p.value}
        </p>
      ))}
    </div>
  );
};

function AdminDashboard() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-white font-['Poppins']">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-0.5">Welcome back, Super Admin · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {KPI_CARDS.map((card) => (
          <div
            key={card.label}
            className={`relative rounded-2xl border ${card.border} bg-gradient-to-br ${card.color} backdrop-blur p-4 overflow-hidden`}
          >
            <div className={`inline-flex p-2 rounded-xl bg-white/5 mb-3`}>
              <card.icon className={`h-4 w-4 ${card.iconColor}`} />
            </div>
            <div className="text-2xl font-bold text-white font-['Poppins']">{card.value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{card.label}</div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
              <ArrowUpRight className="h-3 w-3" />
              {card.change}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* User growth */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">User Growth</h2>
              <p className="text-xs text-slate-500">Total vs VIP members</p>
            </div>
            <TrendingUp className="h-4 w-4 text-blue-400" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={USER_GROWTH_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px", color: "#94A3B8" }} />
              <Line type="monotone" dataKey="users" stroke="#2563EB" strokeWidth={2.5} dot={false} name="Total Users" />
              <Line type="monotone" dataKey="vip" stroke="#F59E0B" strokeWidth={2.5} dot={false} name="VIP Members" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue chart */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">VIP Revenue</h2>
              <p className="text-xs text-slate-500">Cumulative ETB collected</p>
            </div>
            <DollarSign className="h-4 w-4 text-amber-400" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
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

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Daily active users */}
        <div className="lg:col-span-2 rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Daily Active Users</h2>
              <p className="text-xs text-slate-500">This week</p>
            </div>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={DAILY_ACTIVE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="users" name="Active Users" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Engagement pie */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-white">Content Engagement</h2>
            <p className="text-xs text-slate-500">Distribution by type</p>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={ENGAGEMENT_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {ENGAGEMENT_DATA.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {ENGAGEMENT_DATA.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-slate-400">{item.name}</span>
                </div>
                <span className="text-slate-200 font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Activity feed */}
        <div className="lg:col-span-2 rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {ACTIVITY_FEED.map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-xl bg-white/5 flex items-center justify-center text-base">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300 leading-relaxed">{item.message}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3 text-slate-500" />
                    <span className="text-[10px] text-slate-500">{item.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: "Review Payments", to: "/admin/payments", color: "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20" },
              { label: "Manage Users", to: "/admin/users", color: "bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20" },
              { label: "Add Course", to: "/admin/courses", color: "bg-violet-500/10 text-violet-400 border-violet-500/20 hover:bg-violet-500/20" },
              { label: "Upload Video", to: "/admin/videos", color: "bg-pink-500/10 text-pink-400 border-pink-500/20 hover:bg-pink-500/20" },
              { label: "View Analytics", to: "/admin/analytics", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20" },
              { label: "Send Notification", to: "/admin/notifications", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20" },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={`block w-full rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${action.color}`}
              >
                {action.label} →
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
