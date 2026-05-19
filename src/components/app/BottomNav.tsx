import { Link, useRouterState } from "@tanstack/react-router";
import { Home, GraduationCap, BookOpen, PlayCircle, User } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/app", icon: Home, key: "nav.home" as const, exact: true },
  { to: "/app/learn", icon: GraduationCap, key: "nav.learn" as const },
  { to: "/app/book", icon: BookOpen, key: "nav.book" as const },
  { to: "/app/video", icon: PlayCircle, key: "nav.video" as const },
  { to: "/app/profile", icon: User, key: "nav.profile" as const },
];

export function BottomNav() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <nav
      className="pointer-events-none fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 px-4"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      aria-label="Primary"
    >
      <div className="pointer-events-auto glass-strong rounded-[28px] shadow-float px-2 py-2">
        <ul className="grid grid-cols-5">
          {tabs.map(({ to, icon: Icon, key, exact }) => {
            const active = exact
              ? pathname === to
              : pathname === to || pathname.startsWith(to + "/");
            return (
              <li key={to} className="flex justify-center">
                <Link
                  to={to}
                  className={cn(
                    "group relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 transition-all duration-300",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-300",
                      active
                        ? "gradient-primary shadow-elegant scale-110"
                        : "bg-transparent group-active:scale-95"
                    )}
                  >
                    <Icon
                      className={cn("transition-all", active ? "h-5 w-5" : "h-[18px] w-[18px]")}
                      strokeWidth={active ? 2.4 : 2}
                    />
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-medium leading-none transition-all",
                      active ? "text-foreground font-semibold" : "opacity-80"
                    )}
                  >
                    {t(key)}
                  </span>
                  {active && (
                    <span className="absolute -top-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent shadow-glow" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
