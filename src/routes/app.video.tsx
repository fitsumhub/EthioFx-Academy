import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { useProfile } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { isDemoMode, DEMO_VIDEOS } from "@/lib/demo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Search,
  Video as VideoIcon,
  Plus,
  Trash2,
  Crown,
  X,
  Lock,
  Sparkles,
  Play,
  Radio,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/video")({
  component: VideoPage,
});

interface Resource {
  id: string;
  type: "pdf" | "video" | "note";
  title: string;
  title_am: string | null;
  description: string | null;
  description_am: string | null;
  file_url: string | null;
  file_path: string | null;
  file_size_bytes: number | null;
  thumbnail_url: string | null;
  thumbnail_path: string | null;
  is_premium: boolean;
  created_at: string;
  duration?: string;
  channel?: string;
}

function VideoPage() {
  const { t, lang } = useI18n();
  const { isAdmin } = useIsAdmin();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const isPremiumUser = !!profile?.is_premium || isAdmin;
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openVideo, setOpenVideo] = useState<Resource | null>(null);
  const [locked, setLocked] = useState<Resource | null>(null);

  useEffect(() => {
    if (isDemoMode()) {
      setResources(DEMO_VIDEOS as Resource[]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("library_resources")
        .select("*")
        .eq("type", "video")
        .order("created_at", { ascending: false });
      setResources((data as Resource[] | null) ?? []);
      setLoading(false);
    })();
  }, []);

  const titleOf = (r: Resource) => (lang === "am" && r.title_am ? r.title_am : r.title);
  const descOf = (r: Resource) =>
    lang === "am" && r.description_am ? r.description_am : r.description;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return resources;
    return resources.filter((r) =>
      [r.title, r.title_am, r.description, r.description_am]
        .filter(Boolean)
        .some((s) => s!.toLowerCase().includes(q)),
    );
  }, [resources, search]);

  const handleDelete = async (r: Resource, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t("library.deleteConfirm"))) return;
    const paths = [r.file_path, r.thumbnail_path].filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from("library").remove(paths);
    const { error } = await supabase.from("library_resources").delete().eq("id", r.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setResources((s) => s.filter((x) => x.id !== r.id));
  };

  const tryOpen = (r: Resource) => {
    if (r.is_premium && !isPremiumUser) {
      setLocked(r);
      return;
    }
    if (r.file_url) setOpenVideo(r);
  };

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <AppShell title={t("nav.video")}>
      <section className="relative px-5 pt-2 pb-5 overflow-hidden">
        <div className="absolute -top-12 -right-10 h-44 w-44 rounded-full bg-accent/25 blur-3xl" />
        <div className="absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative">
          <div className="text-[11px] uppercase tracking-[0.2em] text-accent font-bold">
            {t("nav.video")}
          </div>
          <h1 className="text-3xl font-extrabold mt-1">Video Tutorials</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Live webinars, lessons & strategy walkthroughs.
          </p>

          <div className="mt-4 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("library.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 rounded-2xl glass border-white/10"
            />
          </div>

          {isAdmin && (
            <Button
              asChild
              size="sm"
              className="h-9 mt-3 gradient-primary text-primary-foreground border-0"
            >
              <Link to="/app/library/upload">
                <Plus className="h-4 w-4" />
                {t("library.upload")}
              </Link>
            </Button>
          )}
        </div>
      </section>

      <div className="px-5 pb-6 space-y-5">
        {/* Live badge strip */}
        <div className="rounded-2xl glass p-3 flex items-center gap-3">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl gradient-accent text-accent-foreground">
            <Radio className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-destructive animate-pulse-glow" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-accent font-bold">
              Live webinar
            </div>
            <div className="text-sm font-semibold">Next session: Friday 8 PM EAT</div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl glass aspect-video animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-14">
            {t("library.empty")}
          </div>
        ) : (
          <>
            {/* Featured */}
            {featured && (
              <FeaturedCard
                r={featured}
                onOpen={tryOpen}
                isPremiumUser={isPremiumUser}
                isAdmin={isAdmin}
                onDelete={handleDelete}
                titleOf={titleOf}
                descOf={descOf}
                t={t}
              />
            )}

            {rest.length > 0 && (
              <div>
                <h2 className="text-sm font-bold mb-3 uppercase tracking-wider text-muted-foreground">
                  Continue watching
                </h2>
                <div className="space-y-3">
                  {rest.map((r) => (
                    <VideoRow
                      key={r.id}
                      r={r}
                      onOpen={tryOpen}
                      isPremiumUser={isPremiumUser}
                      isAdmin={isAdmin}
                      onDelete={handleDelete}
                      titleOf={titleOf}
                      descOf={descOf}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Video player */}
      <Dialog open={!!openVideo} onOpenChange={(o) => !o && setOpenVideo(null)}>
        <DialogContent className="max-w-3xl w-[95vw] p-0 gap-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-card">
            <DialogTitle className="text-sm font-semibold truncate flex-1">
              {openVideo ? titleOf(openVideo) : ""}
            </DialogTitle>
            <button onClick={() => setOpenVideo(null)} title="Close" className="p-2 rounded-md hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          </div>
          {openVideo?.file_url &&
            (openVideo.file_url.includes("youtube.com/embed") ? (
              <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
                <iframe
                  src={openVideo.file_url}
                  title={titleOf(openVideo)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full bg-black border-0"
                />
              </div>
            ) : (
              <video
                src={openVideo.file_url}
                poster={openVideo.thumbnail_url ?? undefined}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[70vh] bg-black"
              />
            ))}
          {openVideo && descOf(openVideo) && (
            <div className="p-4 text-sm text-muted-foreground border-t border-border">
              {openVideo.channel && (
                <p className="text-xs font-semibold text-primary mb-1">{openVideo.channel}</p>
              )}
              {descOf(openVideo)}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Premium upsell */}
      <Dialog open={!!locked} onOpenChange={(o) => !o && setLocked(null)}>
        <DialogContent className="max-w-sm w-[92vw] p-0 overflow-hidden gap-0">
          <div className="relative gradient-hero text-primary-foreground p-6 pb-8">
            <div className="relative flex flex-col items-center text-center gap-3">
              <div className="rounded-2xl glass-strong p-3">
                <Lock className="h-7 w-7" />
              </div>
              <DialogHeader className="space-y-1.5">
                <DialogTitle className="text-xl font-bold">{t("library.locked.title")}</DialogTitle>
                <DialogDescription className="text-primary-foreground/85 text-sm">
                  {t("library.locked.reason")}
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>
          <div className="p-5 space-y-3 bg-card">
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2">
                <Sparkles className="h-4 w-4 text-accent mt-0.5" />
                <span>{t("premium.f1")}</span>
              </li>
              <li className="flex gap-2">
                <Sparkles className="h-4 w-4 text-accent mt-0.5" />
                <span>{t("premium.f2")}</span>
              </li>
              <li className="flex gap-2">
                <Sparkles className="h-4 w-4 text-accent mt-0.5" />
                <span>{t("premium.f3")}</span>
              </li>
            </ul>
            <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
              <Button
                size="lg"
                className="w-full h-12 gradient-accent text-accent-foreground border-0 font-semibold"
                onClick={() => {
                  setLocked(null);
                  navigate({ to: "/app/premium" });
                }}
              >
                <Crown className="h-4 w-4" />
                {t("library.locked.cta")}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setLocked(null)}>
                {t("library.locked.later")}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

interface CardProps {
  r: Resource;
  onOpen: (r: Resource) => void;
  isPremiumUser: boolean;
  isAdmin: boolean;
  onDelete: (r: Resource, e: React.MouseEvent) => void;
  titleOf: (r: Resource) => string;
  descOf: (r: Resource) => string | null;
  t: (k: any) => string;
}

function FeaturedCard({
  r,
  onOpen,
  isPremiumUser,
  isAdmin,
  onDelete,
  titleOf,
  descOf,
  t,
}: CardProps) {
  const isLocked = r.is_premium && !isPremiumUser;
  return (
    <button
      type="button"
      onClick={() => onOpen(r)}
      className="block w-full text-left rounded-3xl glass overflow-hidden hover:border-primary/40 transition-all active:scale-[0.99] animate-float-up"
    >
      <div className="relative aspect-video bg-black overflow-hidden">
        {r.thumbnail_url ? (
          <img
            src={r.thumbnail_url}
            alt={titleOf(r)}
            className={`h-full w-full object-cover ${isLocked ? "blur-sm" : ""}`}
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-primary/30 to-accent/20">
            <VideoIcon className="h-14 w-14 text-primary-foreground/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full gradient-primary text-primary-foreground p-4 shadow-glow animate-pulse-glow">
            {isLocked ? <Lock className="h-6 w-6" /> : <Play className="h-6 w-6 fill-current" />}
          </div>
        </div>
        {r.is_premium && (
          <div className="absolute top-3 right-3 gradient-accent text-accent-foreground px-2.5 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 shadow-glow">
            <Crown className="h-3 w-3" /> {t("library.locked.badge")}
          </div>
        )}
        {isAdmin && (
          <button
            onClick={(e) => onDelete(r, e)}
            title="Delete"
            className="absolute top-3 left-3 rounded-full bg-destructive text-destructive-foreground p-1.5"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="text-[10px] uppercase tracking-wider text-accent font-bold">Featured</div>
          <div className="text-lg font-bold text-white leading-tight mt-0.5">{titleOf(r)}</div>
          {descOf(r) && <div className="text-xs text-white/75 mt-1 line-clamp-2">{descOf(r)}</div>}
          <div className="flex items-center gap-3 mt-2">
            {r.channel && <span className="text-[10px] text-white/60">{r.channel}</span>}
            {r.duration && (
              <span className="text-[10px] bg-black/50 backdrop-blur text-white px-2 py-0.5 rounded-full">
                {r.duration}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

function VideoRow({ r, onOpen, isPremiumUser, isAdmin, onDelete, titleOf, descOf, t }: CardProps) {
  const isLocked = r.is_premium && !isPremiumUser;
  return (
    <button
      type="button"
      onClick={() => onOpen(r)}
      className="group w-full text-left rounded-2xl glass overflow-hidden hover:border-primary/40 transition-all active:scale-[0.99] flex gap-3 p-2"
    >
      <div className="relative aspect-video w-32 shrink-0 rounded-xl overflow-hidden bg-black">
        {r.thumbnail_url ? (
          <img
            src={r.thumbnail_url}
            alt={titleOf(r)}
            className={`h-full w-full object-cover ${isLocked ? "blur-sm" : ""}`}
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-primary/30 to-accent/15">
            <VideoIcon className="h-6 w-6 text-primary-foreground/70" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-black/55 backdrop-blur text-white p-1.5 group-hover:scale-110 transition-transform">
            {isLocked ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
          </div>
        </div>
        {r.is_premium && (
          <div className="absolute top-1 right-1 rounded-full gradient-accent text-accent-foreground p-0.5">
            <Crown className="h-2.5 w-2.5" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0 py-1">
        <div className="text-sm font-semibold leading-snug line-clamp-2">{titleOf(r)}</div>
        {descOf(r) && (
          <div className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{descOf(r)}</div>
        )}
        <div className="flex items-center gap-2 mt-1.5">
          {r.channel && <span className="text-[10px] text-primary font-medium">{r.channel}</span>}
          {r.duration && (
            <span className="text-[10px] bg-secondary text-muted-foreground px-1.5 py-0.5 rounded-full">
              {r.duration}
            </span>
          )}
        </div>
      </div>
      {isAdmin && (
        <button
          onClick={(e) => onDelete(r, e)}
          title="Delete"
          className="self-start text-destructive p-1.5 rounded-md hover:bg-destructive/10"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </button>
  );
}
