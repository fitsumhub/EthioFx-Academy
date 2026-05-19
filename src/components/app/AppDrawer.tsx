import { Link } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, Home, GraduationCap, BookMarked, Activity, Award, Crown, Settings, LogOut, Globe, ShieldCheck } from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { useState } from "react";

const items = [
  { to: "/app", icon: Home, key: "nav.home" as const },
  { to: "/app/learn", icon: GraduationCap, key: "nav.learn" as const },
  { to: "/app/library", icon: BookMarked, key: "nav.library" as const },
  { to: "/app/signals", icon: Activity, key: "nav.signals" as const },
  { to: "/app/certificates", icon: Award, key: "nav.certificates" as const },
  { to: "/app/premium", icon: Crown, key: "nav.premium" as const },
  { to: "/app/settings", icon: Settings, key: "nav.settings" as const },
];

export function AppDrawer() {
  const { t, lang, setLang } = useI18n();
  const { signOut, user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const [open, setOpen] = useState(false);
  const navItems = isAdmin
    ? [...items, { to: "/app/admin/payments", icon: ShieldCheck, key: "nav.admin" as const }]
    : items;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="text-foreground">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px] p-0 bg-sidebar text-sidebar-foreground border-sidebar-border">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle className="text-sidebar-foreground text-left">
            <div className="text-xs uppercase tracking-wider opacity-70">{t("app.name")}</div>
            <div className="mt-2 text-lg font-semibold truncate">{user?.email ?? ""}</div>
          </SheetTitle>
        </SheetHeader>

        <nav className="px-3">
          <ul className="space-y-1">
            {navItems.map(({ to, icon: Icon, key }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent transition-colors"
                >
                  <Icon className="h-4 w-4" />
                  <span>{t(key)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2 px-2">
            <Globe className="h-4 w-4 opacity-70" />
            <div className="flex gap-1">
              {(["en", "am"] as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    lang === l ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold" : "hover:bg-sidebar-accent"
                  }`}
                >
                  {l === "en" ? "English" : "አማርኛ"}
                </button>
              ))}
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={() => { setOpen(false); signOut(); }}
          >
            <LogOut className="h-4 w-4 mr-2" />
            {t("nav.logout")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
