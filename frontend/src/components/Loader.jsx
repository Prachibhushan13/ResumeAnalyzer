import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Loader2 } from "lucide-react";

// === FEATURE: Loading States with Streaming UX ===
const MESSAGES = [
  "📄 Parsing your resume...",
  "🔍 Comparing with job description...",
  "🤖 Generating AI feedback...",
  "✨ Almost done..."
];

export default function Loader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    // Cycle loading texts every 2 seconds
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid gap-6">
      
      {/* Streaming Status Card */}
      <Card className="border border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-8 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <h3 className="text-lg font-bold text-primary animate-pulse transition-all duration-300">
            {MESSAGES[messageIndex]}
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            Please stand by. Gemini is performing structural overlap parsing, scoring assessments, and bullet point optimizations.
          </p>
        </CardContent>
      </Card>

      {/* Shimmering Skeletons */}
      <Card>
        <CardHeader>
          <div className="h-6 w-32 animate-pulse rounded-full bg-secondary" />
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="h-40 animate-pulse rounded-3xl bg-secondary" />
          <div className="space-y-4">
            <div className="h-5 w-32 animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-full animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-secondary" />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 pt-6">
            <div className="h-5 w-40 animate-pulse rounded-full bg-secondary" />
            <div className="h-16 animate-pulse rounded-2xl bg-secondary" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 pt-6">
            <div className="h-5 w-40 animate-pulse rounded-full bg-secondary" />
            <div className="h-16 animate-pulse rounded-2xl bg-secondary" />
          </CardContent>
        </Card>
      </div>
      
    </div>
  );
}
