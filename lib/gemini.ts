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
