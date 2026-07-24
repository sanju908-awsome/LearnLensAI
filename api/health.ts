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
