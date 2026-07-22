import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import analyzeRouter from "./routes/analyze.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = new Set([
  process.env.CLIENT_ORIGIN || "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5173",
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  }),
);
app.options("*", cors());
app.use(express.json({ limit: "2mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "ResumeIQ API" });
});

app.get("/", (_req, res) => {
  res.send(`
    <html>
      <head><title>ResumeIQ API</title></head>
      <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #0a0f1e; color: #f1f5f9;">
        <h1 style="color: #6366f1;">ResumeIQ API is online</h1>
        <p style="color: #94a3b8;">Use the frontend client application to access the resume analyzer dashboard.</p>
      </body>
    </html>
  `);
});

app.use("/analyze", analyzeRouter);

app.use((err, _req, res, _next) => {
  console.error("Global Error Handler Log:", err);

  // Handle Multer file size limit errors
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "File is too large. The maximum allowed size is 5MB.",
    });
  }

  // Handle Multer unexpected field errors
  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      error: "Unexpected file upload field. Please upload the resume using the 'resume' field.",
    });
  }

  // Handle explicit status codes or default to 500
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`ResumeIQ backend listening on port ${PORT}`);
});
