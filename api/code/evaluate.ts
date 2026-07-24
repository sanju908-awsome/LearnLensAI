// api/code/evaluate.ts
// TODO: paste the logic from your server.ts app.post/get("/api/code/evaluate", ...) here.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGeminiModel, setJsonHeaders } from "../../lib/gemini";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setJsonHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    // TODO: replace with real logic from server.ts
    return res.status(501).json({ error: "code/evaluate not yet implemented" });
  } catch (err: any) {
    console.error("code/evaluate error:", err);
    return res.status(500).json({ error: err?.message ?? "Internal server error" });
  }
}
