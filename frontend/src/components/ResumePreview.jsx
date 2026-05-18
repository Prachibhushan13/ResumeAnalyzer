import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

// Sanitize string to prevent XSS issues inside dangerouslySetInnerHTML
const sanitizeHTML = (text) => {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export default function ResumePreview({ extractedText, matchedKeywords = [], missingKeywords = [] }) {
  const highlightKeywords = () => {
    if (!extractedText) return "";

    let highlighted = sanitizeHTML(extractedText);

    // Combine and sort keywords by length (longest first) to prevent inner matching bugs
    const allKeywords = [
      ...matchedKeywords.map((kw) => ({ text: kw, type: "matched" })),
      ...missingKeywords.map((kw) => ({ text: kw, type: "missing" })),
    ].sort((a, b) => b.text.length - a.text.length);

    allKeywords.forEach(({ text, type }) => {
      if (!text || text.trim().length === 0) return;

      // Escape regex special chars to prevent syntax break
      const escaped = text.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`\\b(${escaped})\\b`, "gi");

      const className =
        type === "matched"
          ? "bg-green-500/20 text-green-700 dark:text-green-300 px-1 py-0.5 rounded font-semibold border border-green-500/30"
          : "bg-red-500/20 text-red-600 dark:text-red-400 px-1 py-0.5 rounded font-semibold border border-red-500/30";

      highlighted = highlighted.replace(regex, `<span class="${className}">$1</span>`);
    });

    // Replace linebreaks with <br/> for valid HTML output rendering
    return highlighted.replace(/\n/g, "<br />");
  };

  return (
    // === FEATURE: Keyword Highlighting ===
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Resume Preview & Keyword Highlights</CardTitle>
        <CardDescription>
          Live visual overlay of ATS keywords directly inside your extracted resume text.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-secondary/30 px-4 py-2.5 text-xs">
          <div className="font-semibold text-muted-foreground">Legend:</div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-green-500/20 border border-green-500/30" />
            <span className="font-semibold text-green-700 dark:text-green-300">Matched Keywords ({matchedKeywords.length})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-500/20 border border-red-500/30" />
            <span className="font-semibold text-red-600 dark:text-red-400">Missing Keywords ({missingKeywords.length})</span>
          </div>
        </div>

        {/* Scrollable Box */}
        <div className="max-h-[380px] overflow-y-auto rounded-2xl border border-border bg-slate-950/5 p-5 text-sm font-normal leading-relaxed text-foreground dark:bg-slate-900/20">
          <div
            className="whitespace-pre-wrap font-sans leading-7 select-text"
            dangerouslySetInnerHTML={{ __html: highlightKeywords() || "No text available." }}
          />
        </div>
        
      </CardContent>
    </Card>
  );
}
