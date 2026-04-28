import { GoogleGenerativeAI } from "@google/generative-ai";

const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || "gemini-2.0-flash";
const maxRetries = Number(process.env.GEMINI_MAX_RETRIES || 2);

const getClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    const error = new Error("GEMINI_API_KEY is not configured");
    error.status = 500;
    throw error;
  }

  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

const ANALYSIS_PROMPT = `You are an expert technical recruiter and ATS (Applicant Tracking System).

Your task is to evaluate how well a candidate's resume matches a given job description.

INPUTS:
1. Resume Text:
{resume_text}

2. Job Description:
{job_description}

---

INSTRUCTIONS:

1. Carefully analyze both the resume and the job description.

2. Identify:
   - Relevant skills
   - Experience overlap
   - Missing requirements
   - Keyword alignment

3. Generate a structured evaluation with the following sections:

---

OUTPUT FORMAT (STRICT JSON):

{
  "match_score": <number between 0 and 100>,

  "matching_skills": [
    "skill 1",
    "skill 2"
  ],

  "missing_keywords": [
    "keyword 1",
    "keyword 2"
  ],

  "experience_gap": [
    "gap 1",
    "gap 2"
  ],

  "suggestions": [
    "specific improvement 1",
    "specific improvement 2"
  ],

  "final_verdict": "Short 2-3 sentence summary on how strong the candidate is for this role"
}

---

RULES:
- Be strict and realistic (like a real recruiter, not overly positive)
- Do NOT hallucinate experience not present in the resume
- Focus on ATS-relevant keywords
- Keep suggestions actionable and specific
- Ensure valid JSON output only (no extra text)`;

const IMPROVEMENT_PROMPT = `You are an expert resume writer.

Given:
1. Resume content
2. Job description
3. Missing keywords

Rewrite 3 strong resume bullet points that:
- Use measurable impact
- Include missing keywords naturally
- Use strong action verbs
- Are ATS-optimized

Return:
{
  "improved_points": [
    "...",
    "...",
    "..."
  ]
}`;

const normalizeJsonShape = (parsed) => ({
  match_score: Number.isFinite(parsed.match_score)
    ? Math.max(0, Math.min(100, Math.round(parsed.match_score)))
    : 0,
  matching_skills: Array.isArray(parsed.matching_skills)
    ? parsed.matching_skills.filter(Boolean)
    : [],
  missing_keywords: Array.isArray(parsed.missing_keywords)
    ? parsed.missing_keywords.filter(Boolean)
    : [],
  experience_gap: Array.isArray(parsed.experience_gap)
    ? parsed.experience_gap.filter(Boolean)
    : [],
  suggestions: Array.isArray(parsed.suggestions)
    ? parsed.suggestions.filter(Boolean)
    : [],
  final_verdict:
    typeof parsed.final_verdict === "string"
      ? parsed.final_verdict.trim()
      : "The candidate's alignment could not be fully determined.",
});

const parseJsonSafely = (content) => {
  const cleaned = content
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("AI response failed");
    }

    return JSON.parse(match[0]);
  }
};

const normalizeImprovementShape = (parsed) => ({
  improved_points: Array.isArray(parsed.improved_points)
    ? parsed.improved_points.filter(Boolean)
    : [],
});

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableGeminiError = (error) => {
  const message = error?.message || "";
  return message.includes("503") || message.includes("UNAVAILABLE");
};

const generateJsonWithModel = async (modelName, prompt, temperature) => {
  const client = getClient().getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
    },
  });

  const response = await client.generateContent(
    `You are a precise JSON generator. Return valid JSON only with no markdown.

${prompt}`,
  );

  return response.response.text() || "";
};

const generateWithRetryAndFallback = async (prompt) => {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await generateJsonWithModel(model, prompt, 0.2);
    } catch (error) {
      lastError = error;

      if (!isRetryableGeminiError(error) || attempt === maxRetries) {
        break;
      }

      await delay(800 * (attempt + 1));
    }
  }

  if (fallbackModel && fallbackModel !== model && isRetryableGeminiError(lastError)) {
    return generateJsonWithModel(fallbackModel, prompt, 0.2);
  }

  throw lastError;
};

const chatJson = async (prompt, repairSchema = false) => {
  const content = await generateWithRetryAndFallback(prompt);

  try {
    const parsed = parseJsonSafely(content);
    return repairSchema
      ? normalizeImprovementShape(parsed)
      : normalizeJsonShape(parsed);
  } catch {
    const retryContent = await generateJsonWithModel(
      fallbackModel || model,
      `Repair the malformed JSON below into valid JSON that matches the requested schema exactly. Return JSON only.

${content}`,
      0,
    );
    const repaired = parseJsonSafely(retryContent);
    return repairSchema
      ? normalizeImprovementShape(repaired)
      : normalizeJsonShape(repaired);
  }
};

export const analyzeResumeAgainstJob = async ({
  resumeText,
  jobDescription,
}) => {
  const prompt = ANALYSIS_PROMPT.replace("{resume_text}", resumeText).replace(
    "{job_description}",
    jobDescription,
  );

  return chatJson(prompt);
};

export const generateResumeImprovements = async ({
  resumeText,
  jobDescription,
  missingKeywords = [],
}) => {
  const prompt = `${IMPROVEMENT_PROMPT}

Resume content:
${resumeText}

Job description:
${jobDescription}

Missing keywords:
${missingKeywords.length ? missingKeywords.join(", ") : "None provided"}`;

  return chatJson(prompt, true);
};
