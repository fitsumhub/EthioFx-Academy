import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Video, Eye, Crown, Pencil, Trash2, X, Play } from "lucide-react";
import { MOCK_VIDEOS } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/videos")({
  component: AdminVideosPage,
});

type Vid = (typeof MOCK_VIDEOS)[number];

function AdminVideosPage() {
  const [videos, setVideos] = useState<Vid[]>(MOCK_VIDEOS);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", channel: "", duration: "", url: "", premium: false });
  const [preview, setPreview] = useState<Vid | null>(null);

  const totalViews = videos.reduce((a, v) => a + v.views, 0);

  const addVideo = () => {
    if (!form.title.trim() || !form.url.trim()) { toast.error("Title and URL are required"); return; }
    const newVid: Vid = {
      id: `v${Date.now()}`,
      title: form.title,
      channel: form.channel || "EthioForex Academy",
      duration: form.duration || "—",
      views: 0,
      premium: form.premium,
    };
    setVideos((prev) => [newVid, ...prev]);
    setForm({ title: "", channel: "", duration: "", url: "", premium: false });
    setShowAdd(false);
    toast.success("Video added");
  };

  const deleteVideo = (id: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
    toast.success("Video removed");
  };

  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Poppins']">Video Management</h1>
          <p className="text-sm text-slate-400">Add YouTube links, manage video lessons and track views</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Video
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Video className="h-5 w-5 text-blue-400" /></div>
          <div><div className="text-xl font-bold text-white">{videos.length}</div><div className="text-xs text-slate-400">Total Videos</div></div>
        </div>
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center"><Eye className="h-5 w-5 text-emerald-400" /></div>
          <div><div className="text-xl font-bold text-white">{(totalViews / 1000).toFixed(1)}K</div><div className="text-xs text-slate-400">Total Views</div></div>
        </div>
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><Crown className="h-5 w-5 text-amber-400" /></div>
          <div><div className="text-xl font-bold text-white">{videos.filter((v) => v.premium).length}</div><div className="text-xs text-slate-400">Premium Videos</div></div>
        </div>
      </div>

      {/* Video grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {videos.map((video) => {
          const ytId = video.id.startsWith("v") && !video.id.includes("Date") ? ["iyHKuqTUMfk","C3rNW8jGmkU","FgTUJuXIaWg","1HmNURxHUCk","VPSmH9W2MXM","rCp4vTBsZwE"][parseInt(video.id.replace("v",""))-1] : null;
          return (
            <div key={video.id} className="rounded-2xl bg-[#1E293B]/60 border border-white/5 overflow-hidden hover:border-white/15 transition-all group">
              {/* Thumbnail */}
              <div className="relative aspect-video bg-black overflow-hidden">
                {ytId ? (
                  <img
                    src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`}
                    alt={video.title}
                    className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-blue-600/30 to-blue-600/10">
                    <Video className="h-10 w-10 text-blue-400/50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    onClick={() => setPreview(video)}
                    title="Preview"
                    className="rounded-full bg-white/10 backdrop-blur border border-white/20 p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
                  >
                    <Play className="h-5 w-5 fill-current" />
                  </button>
                </div>
                {video.premium && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-black">
                    <Crown className="h-2.5 w-2.5" /> VIP
                  </div>
                )}
                <div className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] text-white">
                  {video.duration}
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="text-sm font-semibold text-slate-200 line-clamp-2 leading-snug">{video.title}</h3>
                <p className="text-xs text-blue-400 mt-1">{video.channel}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Eye className="h-3 w-3" /> {video.views.toLocaleString()} views
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toast.success("Edit video")}
                      title="Edit"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-blue-400 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteVideo(video.id)}
                      title="Delete"
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add video modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl p-6">
            <button onClick={() => setShowAdd(false)} title="Close" className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-6">Add Video</h2>
            <div className="space-y-4">
              {[
                { label: "Video Title *", key: "title", placeholder: "e.g. How to Trade Breakouts" },
                { label: "YouTube URL *", key: "url", placeholder: "https://youtube.com/watch?v=..." },
                { label: "Channel Name", key: "channel", placeholder: "e.g. EthioForex Academy" },
                { label: "Duration", key: "duration", placeholder: "e.g. 45m" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">{field.label}</label>
                  <input
                    value={(form as any)[field.key]}
                    onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              ))}
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setForm((f) => ({ ...f, premium: !f.premium }))}
                  className={cn("h-5 w-9 rounded-full transition-colors relative", form.premium ? "bg-amber-500" : "bg-white/10")}
                >
                  <div className={cn("absolute top-0 h-5 w-5 rounded-full bg-white shadow transition-transform", form.premium ? "translate-x-4" : "translate-x-0")} />
                </div>
                <span className="text-sm text-slate-300">VIP only</span>
              </label>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAdd(false)} className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-300">Cancel</button>
              <button onClick={addVideo} className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors">Add Video</button>
            </div>
          </div>
        </div>
      )}

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl rounded-2xl bg-[#1E293B] border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <span className="text-sm font-semibold text-slate-200 truncate">{preview.title}</span>
              <button onClick={() => setPreview(null)} title="Close" className="text-slate-400 hover:text-white ml-3 shrink-0">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center">
              <div className="text-center text-slate-400">
                <Video className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Video preview (connect YouTube embed URL)</p>
                <p className="text-xs text-slate-500 mt-1">{preview.channel} · {preview.duration}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
