import { useMemo } from "react";
import { BookOpen, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";

// Flesch-Kincaid Grade Level: 0.39 * (words/sentences) + 11.8 * (syllables/words) - 15.59
function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, "");
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  word = word.replace(/^y/, "");
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

function computeReadability(text) {
  if (!text || text.trim().length < 50) return null;

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 3);
  const words = text.split(/\s+/).filter((w) => w.match(/[a-zA-Z]/));
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

  if (sentences.length === 0 || words.length === 0) return null;

  const avgWordsPerSentence = words.length / sentences.length;
  const avgSyllablesPerWord = syllables / words.length;
  const gradeLevel = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  const clamped = Math.max(1, Math.min(18, Math.round(gradeLevel * 10) / 10));

  // Flesch Reading Ease: 206.835 - 1.015*(words/sentences) - 84.6*(syllables/words)
  const ease = Math.round(206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord);
  const easeClamped = Math.max(0, Math.min(100, ease));

  return {
    gradeLevel: clamped,
    readingEase: easeClamped,
    wordCount: words.length,
    sentenceCount: sentences.length,
    avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
    avgSyllablesPerWord: Math.round(avgSyllablesPerWord * 10) / 10,
  };
}

function getGradeFeedback(grade) {
  if (grade <= 8) return { label: "Very Easy", icon: CheckCircle2, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", tip: "Excellent — easily readable by any recruiter." };
  if (grade <= 10) return { label: "Easy", icon: CheckCircle2, color: "text-green-600 dark:text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", tip: "Great readability. Clear and professional." };
  if (grade <= 12) return { label: "Standard", icon: TrendingUp, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20", tip: "Acceptable. Try shortening some sentences for clarity." };
  if (grade <= 14) return { label: "Advanced", icon: TrendingUp, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20", tip: "Slightly complex — consider simplifying for quick scanning." };
  return { label: "Complex", icon: AlertTriangle, color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", tip: "Too complex. Recruiters skim resumes; target Grade 9–11." };
}

function GradeMeter({ grade }) {
  const pct = Math.min(100, ((grade - 1) / 17) * 100);
  // Color shifts from green (low) to red (high)
  const color = grade <= 10 ? "#22c55e" : grade <= 12 ? "#eab308" : "#ef4444";

  return (
    <div className="relative h-2.5 w-full rounded-full overflow-hidden border" style={{ background: "var(--progress-track)", borderColor: "var(--glass-border-subtle)" }}>
      <div
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}60` }}
      />
    </div>
  );
}

export default function ReadabilityCard({ extractedText }) {
  const stats = useMemo(() => computeReadability(extractedText), [extractedText]);

  if (!stats) return null;

  const feedback = getGradeFeedback(stats.gradeLevel);
  const FeedbackIcon = feedback.icon;

  const statItems = [
    { label: "Word Count", value: stats.wordCount.toLocaleString() },
    { label: "Sentences", value: stats.sentenceCount },
    { label: "Avg Words/Sentence", value: stats.avgWordsPerSentence },
    { label: "Avg Syllables/Word", value: stats.avgSyllablesPerWord },
    { label: "Reading Ease Score", value: `${stats.readingEase}/100` },
  ];

  return (
    <div
      className="rounded-2xl p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-[2px]"
      style={{
        background: "var(--glass-bg)",
        border: "1px solid var(--glass-border)",
        backgroundImage: "radial-gradient(rgba(99, 102, 241, var(--noise-opacity)) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
        boxShadow: "var(--card-shadow)",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <BookOpen className="h-4 w-4 text-indigo-500" />
            Readability Analysis
          </h3>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Flesch-Kincaid grade level computed from your extracted resume text.</p>
        </div>

        {/* Grade badge */}
        <div className="text-center shrink-0 ml-4">
          <div className="text-3xl font-extrabold tracking-tight leading-none" style={{ color: "var(--text-primary)" }}>{stats.gradeLevel}</div>
          <div className="text-[10px] uppercase font-bold tracking-wider mt-0.5" style={{ color: "var(--text-faint)" }}>Grade Level</div>
        </div>
      </div>

      {/* Grade meter */}
      <div className="mb-2">
        <GradeMeter grade={stats.gradeLevel} />
        <div className="flex justify-between mt-1">
          <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>Grade 1 (Easiest)</span>
          <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>Grade 18 (Most Complex)</span>
        </div>
      </div>

      {/* Feedback badge */}
      <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 mt-3 border text-xs font-semibold ${feedback.color} ${feedback.bg} ${feedback.border}`}>
        <FeedbackIcon className="h-3.5 w-3.5" />
        {feedback.label} — {feedback.tip}
      </div>

      {/* Stats grid */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {statItems.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl p-3 border text-center"
            style={{
              borderColor: "var(--glass-border-subtle)",
              background: "var(--pill-bg)",
            }}
          >
            <div className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{value}</div>
            <div className="text-[10px] font-medium mt-0.5" style={{ color: "var(--text-faint)" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Target tip */}
      <p className="mt-4 text-[11px] leading-relaxed border-t pt-3" style={{ color: "var(--text-faint)", borderColor: "var(--glass-border-subtle)" }}>
        🎯 <strong style={{ color: "var(--text-muted)" }}>Target zone:</strong> Grade 9–11 (Reading Ease 50–70). Short, punchy bullets are easier to scan and preferred by ATS systems.
      </p>
    </div>
  );
}
