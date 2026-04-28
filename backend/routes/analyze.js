import express from "express";
import multer from "multer";
import { extractTextFromPdf } from "../utils/pdfParser.js";
import {
  analyzeResumeAgainstJob,
  generateResumeImprovements,
} from "../utils/openaiClient.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      const error = new Error("Invalid PDF");
      error.status = 400;
      return cb(error);
    }

    cb(null, true);
  },
});

const sanitizeText = (value, maxLength = 16000) =>
  value.replace(/\s+/g, " ").trim().slice(0, maxLength);

router.post("/", upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Resume PDF is required" });
    }

    const rawJobDescription = req.body.job_description || "";
    const jobDescription = sanitizeText(rawJobDescription, 20000);

    if (!jobDescription) {
      return res.status(400).json({ error: "Job description is required" });
    }

    const resumeText = sanitizeText(await extractTextFromPdf(req.file.buffer));

    if (!resumeText) {
      return res.status(400).json({ error: "Resume is empty or unreadable" });
    }

    const analysis = await analyzeResumeAgainstJob({
      resumeText,
      jobDescription,
    });

    res.json(analysis);
  } catch (error) {
    next(error);
  }
});

router.post("/improve", upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Resume PDF is required" });
    }

    const rawJobDescription = req.body.job_description || "";
    const jobDescription = sanitizeText(rawJobDescription, 20000);

    if (!jobDescription) {
      return res.status(400).json({ error: "Job description is required" });
    }

    const resumeText = sanitizeText(await extractTextFromPdf(req.file.buffer));

    if (!resumeText) {
      return res.status(400).json({ error: "Resume is empty or unreadable" });
    }

    const improvements = await generateResumeImprovements({
      resumeText,
      jobDescription,
      missingKeywords: Array.isArray(req.body.missing_keywords)
        ? req.body.missing_keywords
        : typeof req.body.missing_keywords === "string"
          ? req.body.missing_keywords
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean)
          : [],
    });

    res.json(improvements);
  } catch (error) {
    next(error);
  }
});

export default router;
