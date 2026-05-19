import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Search, Crown, Filter, Shield, Ban, UserCheck, Eye, ChevronUp, ChevronDown, X } from "lucide-react";
import { MOCK_USERS } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsersPage,
});

type User = (typeof MOCK_USERS)[number] & { type: "VIP" | "Free" };

function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "VIP" | "Free">("all");
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" }>({ key: "joined", dir: "desc" });
  const [selected, setSelected] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS as User[]);

  const filtered = useMemo(() => {
    let list = [...users];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (filter !== "all") list = list.filter((u) => u.type === filter);
    list.sort((a: any, b: any) => {
      const av = a[sort.key] ?? "";
      const bv = b[sort.key] ?? "";
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [users, search, filter, sort]);

  const toggleSort = (key: string) => {
    setSort((s) => s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" });
  };

  const SortIcon = ({ col }: { col: string }) => sort.key === col
    ? sort.dir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
    : <div className="h-3 w-3" />;

  const promoteVip = (id: string) => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, type: "VIP" } : u));
    toast.success("User promoted to VIP");
    setSelected(null);
  };

  const toggleSuspend = (id: string) => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: u.status === "suspended" ? "active" : "suspended" } : u));
    toast.success("User status updated");
    setSelected(null);
  };

  const vipCount = users.filter((u) => u.type === "VIP").length;
  const freeCount = users.filter((u) => u.type === "Free").length;
  const suspendedCount = users.filter((u) => u.status === "suspended").length;

  return (
    <div className="space-y-5 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Poppins']">User Management</h1>
          <p className="text-sm text-slate-400">Manage, filter, and control all platform users</p>
        </div>
        <div className="flex gap-2">
          <StatPill label="Total" value={users.length} color="text-blue-400" />
          <StatPill label="VIP" value={vipCount} color="text-amber-400" />
          <StatPill label="Free" value={freeCount} color="text-slate-400" />
          <StatPill label="Suspended" value={suspendedCount} color="text-red-400" />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#1E293B] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-[#1E293B] border border-white/10 p-1">
          {(["all", "VIP", "Free"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                filter === f ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200",
              )}
            >
              {f === "all" ? "All Users" : f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Filter className="h-3.5 w-3.5" />
          {filtered.length} shown
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {[
                  { key: "name", label: "Name" },
                  { key: "email", label: "Email" },
                  { key: "type", label: "Type" },
                  { key: "joined", label: "Joined" },
                  { key: "lastActive", label: "Last Active" },
                  { key: "xp", label: "XP" },
                  { key: "_actions", label: "Actions" },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.key !== "_actions" && toggleSort(col.key)}
                    className={cn(
                      "px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap",
                      col.key !== "_actions" && "cursor-pointer hover:text-slate-200",
                    )}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      {col.key !== "_actions" && <SortIcon col={col.key} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  className={cn(
                    "hover:bg-white/3 transition-colors",
                    user.status === "suspended" && "opacity-60",
                  )}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600/40 to-blue-600/20 flex items-center justify-center text-blue-300 text-xs font-bold shrink-0">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-slate-200 font-medium">{user.name}</div>
                        {user.status === "suspended" && (
                          <span className="text-[10px] text-red-400 font-medium">Suspended</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{user.email}</td>
                  <td className="px-4 py-3">
                    {user.type === "VIP" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-400">
                        <Crown className="h-3 w-3" /> VIP
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-500/10 border border-slate-500/20 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                        Free
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{user.joined}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{user.lastActive}</td>
                  <td className="px-4 py-3">
                    <span className="text-blue-400 font-semibold text-xs">{user.xp.toLocaleString()} XP</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelected(user)}
                      className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl p-6">
            <button onClick={() => setSelected(null)} title="Close" className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-600/40 to-blue-600/20 flex items-center justify-center text-blue-300 text-xl font-bold">
                {selected.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">{selected.name}</h2>
                <p className="text-sm text-slate-400">{selected.email}</p>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              {[
                { label: "Account Type", value: selected.type },
                { label: "Status", value: selected.status },
                { label: "Joined", value: selected.joined },
                { label: "Last Active", value: selected.lastActive },
                { label: "XP Points", value: `${selected.xp.toLocaleString()} XP` },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center text-sm py-2 border-b border-white/5">
                  <span className="text-slate-400">{row.label}</span>
                  <span className="text-slate-200 font-medium">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setSelected(null)}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-3 text-xs text-slate-400 hover:text-slate-200 transition-all"
              >
                <Eye className="h-4 w-4" /> View Profile
              </button>
              {selected.type !== "VIP" && (
                <button
                  onClick={() => promoteVip(selected.id)}
                  className="flex flex-col items-center gap-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 px-3 py-3 text-xs text-amber-400 transition-all"
                >
                  <Crown className="h-4 w-4" /> Make VIP
                </button>
              )}
              <button
                onClick={() => toggleSuspend(selected.id)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs transition-all",
                  selected.status === "suspended"
                    ? "bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/20 text-emerald-400"
                    : "bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-400",
                )}
              >
                {selected.status === "suspended" ? (
                  <><UserCheck className="h-4 w-4" /> Unsuspend</>
                ) : (
                  <><Ban className="h-4 w-4" /> Suspend</>
                )}
              </button>
              <button
                onClick={() => { toast.success("Admin role granted"); setSelected(null); }}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 px-3 py-3 text-xs text-blue-400 transition-all"
              >
                <Shield className="h-4 w-4" /> Make Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl bg-[#1E293B] border border-white/5 px-3 py-1.5 text-center min-w-[60px]">
      <div className={`text-base font-bold ${color}`}>{value}</div>
      <div className="text-[10px] text-slate-500">{label}</div>
    </div>
  );
}
