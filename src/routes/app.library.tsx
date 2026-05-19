import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { useProfile } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogFooter } from "@/components/ui/dialog";
import { Search, FileText, Video, StickyNote, Download, Plus, Trash2, Crown, Play, X, ExternalLink, Lock, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/library")({
  component: LibraryPage,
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
}

function formatSize(bytes: number | null) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function LibraryPage() {
  const { t, lang } = useI18n();
  const { isAdmin } = useIsAdmin();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const isPremiumUser = !!profile?.is_premium || isAdmin;
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openPdf, setOpenPdf] = useState<Resource | null>(null);
  const [lockedResource, setLockedResource] = useState<Resource | null>(null);

  const tryOpen = (r: Resource, opener: (r: Resource) => void) => {
    if (r.is_premium && !isPremiumUser) {
      setLockedResource(r);
      return;
    }
    opener(r);
  };

  const load = async () => {
    const { data } = await supabase
      .from("library_resources")
      .select("*")
      .order("created_at", { ascending: false });
    setResources((data as Resource[] | null) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (r: Resource, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t("library.deleteConfirm"))) return;
    const paths = [r.file_path, r.thumbnail_path].filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from("library").remove(paths);
    const { error } = await supabase.from("library_resources").delete().eq("id", r.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted");
    setResources((s) => s.filter((x) => x.id !== r.id));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return resources;
    return resources.filter((r) => {
      const t1 = (r.title ?? "").toLowerCase();
      const t2 = (r.title_am ?? "").toLowerCase();
      const d1 = (r.description ?? "").toLowerCase();
      const d2 = (r.description_am ?? "").toLowerCase();
      return t1.includes(q) || t2.includes(q) || d1.includes(q) || d2.includes(q);
    });
  }, [resources, search]);

  const titleOf = (r: Resource) => (lang === "am" && r.title_am ? r.title_am : r.title);
  const descOf = (r: Resource) => (lang === "am" && r.description_am ? r.description_am : r.description);

  // PDF: thumbnail card, opens viewer dialog on tap
  const PdfCard = ({ r }: { r: Resource }) => {
    const locked = r.is_premium && !isPremiumUser;
    return (
    <button
      type="button"
      onClick={() => r.file_url && tryOpen(r, setOpenPdf)}
      className="group text-left rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 hover:shadow-md transition-all"
    >
      <div className="relative aspect-[3/4] bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
        {r.thumbnail_url ? (
          <img src={r.thumbnail_url} alt={titleOf(r)} className={`h-full w-full object-cover group-hover:scale-105 transition-transform ${locked ? "blur-sm" : ""}`} loading="lazy" />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <FileText className="h-12 w-12 text-primary/40" />
          </div>
        )}
        {r.is_premium && (
          <div className="absolute top-2 right-2 rounded-full bg-amber-500 text-white p-1 shadow">
            <Crown className="h-3 w-3" />
          </div>
        )}
        {locked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-background/60 backdrop-blur-[2px]">
            <div className="rounded-full bg-amber-500 text-white p-2 shadow-lg">
              <Lock className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-foreground/80">{t("library.locked.badge")}</span>
          </div>
        )}
        {isAdmin && (
          <button
            onClick={(e) => handleDelete(r, e)}
            className="absolute top-2 left-2 rounded-full bg-destructive text-destructive-foreground p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Delete"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="p-2.5">
        <div className="text-xs font-semibold leading-snug line-clamp-2">{titleOf(r)}</div>
        <div className="mt-1 text-[10px] text-muted-foreground">{formatSize(r.file_size_bytes)}</div>
      </div>
    </button>
    );
  };

  // Video: thumbnail card with play overlay, opens inline player dialog
  const [openVideo, setOpenVideo] = useState<Resource | null>(null);
  const VideoCard = ({ r }: { r: Resource }) => {
    const locked = r.is_premium && !isPremiumUser;
    return (
    <button
      type="button"
      onClick={() => r.file_url && tryOpen(r, setOpenVideo)}
      className="group text-left rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 hover:shadow-md transition-all"
    >
      <div className="relative aspect-video bg-black overflow-hidden">
        {r.thumbnail_url ? (
          <img src={r.thumbnail_url} alt={titleOf(r)} className={`h-full w-full object-cover opacity-90 group-hover:opacity-100 transition-opacity ${locked ? "blur-sm" : ""}`} loading="lazy" />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
            <Video className="h-10 w-10 text-primary/60" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-white/90 text-primary p-3 shadow-lg group-hover:scale-110 transition-transform">
            {locked ? <Lock className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
          </div>
        </div>
        {r.is_premium && (
          <div className="absolute top-2 right-2 rounded-full bg-amber-500 text-white px-2 py-0.5 text-[10px] font-semibold uppercase shadow flex items-center gap-1">
            <Crown className="h-3 w-3" />{t("library.locked.badge")}
          </div>
        )}
        {isAdmin && (
          <button
            onClick={(e) => handleDelete(r, e)}
            className="absolute top-2 left-2 rounded-full bg-destructive text-destructive-foreground p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Delete"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="p-3">
        <div className="text-sm font-semibold leading-snug line-clamp-2">{titleOf(r)}</div>
        {descOf(r) && <div className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{descOf(r)}</div>}
        <div className="mt-1 text-[10px] text-muted-foreground">{formatSize(r.file_size_bytes)}</div>
      </div>
    </button>
    );
  };

  // Notes: kept as compact rows
  const NoteRow = ({ r }: { r: Resource }) => (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <StickyNote className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <div className="text-sm font-medium leading-snug truncate">{titleOf(r)}</div>
          {r.is_premium && <Crown className="h-3 w-3 text-amber-500 shrink-0" />}
        </div>
        {descOf(r) && <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-3">{descOf(r)}</div>}
      </div>
      {isAdmin && (
        <button onClick={(e) => handleDelete(r, e)} className="text-destructive p-2 rounded-md hover:bg-destructive/10" aria-label="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  const empty = (
    <div className="text-center text-sm text-muted-foreground py-10">{t("library.empty")}</div>
  );
  const loadingEl = <div className="text-center text-xs text-muted-foreground py-8">…</div>;

  const pdfs = filtered.filter((r) => r.type === "pdf");
  const videos = filtered.filter((r) => r.type === "video");
  const notes = filtered.filter((r) => r.type === "note");

  return (
    <AppShell title={t("nav.library")}>
      <div className="px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{t("library.title")}</h1>
          {isAdmin && (
            <Button asChild size="sm" className="h-9">
              <Link to="/app/library/upload"><Plus className="h-4 w-4" />{t("library.upload")}</Link>
            </Button>
          )}
        </div>

        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("library.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11"
          />
        </div>

        <Tabs defaultValue="pdfs" className="mt-5">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="pdfs">{t("library.pdfs")}</TabsTrigger>
            <TabsTrigger value="videos">{t("library.videos")}</TabsTrigger>
            <TabsTrigger value="notes">{t("library.notes")}</TabsTrigger>
          </TabsList>

          <TabsContent value="pdfs" className="mt-4">
            {loading ? loadingEl : pdfs.length === 0 ? empty : (
              <div className="grid grid-cols-2 gap-3">
                {pdfs.map((r) => <PdfCard key={r.id} r={r} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="videos" className="mt-4">
            {loading ? loadingEl : videos.length === 0 ? empty : (
              <div className="space-y-3">
                {videos.map((r) => <VideoCard key={r.id} r={r} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="notes" className="mt-4 space-y-2">
            {loading ? loadingEl : notes.length === 0 ? empty : notes.map((r) => <NoteRow key={r.id} r={r} />)}
          </TabsContent>
        </Tabs>
      </div>

      {/* PDF viewer dialog */}
      <Dialog open={!!openPdf} onOpenChange={(o) => !o && setOpenPdf(null)}>
        <DialogContent className="max-w-3xl w-[95vw] h-[90vh] p-0 gap-0 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-card">
            <DialogTitle className="text-sm font-semibold truncate flex-1">
              {openPdf ? titleOf(openPdf) : ""}
            </DialogTitle>
            <div className="flex items-center gap-1">
              {openPdf?.file_url && (
                <>
                  <a href={openPdf.file_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md hover:bg-muted" aria-label="Open in new tab">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <a href={openPdf.file_url} download className="p-2 rounded-md hover:bg-muted" aria-label="Download">
                    <Download className="h-4 w-4" />
                  </a>
                </>
              )}
              <button onClick={() => setOpenPdf(null)} className="p-2 rounded-md hover:bg-muted" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 bg-muted">
            {openPdf?.file_url && (
              <iframe
                src={`${openPdf.file_url}#toolbar=1&view=FitH`}
                title={titleOf(openPdf)}
                className="w-full h-full border-0"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Video player dialog */}
      <Dialog open={!!openVideo} onOpenChange={(o) => !o && setOpenVideo(null)}>
        <DialogContent className="max-w-3xl w-[95vw] p-0 gap-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-card">
            <DialogTitle className="text-sm font-semibold truncate flex-1">
              {openVideo ? titleOf(openVideo) : ""}
            </DialogTitle>
            <button onClick={() => setOpenVideo(null)} className="p-2 rounded-md hover:bg-muted" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
          </div>
          {openVideo?.file_url && (
            <video
              src={openVideo.file_url}
              poster={openVideo.thumbnail_url ?? undefined}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[70vh] bg-black"
            />
          )}
          {openVideo && descOf(openVideo) && (
            <div className="p-4 text-sm text-muted-foreground border-t border-border">{descOf(openVideo)}</div>
          )}
        </DialogContent>
      </Dialog>
      {/* Premium upsell dialog */}
      <Dialog open={!!lockedResource} onOpenChange={(o) => !o && setLockedResource(null)}>
        <DialogContent className="max-w-sm w-[92vw] p-0 overflow-hidden gap-0">
          <div className="relative bg-gradient-to-br from-primary via-primary to-secondary text-primary-foreground p-6 pb-8">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white,transparent_60%)]" />
            <div className="relative flex flex-col items-center text-center gap-3">
              <div className="rounded-2xl bg-white/15 backdrop-blur p-3 shadow-lg">
                <Lock className="h-7 w-7" />
              </div>
              <DialogHeader className="space-y-1.5">
                <DialogTitle className="text-xl font-bold text-primary-foreground">
                  {t("library.locked.title")}
                </DialogTitle>
                <DialogDescription className="text-primary-foreground/85 text-sm leading-relaxed">
                  {t("library.locked.reason")}
                </DialogDescription>
              </DialogHeader>
              {lockedResource && (
                <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium">
                  {lockedResource.type === "pdf" ? <FileText className="h-3 w-3" /> : <Video className="h-3 w-3" />}
                  <span className="truncate max-w-[200px]">{titleOf(lockedResource)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="p-5 space-y-3 bg-card">
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2"><Sparkles className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" /><span>{t("premium.f1")}</span></li>
              <li className="flex items-start gap-2"><Sparkles className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" /><span>{t("premium.f2")}</span></li>
              <li className="flex items-start gap-2"><Sparkles className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" /><span>{t("premium.f3")}</span></li>
            </ul>
            <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
              <Button
                size="lg"
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md"
                onClick={() => { setLockedResource(null); navigate({ to: "/app/premium" }); }}
              >
                <Crown className="h-4 w-4" />
                {t("library.locked.cta")}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setLockedResource(null)}>
                {t("library.locked.later")}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
