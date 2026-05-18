# ResumeIQ - AI Resume Analyzer (v2.0)

ResumeIQ is a polished GenAI web application that compares a candidate's resume against a job description, returning a structured ATS-style compatibility score, experience assessments, and keyword highlights.

---

## 🛠️ Complete Feature Set

### 1. Multi-Format Parsing (PDF & DOCX)
- Parses standard **PDF** resumes via `pdf-parse` and **DOCX** resumes via `mammoth.js`.
- Automatically detects document types by **MIME-Type** validation (`application/pdf` vs `application/vnd.openxmlformats-officedocument.wordprocessingml.document`).
- Updated drag-and-drop file uploader UI displaying accepted formats explicitly.

### 2. Comprehensive Input Validation (Zod) & Protection
- **Backend Zod Schema Validation:**
  - Files are strictly validated for type (PDF/DOCX) and limited to a **5MB max file size**.
  - Job descriptions are strictly checked to be non-empty strings between **50 and 5000 characters**.
- **IP-Based Rate Limiting:** Max **10 requests per 15-minute window** per IP on `/analyze` endpoints using `express-rate-limit`.
- **HTTP Status Codes:** Properly returns `400` for invalid inputs, `413` for size limits, `429` for rate limit blocks, and `500` for API problems.

### 3. Zod-Validated Gemini Structured Output & Retry Logic
- Prompts Gemini to return a strict structural JSON schema matching skills, matched/missing keywords, experience sub-scores, summary, and suggested bullet rewrites.
- Leverages backend Zod verification on the AI response before replying to the client.
- Built-in automatic retry cycles: if malformed JSON is returned, the backend automatically retries the call once before responding with a detailed `500` error.

### 4. Dynamic Score Visualizations
- Renders overall compatibility score in a **custom SVG-based circular gauge** (no external charting libraries) color-coded:
  - **Red (0-40):** Needs Work
  - **Yellow (41-70):** Moderate Fit
  - **Green (71-100):** Strong Fit
- Underneath, three horizontal progress indicators animate on mount to represent **Skills**, **Experience**, and **Education** sub-scores.

### 5. Live Resume Preview & Keyword Highlighting
- Displays the extracted raw resume text inside a scrollable preview box.
- Seamlessly overlays matched keywords in **green badges** (`bg-green-500/20 text-green-700`) and missing keywords in **red badges** (`bg-red-500/20 text-red-600`) with safe HTML escaping and regex word boundary checks.
- Features a visual color legend for immediate scannability.

### 6. Side-by-Side Bullet Point Suggested Rewrites
- Suggests 3 highly optimized resume bullet points that integrate missing keywords.
- Displays them side-by-side: original bullet (gray card) vs. the ATS-optimized bullet (glowing green card) with a quick copy-to-clipboard trigger.

### 7. Tailored Cover Letter Generator
- Built a new `/analyze/generate-cover-letter` endpoint.
- Feeds the extracted resume text and job description to Gemini, drafting a targeted, concise cover letter containing an introduction, two body paragraphs highlighting fit, and a call-to-action conclusion.
- Renders the cover letter inside an interactive modal offering copy-to-clipboard and `.txt` file downloads.

### 8. Analysis History (localStorage)
- Persists up to 5 historical analyses inside local storage.
- Features a side panel drawer accessed via the **"History"** navbar button, displaying past runs with filenames, timestamps, and match score badges.
- Allows switching between past analyses offline instantly without triggering additional API calls.

### 9. Skeleton Loaders & Multi-Stage UX Statuses
- Cycles through dynamic progress updates every 2 seconds when in-flight:
  1. *📄 Parsing your resume...*
  2. *🔍 Comparing with job description...*
  3. *🤖 Generating AI feedback...*
  4. *✨ Almost done...*
- Replaces cards with animated gray shimmer skeletons during active processing.

### 10. Printable PDF Reports
- Features a "Download Report" button.
- Captures the entire visual results dashboard (excluding interactive buttons) and compiles a high-fidelity, high-resolution multi-page PDF named `ResumeIQ_Analysis_<timestamp>.pdf` via `html2canvas` and `jsPDF`.

---

## ⚡ Tech Stack

- **Frontend:** React + Vite + Tailwind CSS + Lucide Icons + html2canvas + jsPDF + Framer Motion
- **Backend:** Node.js + Express + Zod + Express-rate-limit + Mammoth + Pdf-parse + Google Gemini API

---

## 🚀 Running Locally

1. **Install root, backend, and frontend dependencies:**
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

2. **Configure Environment:**
   Create `backend/.env` based on `backend/.env.example` and set `GEMINI_API_KEY`:
   ```bash
   cp backend/.env.example backend/.env
   ```

3. **Start Development Servers (Concurrent):**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   - **Frontend:** `http://localhost:5173`
   - **Backend:** `http://localhost:5001`
