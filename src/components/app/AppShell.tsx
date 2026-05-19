import { type ReactNode } from "react";
import { AppDrawer } from "./AppDrawer";
import { BottomNav } from "./BottomNav";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  children: ReactNode;
  title?: string;
  hideHeader?: boolean;
  hideNav?: boolean;
  headerVariant?: "light" | "primary";
}

export function AppShell({ children, title, hideHeader, hideNav, headerVariant = "light" }: AppShellProps) {
  const isPrimary = headerVariant === "primary";
  return (
    <div className="app-shell flex flex-col">
      {!hideHeader && (
        <header
          className={`sticky top-0 z-20 flex items-center justify-between px-3 py-3 ${
            isPrimary ? "gradient-hero text-primary-foreground" : "bg-background/95 backdrop-blur-lg border-b border-border"
          }`}
          style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
        >
          <AppDrawer />
          {title && <h1 className="text-base font-semibold">{title}</h1>}
          <Button variant="ghost" size="icon" className={isPrimary ? "text-primary-foreground" : "text-foreground"}>
            <Bell className="h-5 w-5" />
          </Button>
        </header>
      )}
      <main className={`flex-1 overflow-y-auto ${hideNav ? "" : "pb-28"}`}>{children}</main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
