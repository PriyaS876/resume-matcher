const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");

const Result = z.object({
  score: z.number().min(0).max(100),
  missingSkills: z.array(z.string()),
  suggestions: z.array(z.string()),
});

module.exports = async (resume, job) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: `Compare the resume with the job description. Do not invent skills.Mention only requirements that are written in the job description.
Return JSON with keys: score (0-100), missingSkills (string array), suggestions (string array).
RESUME:\n${resume}\nJOB:\n${job}`,
    config: { responseMimeType: "application/json", temperature: 0 },
  });
  return Result.parse(JSON.parse(response.text));
};