import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { useProfile } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { isDemoMode, DEMO_BOOKS } from "@/lib/demo";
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
  FileText,
  Plus,
  Trash2,
  Crown,
  X,
  Lock,
  Sparkles,
  Bookmark,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/book")({
  component: BookPage,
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
  mime_type: string | null;
  thumbnail_url: string | null;
  thumbnail_path: string | null;
  is_premium: boolean;
  created_at: string;
  author?: string;
  pages?: number;
  level?: string;
}

function formatSize(bytes: number | null) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function BookPage() {
  const { t, lang } = useI18n();
  const { isAdmin } = useIsAdmin();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const isPremiumUser = !!profile?.is_premium || isAdmin;
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openPdf, setOpenPdf] = useState<Resource | null>(null);
  const [pdfViewerUrl, setPdfViewerUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [locked, setLocked] = useState<Resource | null>(null);

  useEffect(() => {
    if (isDemoMode()) {
      setResources(DEMO_BOOKS as Resource[]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("library_resources")
        .select("*")
        .eq("type", "pdf")
        .order("created_at", { ascending: false });
      setResources((data as Resource[] | null) ?? []);
      setLoading(false);
    })();
  }, []);

  const titleOf = (r: Resource) => (lang === "am" && r.title_am ? r.title_am : r.title);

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

  const tryOpen = async (r: Resource) => {
    if (r.is_premium && !isPremiumUser) {
      setLocked(r);
      return;
    }
    setOpenPdf(r);
    setPdfViewerUrl(null);
    setPdfLoading(true);

    if (isDemoMode() || !r.file_path) {
      if (r.file_url) {
        // Local/relative URLs (e.g. /forex-amharic-guide.pdf) are served directly;
        // external URLs are proxied through Google Docs Viewer.
        if (r.file_url.startsWith("/") || r.file_url.startsWith("blob:")) {
          setPdfViewerUrl(r.file_url);
        } else {
          const encoded = encodeURIComponent(r.file_url);
          setPdfViewerUrl(
            `https://docs.google.com/viewer?url=${encoded}&embedded=true`,
          );
        }
      }
      setPdfLoading(false);
      return;
    }

    // Production: generate a short-lived signed URL (10 min) — never expose direct path
    const { data, error } = await supabase.storage
      .from("library")
      .createSignedUrl(r.file_path, 600);

    if (error || !data?.signedUrl) {
      toast.error("Could not load PDF. Please try again.");
      setPdfLoading(false);
      return;
    }

    // Wrap in Google Docs Viewer so toolbar/download is fully hidden
    const encoded = encodeURIComponent(data.signedUrl);
    setPdfViewerUrl(
      `https://docs.google.com/viewer?url=${encoded}&embedded=true`,
    );
    setPdfLoading(false);
  };

  const closeViewer = () => {
    setOpenPdf(null);
    setPdfViewerUrl(null);
    setPdfLoading(false);
  };

  return (
    <AppShell title={t("nav.book")}>
      {/* Hero */}
      <section className="relative px-5 pt-2 pb-6 overflow-hidden">
        <div className="absolute -top-12 -right-10 h-44 w-44 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative">
          <div className="text-[11px] uppercase tracking-[0.2em] text-accent font-bold">
            {t("nav.book")}
          </div>
          <h1 className="text-3xl font-extrabold mt-1">Forex eBook Library</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Curated PDFs, guides & notes for every trader level.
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

      <div className="px-5 pb-6">
        {loading ? (
          <div className="flex flex-col gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl glass h-36 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-14">
            {t("library.empty")}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((r) => {
              const isLocked = r.is_premium && !isPremiumUser;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => tryOpen(r)}
                  className="group text-left rounded-2xl glass overflow-hidden hover:border-primary/40 transition-all animate-float-up active:scale-[0.98] flex flex-row"
                >
                  <div
                    className="relative w-28 shrink-0 bg-gradient-to-br from-primary/20 to-accent/10 overflow-hidden"
                    style={{ minHeight: 148 }}
                  >
                    {r.thumbnail_url ? (
                      <img
                        src={r.thumbnail_url}
                        alt={titleOf(r)}
                        className={`absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ${isLocked ? "blur-sm" : ""}`}
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <FileText className="h-10 w-10 text-primary/60" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/60 to-transparent" />
                    {r.is_premium && (
                      <div className="absolute top-2 right-2 rounded-full gradient-accent text-accent-foreground p-1 shadow-glow">
                        <Crown className="h-3 w-3" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2 rounded-full glass-strong text-foreground p-1.5">
                      <Bookmark className="h-3 w-3" />
                    </div>
                    {isLocked && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/55 backdrop-blur-[2px]">
                        <div className="rounded-full gradient-accent text-accent-foreground p-2.5 shadow-glow">
                          <Lock className="h-4 w-4" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">
                          {t("library.locked.badge")}
                        </span>
                      </div>
                    )}
                    {isAdmin && (
                      <button
                        onClick={(e) => handleDelete(r, e)}
                        className="absolute bottom-2 right-2 rounded-full bg-destructive text-destructive-foreground p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div className="p-3 space-y-1.5">
                    <div className="text-sm font-bold leading-snug line-clamp-2">{titleOf(r)}</div>
                    {r.author && (
                      <div className="text-[11px] text-muted-foreground font-medium">
                        {r.author}
                      </div>
                    )}
                    {r.description && (
                      <div className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                        {r.description}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      {r.level && (
                        <span className="rounded-full bg-primary/15 text-primary text-[9px] font-bold uppercase tracking-wide px-2 py-0.5">
                          {r.level}
                        </span>
                      )}
                      {r.pages && (
                        <span className="text-[10px] text-muted-foreground">{r.pages} pages</span>
                      )}
                      <span className="ml-auto text-[10px] text-muted-foreground">
                        {formatSize(r.file_size_bytes)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Secure PDF viewer — no download, no toolbar, signed URL */}
      <Dialog open={!!openPdf} onOpenChange={(o) => !o && closeViewer()}>
        <DialogContent className="max-w-3xl w-[95vw] h-[92vh] p-0 gap-0 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
            <DialogTitle className="text-sm font-semibold truncate flex-1">
              {openPdf ? titleOf(openPdf) : ""}
            </DialogTitle>
            {/* Protected badge */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[10px] font-semibold text-emerald-400 shrink-0">
              <ShieldCheck className="h-3 w-3" />
              Protected
            </div>
            <button
              onClick={closeViewer}
              title="Close"
              className="p-2 rounded-md hover:bg-muted text-muted-foreground shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* PDF area — right-click blocked, pointer-events overlay prevents drag-save */}
          <div
            className="flex-1 bg-black relative overflow-hidden select-none"
            onContextMenu={(e) => e.preventDefault()}
          >
            {pdfLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background">
                <div className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Loading secure PDF…</p>
              </div>
            ) : pdfViewerUrl ? (
              <>
                <iframe
                  src={pdfViewerUrl}
                  title={openPdf ? titleOf(openPdf) : "PDF Viewer"}
                  className="w-full h-full border-0"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
                {/* Transparent overlay blocks right-click save on the iframe */}
                <div
                  className="absolute inset-0 z-10"
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ pointerEvents: "none" }}
                />
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6 bg-background">
                <FileText className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-sm font-medium text-foreground">No preview available</p>
                <p className="text-xs text-muted-foreground">
                  This book has not been uploaded yet.
                </p>
              </div>
            )}
          </div>

          {/* Footer — no download link */}
          <div className="shrink-0 flex items-center justify-between px-4 py-2 border-t border-border bg-card">
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-emerald-400" />
              Read-only · Downloading and copying are disabled
            </p>
            {openPdf?.pages && (
              <span className="text-[10px] text-muted-foreground">{openPdf.pages} pages</span>
            )}
          </div>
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
