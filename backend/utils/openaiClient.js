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
  })),
  // === NEW: ATS Formatting & Layout Audit ===
  atsAudit: z.object({
    score: z.number().min(0).max(100),
    hasContactInfo: z.boolean(),
    contactInfoDetails: z.object({
      emailFound: z.boolean(),
      phoneFound: z.boolean(),
      linkedinFound: z.boolean(),
      githubFound: z.boolean()
    }),
    layoutWarnings: z.array(z.string()),
    lengthAssessment: z.string(),
    formattingTips: z.array(z.string())
  }),
  // === NEW: Career Roadmap & Salary Insights ===
  careerRoadmap: z.object({
    steps: z.array(z.object({
      stepNumber: z.number(),
      goal: z.string(),
      recommendedResources: z.array(z.string()),
      timeEstimate: z.string()
    })),
    salaryInsights: z.object({
      estimatedRange: z.string(),
      topValuedSkills: z.array(z.string())
    })
  })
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
3. Suggest 3 strong, rewritten resume bullet points (optimizedBullets) that use measurable impact and strong action verbs.
4. Perform an ATS Formatting & Layout Audit:
   - Estimate an ATS layout score (0-100) based on standard parsing suitability.
   - Scan for the presence of contact details (email, phone, LinkedIn, GitHub).
   - Flag potential layout formatting warnings (like tables, text boxes, multi-column setups, or non-standard sections).
   - Evaluate document length.
   - Give 3-4 professional formatting tips.
5. Create a step-by-step Career & Skills Roadmap:
   - Design a learning timeline (3-4 steps) to acquire missing keywords or skills needed for this job description. The learning roadmap, timeline, and resource platforms must be primarily focused and tailored in accordance with Indian job market demands, standards, and the Indian tech ecosystem.
   - For each step, provide concrete learning goals and recommended learning resource names/platforms (include standard platforms popular in India, e.g., GeeksforGeeks, NPTEL, Coursera, Udemy, Scaler, etc. as appropriate).
   - Estimate a realistic annual salary range for this target role in India in Indian Rupees (INR) represented in standard Indian format (e.g., "₹8,00,000 - ₹12,00,000" or "8 - 12 LPA"), and identify the top 2-3 highest-paying/valued skills in this field in the Indian market.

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
  ],
  "atsAudit": {
    "score": <number between 0 and 100>,
    "hasContactInfo": <boolean>,
    "contactInfoDetails": {
      "emailFound": <boolean>,
      "phoneFound": <boolean>,
      "linkedinFound": <boolean>,
      "githubFound": <boolean>
    },
    "layoutWarnings": ["warning 1", "warning 2"],
    "lengthAssessment": "Description of document length fit",
    "formattingTips": ["tip 1", "tip 2"]
  },
  "careerRoadmap": {
    "steps": [
      {
        "stepNumber": 1,
        "goal": "Specific learning goal",
        "recommendedResources": ["resource 1", "resource 2"],
        "timeEstimate": "e.g. 2 weeks"
      }
    ],
    "salaryInsights": {
      "estimatedRange": "Estimated salary range in Rupees (e.g. ₹8,00,000 - ₹12,00,000 or 8-12 LPA)",
      "topValuedSkills": ["skill 1", "skill 2"]
    }
  }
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

// === FEATURE: Interactive Bullet Point Optimizer ===
const BULLET_OPTIMIZER_PROMPT = `You are a professional resume writer specializing in ATS-optimized bullet points.

INPUTS:
1. Original Bullet Point: "{original_bullet}"
2. Target Skill to Highlight (optional): "{target_skill}"

INSTRUCTIONS:
Rewrite the bullet point to make it highly impactful, quantitative, and professional.
- Use a strong action verb (e.g., "Led", "Architected", "Engineered").
- Integrate metric-driven results or outcomes (if none are provided, make realistic placeholder metrics like "increased by 25%" or "reduced latency by 40%").
- Integrate the target skill naturally.
- Ensure it is clear, concise, and optimized for applicant tracking systems.

OUTPUT FORMAT (STRICT JSON ONLY):
Return JSON strictly matching the following schema:
{
  "optimizedBullet": "Your professional, ATS-optimized rewritten version",
  "explanation": "A 1-2 sentence explanation of what changes you made and why they improve ATS compatibility."
}`;

export const optimizeResumeBullet = async ({ bullet, targetSkill = "" }) => {
  const prompt = BULLET_OPTIMIZER_PROMPT
    .replace("{original_bullet}", bullet)
    .replace("{target_skill}", targetSkill || "General Optimization");

  const content = await generateWithRetryAndFallback(prompt);
  return parseJsonSafely(content);
};

// === FEATURE: Interview Answer Grader / Simulator ===
const INTERVIEW_GRADER_PROMPT = `You are an expert technical recruiter and interview coach.

Evaluate the candidate's response to the following interview question.

INPUTS:
1. Question: "{question}"
2. Category: "{category}"
3. Candidate's Answer: "{answer}"

INSTRUCTIONS:
1. Evaluate the answer objectively. Check if it addresses the question effectively.
2. Analyze the answer using the STAR (Situation, Task, Action, Result) method, particularly if it's behavioral or situational.
3. Provide feedback, a score between 0 and 100, and a detailed breakdown of what is missing or can be improved (e.g. adding metrics, expanding on the actions, or clarifying the situation).
4. Provide a rewritten, upgraded "model" version of their response (repairedAnswer) that incorporates your feedback while keeping their background details.

OUTPUT FORMAT (STRICT JSON ONLY):
Return JSON strictly matching the following schema:
{
  "score": <number between 0 and 100>,
  "feedback": "1-2 paragraphs of actionable constructive feedback",
  "starRating": {
    "situation": "Feedback on how the Situation was described",
    "task": "Feedback on how the Task was described",
    "action": "Feedback on how the Action was described",
    "result": "Feedback on how the Result/Metric was described"
  },
  "repairedAnswer": "An optimized, high-scoring version of the candidate's answer"
}`;

export const gradeInterviewAnswer = async ({ question, answer, category = "General" }) => {
  const prompt = INTERVIEW_GRADER_PROMPT
    .replace("{question}", question)
    .replace("{category}", category)
    .replace("{answer}", answer);

  const content = await generateWithRetryAndFallback(prompt);
  return parseJsonSafely(content);
};

