import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Color mapping for overall match score levels
const getScoreColor = (score) => {
  if (score <= 40) return { hex: "#ef4444", bgClass: "bg-red-500/10", textClass: "text-red-600 dark:text-red-400", label: "Needs work", glow: "rgba(239, 68, 68, 0.3)" };
  if (score <= 70) return { hex: "#eab308", bgClass: "bg-yellow-500/10", textClass: "text-yellow-600 dark:text-yellow-400", label: "Moderate fit", glow: "rgba(234, 179, 8, 0.3)" };
  return { hex: "#22c55e", bgClass: "bg-green-500/10", textClass: "text-green-600 dark:text-green-400", label: "Strong fit", glow: "rgba(34, 197, 94, 0.3)" };
};

export default function ScoreCard({ score, scoreBreakdown }) {
  const normalized = Math.max(0, Math.min(100, score || 0));
  const { hex, bgClass, textClass, label, glow } = getScoreColor(normalized);

  const breakdown = scoreBreakdown || { skills: 0, experience: 0, education: 0 };
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference - (normalized / 100) * circumference;

  return (
    // === REDESIGN: Premium Score Card ===
    <div
      className="relative overflow-hidden rounded-2xl p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-[2px]"
      style={{
        background: "var(--glass-bg)",
        border: "1px solid var(--glass-border)",
        backgroundImage: "radial-gradient(rgba(99, 102, 241, var(--noise-opacity)) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
        boxShadow: "var(--card-shadow)",
      }}
    >
      <div className="mb-6">
        <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Match Score Evaluation</h3>
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Comprehensive compatibility metrics calculated against the role description.</p>
      </div>

      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        
        {/* Large Circular Gauge SVG */}
        <div className="flex flex-col items-center justify-center gap-4 self-center md:self-auto shrink-0">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <svg className="h-40 w-40 -rotate-90" viewBox="0 0 140 140">
              {/* Drop shadow filter for active gauge circle glow */}
              <defs>
                <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <circle
                cx="70"
                cy="70"
                r="52"
                stroke="var(--progress-track)"
                strokeWidth="10"
                fill="none"
              />
              <motion.circle
                cx="70"
                cy="70"
                r="52"
                stroke={hex}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: animate ? strokeDashoffset : circumference }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                strokeDasharray={circumference}
                style={{
                  filter: `drop-shadow(0 0 6px ${glow})`,
                }}
              />
            </svg>
            <div className="absolute text-center select-none">
              <div className="text-4xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>{normalized}</div>
              <div className="text-[10px] uppercase font-bold tracking-wider mt-0.5" style={{ color: "var(--text-faint)" }}>out of 100</div>
            </div>
          </div>
          <div className="text-center">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider border ${textClass}`}
              style={{
                background: bgClass,
                borderColor: `${hex}20`,
              }}
            >
              {label}
            </span>
          </div>
        </div>

        {/* Horizontal Progress Bars */}
        <div className="flex-1 space-y-6 w-full">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
              Assessment Breakdown
            </div>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--text-faint)" }}>
              Evaluated across technical capabilities, experience overlap, and academic background.
            </p>
          </div>

          <div className="space-y-4">
            
            {/* Skills Bar - Indigo Gradient */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: "var(--text-secondary)" }}>Core & Technical Skills</span>
                <span className="font-bold text-indigo-500 dark:text-indigo-400">{breakdown.skills}%</span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden border" style={{ background: "var(--progress-track)", borderColor: "var(--glass-border-subtle)" }}>
                <div
                  style={{
                    width: animate ? `${breakdown.skills}%` : "0%",
                    background: "linear-gradient(90deg, #6366f1, #818cf8)",
                    boxShadow: "0 0 10px rgba(99, 102, 241, 0.3)",
                  }}
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                />
              </div>
            </div>

            {/* Experience Bar - Cyan Gradient */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: "var(--text-secondary)" }}>Professional Experience</span>
                <span className="font-bold text-cyan-600 dark:text-cyan-400">{breakdown.experience}%</span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden border" style={{ background: "var(--progress-track)", borderColor: "var(--glass-border-subtle)" }}>
                <div
                  style={{
                    width: animate ? `${breakdown.experience}%` : "0%",
                    background: "linear-gradient(90deg, #22d3ee, #06b6d4)",
                    boxShadow: "0 0 10px rgba(34, 211, 238, 0.3)",
                  }}
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                />
              </div>
            </div>

            {/* Education Bar - Violet Gradient */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: "var(--text-secondary)" }}>Education & Credentials</span>
                <span className="font-bold text-violet-500 dark:text-violet-400">{breakdown.education}%</span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden border" style={{ background: "var(--progress-track)", borderColor: "var(--glass-border-subtle)" }}>
                <div
                  style={{
                    width: animate ? `${breakdown.education}%` : "0%",
                    background: "linear-gradient(90deg, #a78bfa, #c084fc)",
                    boxShadow: "0 0 10px rgba(167, 139, 250, 0.3)",
                  }}
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
