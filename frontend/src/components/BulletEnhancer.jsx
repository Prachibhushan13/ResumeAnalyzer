import React, { useState } from "react";
import { Sparkles, Copy, Check, RotateCcw, Loader2 } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";

export default function BulletEnhancer({ missingKeywords, apiEndpoint }) {
  const [bullet, setBullet] = useState("");
  const [targetSkill, setTargetSkill] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleEnhance = async (e) => {
    e.preventDefault();
    if (!bullet.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {
      const response = await fetch(`${apiEndpoint}/analyze/optimize-bullet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bullet, target_skill: targetSkill }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to optimize bullet point.");
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to optimize bullet point. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result?.optimizedBullet) return;
    navigator.clipboard.writeText(result.optimizedBullet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setBullet("");
    setTargetSkill("");
    setResult(null);
    setError("");
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Input Form */}
        <Card className="riq-card">
          <CardContent className="p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Interactive Bullet Enhancer
            </h3>
            <p className="text-xs leading-relaxed text-slate-400 mb-5">
              Drafting a new resume section or editing an existing bullet? Paste it below, specify a target skill/metric, and watch the AI inject metrics and action verbs.
            </p>

            <form onSubmit={handleEnhance} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Original Bullet Point</label>
                <textarea
                  value={bullet}
                  onChange={(e) => setBullet(e.target.value)}
                  placeholder="e.g., I worked on the React website and fixed bugs."
                  rows="4"
                  maxLength="500"
                  required
                  className="w-full text-xs font-medium rounded-xl p-3 bg-white/5 border border-white/10 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none"
                  style={{ background: "var(--input-bg)", borderColor: "var(--input-border)" }}
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                  <span>Aim for action + metrics</span>
                  <span>{bullet.length}/500</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Target Skill / Focus Area (Optional)</label>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={targetSkill}
                    onChange={(e) => setTargetSkill(e.target.value)}
                    placeholder="e.g., Performance, Redux, AWS"
                    className="flex-1 text-xs font-semibold rounded-xl px-3 py-2 bg-white/5 border border-white/10 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                    style={{ background: "var(--input-bg)", borderColor: "var(--input-border)" }}
                  />
                  
                  {missingKeywords?.length > 0 && (
                    <select
                      onChange={(e) => {
                        if (e.target.value) setTargetSkill(e.target.value);
                      }}
                      value=""
                      className="text-xs font-semibold rounded-xl px-3 py-2 bg-white/5 border border-white/10 text-slate-200 cursor-pointer focus:outline-none focus:border-indigo-500/50"
                      style={{ background: "var(--input-bg)", borderColor: "var(--input-border)" }}
                    >
                      <option value="" disabled>Missing Skills...</option>
                      {missingKeywords.map((k) => (
                        <option key={k} value={k} style={{ background: "#0a0f1e" }}>{k}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={loading || !bullet.trim()}
                  className="rounded-xl text-xs font-semibold px-5 py-2.5 flex-1 select-none"
                  style={{
                    background: "linear-gradient(135deg, #6366f1, #22d3ee)",
                    color: "#fff",
                    boxShadow: "0 0 15px rgba(99, 102, 241, 0.2)",
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Optimizing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      Optimize Bullet
                    </>
                  )}
                </Button>

                {result && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="rounded-xl border transition-all duration-300 p-2.5"
                    style={{
                      background: "var(--glass-bg)",
                      borderColor: "var(--glass-border)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/15 p-3.5 text-center text-xs font-semibold text-red-400">
                  ⚠️ {error}
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Right: Results Comparison */}
        <div className="flex flex-col gap-4">
          {!result && !loading ? (
            <div className="h-full rounded-2xl border flex flex-col items-center justify-center p-8 text-center" 
              style={{ background: "var(--empty-state-bg)", borderColor: "var(--glass-border)" }}
            >
              <div className="rounded-xl bg-indigo-500/10 p-4 border border-indigo-500/20 text-indigo-500 mb-3">
                <Sparkles className="h-6 w-6" />
              </div>
              <h4 className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Awaiting Input</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 max-w-xs mt-1">
                Enter your current resume bullet point on the left. AI will rewrite it with active verbs and quantifiable impacts.
              </p>
            </div>
          ) : loading ? (
            <div className="h-full rounded-2xl border flex flex-col items-center justify-center p-8 text-center" 
              style={{ background: "var(--empty-state-bg)", borderColor: "var(--glass-border)" }}
            >
              <Loader2 className="h-7 w-7 text-indigo-500 animate-spin mb-3" />
              <h4 className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Rewriting Bullet...</h4>
              <p className="text-[11px] leading-relaxed text-slate-500">Injecting key verbs, metric parameters, and structuring for ATS parser matching.</p>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
              {/* Original Bullet Display */}
              <div className="rounded-2xl border p-4 bg-slate-500/5" style={{ borderColor: "var(--glass-border)" }}>
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Original</span>
                <p className="text-xs leading-relaxed text-slate-400 font-medium italic">"{bullet}"</p>
              </div>

              {/* Enhanced Bullet Display */}
              <div className="rounded-2xl border p-5 relative overflow-hidden" 
                style={{ 
                  background: "linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(34, 211, 238, 0.04))",
                  borderColor: "rgba(99, 102, 241, 0.25)"
                }}
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-400" />
                <div className="flex justify-between items-start gap-3 mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-400 block">AI Enhanced Bullet</span>
                  <Button
                    onClick={handleCopy}
                    size="sm"
                    className="rounded-lg h-7 px-2.5 text-[10px] font-bold border flex items-center gap-1 transition-all"
                    style={{
                      background: "rgba(255, 255, 255, 0.05)",
                      borderColor: "rgba(255, 255, 255, 0.08)",
                      color: copied ? "#34d399" : "var(--text-primary)"
                    }}
                  >
                    {copied ? (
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
                
                <p className="text-xs leading-relaxed text-slate-100 font-bold border-l-2 border-indigo-500 pl-3">
                  {result.optimizedBullet}
                </p>

                {result.explanation && (
                  <div className="mt-4 pt-4 border-t border-indigo-500/10 text-[11px] leading-relaxed text-slate-400 font-medium">
                    <span className="font-bold text-slate-300">Why this works:</span> {result.explanation}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
