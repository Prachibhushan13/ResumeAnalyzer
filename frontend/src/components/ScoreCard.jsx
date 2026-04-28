import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

const getScoreTone = (score) => {
  if (score < 40) return { color: "#ef4444", label: "Needs work" };
  if (score < 70) return { color: "#f59e0b", label: "Moderate fit" };
  return { color: "#22c55e", label: "Strong fit" };
};

export default function ScoreCard({ score }) {
  const normalized = Math.max(0, Math.min(100, score || 0));
  const { color, label } = getScoreTone(normalized);
  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference - (normalized / 100) * circumference;

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Match Score</CardTitle>
        <CardDescription>How well the resume aligns with the role.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-6">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <svg className="h-40 w-40 -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r="52"
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              className="text-secondary"
            />
            <motion.circle
              cx="70"
              cy="70"
              r="52"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              strokeDasharray={circumference}
            />
          </svg>
          <div className="absolute text-center">
            <div className="text-4xl font-extrabold">{normalized}</div>
            <div className="text-sm text-muted-foreground">out of 100</div>
          </div>
        </div>
        <div className="flex-1">
          <div className="mb-2 text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
            Assessment
          </div>
          <div className="text-2xl font-bold" style={{ color }}>
            {label}
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            The score blends technical keyword coverage, stated experience overlap, and recruiter-style ATS alignment.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
