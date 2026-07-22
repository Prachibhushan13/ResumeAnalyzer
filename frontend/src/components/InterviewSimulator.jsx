import React, { useState } from "react";
import { MessageSquare, Award, CheckCircle2, Copy, Check, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent } from "./ui/card";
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

export default function InterviewSimulator({ questions, apiEndpoint, isLoading, onGenerate }) {
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [grading, setGrading] = useState({}); // Stores grades by question index
  const [loading, setLoading] = useState({}); // Loading states by question index
  const [copiedAnswer, setCopiedAnswer] = useState(false);

  const handleGrade = async (idx, question, category) => {
    if (!userAnswer.trim()) return;

    setLoading((prev) => ({ ...prev, [idx]: true }));

    try {
      const response = await fetch(`${apiEndpoint}/analyze/grade-answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer: userAnswer, category }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to grade answer.");

      setGrading((prev) => ({ ...prev, [idx]: data }));
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to grade answer.");
    } finally {
      setLoading((prev) => ({ ...prev, [idx]: false }));
    }
  };

  const handleCopyModelAnswer = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedAnswer(true);
    setTimeout(() => setCopiedAnswer(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Title */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
          <MessageSquare className="h-4 w-4 text-indigo-500" />
          Interactive Interview Simulator
        </h3>
        <p className="text-xs leading-relaxed text-slate-400 max-w-2xl">
          Select any of the AI-generated questions below, type your answer, and receive a performance score, STAR checklist rating, and professional model answer optimization.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Questions List */}
        <div className="lg:col-span-1 space-y-2.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Select a Question</span>
          {questions?.map((item, idx) => {
            const style = CATEGORY_STYLES[item.category] || CATEGORY_STYLES["Technical"];
            const isSelected = selectedQuestionIdx === idx;

            return (
              <button
                key={idx}
                onClick={() => {
                  setSelectedQuestionIdx(idx);
                  setUserAnswer("");
                }}
                className="w-full flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all duration-200"
                style={{
                  background: isSelected ? "var(--pill-bg)" : "var(--glass-bg)",
                  borderColor: isSelected ? style.dot + "40" : "var(--glass-border)",
                  boxShadow: isSelected ? `0 0 10px ${style.dot}10` : "none",
                }}
              >
                <span 
                  className="mt-0.5 shrink-0 flex h-4.5 w-4.5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                  style={{ background: style.dot }}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <span className={`text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${style.color} ${style.bg} ${style.border} inline-block mb-1`}>
                    {item.category}
                  </span>
                  <p className="text-xs font-semibold leading-relaxed truncate" style={{ color: "var(--text-primary)" }}>
                    {item.question}
                  </p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-500 self-center shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Right Column: Simulator Workspace */}
        <div className="lg:col-span-2">
          {selectedQuestionIdx === null ? (
            <div 
              className="h-full rounded-2xl border flex flex-col items-center justify-center p-12 text-center"
              style={{ background: "var(--empty-state-bg)", borderColor: "var(--glass-border)" }}
            >
              <div className="rounded-xl bg-indigo-500/10 p-5 border border-indigo-500/20 text-indigo-500 mb-3">
                <MessageSquare className="h-7 w-7" />
              </div>
              <h4 className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Ready for Simulator</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 max-w-sm mt-1">
                Pick a mock interview question from the side menu to begin your practice run.
              </p>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
              {/* Question Context Card */}
              <Card className="riq-card" style={{ borderColor: (CATEGORY_STYLES[questions[selectedQuestionIdx].category] || CATEGORY_STYLES["Technical"]).dot + "25" }}>
                <CardContent className="p-5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Active Question</span>
                  <h4 className="text-sm font-bold text-slate-100 mt-1" style={{ color: "var(--text-primary)" }}>
                    {questions[selectedQuestionIdx].question}
                  </h4>
                  
                  {questions[selectedQuestionIdx].answerFramework && (
                    <div className="mt-3 rounded-lg border p-3 bg-slate-500/5 text-[11px] leading-relaxed text-slate-400">
                      <span className="font-bold text-slate-300">💡 Framework Tip:</span> {questions[selectedQuestionIdx].answerFramework}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Textarea answer input */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                  <span>Your Practice Response</span>
                  <span>{userAnswer.length}/2000 chars</span>
                </div>
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="e.g., I faced a situation where our React app was failing to load data under high-traffic. I resolved this by..."
                  rows="6"
                  maxLength="2000"
                  disabled={loading[selectedQuestionIdx]}
                  className="w-full text-xs font-medium rounded-xl p-3 bg-white/5 border border-white/10 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none"
                  style={{ background: "var(--input-bg)", borderColor: "var(--input-border)" }}
                />
                <Button
                  onClick={() => handleGrade(selectedQuestionIdx, questions[selectedQuestionIdx].question, questions[selectedQuestionIdx].category)}
                  disabled={loading[selectedQuestionIdx] || !userAnswer.trim()}
                  className="rounded-xl text-xs font-semibold px-5 py-2.5 flex items-center gap-1.5 self-start select-none w-full"
                  style={{
                    background: "linear-gradient(135deg, #6366f1, #22d3ee)",
                    color: "#fff",
                    boxShadow: "0 0 15px rgba(99, 102, 241, 0.2)",
                  }}
                >
                  {loading[selectedQuestionIdx] ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Evaluating & Grading Answer...
                    </>
                  ) : (
                    <>
                      <Award className="h-3.5 w-3.5" />
                      Submit & Grade Answer
                    </>
                  )}
                </Button>
              </div>

              {/* Grading Results */}
              {grading[selectedQuestionIdx] && !loading[selectedQuestionIdx] && (
                <div className="space-y-5 border-t pt-5 border-slate-500/10 animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ borderColor: "var(--glass-border)" }}>
                  
                  {/* Score & General Feedback */}
                  <div className="grid gap-4 sm:grid-cols-4 items-center">
                    <div className="sm:col-span-1 rounded-2xl border p-4 text-center bg-slate-500/5 flex flex-col justify-center h-full" style={{ borderColor: "var(--glass-border)" }}>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Score</span>
                      <span className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                        {grading[selectedQuestionIdx].score}%
                      </span>
                      <span className="text-[8px] font-bold text-slate-500 uppercase mt-1">STAR grade</span>
                    </div>

                    <div className="sm:col-span-3">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Evaluator Feedback</span>
                      <p className="text-xs leading-relaxed text-slate-300" style={{ color: "var(--text-secondary)" }}>
                        {grading[selectedQuestionIdx].feedback}
                      </p>
                    </div>
                  </div>

                  {/* STAR Breakdown */}
                  {grading[selectedQuestionIdx].starRating && (
                    <Card className="riq-card">
                      <CardContent className="p-4 space-y-3.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">STAR Rubric Check</span>
                        
                        <div className="grid gap-3 sm:grid-cols-2">
                          <StarCheck label="Situation" text={grading[selectedQuestionIdx].starRating.situation} />
                          <StarCheck label="Task" text={grading[selectedQuestionIdx].starRating.task} />
                          <StarCheck label="Action" text={grading[selectedQuestionIdx].starRating.action} />
                          <StarCheck label="Result" text={grading[selectedQuestionIdx].starRating.result} />
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Model Answer Optimization */}
                  {grading[selectedQuestionIdx].repairedAnswer && (
                    <div className="rounded-2xl border p-5 relative overflow-hidden" 
                      style={{ 
                        background: "linear-gradient(135deg, rgba(52, 211, 153, 0.08), rgba(34, 211, 238, 0.03))",
                        borderColor: "rgba(52, 211, 153, 0.25)"
                      }}
                    >
                      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-400" />
                      <div className="flex justify-between items-start gap-3 mb-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                          <Sparkles className="h-3 w-3" /> Upgraded Model Answer
                        </span>
                        <Button
                          onClick={() => handleCopyModelAnswer(grading[selectedQuestionIdx].repairedAnswer)}
                          size="sm"
                          className="rounded-lg h-7 px-2.5 text-[10px] font-bold border flex items-center gap-1 transition-all"
                          style={{
                            background: "rgba(255, 255, 255, 0.05)",
                            borderColor: "rgba(255, 255, 255, 0.08)",
                            color: copiedAnswer ? "#34d399" : "var(--text-primary)"
                          }}
                        >
                          {copiedAnswer ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-100 font-medium">
                        {grading[selectedQuestionIdx].repairedAnswer}
                      </p>
                    </div>
                  )}

                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StarCheck({ label, text }) {
  // Simple check if it is positive feedback
  const containsNeeds = text?.toLowerCase().includes("need") || text?.toLowerCase().includes("lack") || text?.toLowerCase().includes("miss");
  return (
    <div className="rounded-xl border p-3 bg-white/5 flex gap-2.5 items-start" style={{ borderColor: "var(--glass-border)" }}>
      <CheckCircle2 className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${containsNeeds ? "text-amber-500" : "text-emerald-400"}`} />
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">{label}</span>
        <p className="text-[11px] leading-normal text-slate-400 mt-0.5">{text}</p>
      </div>
    </div>
  );
}
