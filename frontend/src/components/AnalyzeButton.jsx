import { useEffect, useState } from "react";

const CYCLES = [
  "Parsing resume...",
  "Comparing keywords...",
  "Generating feedback...",
  "Almost ready..."
];

export default function AnalyzeButton({ disabled, isLoading, onClick }) {
  const [cycleIndex, setCycleIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      setCycleIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCycleIndex((prev) => (prev + 1) % CYCLES.length);
        setFade(true);
      }, 200);
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading]);

  return (
    // === REDESIGN: Premium Analyze Button ===
    <button
      disabled={disabled || isLoading}
      onClick={onClick}
      className="relative flex items-center justify-center gap-3 min-w-[280px] py-4 px-8 rounded-2xl font-bold text-sm tracking-wider uppercase text-white transition-all duration-300 select-none btn-shimmer hover:scale-[1.02] active:scale-[0.98]"
      style={
        disabled
          ? {
              background: "var(--pill-bg)",
              border: "1px solid var(--pill-border)",
              color: "var(--text-faint)",
              cursor: "not-allowed",
              boxShadow: "none",
            }
          : isLoading
          ? {
              background: "linear-gradient(135deg, #6366f1, #22d3ee)",
              boxShadow: "0 0 40px rgba(99, 102, 241, 0.4)",
              cursor: "wait",
            }
          : {
              background: "linear-gradient(135deg, #6366f1, #22d3ee)",
              boxShadow: "0 0 30px rgba(99, 102, 241, 0.3)",
              cursor: "pointer",
            }
      }
    >
      {isLoading ? (
        <div className="flex items-center gap-3">
          {/* Staggered Bouncing Dots */}
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-white bounce-dot-1" />
            <span className="h-1.5 w-1.5 rounded-full bg-white bounce-dot-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-white bounce-dot-3" />
          </div>
          <span className={`transition-all duration-200 normal-case font-semibold ${fade ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
            {CYCLES[cycleIndex]}
          </span>
        </div>
      ) : (
        <>
          <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <span>Analyze Resume</span>
        </>
      )}
    </button>
  );
}
