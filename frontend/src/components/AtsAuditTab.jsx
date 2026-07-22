import React from "react";
import { CheckCircle2, AlertTriangle, Info, Sparkles, Mail, Phone, Linkedin, Github } from "lucide-react";
import { Card, CardContent } from "./ui/card";

export default function AtsAuditTab({ atsAudit }) {
  if (!atsAudit) return null;

  const { score, hasContactInfo, contactInfoDetails, layoutWarnings, lengthAssessment, formattingTips } = atsAudit;

  // Color code based on score
  const getScoreColor = (val) => {
    if (val >= 80) return "text-emerald-500 stroke-emerald-500";
    if (val >= 50) return "text-amber-500 stroke-amber-500";
    return "text-red-500 stroke-red-500";
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Overview Block */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Gauge card */}
        <Card className="riq-card md:col-span-1">
          <CardContent className="flex flex-col items-center justify-center p-6 text-center h-full">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">ATS Parseability</h3>
            <div className="relative flex items-center justify-center h-32 w-32">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className={`transition-all duration-1000 ease-out ${getScoreColor(score)}`}
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - score / 100)}`}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold" style={{ color: "var(--text-primary)" }}>{score}</span>
                <span className="text-[10px] font-bold text-slate-400">/ 100</span>
              </div>
            </div>
            <p className="text-[11px] font-medium text-slate-400 mt-4 leading-relaxed">
              Based on layout structure, text formatting, and missing metadata.
            </p>
          </CardContent>
        </Card>

        {/* Contact info verification card */}
        <Card className="riq-card md:col-span-2">
          <CardContent className="p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <span>📇</span> Contact Details Audit
            </h3>
            
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 mb-5">
              <ContactPill label="Email" found={contactInfoDetails?.emailFound} icon={<Mail className="h-3.5 w-3.5" />} />
              <ContactPill label="Phone" found={contactInfoDetails?.phoneFound} icon={<Phone className="h-3.5 w-3.5" />} />
              <ContactPill label="LinkedIn" found={contactInfoDetails?.linkedinFound} icon={<Linkedin className="h-3.5 w-3.5" />} />
              <ContactPill label="GitHub" found={contactInfoDetails?.githubFound} icon={<Github className="h-3.5 w-3.5" />} />
            </div>

            <div className="rounded-xl border p-4 bg-slate-500/5 dark:border-white/5" style={{ borderColor: "var(--glass-border-subtle)" }}>
              <div className="flex gap-3">
                <div className={`rounded-lg p-2 shrink-0 ${hasContactInfo ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                  {hasContactInfo ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                </div>
                <div>
                  <h4 className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                    {hasContactInfo ? "Contact Info Check Passed" : "Contact Details Incomplete"}
                  </h4>
                  <p className="text-[11px] leading-relaxed mt-1 text-slate-400">
                    {hasContactInfo 
                      ? "Great! Your resume includes critical communication fields. This makes it easy for automated parsers and recruiters to contact you."
                      : "Warning: Missing crucial profiles or phone/email addresses. Many standard parsing scripts automatically filter out applications with missing contact fields."}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warnings & Format checks */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Layout Integrity & Length */}
        <div className="space-y-6">
          <Card className="riq-card">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Formatting Warnings
              </h3>
              
              {layoutWarnings?.length > 0 ? (
                <ul className="space-y-2.5">
                  {layoutWarnings.map((warning, i) => (
                    <li key={i} className="flex gap-2.5 items-start text-xs text-slate-300">
                      <span className="text-amber-500 shrink-0 mt-0.5">•</span>
                      <span style={{ color: "var(--text-secondary)" }}>{warning}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-2 text-emerald-400 text-xs py-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>No severe layout hazards detected! Your structure is safe for standard ATS parsers.</span>
                </div>
              )}

              {lengthAssessment && (
                <div className="mt-5 pt-4 border-t flex gap-2.5 items-start" style={{ borderColor: "var(--glass-border-subtle)" }}>
                  <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Length Assessment</h4>
                    <p className="text-[11px] leading-relaxed text-slate-400 mt-1">{lengthAssessment}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: PDF/ATS Formatting Guidelines */}
        <Card className="riq-card">
          <CardContent className="p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Pro Tips for ATS Compatibility
            </h3>

            {formattingTips?.length > 0 ? (
              <ul className="space-y-3.5">
                {formattingTips.map((tip, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{tip}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-3">
                <li className="flex gap-2 items-start text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold shrink-0">•</span>
                  <span>Use basic, logical headings (e.g., Work Experience, Education, Skills) to help parser segmentation.</span>
                </li>
                <li className="flex gap-2 items-start text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold shrink-0">•</span>
                  <span>Keep layouts single-column. Multi-column resumes often merge text left-to-right, scrambling content.</span>
                </li>
                <li className="flex gap-2 items-start text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold shrink-0">•</span>
                  <span>Always save in PDF or DOCX format. Avoid scanning your resume or uploading images of text.</span>
                </li>
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ContactPill({ label, found, icon }) {
  return (
    <div 
      className={`rounded-xl border p-2.5 flex flex-col items-center justify-center text-center transition-all duration-300 ${
        found 
          ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-500" 
          : "bg-red-500/5 border-red-500/15 text-slate-400 dark:text-slate-500"
      }`}
    >
      <div className={`mb-1 shrink-0 ${found ? "text-emerald-500" : "text-slate-400 dark:text-slate-600"}`}>
        {icon}
      </div>
      <span className="text-[10px] font-semibold tracking-wide">{label}</span>
      <span className="text-[9px] font-bold uppercase mt-1">
        {found ? "Found" : "Missing"}
      </span>
    </div>
  );
}
