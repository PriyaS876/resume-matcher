const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");

const Skills = z.object({
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  suggestions: z.array(z.string()),
});

module.exports = async (resume, job) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const prompt = `Compare the resume with the job description. Do not invent skills.
Mention only requirements that are written in the job description.
Put each required skill in exactly one list: matchedSkills or missingSkills.
Return JSON with keys: matchedSkills, missingSkills, suggestions (all string arrays).
RESUME:\n${resume}\nJOB:\n${job}`;

  let response;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL,
        contents: prompt,
        config: { responseMimeType: "application/json", temperature: 0 },
      });
      break;
    } catch (err) {
      if (err.status !== 503 || attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, attempt * 3000));
    }
  }

  const data = Skills.parse(JSON.parse(response.text));
  const total = data.matchedSkills.length + data.missingSkills.length;
  const score = total ? Math.round((data.matchedSkills.length / total) * 100) : 0;
  return { score, ...data };
};