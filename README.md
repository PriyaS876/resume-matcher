\# ResumeMatch



AI-powered resume and job description matcher. Upload your resume (PDF), paste a job description, and get a match score with matched and missing skills plus improvement tips.



\*\*Live demo:\*\* https://resume-matcher-blond.vercel.app



> The backend runs on a free tier and may take about a minute to wake up on the first request.



\## Features



\- Resume PDF text extraction

\- Match score with matched and missing skills

\- Asynchronous AI analysis using a job queue with retries

\- Result caching and rate limiting

\- JWT authentication with bcrypt password hashing



\## Tech Stack



| Layer | Technology |

|-------|------------|

| Frontend | React, Vite |

| Backend | Node.js, Express |

| Database | PostgreSQL (Neon) |

| Queue / Cache | Redis, BullMQ |

| AI | Gemini API |

| Hosting | Vercel (frontend), Render (backend) |



\## How It Works



1\. User logs in and uploads a resume with a job description.

2\. The API stores the request and adds a job to the BullMQ queue, then responds immediately.

3\. A background worker calls the Gemini API and saves the result in PostgreSQL.

4\. The frontend polls for the result and displays the score.



Score = matched skills / total required skills x 100



\## Run Locally



```bash

git clone https://github.com/PriyaS876/resume-matcher

cd resume-matcher



\# Backend

cd server

npm install

\# create .env with DATABASE\_URL, REDIS\_URL, JWT\_SECRET, GEMINI\_API\_KEY, GEMINI\_MODEL

npm start



\# Frontend (new terminal)

cd client

npm install

\# create .env with VITE\_API\_URL=http://localhost:5000

npm run dev

```



Run `server/src/db/schema.sql` on your PostgreSQL database to create the tables.



\## Deployment Notes



The Gemini API rejected requests from the Singapore region ("User location is not supported"). Moving the backend and Redis to Oregon (US West) fixed it.



\## Author



Priya Rani - \[GitHub](https://github.com/PriyaS876)

