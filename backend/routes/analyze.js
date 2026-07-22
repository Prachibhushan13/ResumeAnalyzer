import express from "express";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { extractTextFromPdf, extractTextFromDocx } from "../utils/documentParser.js";
import {
  analyzeResumeAgainstJob,
  generateResumeImprovements,
  generateCoverLetter,
  generateInterviewQuestions,
  optimizeResumeBullet,
  gradeInterviewAnswer,
} from "../utils/openaiClient.js";

const router = express.Router();

// === FEATURE: Rate Limiting ===
// Limit to 10 requests per 15 minutes per IP on `/analyze` routes to prevent key spamming
const analyzeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many analysis requests from this IP. Please try again after 15 minutes.",
  },
  statusCode: 429,
});

router.use(analyzeLimiter);

// Multer upload helper with 5MB limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    // Basic filter (strict validations run through Zod below)
    cb(null, true);
  },
});

// === FEATURE: Input Validation Zod Schemas ===
const fileSchema = z.object({
  originalname: z.string(),
  mimetype: z.string(),
  size: z.number().max(5 * 1024 * 1024, { message: "File is too large. The maximum allowed size is 5MB." })
}).refine((file) => {
  const ext = file.originalname.toLowerCase().split('.').pop();
  const validExt = ext === 'pdf' || ext === 'docx';
  
  const validMime = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword"
  ].includes(file.mimetype);

  return validExt || validMime;
}, {
  message: "Invalid file type. Only PDF and DOCX resumes are allowed.",
});

const analyzeInputSchema = z.object({
  job_description: z.string({
    required_error: "Job description is required.",
  })
  .min(50, { message: "Job description must be at least 50 characters." })
  .max(5000, { message: "Job description must not exceed 5000 characters." })
});

const sanitizeText = (value, maxLength = 16000) =>
  value.replace(/\s+/g, " ").trim().slice(0, maxLength);

const parseResume = async (file) => {
  const isPdf =
    file.mimetype === "application/pdf" ||
    file.originalname.toLowerCase().endsWith(".pdf");

  const isDocx =
    file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.mimetype === "application/msword" ||
    file.originalname.toLowerCase().endsWith(".docx");

  if (isPdf) {
    return await extractTextFromPdf(file.buffer);
  } else if (isDocx) {
    return await extractTextFromDocx(file.buffer);
  } else {
    const error = new Error("Unsupported file format. Please upload a PDF or DOCX file.");
    error.status = 400;
    throw error;
  }
};

// === FEATURE: Structured Analysis with Zod Verification ===
router.post("/", upload.single("resume"), async (req, res, next) => {
  try {
    // 1. Zod File Validation
    if (!req.file) {
      return res.status(400).json({ error: "Resume file (PDF or DOCX) is required." });
    }

    const fileValidation = fileSchema.safeParse(req.file);
    if (!fileValidation.success) {
      const errorMsg = fileValidation.error.issues[0]?.message || "Invalid file.";
      const statusCode = errorMsg.includes("large") ? 413 : 400;
      return res.status(statusCode).json({ error: errorMsg });
    }

    // 2. Zod Job Description Validation
    const bodyValidation = analyzeInputSchema.safeParse(req.body);
    if (!bodyValidation.success) {
      const errorMsg = bodyValidation.error.issues[0]?.message || "Invalid input.";
      return res.status(400).json({ error: errorMsg });
    }

    let resumeText;
    try {
      resumeText = sanitizeText(await parseResume(req.file));
    } catch (parseError) {
      return res.status(parseError.status || 400).json({ error: parseError.message });
    }

    if (!resumeText) {
      return res.status(400).json({ error: "The resume appears to be empty or contains unreadable text." });
    }

    const analysis = await analyzeResumeAgainstJob({
      resumeText,
      jobDescription: bodyValidation.data.job_description,
      targetRole: (req.body.target_role || "").toString().trim().slice(0, 100),
    });

    // Return Gemini structure along with raw text for live preview and highlighting
    res.json({
      ...analysis,
      extractedResumeText: resumeText,
    });
  } catch (error) {
    next(error);
  }
});

// === FEATURE: Cover Letter Generator ===
router.post("/generate-cover-letter", async (req, res, next) => {
  try {
    const { resume_text, job_description } = req.body;

    if (!resume_text || resume_text.trim() === "") {
      return res.status(400).json({ error: "Extracted resume text is required to generate a cover letter." });
    }

    if (!job_description || job_description.trim() === "") {
      return res.status(400).json({ error: "Job description is required to generate a cover letter." });
    }

    const coverLetter = await generateCoverLetter({
      resumeText: sanitizeText(resume_text, 16000),
      jobDescription: sanitizeText(job_description, 16000),
    });

    res.json({ coverLetter });
  } catch (error) {
    next(error);
  }
});

// === FEATURE: Interview Question Generator ===
router.post("/generate-interview-questions", async (req, res, next) => {
  try {
    const { resume_text, job_description, missing_keywords } = req.body;

    if (!resume_text || resume_text.trim() === "") {
      return res.status(400).json({ error: "Extracted resume text is required to generate interview questions." });
    }

    if (!job_description || job_description.trim() === "") {
      return res.status(400).json({ error: "Job description is required to generate interview questions." });
    }

    const missingKeywords = Array.isArray(missing_keywords)
      ? missing_keywords
      : typeof missing_keywords === "string"
        ? missing_keywords.split(",").map((v) => v.trim()).filter(Boolean)
        : [];

    const questions = await generateInterviewQuestions({
      resumeText: sanitizeText(resume_text, 16000),
      jobDescription: sanitizeText(job_description, 16000),
      missingKeywords,
    });

    res.json({ questions });
  } catch (error) {
    next(error);
  }
});

// Legacy `/improve` route preserved to guarantee compatibility
router.post("/improve", upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Resume file (PDF or DOCX) is required." });
    }

    let resumeText;
    try {
      resumeText = sanitizeText(await parseResume(req.file));
    } catch (parseError) {
      return res.status(parseError.status || 400).json({ error: parseError.message });
    }

    const improvements = await generateResumeImprovements({
      resumeText,
      jobDescription: req.body.job_description || "",
      missingKeywords: Array.isArray(req.body.missing_keywords)
        ? req.body.missing_keywords
        : typeof req.body.missing_keywords === "string"
          ? req.body.missing_keywords.split(",").map((v) => v.trim()).filter(Boolean)
          : [],
    });

    res.json(improvements);
  } catch (error) {
    next(error);
  }
});

// === FEATURE: Interactive Bullet Point Optimizer ===
router.post("/optimize-bullet", async (req, res, next) => {
  try {
    const { bullet, target_skill } = req.body;

    if (!bullet || bullet.trim() === "") {
      return res.status(400).json({ error: "Bullet point text is required for optimization." });
    }

    const optimization = await optimizeResumeBullet({
      bullet: sanitizeText(bullet, 1000),
      targetSkill: sanitizeText(target_skill || "", 100),
    });

    res.json(optimization);
  } catch (error) {
    next(error);
  }
});

// === FEATURE: Interview Answer Grader / Simulator ===
router.post("/grade-answer", async (req, res, next) => {
  try {
    const { question, answer, category } = req.body;

    if (!question || question.trim() === "") {
      return res.status(400).json({ error: "Question text is required for grading." });
    }
    if (!answer || answer.trim() === "") {
      return res.status(400).json({ error: "Candidate answer is required for grading." });
    }

    const grading = await gradeInterviewAnswer({
      question: sanitizeText(question, 1000),
      answer: sanitizeText(answer, 2000),
      category: sanitizeText(category || "General", 100),
    });

    res.json(grading);
  } catch (error) {
    next(error);
  }
});

export default router;

