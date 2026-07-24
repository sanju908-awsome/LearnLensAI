# setup-vercel-api.ps1
# Run this from your project ROOT (same folder as server.ts, package.json)
#   cd path\to\LEARNLENS-AI
#   powershell -ExecutionPolicy Bypass -File .\setup-vercel-api.ps1

Write-Host "Creating folders..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path "api" | Out-Null
New-Item -ItemType Directory -Force -Path "api\code" | Out-Null
New-Item -ItemType Directory -Force -Path "lib" | Out-Null

# ---------- lib/gemini.ts ----------
Write-Host "Creating lib/gemini.ts..." -ForegroundColor Cyan
@'
// lib/gemini.ts
// Shared Gemini client so every API route reuses the same setup.

import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  // This will throw at cold-start if the env var is missing on Vercel,
  // which is much easier to debug than a silent failure later.
  throw new Error("GEMINI_API_KEY is not set in environment variables");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export function getGeminiModel(modelName: string = "gemini-1.5-flash") {
  return genAI.getGenerativeModel({ model: modelName });
}

// Helper to set consistent CORS + JSON headers on every response
export function setJsonHeaders(res: any) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
'@ | Out-File -FilePath "lib\gemini.ts" -Encoding utf8 -Force

# ---------- api/health.ts ----------
Write-Host "Creating api/health.ts..." -ForegroundColor Cyan
@'
// api/health.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { setJsonHeaders } from "../lib/gemini";

export default function handler(req: VercelRequest, res: VercelResponse) {
  setJsonHeaders(res);
  res.status(200).json({
    status: "ok",
    service: "LearnLens AI Server",
  });
}
'@ | Out-File -FilePath "api\health.ts" -Encoding utf8 -Force

# ---------- api/generate-quiz.ts ----------
Write-Host "Creating api/generate-quiz.ts..." -ForegroundColor Cyan
@'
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
'@ | Out-File -FilePath "api\generate-quiz.ts" -Encoding utf8 -Force

# ---------- Placeholder stubs (fill in from your server.ts) ----------
$stubNames = @("chat", "generate-flashcards", "explain", "tts")
foreach ($name in $stubNames) {
    Write-Host "Creating api/$name.ts (stub)..." -ForegroundColor Yellow
    $content = @"
// api/$name.ts
// TODO: paste the logic from your server.ts app.post/get("/api/$name", ...) here.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGeminiModel, setJsonHeaders } from "../lib/gemini";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setJsonHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    // TODO: replace with real logic from server.ts
    return res.status(501).json({ error: "$name not yet implemented" });
  } catch (err: any) {
    console.error("$name error:", err);
    return res.status(500).json({ error: err?.message ?? "Internal server error" });
  }
}
"@
    $content | Out-File -FilePath "api\$name.ts" -Encoding utf8 -Force
}

$codeStubNames = @("monitor", "evaluate")
foreach ($name in $codeStubNames) {
    Write-Host "Creating api/code/$name.ts (stub)..." -ForegroundColor Yellow
    $content = @"
// api/code/$name.ts
// TODO: paste the logic from your server.ts app.post/get("/api/code/$name", ...) here.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGeminiModel, setJsonHeaders } from "../../lib/gemini";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setJsonHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    // TODO: replace with real logic from server.ts
    return res.status(501).json({ error: "code/$name not yet implemented" });
  } catch (err: any) {
    console.error("code/$name error:", err);
    return res.status(500).json({ error: err?.message ?? "Internal server error" });
  }
}
"@
    $content | Out-File -FilePath "api\code\$name.ts" -Encoding utf8 -Force
}

# ---------- vercel.json ----------
Write-Host "Creating vercel.json..." -ForegroundColor Cyan
@'
{
  "functions": {
    "api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
'@ | Out-File -FilePath "vercel.json" -Encoding utf8 -Force

Write-Host ""
Write-Host "Done! Created:" -ForegroundColor Green
Write-Host "  lib/gemini.ts"
Write-Host "  api/health.ts"
Write-Host "  api/generate-quiz.ts"
Write-Host "  api/chat.ts (stub)"
Write-Host "  api/generate-flashcards.ts (stub)"
Write-Host "  api/explain.ts (stub)"
Write-Host "  api/tts.ts (stub)"
Write-Host "  api/code/monitor.ts (stub)"
Write-Host "  api/code/evaluate.ts (stub)"
Write-Host "  vercel.json"
Write-Host ""
Write-Host "Next: bun add @google/generative-ai && bun add -d @vercel/node" -ForegroundColor Cyan
Write-Host "Then fill in the TODO stubs using the logic from your server.ts" -ForegroundColor Cyan
