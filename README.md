\# ResumeMatch



ResumeMatch checks how well your resume fits a job. You upload your resume, paste the job description, and the app tells you your match score, which skills you already have, which skills are missing, and how to improve your resume.



\*\*Live demo:\*\* https://resume-matcher-blond.vercel.app



> The backend runs on a free server. If nobody used it for a while, the first request can take about a minute to wake it up.



!\[ResumeMatch result screen](docs/screenshot.png)



\---



\## Contents



1\. \[What problem does it solve?](#1-what-problem-does-it-solve)

2\. \[How to use it](#2-how-to-use-it)

3\. \[Features](#3-features)

4\. \[Tech stack](#4-tech-stack)

5\. \[How it works](#5-how-it-works)

6\. \[Folder structure](#6-folder-structure)

7\. \[Database](#7-database)

8\. \[API endpoints](#8-api-endpoints)

9\. \[Run it on your computer](#9-run-it-on-your-computer)

10\. \[Deployment](#10-deployment)

11\. \[Problems I faced and what I learned](#11-problems-i-faced-and-what-i-learned)

12\. \[Future plans](#12-future-plans)

13\. \[Author](#13-author)



\---



\## 1. What problem does it solve?



Many job seekers do not know why their resume gets rejected. Often the reason is simple: the resume does not mention the skills the job asks for.



ResumeMatch compares your resume with a job description and shows exactly what is missing, so you can fix your resume before applying.



\## 2. How to use it



1\. Create an account and log in.

2\. Upload your resume as a PDF.

3\. Paste the job description.

4\. Click \*\*Analyze\*\*.

5\. See your result:

&#x20;  - Match score (for example, 83%)

&#x20;  - Matched skills

&#x20;  - Missing skills

&#x20;  - Tips to improve your resume



\## 3. Features



| Feature | What it means |

|---------|---------------|

| PDF upload | Reads the text from your resume PDF automatically |

| Match score | Shows a percentage of how many required skills you have |

| Matched and missing skills | Shows what you have and what you need to add |

| Improvement tips | AI suggests how to change your resume for this job |

| Background processing | The AI work runs in the background, so the app never freezes |

| Automatic retries | If the AI request fails, the app tries again by itself |

| Caching | Same request again? The saved result is shown quickly |

| Rate limiting | Stops one user from sending too many requests |

| Secure login | Passwords are hashed with bcrypt and login uses JWT tokens |



\## 4. Tech stack



| Part | Technology | Why I used it |

|------|------------|---------------|

| Frontend | React, Vite | Fast and simple way to build the user interface |

| Backend | Node.js, Express | Easy to build REST APIs in JavaScript |

| Database | PostgreSQL (Neon) | Stores users, resumes and results safely |

| Queue | BullMQ | Runs the slow AI work in the background |

| Redis | Render Key Value | Needed by BullMQ, also used for caching and rate limiting |

| AI | Google Gemini API | Compares the resume with the job description |

| Login | JWT, bcrypt | Secure authentication |

| Hosting | Vercel, Render, Neon | Free hosting for frontend, backend and database |



\## 5. How it works



```mermaid

flowchart LR

&#x20;   A\[React app] -->|Resume + job description| B\[Express API]

&#x20;   B -->|Save request| C\[(PostgreSQL)]

&#x20;   B -->|Add job| D\[(Redis + BullMQ)]

&#x20;   D --> E\[Worker]

&#x20;   E -->|Ask for analysis| F\[Gemini API]

&#x20;   E -->|Save result| C

&#x20;   A -->|Keep checking for result| B

```



In simple steps:



1\. The user sends the resume and job description from the React app.

2\. The API saves the request in the database with status `pending` and adds a job to the queue.

3\. The API replies immediately, so the user does not wait.

4\. A background worker takes the job and sends it to Gemini.

5\. The worker saves the result and changes the status to `done`. If it keeps failing, the status becomes `failed`.

6\. The React app keeps checking the status and shows the result when it is ready.



\*\*Why a queue?\*\* The AI can take several seconds. With a queue, the API stays fast and failed jobs can be retried.



\*\*Score formula:\*\* matched skills / total required skills x 100



Example: 10 matched out of 12 required skills = 83%.



\## 6. Folder structure



```

resume-matcher/

├── client/                  React frontend

│   └── src/App.jsx          Main screen

├── server/                  Express backend

│   └── src/

│       ├── index.js         Server start, routes, /health

│       ├── db/schema.sql    Database tables

│       ├── queue/

│       │   ├── queue.js     Queue and Redis connection

│       │   └── worker.js    Background worker

│       └── services/

│           └── llm.js       Gemini API call

├── docs/screenshot.png      Screenshot used in this README

└── README.md

```



\## 7. Database



| Table | What it stores |

|-------|----------------|

| `users` | Email and hashed password of each user |

| `resumes` | Text taken from the uploaded resume |

| `analyses` | Each analysis request, its status (`pending`, `done`, `failed`) and the result |



The full SQL is in `server/src/db/schema.sql`.



\## 8. API endpoints



| Method | Endpoint | What it does |

|--------|----------|--------------|

| GET | `/health` | Checks that the server and database are working |

| POST | `/auth/register` | Creates a new account |

| POST | `/auth/login` | Logs in and returns a token |

| POST | `/analyze` | Sends a resume and job description for analysis |

| GET | `/analyze/:id` | Returns the status and result of an analysis |



\## 9. Run it on your computer



\*\*You need:\*\* Node.js 18 or higher, a PostgreSQL database, a Redis server and a Gemini API key.



\*\*Step 1: Download the code\*\*



```bash

git clone https://github.com/PriyaS876/resume-matcher

cd resume-matcher

```



\*\*Step 2: Start the backend\*\*



```bash

cd server

npm install

```



Create a file `server/.env` and add:



| Variable | What to put |

|----------|-------------|

| `DATABASE\_URL` | Your PostgreSQL connection string |

| `REDIS\_URL` | Your Redis URL |

| `JWT\_SECRET` | Any long random text |

| `GEMINI\_API\_KEY` | Your Gemini API key |

| `GEMINI\_MODEL` | The Gemini model name you want to use |



Run the SQL from `server/src/db/schema.sql` on your database to create the tables. Then:



```bash

npm start

```



Open `http://localhost:5000/health`. You should see `{"ok":true,"db":"connected"}`.



\*\*Step 3: Start the frontend\*\*



Open a new terminal:



```bash

cd client

npm install

```



Create `client/.env`:



```

VITE\_API\_URL=http://localhost:5000

```



Then:



```bash

npm run dev

```



Open the link shown in the terminal.



\## 10. Deployment



| Part | Platform | Settings |

|------|----------|----------|

| Frontend | Vercel | Root directory `client`, framework Vite, variable `VITE\_API\_URL` |

| Backend | Render | Root directory `server`, build `npm install`, start `npm start` |

| Database | Neon | Run `schema.sql` in the SQL Editor |

| Redis | Render Key Value | Use the Internal URL as `REDIS\_URL` |



Keep the backend and Redis in the same region.



\## 11. Problems I faced and what I learned



\*\*1. Gemini rejected my requests in production\*\*

The app worked on my laptop but failed after deployment. The error was "User location is not supported". At first the screen only showed "Analysis failed", so I changed the code to save and show the real error message. This showed that the Singapore server region was the problem. I moved the backend and Redis to Oregon (US West) and it worked.

\*Learning: always log the real error, and server region can matter for third-party APIs.\*



\*\*2. AI responses are slow\*\*

Making users wait for the AI made the app feel stuck. I moved the AI call to a background queue with retries.

\*Learning: use queues for slow tasks.\*



\*\*3. Free server sleeps\*\*

The free backend goes to sleep when idle, so the first request is slow.

\*Learning: the frontend should handle slow responses and show a loading state.\*



\## 12. Future plans



\- Add tests with Jest

\- Add CI with GitHub Actions

\- Support DOCX resumes

\- Show past analyses for each user

\- Add Docker for easier setup



\## 13. Author



\*\*Priya Rani\*\*

GitHub: \[PriyaS876](https://github.com/PriyaS876)

