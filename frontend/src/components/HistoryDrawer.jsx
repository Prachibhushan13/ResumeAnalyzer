import { Calendar, FileText, History, X, TrendingUp } from "lucide-react";
import { Button } from "./ui/button";

// SVG Sparkline showing score progression over time
function ScoreTrendChart({ historyList }) {
  // history is newest-first; chart shows oldest→newest (left→right)
  const data = [...historyList].reverse();
  if (data.length < 2) return null;

  const W = 320;
  const H = 64;
  const pad = 8;
  const scores = data.map((d) => d.matchScore);
  const minS = Math.max(0, Math.min(...scores) - 10);
  const maxS = Math.min(100, Math.max(...scores) + 10);
  const range = maxS - minS || 1;

  const xOf = (i) => pad + (i / (data.length - 1)) * (W - pad * 2);
  const yOf = (s) => H - pad - ((s - minS) / range) * (H - pad * 2);

  const points = data.map((d, i) => `${xOf(i)},${yOf(d.matchScore)}`).join(" ");
  const areaPoints = [
    `${pad},${H - pad}`,
    ...data.map((d, i) => `${xOf(i)},${yOf(d.matchScore)}`),
    `${W - pad},${H - pad}`,
  ].join(" ");

  const lastScore = scores[scores.length - 1];
  const firstScore = scores[0];
  const trending = lastScore >= firstScore;

  return (
    <div className="mb-5 rounded-xl border p-4" style={{ background: "var(--pill-bg)", borderColor: "var(--glass-border-subtle)" }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
          <TrendingUp className="h-3 w-3" /> Score Trend
        </span>
        <span className={`text-[10px] font-bold ${ trending ? "text-emerald-500 dark:text-emerald-400" : "text-red-500 dark:text-red-400" }`}>
          {trending ? "▲" : "▼"} {Math.abs(lastScore - firstScore)}pts
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 56 }}>
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={trending ? "#22d3ee" : "#f87171"} stopOpacity="0.15" />
            <stop offset="100%" stopColor={trending ? "#22d3ee" : "#f87171"} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#spark-fill)" />
        <polyline
          points={points}
          fill="none"
          stroke={trending ? "#22d3ee" : "#f87171"}
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {data.map((d, i) => (
          <circle key={i} cx={xOf(i)} cy={yOf(d.matchScore)} r="3"
            fill={trending ? "#22d3ee" : "#f87171"} stroke="var(--app-bg)" strokeWidth="1.5" />
        ))}
      </svg>
      <div className="flex justify-between mt-1">
        <span className="text-[9px]" style={{ color: "var(--text-faint)" }}>Oldest</span>
        <span className="text-[9px]" style={{ color: "var(--text-faint)" }}>Most Recent</span>
      </div>
    </div>
  );
}

export default function HistoryDrawer({ isOpen, onClose, historyList, onSelectCard, currentId }) {
  if (!isOpen) return null;

  return (
    // === FEATURE: Redesigned Premium History Sidebar Drawer ===
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 dark:bg-slate-950/60 light:bg-slate-900/60 backdrop-blur-md">
      
      {/* Overlay click to close */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />
      
      <div
        className="w-full max-w-md h-full border-l p-6 shadow-2xl flex flex-col justify-between backdrop-blur-2xl transition-all duration-300"
        style={{
          background: "var(--drawer-bg)",
          borderLeft: "1px solid var(--drawer-border)",
        }}
      >
        <div>
          
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b pb-4 mb-6" style={{ borderColor: "var(--glass-border)" }}>
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-indigo-500" />
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Analysis History</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full h-8 w-8 transition-colors"
              style={{ color: "var(--text-muted)" }}
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Score Trend Sparkline (shown when 2+ entries) */}
          <ScoreTrendChart historyList={historyList} />

          {/* Scrollable list of past cards */}
          <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-140px)] pr-1">
            {historyList.length === 0 ? (
              <div className="text-center py-16 text-sm font-medium" style={{ color: "var(--text-faint)" }}>
                No recent analyses found. Upload a resume to start!
              </div>
            ) : (
              historyList.map((item) => {
                const isActive = item.id === currentId;
                const formattedDate = new Date(item.timestamp).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectCard(item);
                      onClose();
                    }}
                    className="flex flex-col gap-3 rounded-xl border p-4 cursor-pointer transition-all duration-200 hover:-translate-y-[2px]"
                    style={{
                      background: isActive ? "rgba(99, 102, 241, 0.08)" : "var(--glass-bg)",
                      border: isActive ? "1px solid var(--card-top-border-indigo)" : "1px solid var(--glass-border)",
                      boxShadow: isActive ? "0 0 15px rgba(99, 102, 241, 0.15)" : "none",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold truncate max-w-[200px]">
                        <FileText className="h-4 w-4 shrink-0 text-indigo-500" />
                        <span className="truncate font-medium" style={{ color: "var(--text-secondary)" }} title={item.filename}>{item.filename}</span>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          item.matchScore >= 71
                            ? "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20"
                            : item.matchScore >= 41
                            ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/20"
                            : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
                        }`}
                      >
                        {item.matchScore}% Match
                      </span>
                    </div>

                    <p className="text-xs line-clamp-2 italic leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      "{item.jobDescriptionSnippet}..."
                    </p>

                    <div className="flex items-center gap-1.5 text-[10px] font-medium mt-1" style={{ color: "var(--text-faint)" }}>
                      <Calendar className="h-3 w-3 text-cyan-500" />
                      <span>{formattedDate}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="border-t pt-4 text-center text-xs font-medium" style={{ color: "var(--text-faint)", borderColor: "var(--glass-border)" }}>
          Showing up to 5 local analyses.
        </div>
      </div>
    </div>
  );
}
