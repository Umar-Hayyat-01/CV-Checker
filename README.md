# CV Checker

Frontend-only CV checker and resume analyzer. React + Vite, plain CSS, Recharts and jsPDF. No backend, no database.

## Run

```
npm install
npm run dev
```

Open the address shown in the terminal. `npm run build` creates a production build.
Try it with `samples/sample-cv.txt` and `samples/sample-job-description.txt`.

## Pages

Landing, Dashboard, Upload CV, CV Analysis, ATS Checker, Job Matcher, Skill Analysis, Final Decision, History, Settings.

## What each module does (`src/modules`)

| File | Purpose |
| --- | --- |
| cvExtractor.js, pdfProcessor.js, docxProcessor.js | Validate files and extract text (PDF.js, Mammoth) |
| textModel.js | Text model: tokenizer, light stemmer, keyword extraction, cosine similarity, section and contact detection, years and education level |
| skillsData.js, skillAnalyzer.js | Skill dictionary and skill detection with the CV line as evidence |
| atsAnalyzer.js | ATS score out of 100 from 14 transparent checks |
| jobMatcher.js | Job match score from skills, keywords, requirement lines, years and qualification |
| decisionModel.js | Weighted decision with fixed rules |
| analysisPipeline.js | Runs all models and builds one result |
| reportGenerator.js | PDF report and copy-able text summary |
| storage.js | localStorage wrapper |
| aiAdvisor.js | Optional OpenRouter calls |

## How scores work

- **ATS (100 points):** contact 15 (email 6, phone 6, profile link 3), main sections 45 (summary 9, education 12, experience 14, skills 10), extra sections 10 (projects 6, certifications 4), readability 15 (length 6, structure 5, simple formatting 4), impact 15 (action verbs 8, measurable results 7). 75+ is Pass, 50 to 74 Needs Improvement, below 50 Fail. Every check shows its note and points on the ATS page.
- **Job match:** required skills 40, job keywords 20, requirement lines 20, years of experience 10, qualification 10. A part with nothing to compare (for example no years in the job text) is left out and the other weights are rescaled.
- **Skill coverage:** with a job description, required skills found in the CV divided by required skills. Without one, detected skills against a target of 10.
- **Decision:** with a job, ATS 25, job match 35, skills 20, experience 10, qualification 10 (unused parts are rescaled). Without a job, ATS 60 and skills 40. Highly Recommended: 80+, ATS 70+, at most 20% required skills missing. Recommended: 65+, at most 40% missing. Not Suitable: below 40 or more than 60% missing. Otherwise Needs Improvement. No random values or confidence numbers are used.

## About the "Python models"

The provided text model and decision model were OpenRouter API calls (a chat completion and a `/decisions` call), not local algorithms. The browser cannot run them as Python, so:

- the analysis (text processing, scoring, decision) is implemented as real JavaScript logic in `textModel.js` and `decisionModel.js`, mirroring their roles: a text model that reads language, and a decision model that answers typed questions (yes/no, choice, score) about the state;
- the original API calls are kept as an optional layer in `aiAdvisor.js` (same model names and request shapes) and shown only as a separate "AI second opinion" on the Final Decision page. It never changes the scores.

To use it, open Settings, paste an OpenRouter key and turn it on. The key is stored in the browser's localStorage and your CV text is sent to OpenRouter. Use a limited key. This part was written from the supplied examples and has not been run against the live service.

## Limits to know

- Only text documents are accepted: PDF, Word (DOCX) and TXT. Images, videos and other files are rejected, including files renamed to .pdf or .docx (the file header is checked). A scanned or image-only PDF has no text to read, so it is rejected with a clear message.
- The formatting check is a text heuristic (tables, separators, odd symbols). It cannot see columns or images in the original layout.
- Years of experience are estimated from date ranges, months and "N years" statements, preferring the experience section.
- Skills come from a built-in dictionary in `skillsData.js`. Add rows there to cover more fields.
- History keeps the 20 newest analyses in localStorage.

## Style rules used

Shared components in `src/components/ui`, plain CSS file per component, no inline styles, SVG icons in `src/public/icons` exported from `index.js`, one-line comments only, charcoal / white / gray palette with a light plum shadow.
