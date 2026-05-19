import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Download, Crown, Pencil, Trash2, X, Library } from "lucide-react";
import { MOCK_BOOKS } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/books")({
  component: AdminBooksPage,
});

type Book = (typeof MOCK_BOOKS)[number];

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Intermediate: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Advanced: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "All levels": "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

const COVER_FALLBACKS = [
  "https://covers.openlibrary.org/b/isbn/9781118989807-L.jpg",
  "https://covers.openlibrary.org/b/isbn/9780735201446-L.jpg",
  "https://covers.openlibrary.org/b/isbn/9780471770886-L.jpg",
  "https://covers.openlibrary.org/b/isbn/9780735201446-L.jpg",
  "https://covers.openlibrary.org/b/isbn/9780887306679-L.jpg",
  "https://covers.openlibrary.org/b/isbn/9789081433709-L.jpg",
];

function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>(MOCK_BOOKS);
  const [showAdd, setShowAdd] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [form, setForm] = useState({ title: "", author: "", level: "Beginner", pages: "", premium: false });

  const categories = ["all", "Beginner", "Intermediate", "Advanced", "All levels"];

  const filtered = categoryFilter === "all" ? books : books.filter((b) => b.level === categoryFilter);

  const addBook = () => {
    if (!form.title.trim()) { toast.error("Title required"); return; }
    const newBook: Book = {
      id: `b${Date.now()}`,
      title: form.title,
      author: form.author || "Unknown",
      downloads: 0,
      pages: parseInt(form.pages) || 0,
      level: form.level,
      premium: form.premium,
    };
    setBooks((prev) => [newBook, ...prev]);
    setForm({ title: "", author: "", level: "Beginner", pages: "", premium: false });
    setShowAdd(false);
    toast.success("Book added to library");
  };

  const deleteBook = (id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
    toast.success("Book removed");
  };

  const totalDownloads = books.reduce((a, b) => a + b.downloads, 0);

  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Poppins']">Books & PDFs</h1>
          <p className="text-sm text-slate-400">Manage the Forex library — upload and categorize PDF resources</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Book
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Library className="h-5 w-5 text-blue-400" /></div>
          <div><div className="text-xl font-bold text-white">{books.length}</div><div className="text-xs text-slate-400">Total Books</div></div>
        </div>
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center"><Download className="h-5 w-5 text-emerald-400" /></div>
          <div><div className="text-xl font-bold text-white">{totalDownloads.toLocaleString()}</div><div className="text-xs text-slate-400">Total Downloads</div></div>
        </div>
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><Crown className="h-5 w-5 text-amber-400" /></div>
          <div><div className="text-xl font-bold text-white">{books.filter((b) => b.premium).length}</div><div className="text-xs text-slate-400">Premium Books</div></div>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-all capitalize",
              categoryFilter === cat
                ? "bg-blue-600/20 border-blue-500/40 text-blue-400"
                : "bg-transparent border-white/10 text-slate-400 hover:text-slate-200",
            )}
          >
            {cat === "all" ? "All Books" : cat}
          </button>
        ))}
      </div>

      {/* Books grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((book, idx) => (
          <div key={book.id} className="flex gap-4 rounded-2xl bg-[#1E293B]/60 border border-white/5 hover:border-white/15 transition-all p-4">
            {/* Cover */}
            <div className="w-16 h-24 shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-blue-600/30 to-blue-600/10">
              <img
                src={COVER_FALLBACKS[idx % COVER_FALLBACKS.length]}
                alt={book.title}
                className="h-full w-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-1">
                <h3 className="text-sm font-semibold text-slate-200 line-clamp-2 leading-snug">{book.title}</h3>
                {book.premium && <Crown className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />}
              </div>
              <p className="text-xs text-blue-400 mt-0.5">{book.author}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", LEVEL_COLORS[book.level])}>
                  {book.level}
                </span>
                {book.pages > 0 && <span className="text-[10px] text-slate-500">{book.pages} pages</span>}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Download className="h-3 w-3" /> {book.downloads.toLocaleString()}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toast.success("Edit book")}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => deleteBook(book.id)}
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload zone hint */}
      <div className="rounded-2xl border-2 border-dashed border-white/10 hover:border-blue-500/40 transition-colors p-8 text-center cursor-pointer" onClick={() => setShowAdd(true)}>
        <Plus className="h-8 w-8 text-slate-500 mx-auto mb-2" />
        <p className="text-sm text-slate-400">Drag & drop PDF here, or <span className="text-blue-400">browse files</span></p>
        <p className="text-xs text-slate-500 mt-1">Supports PDF, EPUB · Max 50MB</p>
      </div>

      {/* Add book modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl p-6">
            <button onClick={() => setShowAdd(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            <h2 className="text-lg font-bold text-white mb-6">Add Book / PDF</h2>
            <div className="space-y-4">
              {[
                { label: "Book Title *", key: "title", placeholder: "e.g. Trading in the Zone" },
                { label: "Author", key: "author", placeholder: "e.g. Mark Douglas" },
                { label: "Pages", key: "pages", placeholder: "e.g. 240", type: "number" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">{field.label}</label>
                  <input
                    type={field.type ?? "text"}
                    value={(form as any)[field.key]}
                    onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1.5 block">Level</label>
                <select
                  value={form.level}
                  onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50"
                >
                  <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All levels</option>
                </select>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setForm((f) => ({ ...f, premium: !f.premium }))} className={cn("h-5 w-9 rounded-full transition-colors relative", form.premium ? "bg-amber-500" : "bg-white/10")}>
                  <div className={cn("absolute top-0 h-5 w-5 rounded-full bg-white shadow transition-transform", form.premium ? "translate-x-4" : "translate-x-0")} />
                </div>
                <span className="text-sm text-slate-300">Premium (VIP only)</span>
              </label>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAdd(false)} className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-300">Cancel</button>
              <button onClick={addBook} className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors">Add Book</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
