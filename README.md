<div align="center">



\# 📄 ResumeMatch



\*\*AI-powered resume and job description matcher\*\*



Upload your resume, paste a job description, and instantly see your match score, missing skills and improvement tips.



!\[React](https://img.shields.io/badge/React-20232A?logo=react\&logoColor=61DAFB)

!\[Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs\&logoColor=white)

!\[PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql\&logoColor=white)

!\[Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis\&logoColor=white)

!\[Gemini](https://img.shields.io/badge/Gemini\_API-4285F4?logo=googlegemini\&logoColor=white)



\### 🚀 \[Live Demo](https://resume-matcher-blond.vercel.app)



</div>



> ⏳ The backend runs on a free tier, so the first request may take about a minute to wake up.



\---



\## 📸 Screenshot



!\[ResumeMatch result screen](docs/screenshot.png)



\---



\## 📑 Table of Contents



\- \[Features](#-features)

\- \[Tech Stack](#-tech-stack)

\- \[Architecture](#-architecture)

\- \[Run Locally](#-run-locally)

\- \[Challenges and Learnings](#-challenges-and-learnings)

\- \[Author](#-author)



\---



\## ✨ Features



\- 📤 Resume PDF upload with text extraction

\- 🎯 Match score with matched and missing skills

\- 💡 AI-generated tips to improve your resume

\- ⚡ Asynchronous analysis using a BullMQ job queue with retries

\- 🗂️ Result caching and API rate limiting

\- 🔐 JWT authentication with bcrypt password hashing



\---



\## 🛠️ Tech Stack



| Layer | Technology |

|-------|------------|

| Frontend | React, Vite |

| Backend | Node.js, Express |

| Database | PostgreSQL (Neon) |

| Queue and Cache | Redis, BullMQ |

| AI | Gemini API |

| Hosting | Vercel (frontend), Render (backend) |



\---



\## 🏗️ Architecture



```mermaid

flowchart LR

&#x20;   A\[React Client] -->|Upload resume + JD| B\[Express API]

&#x20;   B -->|Save request| C\[(PostgreSQL)]

&#x20;   B -->|Add job| D\[(Redis / BullMQ)]

&#x20;   D --> E\[Worker]

&#x20;   E -->|Analyze| F\[Gemini API]

&#x20;   E -->|Save result| C

&#x20;   A -->|Poll for result| B

```



\*\*Flow:\*\*



1\. The user logs in, uploads a resume and pastes a job description.

2\. The API stores the request, adds a job to the queue and responds immediately.

3\. A background worker calls the Gemini API and saves the result in PostgreSQL.

4\. The frontend polls the API and shows the score.



\*\*Score\*\* = matched skills / total required skills x 100



\---



\## 💻 Run Locally



```bash

git clone https://github.com/PriyaS876/resume-matcher

cd resume-matcher

```



\*\*Backend\*\*



```bash

cd server

npm install

```



Create `server/.env`:



```

DATABASE\_URL=your\_postgres\_url

REDIS\_URL=your\_redis\_url

JWT\_SECRET=your\_secret

GEMINI\_API\_KEY=your\_key

GEMINI\_MODEL=your\_model

```



Run `server/src/db/schema.sql` on your database, then:



```bash

npm start

```



\*\*Frontend\*\*



```bash

cd client

npm install

```



Create `client/.env`:



```

VITE\_API\_URL=http://localhost:5000

```



```bash

npm run dev

```



\---



\## 🧠 Challenges and Learnings



\- \*\*Region-based API failure:\*\* in production, the Gemini API rejected requests from the Singapore region with "User location is not supported". I found the cause through error logging and fixed it by moving the backend and Redis to Oregon (US West).

\- \*\*Slow AI calls:\*\* moved analysis to a background queue so the API responds instantly and failed jobs retry automatically.



\---



\## 👩‍💻 Author



\*\*Priya Rani\*\* · \[GitHub](https://github.com/PriyaS876)

