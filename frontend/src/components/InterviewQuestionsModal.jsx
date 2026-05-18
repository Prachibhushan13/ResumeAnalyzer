import { useState } from "react";
import { X, MessageSquare, ChevronDown, ChevronUp, Loader2, Download } from "lucide-react";
import { Button } from "./ui/button";

const CATEGORY_STYLES = {
  "Behavioral": {
    color: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    dot: "#6366f1",
  },
  "Technical": {
    color: "text-cyan-600 dark:text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    dot: "#22d3ee",
  },
  "Situational": {
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
    dot: "#a78bfa",
  },
  "Culture Fit": {
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    dot: "#34d399",
  },
};

function QuestionCard({ item, index }) {
  const [expanded, setExpanded] = useState(false);
  const style = CATEGORY_STYLES[item.category] || CATEGORY_STYLES["Technical"];

  return (
    <div
      className="rounded-xl border transition-all duration-200 overflow-hidden"
      style={{
        background: "var(--question-card-bg)",
        borderColor: expanded ? style.dot + "40" : "var(--question-card-border)",
      }}
    >
      <button
        className="w-full flex items-start gap-3 p-4 text-left"
        onClick={() => setExpanded((v) => !v)}
      >
        <span className="mt-0.5 shrink-0 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
          style={{ background: style.dot }}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${style.color} ${style.bg} ${style.border}`}>
              {item.category}
            </span>
          </div>
          <p className="text-sm font-medium leading-relaxed" style={{ color: "var(--text-secondary)" }}>{item.question}</p>
        </div>
        <span className="shrink-0 mt-0.5" style={{ color: "var(--text-faint)" }}>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-0">
          <div className="ml-8 rounded-lg border p-3"
            style={{
              borderColor: "var(--glass-border-subtle)",
              background: "var(--pill-bg)",
            }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-faint)" }}>💡 Ideal Answer Framework</p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{item.answerFramework}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InterviewQuestionsModal({ isOpen, onClose, questions, isLoading, onGenerate }) {
  if (!isOpen) return null;

  const handleDownload = () => {
    if (!questions?.length) return;
    const text = questions.map((q, i) =>
      `Q${i + 1} [${q.category}]: ${q.question}\n\nIdeal Answer Framework:\n${q.answerFramework}\n\n${"─".repeat(60)}\n`
    ).join("\n");
    const blob = new Blob([`RESUMEIQ — INTERVIEW PREP GUIDE\n${"═".repeat(40)}\n\n${text}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ResumeIQ_Interview_Questions.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = questions
    ? Object.entries(
        questions.reduce((acc, q) => ({ ...acc, [q.category]: (acc[q.category] || 0) + 1 }), {})
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 dark:bg-slate-950/80 light:bg-slate-900/60 backdrop-blur-md">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl border overflow-hidden"
        style={{
          background: "var(--glass-bg-heavy)",
          borderColor: "var(--glass-border)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b shrink-0" style={{ borderColor: "var(--glass-border)" }}>
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
              <MessageSquare className="h-5 w-5 text-indigo-500" />
              Interview Prep Guide
            </h2>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>AI-generated questions tailored to your resume & role gaps.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 transition-colors" style={{ color: "var(--text-muted)" }}>
            <X className="h-5 w-5 hover:text-indigo-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!questions && !isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <div className="rounded-xl bg-indigo-500/10 p-5 border border-indigo-500/20">
                <MessageSquare className="h-8 w-8 text-indigo-500" />
              </div>
              <div className="text-center">
                <h3 className="text-base font-bold mb-1" style={{ color: "var(--text-primary)" }}>Prepare for your interview</h3>
                <p className="text-xs max-w-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Generate 10 role-specific questions with ideal answer frameworks — covering behavioral, technical, situational, and culture-fit scenarios.
                </p>
              </div>
              <Button
                onClick={onGenerate}
                className="mt-2 rounded-xl font-semibold text-sm px-6 py-2.5"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #22d3ee)",
                  color: "#fff",
                  boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)",
                }}
              >
                Generate Questions
              </Button>
            </div>
          ) : isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="h-7 w-7 text-indigo-500 animate-spin" />
              <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>Generating your interview prep guide...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Category breakdown pills */}
              {counts.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {counts.map(([cat, n]) => {
                    const s = CATEGORY_STYLES[cat] || CATEGORY_STYLES["Technical"];
                    return (
                      <span key={cat} className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${s.color} ${s.bg} ${s.border}`}>
                        {n}× {cat}
                      </span>
                    );
                  })}
                </div>
              )}
              {questions.map((item, i) => (
                <QuestionCard key={i} item={item} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {questions?.length > 0 && (
          <div className="p-4 border-t flex items-center justify-between gap-3 shrink-0" style={{ borderColor: "var(--glass-border)" }}>
            <p className="text-[11px]" style={{ color: "var(--text-faint)" }}>Click any question to reveal the answer framework.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="rounded-xl text-xs border transition-colors"
              style={{
                borderColor: "var(--glass-border)",
                background: "var(--glass-bg)",
                color: "var(--text-secondary)",
              }}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Download Guide
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
