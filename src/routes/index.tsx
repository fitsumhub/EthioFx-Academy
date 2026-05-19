import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { enableDemo } from "@/lib/demo";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";
import {
  TrendingUp, BookOpen, Radio, Library, PlayCircle, Crown,
  ShieldCheck, Zap, Star,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const FEATURES = [
  { icon: BookOpen, label: "Structured Courses", desc: "From beginner to advanced strategies" },
  { icon: Radio, label: "Live Signals", desc: "Real-time EUR/USD, XAU/USD & more" },
  { icon: Library, label: "Book Library", desc: "50+ Forex PDFs & guides" },
  { icon: PlayCircle, label: "Video Lessons", desc: "Watch & learn at your own pace" },
];

function Landing() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // If already logged in, go straight to app
  useEffect(() => {
    if (!loading && user) navigate({ to: "/app" });
  }, [user, loading, navigate]);

  const handleDemo = () => {
    enableDemo();
    navigate({ to: "/app" });
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-accent/8 blur-3xl pointer-events-none" />

      <div className="relative flex-1 flex flex-col items-center justify-center px-5 py-16 text-center max-w-lg mx-auto w-full">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent mb-6">
          <Star className="h-3 w-3 fill-current" />
          Ethiopia's #1 Forex Education Platform
        </div>

        {/* Logo */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/60 shadow-glow mb-5">
          <TrendingUp className="h-8 w-8 text-primary-foreground" />
        </div>

        <h1 className="text-4xl font-extrabold font-['Poppins'] leading-tight">
          EthioForex Academy
        </h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          Master Forex trading with structured lessons, live signals,
          and real strategies — all in one premium app.
        </p>

        {/* Features grid */}
        <div className="grid grid-cols-2 gap-3 mt-8 w-full">
          {FEATURES.map((f) => (
            <div key={f.label} className="rounded-2xl border border-border bg-card/60 p-3 text-left">
              <f.icon className="h-5 w-5 text-primary mb-2" />
              <p className="text-xs font-semibold text-foreground">{f.label}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col gap-3 mt-8 w-full">
          <button
            onClick={() => navigate({ to: "/signup" })}
            className="w-full h-13 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm transition-all active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <Crown className="h-4 w-4" />
            Get Started Free
          </button>

          <button
            onClick={() => navigate({ to: "/login" })}
            className="w-full h-12 rounded-2xl border border-border bg-card hover:bg-muted text-foreground font-semibold text-sm transition-all"
          >
            Sign In
          </button>

          <button
            onClick={handleDemo}
            className="w-full flex items-center gap-3 rounded-2xl border border-accent/30 bg-accent/8 px-4 py-3 text-left transition-all hover:bg-accent/12 active:scale-[0.99]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent/20">
              <PlayCircle className="h-4 w-4 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-accent">Try Demo — No Signup</p>
              <p className="text-xs text-muted-foreground">Explore the full app instantly</p>
            </div>
            <span className="text-accent">→</span>
          </button>
        </div>

        {/* Trust */}
        <div className="flex items-center justify-center gap-6 mt-8">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Secure & private
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-accent" />
            1,847 active traders
          </div>
        </div>
      </div>
    </div>
  );
}
