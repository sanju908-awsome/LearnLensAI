// api/generate-quiz.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGeminiModel, setJsonHeaders } from "../lib/gemini";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setJsonHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { topic, numQuestions = 5, difficulty = "medium" } = req.body ?? {};

    if (!topic) {
      return res.status(400).json({ error: "Missing required field: topic" });
    }

    const model = getGeminiModel();

    const prompt = `
Generate a ${numQuestions}-question multiple-choice quiz on the topic "${topic}"
at ${difficulty} difficulty. Return ONLY valid JSON in this exact shape,
with no markdown fences and no extra commentary:

{
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}
`.trim();

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleaned = rawText.replace(/```json|```/g, "").trim();

    let quiz;
    try {
      quiz = JSON.parse(cleaned);
    } catch {
      return res.status(502).json({
        error: "Model did not return valid JSON",
        raw: rawText,
      });
    }

    return res.status(200).json(quiz);
  } catch (err: any) {
    console.error("generate-quiz error:", err);
    return res.status(500).json({ error: err?.message ?? "Internal server error" });
  }
}
