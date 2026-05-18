import { Check, Copy, Download, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

export default function CoverLetterModal({ isOpen, onClose, coverLetterText, isLoading, onGenerate }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && !coverLetterText && !isLoading) {
      onGenerate();
    }
  }, [isOpen]);

  const handleCopy = () => {
    if (!coverLetterText) return;
    navigator.clipboard.writeText(coverLetterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!coverLetterText) return;
    const element = document.createElement("a");
    const file = new Blob([coverLetterText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "ResumeIQ_Cover_Letter.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!isOpen) return null;

  return (
    // === FEATURE: Cover Letter Generator Modal ===
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl rounded-[28px] border border-border bg-background p-6 shadow-2xl">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
          <div>
            <h3 className="text-xl font-bold">Tailored Cover Letter</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Professionally drafted cover letter highlighting your experience overlap against role criteria.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full h-8 w-8 text-muted-foreground hover:bg-secondary"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Scrollable Letter Area */}
        <div className="min-h-[250px] max-h-[400px] overflow-y-auto rounded-2xl border border-border bg-slate-950/5 p-5 text-sm leading-relaxed dark:bg-slate-900/20">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-semibold text-muted-foreground">Drafting your cover letter with Gemini...</p>
            </div>
          ) : coverLetterText ? (
            <pre className="whitespace-pre-wrap font-sans select-text text-foreground leading-7">
              {coverLetterText}
            </pre>
          ) : (
            <p className="text-center py-16 text-muted-foreground text-sm">Failed to generate cover letter. Please try again.</p>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-border pt-4 mt-4">
          <Button
            variant="outline"
            onClick={handleDownload}
            disabled={isLoading || !coverLetterText}
          >
            <Download className="mr-2 h-4 w-4" />
            Download .txt
          </Button>
          <Button
            onClick={handleCopy}
            disabled={isLoading || !coverLetterText}
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy to Clipboard
              </>
            )}
          </Button>
        </div>

      </div>
    </div>
  );
}
