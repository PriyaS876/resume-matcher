\# ResumeMatch



A small web app that compares your resume with a job description and tells you what's missing.



Live demo: https://resume-matcher-blond.vercel.app



(It runs on a free server, so if nobody has used it for a while the first request takes about a minute.)



<img src="docs/screenshot.png" alt="ResumeMatch result screen" width="800">



Why I built this

\----------------



I kept applying to jobs without knowing if my resume even matched what they asked for. So I built a tool that does the check for me. You upload a PDF resume, paste the job description, and it gives you a match score, the skills you already have, the skills you're missing, and a couple of tips.



The score is simple: matched skills divided by required skills. For example, 10 out of 12 gives 83%.



What it does

\------------



You sign up, upload your resume as a PDF, paste a job description and press Analyze. After a few seconds you see your score, the matched and missing skills, and suggestions for improving your resume. Passwords are hashed with bcrypt and login uses JWT.



How it works

\------------



The React frontend sends the resume text and job description to an Express API. The API saves the request in PostgreSQL as pending, puts a job in a BullMQ queue (backed by Redis) and replies right away. A background worker picks up the job, asks the Gemini API to compare the two, and saves the result. Meanwhile the frontend keeps checking the status and shows the result once it's done.



I used a queue because the AI call can take several seconds. This way the API doesn't hang, and if a call fails it gets retried automatically. I also added result caching and rate limiting with Redis.



Built with

\----------



React, Vite, Node.js, Express, PostgreSQL (Neon), Redis, BullMQ, Gemini API. Frontend is on Vercel, backend and Redis are on Render.



A bug I ran into

\----------------



Everything worked on my laptop, but after deploying, every analysis failed with just "Analysis failed". I changed the worker to save the real error and show it on screen. The message was "User location is not supported". My Render server was in Singapore and Gemini was rejecting requests from there. I moved the backend and Redis to Oregon and it started working.



The main thing I learned: show the real error message while debugging, and where a server runs can matter when you use third-party APIs.



Running it locally

\------------------



You need Node.js, a PostgreSQL database, a Redis server and a Gemini API key.



```bash

git clone https://github.com/PriyaS876/resume-matcher

cd resume-matcher/server

npm install

```



Create `server/.env` with DATABASE\_URL, REDIS\_URL, JWT\_SECRET, GEMINI\_API\_KEY and GEMINI\_MODEL. Run `server/src/db/schema.sql` on your database to create the tables, then:



```bash

npm start

```



For the frontend, open a new terminal:



```bash

cd client

npm install

npm run dev

```



Put `VITE\_API\_URL=http://localhost:5000` in `client/.env`.



What I want to add next

\-----------------------



Tests with Jest, GitHub Actions CI, DOCX resume support, and a history page for past analyses.



\---



Built by Priya Rani. GitHub: https://github.com/PriyaS876

