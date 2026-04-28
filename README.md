# ResumeIQ - AI Resume Analyzer

ResumeIQ is a polished GenAI web app that compares a candidate's resume against a job description and returns a structured ATS-style evaluation.

## Stack

- Frontend: React + Vite + Tailwind CSS + shadcn/ui-inspired components + Lucide icons
- Backend: Node.js + Express
- AI: Gemini API
- File parsing: `pdf-parse`

## Run locally

1. Install dependencies:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

2. Create your backend environment file:

```bash
cp backend/.env.example backend/.env
```

3. Set `GEMINI_API_KEY` in `backend/.env` and use a current model such as `gemini-2.5-flash`.

4. Start the app:

```bash
npm run dev
```

5. Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Deploy

- Frontend: Vercel
- Backend: Render or Railway

Make sure `VITE_API_URL` points to your deployed backend URL.
