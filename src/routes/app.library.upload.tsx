import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AppShell } from "@/components/app/AppShell";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { ShieldAlert, Upload } from "lucide-react";

export const Route = createFileRoute("/app/library/upload")({
  component: UploadPage,
});

function UploadPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { isAdmin, loading: roleLoading } = useIsAdmin();
  const navigate = useNavigate();

  const [type, setType] = useState<"pdf" | "video" | "note">("pdf");
  const [titleEn, setTitleEn] = useState("");
  const [titleAm, setTitleAm] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAm, setDescAm] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [thumb, setThumb] = useState<File | null>(null);
  const [premium, setPremium] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const accept = type === "pdf" ? "application/pdf" : type === "video" ? "video/*" : undefined;

  if (roleLoading) {
    return <AppShell title={t("library.uploadTitle")}><div className="p-6 text-sm text-muted-foreground">…</div></AppShell>;
  }

  if (!isAdmin) {
    return (
      <AppShell title={t("library.uploadTitle")}>
        <div className="p-6">
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 flex gap-3">
            <ShieldAlert className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold">Admins only</div>
              <div className="text-muted-foreground mt-1">You need admin access to upload resources to the library.</div>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || !titleEn.trim()) return;
    if (type !== "note" && !file) {
      toast.error("Please select a file");
      return;
    }

    setUploading(true);
    setProgress(10);
    try {
      let file_url: string | null = null;
      let file_path: string | null = null;
      let file_size_bytes: number | null = null;
      let mime_type: string | null = null;
      let thumbnail_url: string | null = null;
      let thumbnail_path: string | null = null;

      if (file) {
        const ext = file.name.split(".").pop() ?? "bin";
        const path = `${type}/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        setProgress(25);
        const { error: upErr } = await supabase.storage.from("library").upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type || undefined,
        });
        if (upErr) throw upErr;
        setProgress(55);
        const { data: pub } = supabase.storage.from("library").getPublicUrl(path);
        file_url = pub.publicUrl;
        file_path = path;
        file_size_bytes = file.size;
        mime_type = file.type;
      }

      if (thumb) {
        const tExt = thumb.name.split(".").pop() ?? "jpg";
        const tPath = `thumbnails/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${tExt}`;
        setProgress(75);
        const { error: tErr } = await supabase.storage.from("library").upload(tPath, thumb, {
          cacheControl: "3600",
          upsert: false,
          contentType: thumb.type || undefined,
        });
        if (tErr) throw tErr;
        const { data: tPub } = supabase.storage.from("library").getPublicUrl(tPath);
        thumbnail_url = tPub.publicUrl;
        thumbnail_path = tPath;
      }

      const { error: insErr } = await supabase.from("library_resources").insert({
        type,
        title: titleEn.trim(),
        title_am: titleAm.trim() || null,
        description: descEn.trim() || null,
        description_am: descAm.trim() || null,
        is_premium: premium,
        uploaded_by: user.id,
        file_url,
        file_path,
        file_size_bytes,
        mime_type,
        thumbnail_url,
        thumbnail_path,
      });
      if (insErr) throw insErr;

      setProgress(100);
      toast.success(t("library.uploadSuccess"));
      navigate({ to: "/app/library" });
    } catch (err: any) {
      toast.error(err?.message ?? "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <AppShell title={t("library.uploadTitle")}>
      <form onSubmit={handleSubmit} className="px-5 py-4 space-y-5">
        <div>
          <h1 className="text-2xl font-bold">{t("library.uploadTitle")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("library.uploadSubtitle")}</p>
        </div>

        <div className="space-y-2">
          <Label>{t("library.type")}</Label>
          <Select value={type} onValueChange={(v) => { setType(v as any); setFile(null); }}>
            <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="video">Video</SelectItem>
              <SelectItem value="note">Note</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label>{t("library.titleEn")}</Label>
            <Input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} required maxLength={120} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label>{t("library.titleAm")}</Label>
            <Input value={titleAm} onChange={(e) => setTitleAm(e.target.value)} maxLength={120} className="h-11" lang="am" />
          </div>
          <div className="space-y-2">
            <Label>{t("library.descEn")}</Label>
            <Textarea value={descEn} onChange={(e) => setDescEn(e.target.value)} maxLength={500} rows={2} />
          </div>
          <div className="space-y-2">
            <Label>{t("library.descAm")}</Label>
            <Textarea value={descAm} onChange={(e) => setDescAm(e.target.value)} maxLength={500} rows={2} lang="am" />
          </div>
        </div>

        {type !== "note" && (
          <div className="space-y-2">
            <Label>{t("library.file")}</Label>
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 p-4">
              <input
                type="file"
                accept={accept}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground file:text-xs file:font-medium"
              />
              {file && (
                <div className="mt-2 text-xs text-muted-foreground">
                  {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
                </div>
              )}
            </div>
          </div>
        )}

        {type !== "note" && (
          <div className="space-y-2">
            <Label>{t("library.thumbnail")}</Label>
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 p-4">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setThumb(e.target.files?.[0] ?? null)}
                className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-secondary file:text-secondary-foreground file:text-xs file:font-medium"
              />
              <div className="mt-2 text-[11px] text-muted-foreground">{t("library.thumbnailHint")}</div>
              {thumb && (
                <img src={URL.createObjectURL(thumb)} alt="" className="mt-3 h-24 w-40 object-cover rounded-md border border-border" />
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
          <Label htmlFor="premium" className="text-sm">{t("library.premiumOnly")}</Label>
          <Switch id="premium" checked={premium} onCheckedChange={setPremium} />
        </div>

        {uploading && (
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        <Button type="submit" disabled={uploading || !titleEn.trim()} className="w-full h-12">
          <Upload className="h-4 w-4" />
          {uploading ? t("library.uploading") : t("library.submit")}
        </Button>
      </form>
    </AppShell>
  );
}
