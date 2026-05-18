import { FileText } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "../lib/utils";

export default function FileUpload({ file, onFileChange, error }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (selectedFile) => {
    if (!selectedFile) return;
    onFileChange(selectedFile);
  };

  return (
    // === REDESIGN: File Upload Card ===
    <div
      className="relative flex flex-col justify-between rounded-2xl p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-[2px]"
      style={{
        background: "var(--glass-bg)",
        border: "1px solid var(--glass-border)",
        borderTop: "2px solid var(--card-top-border-indigo)",
        backgroundImage: "radial-gradient(rgba(99, 102, 241, var(--noise-opacity)) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
        boxShadow: "var(--card-shadow)",
      }}
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
          <FileText className="h-4 w-4 text-indigo-500" />
          Upload Resume
        </h3>
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>PDF or DOCX format. Max size 5MB.</p>
      </div>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFiles(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative flex min-h-[250px] cursor-pointer flex-col items-center justify-center rounded-xl p-6 text-center transition-all duration-300 select-none overflow-hidden",
          isDragging
            ? "bg-indigo-500/10"
            : file
            ? "bg-green-500/5"
            : "bg-white/[0.01] hover:bg-white/[0.03] dark:bg-white/[0.01] dark:hover:bg-white/[0.03] light:bg-black/[0.01] light:hover:bg-black/[0.03]"
        )}
        style={
          file
            ? {
                boxShadow: "0 0 0 2px rgba(34, 197, 94, 0.3)",
                border: "1px solid rgba(34, 197, 94, 0.4)",
                background: "var(--input-bg)",
              }
            : isDragging
            ? {
                boxShadow: "0 0 0 2px rgba(99, 102, 241, 0.3)",
                border: "1px solid rgba(99, 102, 241, 0.4)",
              }
            : {
                border: "1px dashed var(--input-border)",
                background: "var(--input-bg)",
              }
        }
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"
          className="hidden"
          onChange={(event) => handleFiles(event.target.files?.[0])}
        />

        {/* Animated Dashed Border (Marching Ants) SVG */}
        {!file && (
          <svg className="absolute inset-0 h-full w-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <rect
              rx="12"
              ry="12"
              className="h-full w-full fill-none stroke-[2] stroke-indigo-500/30"
              strokeDasharray="8 6"
              strokeDashoffset="0"
              style={{ animation: "march 15s linear infinite" }}
            />
          </svg>
        )}

        {file ? (
          // Success State
          <div className="flex flex-col items-center animate-scale-in">
            <div className="mb-4">
              <svg className="h-12 w-12 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" fill="rgba(34, 197, 94, 0.1)" stroke="#22c55e" />
                <polyline points="7.5 12 10.5 15 16.5 9" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-green-500 dark:text-green-400">Resume attached successfully</p>
            <div className="mt-4 flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-1.5 text-xs text-green-600 dark:text-green-300">
              <FileText className="h-3.5 w-3.5" />
              <span className="max-w-[200px] truncate font-medium">{file.name}</span>
            </div>
          </div>
        ) : (
          // Empty State
          <div className="flex flex-col items-center">
            <div className="mb-4 rounded-xl p-4 border transition-all" style={{ background: "var(--pill-bg)", borderColor: "var(--pill-border)", color: "var(--pill-text)" }}>
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <defs>
                  <linearGradient id="icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="url(#icon-grad)" />
                <polyline points="14 2 14 8 20 8" stroke="url(#icon-grad)" />
                <line x1="12" y1="18" x2="12" y2="12" stroke="url(#icon-grad)" />
                <polyline points="9 15 12 12 15 15" stroke="url(#icon-grad)" />
              </svg>
            </div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              {isDragging ? "Drop to upload" : "Drag & drop your resume here"}
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              or click to browse local files
            </p>
            <p className="mt-4 text-[10px]" style={{ color: "var(--text-faint)" }}>
              Accepted formats: PDF, DOCX (Max 5MB)
            </p>
          </div>
        )}
      </div>

      {error ? (
        <p className="mt-3 text-xs text-red-500 dark:text-red-400 font-semibold text-center bg-red-500/10 border border-red-500/20 rounded-lg py-2 px-3">
          ⚠️ {error}
        </p>
      ) : null}
    </div>
  );
}
