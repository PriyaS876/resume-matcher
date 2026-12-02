CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE resumes (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL
);

CREATE TABLE analyses (
  id SERIAL PRIMARY KEY,
  resume_id INT NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  job_description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'processing',
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);