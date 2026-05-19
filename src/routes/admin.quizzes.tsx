import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, HelpCircle, Users, Trophy, Pencil, Trash2, X, CheckCircle2 } from "lucide-react";
import { MOCK_QUIZZES } from "@/lib/admin-data";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/quizzes")({
  component: AdminQuizzesPage,
});

type Quiz = (typeof MOCK_QUIZZES)[number];

interface Question {
  id: string;
  text: string;
  options: string[];
  correct: number;
}

const DEMO_QUESTIONS: Question[] = [
  { id: "q1", text: "What does a pip represent in Forex trading?", options: ["1/100 of a cent", "The smallest price move", "A lot size unit", "A type of order"], correct: 1 },
  { id: "q2", text: "Which currency pair is considered the most traded?", options: ["GBP/USD", "USD/JPY", "EUR/USD", "AUD/USD"], correct: 2 },
  { id: "q3", text: "What is leverage in Forex?", options: ["A risk management tool", "Borrowed capital to increase position size", "A type of chart pattern", "Stop loss percentage"], correct: 1 },
];

function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>(MOCK_QUIZZES);
  const [showBuilder, setShowBuilder] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [form, setForm] = useState({ title: "", course: "" });
  const [questions, setQuestions] = useState<Question[]>(DEMO_QUESTIONS);
  const [newQ, setNewQ] = useState({ text: "", options: ["", "", "", ""], correct: 0 });

  const deleteQuiz = (id: string) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
    toast.success("Quiz deleted");
  };

  const addQuestion = () => {
    if (!newQ.text.trim() || newQ.options.some((o) => !o.trim())) {
      toast.error("Fill in the question and all 4 options");
      return;
    }
    const q: Question = { id: `q${Date.now()}`, ...newQ, options: [...newQ.options] };
    setQuestions((prev) => [...prev, q]);
    setNewQ({ text: "", options: ["", "", "", ""], correct: 0 });
    toast.success("Question added");
  };

  const saveQuiz = () => {
    if (!form.title.trim()) { toast.error("Title required"); return; }
    const newQuiz: Quiz = {
      id: `quiz${Date.now()}`,
      title: form.title,
      course: form.course || "General",
      questions: questions.length,
      avgScore: 0,
      taken: 0,
    };
    setQuizzes((prev) => [newQuiz, ...prev]);
    setShowBuilder(false);
    setForm({ title: "", course: "" });
    setQuestions(DEMO_QUESTIONS);
    toast.success("Quiz created");
  };

  const totalTaken = quizzes.reduce((a, q) => a + q.taken, 0);
  const avgScore = Math.round(quizzes.reduce((a, q) => a + q.avgScore, 0) / quizzes.length);

  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Poppins']">Quiz Management</h1>
          <p className="text-sm text-slate-400">Build MCQ quizzes, assign to courses and view student results</p>
        </div>
        <button
          onClick={() => setShowBuilder(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="h-4 w-4" /> New Quiz
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><HelpCircle className="h-5 w-5 text-blue-400" /></div>
          <div><div className="text-xl font-bold text-white">{quizzes.length}</div><div className="text-xs text-slate-400">Total Quizzes</div></div>
        </div>
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center"><Users className="h-5 w-5 text-emerald-400" /></div>
          <div><div className="text-xl font-bold text-white">{totalTaken.toLocaleString()}</div><div className="text-xs text-slate-400">Attempts</div></div>
        </div>
        <div className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><Trophy className="h-5 w-5 text-amber-400" /></div>
          <div><div className="text-xl font-bold text-white">{avgScore}%</div><div className="text-xs text-slate-400">Avg Score</div></div>
        </div>
      </div>

      {/* Quiz list */}
      <div className="space-y-3">
        {quizzes.map((quiz) => (
          <div key={quiz.id} className="rounded-2xl bg-[#1E293B]/60 border border-white/5 p-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <HelpCircle className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-slate-200 font-semibold">{quiz.title}</h3>
                  <p className="text-xs text-slate-500">{quiz.course}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-sm font-bold text-white">{quiz.questions}</div>
                  <div className="text-[10px] text-slate-500">Questions</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-bold text-white">{quiz.taken.toLocaleString()}</div>
                  <div className="text-[10px] text-slate-500">Attempts</div>
                </div>
                <div className="text-center">
                  <div className={`text-sm font-bold ${quiz.avgScore >= 70 ? "text-emerald-400" : quiz.avgScore >= 50 ? "text-amber-400" : "text-red-400"}`}>
                    {quiz.avgScore}%
                  </div>
                  <div className="text-[10px] text-slate-500">Avg Score</div>
                </div>
                {/* Score bar */}
                <div className="hidden sm:block w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${quiz.avgScore >= 70 ? "bg-emerald-500" : quiz.avgScore >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                    style={{ width: `${quiz.avgScore}%` }}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedQuiz(quiz)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-blue-400 transition-colors">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteQuiz(quiz.id)} className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quiz builder modal */}
      {showBuilder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h2 className="text-lg font-bold text-white">Quiz Builder</h2>
              <button onClick={() => setShowBuilder(false)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* Quiz info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">Quiz Title *</label>
                  <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Forex Basics Quiz" className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">Assign to Course</label>
                  <input value={form.course} onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))} placeholder="e.g. Forex Fundamentals" className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50" />
                </div>
              </div>

              {/* Existing questions */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Questions ({questions.length})</h3>
                <div className="space-y-3">
                  {questions.map((q, qi) => (
                    <div key={q.id} className="rounded-xl bg-black/20 border border-white/5 p-4">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <p className="text-sm text-slate-200 font-medium">{qi + 1}. {q.text}</p>
                        <button onClick={() => setQuestions((prev) => prev.filter((x) => x.id !== q.id))} className="text-red-400 hover:text-red-300 shrink-0">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${oi === q.correct ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-white/3 border border-white/5 text-slate-400"}`}>
                            {oi === q.correct && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                            {opt}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add question */}
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Add Question</h3>
                <input
                  value={newQ.text}
                  onChange={(e) => setNewQ((q) => ({ ...q, text: e.target.value }))}
                  placeholder="Question text…"
                  className="w-full h-10 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
                />
                <div className="grid grid-cols-2 gap-2">
                  {newQ.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correct"
                        checked={newQ.correct === oi}
                        onChange={() => setNewQ((q) => ({ ...q, correct: oi }))}
                        className="accent-emerald-500 shrink-0"
                        title="Mark as correct answer"
                      />
                      <input
                        value={opt}
                        onChange={(e) => setNewQ((q) => ({ ...q, options: q.options.map((o, i) => i === oi ? e.target.value : o) }))}
                        placeholder={`Option ${oi + 1}`}
                        className="flex-1 h-9 px-3 rounded-xl bg-[#0F172A] border border-white/10 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500">Select the radio button next to the correct answer</p>
                <button onClick={addQuestion} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 text-xs font-medium transition-colors">
                  <Plus className="h-3.5 w-3.5" /> Add Question
                </button>
              </div>
            </div>

            <div className="flex gap-3 px-6 py-4 border-t border-white/5">
              <button onClick={() => setShowBuilder(false)} className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-300">Cancel</button>
              <button onClick={saveQuiz} className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors">Save Quiz</button>
            </div>
          </div>
        </div>
      )}

      {/* View quiz modal */}
      {selectedQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-white/10 shadow-2xl p-6">
            <button onClick={() => setSelectedQuiz(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            <h2 className="text-lg font-bold text-white mb-1">{selectedQuiz.title}</h2>
            <p className="text-sm text-slate-400 mb-5">{selectedQuiz.course}</p>
            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="rounded-xl bg-white/5 p-3 text-center">
                <div className="text-xl font-bold text-white">{selectedQuiz.questions}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Questions</div>
              </div>
              <div className="rounded-xl bg-white/5 p-3 text-center">
                <div className="text-xl font-bold text-white">{selectedQuiz.taken.toLocaleString()}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Attempts</div>
              </div>
              <div className="rounded-xl bg-white/5 p-3 text-center">
                <div className="text-xl font-bold text-emerald-400">{selectedQuiz.avgScore}%</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Avg Score</div>
              </div>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${selectedQuiz.avgScore}%` }} />
            </div>
            <p className="text-xs text-slate-500 mt-2 text-center">Average score across {selectedQuiz.taken} attempts</p>
          </div>
        </div>
      )}
    </div>
  );
}
