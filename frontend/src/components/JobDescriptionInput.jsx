import { Briefcase } from "lucide-react";

const placeholder = `Example:
Senior Frontend Engineer

Requirements:
- 4+ years with React and TypeScript
- Experience building design systems
- Strong understanding of performance optimization
- Familiarity with Node.js and REST APIs
- Experience collaborating with product and design teams`;

export default function JobDescriptionInput({ value = "", onChange, targetRole = "" }) {
  const hasContent = value && value.trim().length > 0;
  const isOptional = targetRole.trim() !== "";
  const isRoleOnlyMode = isOptional && !hasContent;

  return (
    // === REDESIGN: Job Description Card ===
    <div
      className="relative flex flex-col justify-between rounded-2xl p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-[2px]"
      style={{
        background: "var(--glass-bg)",
        border: "1px solid var(--glass-border)",
        borderLeft: hasContent
          ? "2px solid var(--card-top-border-cyan)"
          : isRoleOnlyMode
          ? "2px solid var(--card-top-border-indigo)"
          : "1px solid var(--glass-border)",
        boxShadow: hasContent
          ? "inset 4px 0 10px -2px rgba(34, 211, 238, 0.15)"
          : isRoleOnlyMode
          ? "inset 4px 0 10px -2px rgba(99, 102, 241, 0.1)"
          : "var(--card-shadow)",
        backgroundImage: "radial-gradient(rgba(99, 102, 241, var(--noise-opacity)) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Briefcase className="h-4 w-4 text-cyan-500" />
            Job Description
            {isOptional && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 ml-1">
                optional
              </span>
            )}
          </h3>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            {isRoleOnlyMode
              ? `AI will use "${targetRole}" as context — add a JD for more precise results.`
              : "Paste the full role specifications for strict ATS analysis."}
          </p>
        </div>
      </div>

      <div className="relative">
        <textarea
          className="min-h-[250px] w-full resize-none bg-transparent rounded-xl p-4 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all leading-relaxed"
          style={{
            border: "1px solid var(--glass-border)",
            color: "var(--text-primary)",
            background: "var(--input-bg)",
          }}
          placeholder={
            isRoleOnlyMode
              ? `Optional — a job description will make the analysis more precise.\n\nYou can still analyze using only the "${targetRole}" role context above.`
              : placeholder
          }
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={5000}
        />
        
        {/* Character Count bottom-right */}
        <div className="absolute bottom-3 right-3 text-[10px] font-semibold tracking-wider rounded px-1.5 py-0.5 border"
          style={{
            background: "var(--char-count-bg)",
            borderColor: "var(--glass-border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          {value ? value.length : 0} / 5000
        </div>
      </div>
    </div>
  );
}
