import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, BookOpen, Users, Crown, Pencil, Trash2, X, ChevronDown, ChevronUp } from "lucide-react";
import { MOCK_COURSES } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/courses")({
  component: AdminCoursesPage,
});

type Course = (typeof MOCK_COURSES)[number];

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Intermediate: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Advanced: "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>(MOCK_COURSES);
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", level: "Beginner", premium: false });

  const addCourse = () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    const newCourse: Course = {
      id: `c${Date.now()}`,
      title: form.title,
      lessons: 0,
      enrolled: 0,
      level: form.level,
      premium: form.premium,
      thumb: "📖",
    };
    setCourses((prev) => [newCourse, ...prev]);
    setForm({ title: "", level: "Beginner", premium: false });
    setShowAdd(false);
    toast.success("Course created");
  };

  const deleteCourse = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    toast.success("Course deleted");
  };

  const MOCK_LESSONS: Record<string, { id: string; title: string; duration: string }[]> = {
    c1: [
      { id: "l1", title: "What is Forex?", duration: "5 min" },
      { id: "l2", title: "Currency Pairs Explained", duration: "7 min" },
      { id: "l3", title: "Pips, Lots & Leverage", duration: "8 min" },
    ],
    c2: [
      { id: "l4", title: "Reading Candlestick Charts", duration: "10 min" },
      { id: "l5", title: "Support & Resistance", duration: "9 min" },
    ],
  };

  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Poppins']">Course Management</h1>
          <p className="text-sm text-slate-400">Create, organize and manage learning courses</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="h-4 w-4" /> New Course
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Total Courses" value={courses.length} icon="📚" />
        <StatCard label="Free Courses" value={courses.filter((c) => !c.premium).length} icon="🆓" />
        <StatCard label="Premium Courses" value={courses.filter((c) => c.premium).length} icon="💎" />
      </div>

      {/* Courses grid */}
      <div className="space-y-3">
        {courses.map((course) => (
          <div key={course.id} className="rounded-2xl bg-[#1E293B]/60 border border-white/5 overflow-hidden">
            <div className="flex items-center gap-4 p-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600/30 to-blue-600/10 flex items-center justify-center text-2xl shrink-0">
                {course.thumb}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-slate-200 font-semibold">{course.title}</h3>
                  {course.premium && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                      <Crown className="h-2.5 w-2.5" /> Premium
                    </span>
                  )}
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", LEVEL_COLORS[course.level])}>
                    {course.level}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{course.lessons} lessons</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{course.enrolled.toLocaleString()} enrolled</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setExpanded(expanded === course.id ? null : course.id)}
                  className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 p-2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {expanded === course.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => toast.success("Edit course (connect to Supabase)")}
                  className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 p-2 text-slate-400 hover:text-blue-400 transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteCourse(course.id)}
                  className="rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 p-2 text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Lessons accordion */}
            {expanded === course.id && (
              <div className="border-t border-white/5 bg-black/10">
                <div className="px-4 py-3">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lessons</span>
                    <button
                      onClick={() => toast.success("Add lesson (connect to Supabase)")}
                      className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Lesson
                    </button>
                  </div>
                  {(MOCK_LESSONS[course.id] ?? []).length === 0 ? (
                    <p className="text-xs text-slate-500 py-2">No lessons yet. Add your first lesson.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {(MOCK_LESSONS[course.id] ?? []).map((lesson, i) => (
                        <div key={lesson.id} className="flex items-center justify-between rounded-xl bg-white/3 border border-white/5 px-3 py-2.5">
                          <div className="flex items-center gap-3">
                            <span className="h-5 w-5 flex items-center justify-center rounded-full bg-blue-600/20 text-blue-400 text-[10px] font-bold shrink-0">
                              {i + 1}
                            </span>
                            <span className="text-xs text-slate-300">{lesson.title}</span>
                          </div>
                          <span className="text-[10px] text-slate-500">{lesson.duration}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add course modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl p-6">
            <button onClick={() => setShowAdd(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-6">Create New Course</h2>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1.5 block">Course Title *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Advanced ICT Concepts"
                  className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1.5 block">Difficulty Level</label>
                <select
                  value={form.level}
                  onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setForm((f) => ({ ...f, premium: !f.premium }))}
                  className={cn(
                    "h-5 w-9 rounded-full transition-colors",
                    form.premium ? "bg-amber-500" : "bg-white/10",
                  )}
                >
                  <div className={cn(
                    "h-5 w-5 rounded-full bg-white shadow transition-transform",
                    form.premium ? "translate-x-4" : "translate-x-0",
                  )} />
                </div>
                <span className="text-sm text-slate-300">Premium course (VIP only)</span>
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAdd(false)}
                className="flex-1 h-11 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addCourse}
                className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                Create Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-xl">{icon}</div>
      <div>
        <div className="text-xl font-bold text-white">{value}</div>
        <div className="text-xs text-slate-400">{label}</div>
      </div>
    </div>
  );
}
