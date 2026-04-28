import { Download, FileSearch, Moon, SunMedium } from "lucide-react";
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

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const initialTheme = () => {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem("resumeiq-theme") || "dark";
};

export default function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [improvements, setImprovements] = useState(null);
  const [loading, setLoading] = useState(false);
  const [improvingResume, setImprovingResume] = useState(false);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("resumeiq-theme", theme);
  }, [theme]);

  const canAnalyze = useMemo(
    () => Boolean(file && jobDescription.trim()),
    [file, jobDescription],
  );

  const handleFileChange = (selectedFile) => {
    setAnalysis(null);
    setImprovements(null);
    setError("");

    if (!selectedFile) return;

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setFile(null);
      setFileError("Invalid PDF");
      return;
    }

    setFile(selectedFile);
    setFileError("");
  };

  const analyzeResume = async () => {
    if (!canAnalyze) return;

    setLoading(true);
    setError("");
    setImprovements(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("job_description", jobDescription);

      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI response failed");
      }

      setAnalysis(data);
    } catch (requestError) {
      setError(requestError.message || "AI response failed");
    } finally {
      setLoading(false);
    }
  };

  const improveResume = async () => {
    if (!file || !jobDescription.trim()) return;

    setImprovingResume(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("job_description", jobDescription);
      formData.append(
        "missing_keywords",
        (analysis?.missing_keywords || []).join(", "),
      );

      const response = await fetch(`${API_URL}/analyze/improve`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI response failed");
      }

      setImprovements(data);
    } catch (requestError) {
      setError(requestError.message || "AI response failed");
    } finally {
      setImprovingResume(false);
    }
  };

  const downloadReport = async () => {
    if (!analysis) return;

    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    const lines = [
      "ResumeIQ - AI Resume Analyzer Report",
      "",
      `Match Score: ${analysis.match_score}/100`,
      "",
      "Matching Skills:",
      ...(analysis.matching_skills || []).map((item) => `- ${item}`),
      "",
      "Missing Keywords:",
      ...(analysis.missing_keywords || []).map((item) => `- ${item}`),
      "",
      "Experience Gaps:",
      ...(analysis.experience_gap || []).map((item) => `- ${item}`),
      "",
      "Suggestions:",
      ...(analysis.suggestions || []).map((item) => `- ${item}`),
      "",
      "Final Verdict:",
      analysis.final_verdict || "",
    ];

    const wrapped = doc.splitTextToSize(lines.join("\n"), 170);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(wrapped, 20, 20);
    doc.save("resumeiq-report.pdf");
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-grid bg-[size:36px_36px] opacity-40" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-12 flex items-start justify-between gap-4">
          <div className="max-w-3xl">
            <Badge className="mb-5">ResumeIQ</Badge>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-extrabold tracking-tight sm:text-6xl"
            >
              AI Resume Analyzer
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground"
            >
              Optimize your resume for any job in seconds with structured ATS insights, missing keyword detection, and recruiter-style recommendations.
            </motion.p>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </header>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="grid gap-6 lg:grid-cols-2"
        >
          <FileUpload file={file} onFileChange={handleFileChange} error={fileError} />
          <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />
        </motion.section>

        <div className="my-8 flex flex-col items-center gap-4">
          <AnalyzeButton disabled={!canAnalyze} isLoading={loading} onClick={analyzeResume} />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
        </div>

        {loading ? <Loader /> : null}

        {analysis ? (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Analysis Dashboard</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Structured output designed for ATS evaluation and recruiter review.
                </p>
              </div>
              <Button variant="outline" onClick={downloadReport}>
                <Download className="mr-2 h-4 w-4" />
                Download Report
              </Button>
            </div>

            <ScoreCard score={analysis.match_score} />

            <div className="grid gap-6 lg:grid-cols-2">
              <SkillsList
                title="Matching Skills"
                description="Relevant strengths already reflected in the resume."
                items={analysis.matching_skills}
              />
              <SkillsList
                title="Missing Keywords"
                description="Important ATS terms or requirements not clearly visible."
                items={analysis.missing_keywords}
                variant="danger"
              />
            </div>

            <SuggestionsPanel
              analysis={analysis}
              improvements={improvements}
              improvingResume={improvingResume}
              onImproveResume={improveResume}
            />
          </motion.section>
        ) : !loading ? (
          <Card className="mt-6">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <div className="rounded-2xl bg-primary/10 p-4 text-primary">
                <FileSearch className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-semibold">Ready for your first analysis</h2>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                Upload a resume PDF and paste a job description to unlock a recruiter-grade fit score, gap analysis, and targeted suggestions.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
