import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Users, CreditCard, BookOpen, Video, Library,
  HelpCircle, BarChart2, Bell, Settings, LogOut, ChevronLeft,
  ChevronRight, Menu, Shield, Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/payments", label: "VIP Payments", icon: CreditCard },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/videos", label: "Videos", icon: Video },
  { to: "/admin/books", label: "Books & PDFs", icon: Library },
  { to: "/admin/quizzes", label: "Quizzes", icon: HelpCircle },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const stored = localStorage.getItem("admin-sidebar-collapsed");
    if (stored === "1") setCollapsed(true);
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("admin-sidebar-collapsed", next ? "1" : "0");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  const isActive = (to: string, exact?: boolean) => {
    if (exact) return pathname === to;
    return pathname.startsWith(to);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 px-4 py-5 border-b border-white/5",
        collapsed && "justify-center px-2",
      )}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg shadow-blue-600/30">
          <Shield className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-bold text-white font-['Poppins']">EthioForex Academy</div>
            <div className="text-[10px] text-amber-400 font-semibold uppercase tracking-widest">Admin Panel</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-0.5 px-2">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                active
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={cn("h-4.5 w-4.5 shrink-0", active ? "text-blue-400" : "")} style={{ width: "18px", height: "18px" }} />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.to === "/admin/payments" && (
                <span className="ml-auto flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                  2
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/5 p-3 space-y-1">
        <Link
          to="/app"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all",
            collapsed && "justify-center px-2",
          )}
          title={collapsed ? "Back to App" : undefined}
        >
          <Crown className="h-4.5 w-4.5 shrink-0 text-amber-400" style={{ width: "18px", height: "18px" }} />
          {!collapsed && <span>Back to App</span>}
        </Link>
        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all",
            collapsed && "justify-center px-2",
          )}
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" style={{ width: "18px", height: "18px" }} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0F172A] flex font-['Inter']">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col bg-[#1E293B]/80 backdrop-blur border-r border-white/5 transition-all duration-300 shrink-0",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <SidebarContent />
        <button
          onClick={toggleCollapse}
          className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-[calc(var(--sidebar-w)-12px)] z-50 hidden lg:flex h-6 w-6 items-center justify-center rounded-full bg-[#1E293B] border border-white/10 text-slate-400 hover:text-white transition-colors"
          style={{ "--sidebar-w": collapsed ? "64px" : "240px" } as React.CSSProperties}
          title="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 w-60 h-full bg-[#1E293B] border-r border-white/5">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-14 flex items-center gap-4 px-4 lg:px-6 bg-[#0F172A]/80 backdrop-blur border-b border-white/5">
          <button
            onClick={() => setMobileOpen(true)}
            title="Open menu"
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Collapse button desktop */}
          <button
            onClick={toggleCollapse}
            className="hidden lg:flex p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <div className="flex-1" />

          {/* Admin badge */}
          <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-300 font-medium">Super Admin</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
