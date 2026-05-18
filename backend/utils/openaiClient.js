import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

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

// === FEATURE: Structured Gemini Output with Zod Validation ===
export const analysisOutputSchema = z.object({
  matchScore: z.number().min(0).max(100),
  scoreBreakdown: z.object({
    skills: z.number().min(0).max(100),
    experience: z.number().min(0).max(100),
    education: z.number().min(0).max(100)
  }),
  matchedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  summary: z.string(),
  optimizedBullets: z.array(z.object({
    original: z.string(),
    rewritten: z.string()
  }))
});

const ANALYSIS_PROMPT = `You are an expert technical recruiter and ATS (Applicant Tracking System){persona_context}.

Your task is to evaluate how well a candidate's resume matches a given job description.

Current Date: {current_date}

INPUTS:
1. Resume Text:
{resume_text}

2. Job Description:
{job_description}

---

INSTRUCTIONS:

1. Carefully analyze both the resume and the job description.
2. Identify matched skills, missing keywords, experience overlap, and strengths/improvements.
3. Suggest 3 strong, rewritten resume bullet points (optimizedBullets) that:
   - Use measurable impact and strong action verbs
   - Integrate missing keywords naturally
   - Optimize for ATS systems
   - List the original bullet and your rewritten version in the "optimizedBullets" array.

OUTPUT FORMAT (STRICT JSON ONLY):
Return JSON strictly matching the following schema:
{
  "matchScore": <number between 0 and 100>,
  "scoreBreakdown": {
    "skills": <number between 0 and 100>,
    "experience": <number between 0 and 100>,
    "education": <number between 0 and 100>
  },
  "matchedKeywords": ["keyword 1", "keyword 2"],
  "missingKeywords": ["keyword A", "keyword B"],
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "summary": "1-2 paragraph professional fit summary",
  "optimizedBullets": [
    {
      "original": "original bullet point from resume",
      "rewritten": "your professional, ATS-optimized rewritten version"
    }
  ]
}

CRITICAL RULES FOR REALISTIC RECRUITER & ATS GRADING:
- NEVER inflate scores. Typical LLMs tend to be overly generous and group scores in the 75-90% range for everyone. You must break this generic bias.
- Real-world ATS systems are highly rigorous, but excellent, well-matched candidates who fit the profile should naturally and easily score between 75% and 90%. Near-perfect fits can score 90% to 100%.
- Grading Rubric:
  * 0% - 39% (Poor Match / Mismatch): The candidate is missing key technical stack requirements, has a significant experience level mismatch (e.g. applying for a Senior role with only junior experience), or is in a completely different domain.
  * 40% - 74% (Moderate/Standard Match): The candidate has some relevant experience and fits the general role profile, but misses several secondary keywords, key tools, or has minor experience/skill gaps.
  * 75% - 89% (Strong Match): The candidate is an excellent fit. They possess almost all critical technical skills, have a strong experience match, and exhibit solid project outcomes.
  * 90% - 100% (Outstanding/Near-Perfect Fit): Reserved strictly for candidates who meet every single requirement, list almost all keywords, have the exact desired years of experience, and possess outstanding achievements.
- Breakdown Calculation Rules:
  * "skills" score: Calculated directly as the percentage of matched core skills/keywords from the job description found in the resume. For example, if the job requires 10 key tools and the resume contains 8, the skills score is exactly 80.
  * "experience" score: Judge based on title alignment, actual years of experience listed versus requested, and evidence of seniority/autonomy.
  * "education" score: Match degrees, certifications, or major domains.
- OVERALL MATCH SCORE CALCULATION (MANDATORY WEIGHTED FORMULA):
  You must calculate the overall "matchScore" exactly using this mathematical formula:
  matchScore = Math.round((skills * 0.6) + (experience * 0.3) + (education * 0.1))
  Do NOT anchor or cluster scores around a single default number. Perform the math strictly based on the calculated sub-scores. This ensures true variance, allowing outstanding candidates to reach high scores (e.g., 75-95%) while keeping mismatches low.
- Return ONLY valid JSON matching the format. Do not surround with extra text or markdown wrappers besides the JSON itself.`;

// === FEATURE: Interview Question Generator Prompt ===
const INTERVIEW_QUESTIONS_PROMPT = `You are an expert technical interviewer and career coach.

Based on the candidate's resume and the job description below, generate exactly 10 interview questions that a hiring manager would likely ask.

INPUTS:
1. Resume Text:
{resume_text}

2. Job Description:
{job_description}

3. Missing Keywords/Gaps:
{missing_keywords}

---

INSTRUCTIONS:
- Include a balanced mix: behavioral (3), technical (4), situational (2), and culture-fit (1)
- For each question, provide a concise ideal answer framework (2-4 sentences) that the candidate should tailor
- Focus on the candidate's actual background and the role's specific requirements

OUTPUT FORMAT (STRICT JSON ONLY):
{
  "questions": [
    {
      "category": "Behavioral" | "Technical" | "Situational" | "Culture Fit",
      "question": "The interview question",
      "answerFramework": "2-4 sentence framework for an ideal answer"
    }
  ]
}

RULES:
- Return ONLY valid JSON. No markdown wrappers.
- All 10 questions must be specific to the resume and role, not generic.`;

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

// === FEATURE: Cover Letter Generator ===
const COVER_LETTER_PROMPT = `You are a professional career coach and resume writer.

Write a professional, tailored cover letter for this candidate applying to this job. Use a confident, concise tone.

INPUTS:
1. Resume Text:
{resume_text}

2. Job Description:
{job_description}

---

INSTRUCTIONS:
Write a cover letter that follows this exact format:
- Opening paragraph: Express enthusiasm, state the role, and briefly capture attention.
- 2 Body paragraphs: Highlight specific experiences, projects, and skills from the resume that directly align with the job description.
- Closing paragraph: Professional wrap-up, express interest in an interview, and include a call to action.

OUTPUT FORMAT (STRICT JSON ONLY):
Return JSON strictly matching the following schema:
{
  "coverLetter": "The full body of the generated cover letter, formatted with appropriate line breaks (\\n) and placeholders for contact info if not clearly present."
}

RULES:
- Return ONLY valid JSON with the key "coverLetter". Do not add markdown wrappers around the JSON.
- Maintain a highly professional and tailored tone.`;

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
  return (
    message.includes("503") ||
    message.includes("UNAVAILABLE") ||
    message.includes("429") ||
    message.includes("ResourceExhausted") ||
    message.includes("Too Many Requests")
  );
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
  const primaryModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || "gemini-2.0-flash";
  
  const modelsToTry = [
    primaryModel,
    fallbackModel,
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-2.5-flash",
    "gemini-2.0-flash"
  ].filter((val, index, self) => self.indexOf(val) === index);

  let lastError;

  for (const currentModel of modelsToTry) {
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        console.log(`[Gemini API] Attempting generation with model: ${currentModel} (Attempt ${attempt + 1}/${maxRetries + 1})`);
        return await generateJsonWithModel(currentModel, prompt, 0.2);
      } catch (error) {
        lastError = error;
        const errMsg = error?.message || "";
        console.warn(`[Gemini API] Failed with model ${currentModel}: ${errMsg}`);

        if (isRetryableGeminiError(error) && attempt < maxRetries) {
          const isRateLimit = errMsg.includes("429") || errMsg.includes("Too Many Requests") || errMsg.includes("Quota");
          const delayTime = isRateLimit ? 1500 * (attempt + 1) : 800 * (attempt + 1);
          await delay(delayTime);
          continue;
        }
        
        break;
      }
    }
  }

  throw lastError;
};

const chatJson = async (prompt, repairSchema = false) => {
  const content = await generateWithRetryAndFallback(prompt);

  try {
    const parsed = parseJsonSafely(content);
    return repairSchema
      ? normalizeImprovementShape(parsed)
      : parsed;
  } catch {
    const retryContent = await generateWithRetryAndFallback(
      `Repair the malformed JSON below into valid JSON that matches the requested schema exactly. Return JSON only.

${content}`
    );
    const repaired = parseJsonSafely(retryContent);
    return repairSchema
      ? normalizeImprovementShape(repaired)
      : repaired;
  }
};

// === FEATURE: Zod validated Gemini evaluation with retry logic ===
export const analyzeResumeAgainstJob = async ({
  resumeText,
  jobDescription,
  targetRole = "",
}) => {
  const personaContext = targetRole
    ? ` specializing in evaluating candidates for ${targetRole} roles`
    : "";
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const prompt = ANALYSIS_PROMPT
    .replace("{persona_context}", personaContext)
    .replace("{current_date}", currentDate)
    .replace("{resume_text}", resumeText)
    .replace("{job_description}", jobDescription);

  let attempts = 0;
  let lastError;

  while (attempts < 2) {
    try {
      const content = await generateWithRetryAndFallback(prompt);
      const parsed = parseJsonSafely(content);

      // Validate JSON shape using Zod
      const validated = analysisOutputSchema.parse(parsed);
      return validated;
    } catch (err) {
      attempts++;
      lastError = err;
      console.warn(`Gemini analysis attempt ${attempts} failed: ${err.message}`);
      if (attempts < 2) {
        await delay(1000);
      }
    }
  }

  const error = new Error(`AI analysis validation failed: ${lastError.message}`);
  error.status = 500;
  throw error;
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

// === FEATURE: Cover Letter Generation ===
export const generateCoverLetter = async ({
  resumeText,
  jobDescription,
}) => {
  const prompt = COVER_LETTER_PROMPT
    .replace("{resume_text}", resumeText)
    .replace("{job_description}", jobDescription);

  const content = await generateWithRetryAndFallback(prompt);
  const parsed = parseJsonSafely(content);
  return parsed.coverLetter || parsed;
};

// === FEATURE: Interview Question Generator ===
export const generateInterviewQuestions = async ({
  resumeText,
  jobDescription,
  missingKeywords = [],
}) => {
  const prompt = INTERVIEW_QUESTIONS_PROMPT
    .replace("{resume_text}", resumeText)
    .replace("{job_description}", jobDescription)
    .replace("{missing_keywords}", missingKeywords.length ? missingKeywords.join(", ") : "None identified");

  const content = await generateWithRetryAndFallback(prompt);
  const parsed = parseJsonSafely(content);

  if (!Array.isArray(parsed?.questions) || parsed.questions.length === 0) {
    const error = new Error("Interview question generation returned an invalid response.");
    error.status = 500;
    throw error;
  }

  return parsed.questions;
};
