import { Download, FileSearch, Moon, SunMedium, History, Sparkles, FileText, FileWarning, BriefcaseIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import AnalyzeButton from "./components/AnalyzeButton";
import FileUpload from "./components/FileUpload";
import JobDescriptionInput from "./components/JobDescriptionInput";
import Loader from "./components/Loader";
import ScoreCard from "./components/ScoreCard";
import SkillsList from "./components/SkillsList";
import SuggestionsPanel from "./components/SuggestionsPanel";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";

// === NEW FEATURE COMPONENTS ===
import ResumePreview from "./components/ResumePreview";
import OptimizedBullets from "./components/OptimizedBullets";
import CoverLetterModal from "./components/CoverLetterModal";
import HistoryDrawer from "./components/HistoryDrawer";
import InterviewQuestionsModal from "./components/InterviewQuestionsModal";
import ReadabilityCard from "./components/ReadabilityCard";
import AtsAuditTab from "./components/AtsAuditTab";
import RoadmapTab from "./components/RoadmapTab";
import BulletEnhancer from "./components/BulletEnhancer";
import InterviewSimulator from "./components/InterviewSimulator";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const initialTheme = () => {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem("resumeiq-theme") || "dark";
};

export default function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [extractedResumeText, setExtractedResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [theme, setTheme] = useState(initialTheme);
  const [activeTab, setActiveTab] = useState("overview");

  // === FEATURE: Cover Letter Generator State ===
  const [coverLetter, setCoverLetter] = useState("");
  const [isCoverLetterOpen, setIsCoverLetterOpen] = useState(false);
  const [isCoverLetterLoading, setIsCoverLetterLoading] = useState(false);

  // === FEATURE: Interview Questions State ===
  const [interviewQuestions, setInterviewQuestions] = useState(null);
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  const [isInterviewLoading, setIsInterviewLoading] = useState(false);

  // === FEATURE: Analysis History State ===
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [currentAnalysisId, setCurrentAnalysisId] = useState(null);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("resumeiq_history")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("resumeiq-theme", theme);
  }, [theme]);

  // Valid if: file uploaded AND (JD has 50+ chars OR a targetRole is selected)
  const canAnalyze = useMemo(
    () => Boolean(file && (jobDescription.trim().length >= 50 || targetRole.trim() !== "")),
    [file, jobDescription, targetRole],
  );

  const handleFileChange = (selectedFile) => {
    setAnalysis(null);
    setError("");

    if (!selectedFile) return;

    // Strict validation for PDF and DOCX on frontend
    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    const isDocx =
      selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      selectedFile.type === "application/msword" ||
      selectedFile.name.toLowerCase().endsWith(".docx");

    if (!isPdf && !isDocx) {
      setFile(null);
      setFileError("Invalid file type. Only PDF and DOCX resumes are supported.");
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (selectedFile.size > maxSize) {
      setFile(null);
      setFileError("File is too large. Maximum size allowed is 5MB.");
      return;
    }

    setFile(selectedFile);
    setFileError("");
  };

  // === FEATURE: Analysis History Saver ===
  const saveToHistory = (filename, jobDesc, matchScore, fullResult) => {
    const newEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      filename,
      jobDescriptionSnippet: jobDesc.slice(0, 60),
      matchScore,
      fullResult,
    };

    setHistory((prev) => {
      // Prevent duplicates by checking name and description snippet
      const filtered = prev.filter(
        (item) => item.filename !== filename || item.jobDescriptionSnippet !== newEntry.jobDescriptionSnippet
      );
      const updated = [newEntry, ...filtered].slice(0, 5);
      localStorage.setItem("resumeiq_history", JSON.stringify(updated));
      return updated;
    });

    setCurrentAnalysisId(newEntry.id);
  };

  // === FEATURE: Analysis Action ===
  const analyzeResume = async () => {
    if (!canAnalyze) return;

    setLoading(true);
    setError("");
    setCoverLetter(""); // Clear previous cover letter
    setInterviewQuestions(null); // Clear previous interview questions
    setAnalysis(null);
    setActiveTab("overview");

    try {
      const formData = new FormData();
      formData.append("resume", file);
      // If no JD provided but a targetRole is selected, synthesize a minimal JD so the backend
      // receives something meaningful without requiring the user to type a full description.
      const effectiveJD = jobDescription.trim().length >= 50
        ? jobDescription
        : `This is a ${targetRole} position. Evaluate the resume based on standard industry expectations, common required skills, typical responsibilities, and relevant experience for this role.`;
      formData.append("job_description", effectiveJD);
      if (targetRole) formData.append("target_role", targetRole);

      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI response failed");
      }

      setAnalysis(data);
      setExtractedResumeText(data.extractedResumeText || "");
      
      // Save successfully to local history
      saveToHistory(file.name, jobDescription, data.matchScore, data);
    } catch (requestError) {
      setError(requestError.message || "AI response failed");
    } finally {
      setLoading(false);
    }
  };

  // === FEATURE: Interview Question Generation Action ===
  const generateInterviewQuestionsHandler = async () => {
    if (!extractedResumeText) return;

    // Use the same effective JD fallback as the analyze handler (role-only mode support)
    const effectiveJD = jobDescription.trim().length >= 50
      ? jobDescription
      : targetRole
      ? `This is a ${targetRole} position. Evaluate the resume based on standard industry expectations, common required skills, typical responsibilities, and relevant experience for this role.`
      : "";

    if (!effectiveJD) {
      setError("Please provide a job description or select a target role before generating interview questions.");
      return;
    }

    setIsInterviewLoading(true);
    try {
      const response = await fetch(`${API_URL}/analyze/generate-interview-questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume_text: extractedResumeText,
          job_description: effectiveJD,
          missing_keywords: analysis?.missingKeywords || [],
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate interview questions.");
      setInterviewQuestions(data.questions);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate interview questions.");
    } finally {
      setIsInterviewLoading(false);
    }
  };

  // === FEATURE: Cover Letter Generation Action ===
  const generateCoverLetterText = async () => {
    if (!extractedResumeText) return;

    // Same effective JD fallback for role-only mode
    const effectiveJD = jobDescription.trim().length >= 50
      ? jobDescription
      : targetRole
      ? `This is a ${targetRole} position. Write a cover letter based on standard industry expectations for this role.`
      : "";

    if (!effectiveJD) {
      setError("Please provide a job description or select a target role before generating a cover letter.");
      return;
    }

    setIsCoverLetterLoading(true);
    try {
      const response = await fetch(`${API_URL}/analyze/generate-cover-letter`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume_text: extractedResumeText,
          job_description: effectiveJD,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate cover letter.");
      }

      setCoverLetter(data.coverLetter);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate cover letter.");
    } finally {
      setIsCoverLetterLoading(false);
    }
  };

  // === FEATURE: Analysis History restorer ===
  const handleSelectHistoryCard = (card) => {
    setAnalysis(card.fullResult);
    setExtractedResumeText(card.fullResult.extractedResumeText || "");
    // Fallback to restore description snippet if full description not parsed
    if (card.fullResult.jobDescription) {
      setJobDescription(card.fullResult.jobDescription);
    }
    setCurrentAnalysisId(card.id);
    setActiveTab("overview");
  };

  // === FEATURE: Downloadable PDF Report ===
  const downloadReport = async () => {
    if (!analysis) return;

    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const element = document.getElementById("results-container");
      if (!element) return;

      // Hide PDF ignore tags like action buttons during capture
      const ignores = element.querySelectorAll(".pdf-ignore");
      ignores.forEach((el) => {
        el.style.display = "none";
      });

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme === "dark" ? "#0a0f1e" : "#ffffff",
      });

      // Restore PDF ignored buttons
      ignores.forEach((el) => {
        el.style.display = "";
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210; // A4 Standard dimensions
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      pdf.save(`ResumeIQ_Analysis_${timestamp}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      setError("Failed to generate PDF report. Please try again.");
    }
  };

  return (
    <div className="relative overflow-x-hidden min-h-screen pb-20 selection:bg-indigo-500/30" style={{ backgroundColor: "var(--app-bg)", color: "var(--text-primary)" }}>
      
      {/* Premium SVG Grid Pattern Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none" style={{ opacity: "var(--grid-opacity)" }}>
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />
        </svg>
      </div>

      {/* Static Gradient Orbs for Depth */}
      <div className="absolute top-0 left-0 -z-10 w-[600px] h-[600px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 -z-10 w-[400px] h-[400px] rounded-full bg-cyan-500/8 blur-[100px] pointer-events-none" />

      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 -z-10 opacity-[0.02] pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise-filter">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.07 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise-filter)" />
        </svg>
      </div>

      {/* Top thin progress bar when loading */}
      {loading && (
        <div
          className="fixed top-0 left-0 h-[3px] z-50 bg-gradient-to-r from-indigo-500 via-cyan-400 to-indigo-500"
          style={{
            animation: "progress 2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
            backgroundSize: "200% 200%",
          }}
        />
      )}

      {/* Premium Injected Styles */}
      <style>{`
        @keyframes march {
          to { stroke-dashoffset: -20; }
        }
        @keyframes shift-gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
        .typing-cursor::after {
          content: "|";
          color: #6366f1;
          animation: blink 1s step-end infinite;
        }
        @keyframes shimmer-sweep {
          0% { transform: translateX(-150%) skewX(-15deg); }
          100% { transform: translateX(150%) skewX(-15deg); }
        }
        .shimmer-pill {
          position: relative;
          overflow: hidden;
        }
        .shimmer-pill::after {
          content: "";
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.05) 50%, transparent 100%);
          transform: translateX(-150%) skewX(-15deg);
          animation: shimmer-sweep 3s ease-in-out infinite;
        }
        @keyframes button-sweep {
          0% { transform: translateX(-100%) skewX(-20deg); }
          100% { transform: translateX(200%) skewX(-20deg); }
        }
        .btn-shimmer {
          position: relative;
          overflow: hidden;
        }
        .btn-shimmer::after {
          content: "";
          position: absolute;
          top: 0; left: 0; width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.2) 50%, transparent 100%);
          transform: translateX(-100%) skewX(-20deg);
          animation: button-sweep 2s ease-in-out infinite;
        }
        @keyframes bounce-dot {
          0%, 100% { transform: translateY(0); opacity: 0.3; }
          50% { transform: translateY(-4px); opacity: 1; }
        }
        .bounce-dot-1 { animation: bounce-dot 1.2s infinite ease-in-out; }
        .bounce-dot-2 { animation: bounce-dot 1.2s infinite ease-in-out 0.2s; }
        .bounce-dot-3 { animation: bounce-dot 1.2s infinite ease-in-out 0.4s; }
        @keyframes progress {
          0% { width: 0%; background-position: 0% 50%; }
          50% { width: 70%; background-position: 100% 50%; }
          100% { width: 100%; background-position: 0% 50%; }
        }
        .scale-in-animation {
          animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes scaleIn {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {/* 1. STICKY NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 h-16 z-40 backdrop-blur-md border-b flex items-center justify-between px-6 sm:px-12 select-none"
        style={{
          background: "var(--nav-bg)",
          borderBottom: "1px solid var(--nav-border)",
        }}
      >
        {/* Left Logo and wordmark */}
        <div className="flex items-center gap-2.5">
          <svg className="h-6 w-6 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <defs>
              <linearGradient id="logo-grad-nav" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <path d="M7 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1" stroke="url(#logo-grad-nav)" strokeWidth="1.5" />
            <path d="M10 8H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" stroke="url(#logo-grad-nav)" strokeWidth="2" />
            <polyline points="14 8 14 13 19 13" stroke="url(#logo-grad-nav)" strokeWidth="1.5" />
            <path d="M19 2l.7 1.3 1.3.7-1.3.7-.7 1.3-.7-1.3-1.3-.7 1.3-.7.7-1.3z" fill="#22d3ee" stroke="none" />
          </svg>
          <span className="font-bold text-base tracking-tight bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, var(--text-primary), var(--text-secondary))" }}>ResumeIQ</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-500">v2.0</span>
        </div>

        {/* Right side buttons */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="default"
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center gap-2 rounded-xl text-xs font-semibold px-4 py-2 border transition-all duration-300 select-none"
            style={{
              background: "var(--glass-bg)",
              border: "1px solid var(--glass-border)",
              color: "var(--text-primary)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.4)";
              e.currentTarget.style.boxShadow = "0 0 15px rgba(99, 102, 241, 0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--glass-border)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <History className="h-3.5 w-3.5 text-indigo-500" />
            History
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="rounded-xl border transition-all duration-300"
            style={{
              background: "var(--glass-bg)",
              border: "1px solid var(--glass-border)",
              color: "var(--text-primary)",
            }}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <SunMedium className="h-4 w-4 text-indigo-500" /> : <Moon className="h-4 w-4 text-indigo-500" />}
          </Button>
        </div>

        {/* Shifting 1px bottom Navbar gradient bar */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[1px]"
          style={{
            background: "linear-gradient(90deg, #6366f1, #22d3ee, #6366f1)",
            backgroundSize: "200% 200%",
            animation: "shift-gradient 6s linear infinite",
          }}
        />
      </nav>

      {/* MAIN CONTAINER */}
      <div className="mx-auto max-w-7xl px-6 sm:px-12 pt-28">
        
        {/* 2. HERO SECTION */}
        <section className="relative mb-14 text-center select-none py-4 flex flex-col items-center">
          
          {/* Radial glow background orb */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[500px] h-[250px] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none" />

          {/* Title */}
          <h1
            className="font-extrabold tracking-tight"
            style={{
              fontSize: "clamp(2rem, 5.5vw, 3.8rem)",
              background: "linear-gradient(135deg, var(--hero-text-from) 0%, var(--hero-text-to) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            <span className="bg-gradient-to-r from-indigo-400 via-indigo-200 to-cyan-400 bg-clip-text text-transparent">AI</span> Resume Analyzer
          </h1>

          {/* Subtitle with blinking cursor */}
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed font-medium typing-cursor" style={{ color: "var(--text-muted)" }}>
            Optimize your resume for any role instantly with Zod-verified ATS keyword scoring, structural gap assessments, and side-by-side suggested bullet rewrites
          </p>

          {/* Trust Signal Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="shimmer-pill rounded-full text-[10px] font-semibold uppercase tracking-wider px-3 py-1 flex items-center gap-1.5 transition-all" style={{ background: "var(--pill-bg)", border: "1px solid var(--pill-border)", color: "var(--pill-text)" }}>
              <span>⚡</span> Powered by Gemini 2.5
            </div>
            <div className="shimmer-pill rounded-full text-[10px] font-semibold uppercase tracking-wider px-3 py-1 flex items-center gap-1.5 transition-all" style={{ background: "var(--pill-bg)", border: "1px solid var(--pill-border)", color: "var(--pill-text)" }}>
              <span>🔒</span> No data stored
            </div>
            <div className="shimmer-pill rounded-full text-[10px] font-semibold uppercase tracking-wider px-3 py-1 flex items-center gap-1.5 transition-all" style={{ background: "var(--pill-bg)", border: "1px solid var(--pill-border)", color: "var(--pill-text)" }}>
              <span>✅</span> ATS-Optimized Output
            </div>
          </div>
        </section>

        {/* 3. INPUT SECTION */}
        {/* Role Selector */}
        <div className="mb-5 flex flex-col sm:flex-row items-center justify-center gap-3">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">🎯 Target Role (optional)</label>
          <div className="relative">
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="appearance-none rounded-xl pl-4 pr-10 py-2 text-xs font-semibold text-slate-200 border border-white/10 bg-white/5 backdrop-blur focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all cursor-pointer"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <option value="" style={{ background: "#0a0f1e" }}>General (no persona)</option>
              <option value="Software Engineer" style={{ background: "#0a0f1e" }}>Software Engineer</option>
              <option value="Frontend Engineer" style={{ background: "#0a0f1e" }}>Frontend Engineer</option>
              <option value="Backend Engineer" style={{ background: "#0a0f1e" }}>Backend Engineer</option>
              <option value="Full Stack Engineer" style={{ background: "#0a0f1e" }}>Full Stack Engineer</option>
              <option value="Data Scientist" style={{ background: "#0a0f1e" }}>Data Scientist</option>
              <option value="ML Engineer" style={{ background: "#0a0f1e" }}>ML Engineer</option>
              <option value="Product Manager" style={{ background: "#0a0f1e" }}>Product Manager</option>
              <option value="DevOps Engineer" style={{ background: "#0a0f1e" }}>DevOps Engineer</option>
              <option value="UX Designer" style={{ background: "#0a0f1e" }}>UX Designer</option>
              <option value="Data Analyst" style={{ background: "#0a0f1e" }}>Data Analyst</option>
            </select>
            <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          {targetRole && (
            <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
              AI tuned for {targetRole}
            </span>
          )}
        </div>

        <section className="grid gap-8 lg:grid-cols-2">
          <FileUpload file={file} onFileChange={handleFileChange} error={fileError} />
          <JobDescriptionInput value={jobDescription} onChange={setJobDescription} targetRole={targetRole} />
        </section>

        {/* 4. VALIDATION NOTE & 5. ANALYZE BUTTON */}
        <div className="my-10 flex flex-col items-center gap-6">
          
          {/* Validation Note styled as a small info banner */}
          <div
            className="flex items-center gap-2 px-5 py-3 rounded-xl border max-w-lg transition-all duration-300"
            style={{
              background: "var(--info-banner-bg)",
              border: "1px solid var(--info-banner-border)",
            }}
          >
            <svg className="h-4 w-4 text-indigo-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span className="text-[11px] font-medium tracking-wide leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {targetRole && jobDescription.trim().length < 50
                ? `Using target role "${targetRole}" as the analysis context. Add a job description for more precise results.`
                : "Require a valid PDF or DOCX file (Max 5MB) and a Job Description of at least 50 characters, or select a Target Role."}
            </span>
          </div>
          
          {/* Analyze Button */}
          <AnalyzeButton disabled={!canAnalyze} isLoading={loading} onClick={analyzeResume} />
          
          {/* Animated Red Alert Banner for Backend / Zod / Rate Limit Errors */}
          {error ? (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="mt-2 max-w-2xl rounded-xl border border-red-500/20 bg-red-950/20 px-6 py-3.5 text-center text-xs font-semibold text-red-400 backdrop-blur-md shadow-lg"
            >
              ⚠️ {error}
            </motion.div>
          ) : null}
        </div>

        {/* Dynamic skeleton loader showing cyclic streaming updates */}
        {loading ? <Loader /> : null}

        {/* Results Presentation Panel */}
        {analysis && !loading ? (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8 mt-12"
          >
            {/* Outer Result Container wrapped for PDF Capture */}
            <div id="results-container" className="space-y-8 p-1">
              
              {/* Header and Capture buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5" style={{ borderBottom: "1px solid var(--glass-border)" }}>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Analysis Dashboard</h2>
                  <p className="mt-1 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                    Structured profile assessment optimized for applicant tracking and recruiter evaluations.
                  </p>
                </div>
                
                <div className="flex items-center gap-3 pdf-ignore self-start sm:self-center">
                  {/* Interview Prep Button */}
                  <Button
                    variant="outline"
                    onClick={() => { setIsInterviewOpen(true); }}
                    className="rounded-xl text-xs font-semibold border transition-all duration-300"
                    style={{
                      background: "var(--glass-bg)",
                      border: "1px solid var(--glass-border)",
                      color: "var(--text-primary)",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(34, 211, 238, 0.4)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--glass-border)"; }}
                  >
                    <svg className="mr-2 h-3.5 w-3.5 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    Interview Prep
                  </Button>

                  {/* Generate Cover Letter Button */}
                  <Button
                    variant="outline"
                    onClick={() => setIsCoverLetterOpen(true)}
                    className="rounded-xl text-xs font-semibold border transition-all duration-300"
                    style={{
                      background: "var(--glass-bg)",
                      border: "1px solid var(--glass-border)",
                      color: "var(--text-primary)",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.4)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--glass-border)"; }}
                  >
                    <Sparkles className="mr-2 h-3.5 w-3.5 text-indigo-500" />
                    Cover Letter
                  </Button>
                  
                  {/* Download PDF Button */}
                  <Button
                    variant="default"
                    onClick={downloadReport}
                    className="rounded-xl text-xs font-semibold transition-all duration-300"
                    style={{
                      background: "linear-gradient(135deg, #6366f1, #22d3ee)",
                      color: "#fff",
                      boxShadow: "0 0 20px rgba(99, 102, 241, 0.2)",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 30px rgba(99, 102, 241, 0.35)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 20px rgba(99, 102, 241, 0.2)"; }}
                  >
                    <Download className="mr-2 h-3.5 w-3.5" />
                    Download Report
                  </Button>
                </div>
              </div>

              {/* Tab Navigation (marked as pdf-ignore so it's not in the PDF report) */}
              <div className="pdf-ignore flex flex-wrap gap-2 p-1 bg-slate-500/5 rounded-xl border border-white/5 max-w-4xl mb-6" style={{ borderColor: "var(--glass-border-subtle)" }}>
                {[
                  { id: "overview", label: "Match Overview", icon: "📊" },
                  { id: "enhancer", label: "Resume Enhancer", icon: "✍️" },
                  { id: "roadmap", label: "Up-skilling Roadmap", icon: "🎯" },
                  { id: "audit", label: "ATS Layout Audit", icon: "🔍" },
                  { id: "interview", label: "Interview Simulator", icon: "💬" }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 ${
                      activeTab === t.id
                        ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    <span>{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              {activeTab === "overview" && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  {/* Match Score circular SVG gauge and progress sub-scores */}
                  <ScoreCard score={analysis.matchScore} scoreBreakdown={analysis.scoreBreakdown} />

                  {/* Keywords Row */}
                  <div className="grid gap-6 lg:grid-cols-2">
                    <SkillsList
                      title="Matched Keywords"
                      description="Relevant ATS keywords successfully matched inside your resume."
                      items={analysis.matchedKeywords}
                    />
                    <SkillsList
                      title="Missing Keywords"
                      description="Crucial job terms not highlighted or missing in your resume."
                      items={analysis.missingKeywords}
                      variant="danger"
                    />
                  </div>

                  {/* Strengths, Improvements, Summary */}
                  <SuggestionsPanel
                    strengths={analysis.strengths}
                    improvements={analysis.improvements}
                    summary={analysis.summary}
                  />

                  {/* Readability Analysis Card (pure-frontend Flesch-Kincaid) */}
                  {extractedResumeText && (
                    <ReadabilityCard extractedText={extractedResumeText} />
                  )}
                </div>
              )}

              {activeTab === "enhancer" && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  {/* Interactive Bullet Enhancer */}
                  <BulletEnhancer 
                    missingKeywords={analysis.missingKeywords} 
                    apiEndpoint={API_URL} 
                  />

                  {/* Suggested side-by-side bullet point rewrites from initial analysis */}
                  <OptimizedBullets bullets={analysis.optimizedBullets} />

                  {/* Raw extracted resume preview displaying live highlighted keywords */}
                  {extractedResumeText && (
                    <ResumePreview
                      extractedText={extractedResumeText}
                      matchedKeywords={analysis.matchedKeywords}
                      missingKeywords={analysis.missingKeywords}
                    />
                  )}
                </div>
              )}

              {activeTab === "roadmap" && (
                <RoadmapTab careerRoadmap={analysis.careerRoadmap} />
              )}

              {activeTab === "audit" && (
                <AtsAuditTab atsAudit={analysis.atsAudit} />
              )}

              {activeTab === "interview" && (
                <InterviewSimulator 
                  questions={interviewQuestions} 
                  apiEndpoint={API_URL}
                  isLoading={isInterviewLoading}
                  onGenerate={generateInterviewQuestionsHandler}
                />
              )}

            </div>
          </motion.section>
        ) : !loading ? (
          // Empty State presentation
          <div
            className="mt-12 rounded-2xl p-12 text-center backdrop-blur-xl border transition-all duration-300"
            style={{
              background: "var(--empty-state-bg)",
              border: "1px solid var(--glass-border)",
            }}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="rounded-xl bg-indigo-500/10 p-4 text-indigo-500 border border-indigo-500/20">
                <FileSearch className="h-7 w-7" />
              </div>
              <h2 className="text-lg font-bold mt-2" style={{ color: "var(--text-primary)" }}>Ready for your first analysis</h2>
              <p className="max-w-md text-xs leading-relaxed font-medium" style={{ color: "var(--text-muted)" }}>
                Upload your resume PDF or DOCX file and insert the job description to unlock circular compatibility tracking, matched/missing keyword highlights, and AI cover letters.
              </p>
            </div>
          </div>
        ) : null}

        {/* History drawer panel */}
        <HistoryDrawer
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          historyList={history}
          onSelectCard={handleSelectHistoryCard}
          currentId={currentAnalysisId}
        />

        {/* Cover letter modal overlay */}
        <CoverLetterModal
          isOpen={isCoverLetterOpen}
          onClose={() => setIsCoverLetterOpen(false)}
          coverLetterText={coverLetter}
          isLoading={isCoverLetterLoading}
          onGenerate={generateCoverLetterText}
        />

        {/* Interview Questions modal */}
        <InterviewQuestionsModal
          isOpen={isInterviewOpen}
          onClose={() => setIsInterviewOpen(false)}
          questions={interviewQuestions}
          isLoading={isInterviewLoading}
          onGenerate={generateInterviewQuestionsHandler}
        />

      </div>
    </div>
  );
}
