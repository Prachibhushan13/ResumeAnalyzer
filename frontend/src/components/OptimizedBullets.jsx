import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

export default function OptimizedBullets({ bullets = [] }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!bullets || bullets.length === 0) return null;

  return (
    // === FEATURE: Optimized Resume Suggestions ===
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Suggested Rewrites</CardTitle>
        <CardDescription>
          ATS-optimized versions of your resume bullet points injecting missing core keywords.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          {bullets.map((bullet, idx) => (
            <div key={idx} className="grid gap-4 lg:grid-cols-2">
              
              {/* Original Bullet Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-border bg-muted/40 p-4">
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Original Bullet
                  </div>
                  <p className="text-sm italic leading-relaxed text-muted-foreground select-text">
                    "{bullet.original}"
                  </p>
                </div>
              </div>

              {/* Rewritten Bullet Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-green-500/20 bg-green-500/5 p-4 dark:border-green-500/10 dark:bg-green-950/10">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-green-700 dark:text-green-400">
                      ATS-Optimized Bullet
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-green-700 hover:bg-green-500/10 hover:text-green-700 dark:text-green-400 dark:hover:bg-green-950/20"
                      onClick={() => handleCopy(bullet.rewritten, idx)}
                    >
                      {copiedIndex === idx ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                  <p className="text-sm font-semibold leading-relaxed text-green-800 dark:text-green-300 select-text">
                    "{bullet.rewritten}"
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
