import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Modality } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const PORT = 3000;

// Lazy initialization / fallback handler for GoogleGenAI
function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || "dummy_key_if_missing";
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "LearnLens AI Server" });
});

// 1. AI Tutor Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentContext } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format" });
    }

    const aiClient = getGenAIClient();
    
    // Format conversation history
    const systemInstruction = `You are LearnLens AI Tutor, an empathetic, highly knowledgeable, and clear AI personal tutor.
Your goal is to help the student learn complex concepts easily, give intuitive analogies, break down problems step-by-step, and offer constructive practice.
Always write structured markdown with headers, bullet points, bold key terms, and clear code blocks when applicable.
${currentContext ? `\nActive Student Context: ${JSON.stringify(currentContext)}` : ""}`;

    const formattedContents = messages.map((msg: { sender: string; text: string }) => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const answer = response.text || "I apologize, I could not generate a response. Please try asking again.";
    return res.json({ text: answer });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({ error: error.message || "Failed to generate tutor response." });
  }
});

// 2. AI Quiz Generator Endpoint
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { topic, difficulty = "Medium", questionCount = 5 } = req.body;
    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    const aiClient = getGenAIClient();

    const prompt = `Create an engaging ${difficulty}-level educational quiz on the topic: "${topic}".
Generate exactly ${questionCount} multiple choice questions.
Each question must have 4 clear distinct options, 1 correct index (0-3), and a clear explanatory breakdown.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            topic: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ["question", "options", "correctIndex", "explanation"]
              }
            }
          },
          required: ["title", "topic", "difficulty", "questions"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI model");
    const quizData = JSON.parse(jsonText);

    return res.json({ quiz: quizData });
  } catch (error: any) {
    console.error("Error in /api/generate-quiz:", error);
    return res.status(500).json({ error: error.message || "Failed to generate quiz" });
  }
});

// 3. AI Flashcard Generator Endpoint
app.post("/api/generate-flashcards", async (req, res) => {
  try {
    const { topic, contentText, cardCount = 5 } = req.body;
    const aiClient = getGenAIClient();

    const prompt = `Generate exactly ${cardCount} concise, high-yield study flashcards based on:
Topic: "${topic || 'General Knowledge'}"
${contentText ? `Reference Content:\n${contentText}` : ''}

Each card should have a clear Question/Prompt on the front, a precise complete Answer on the back, and a difficulty level (Easy, Medium, or Hard).`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING, description: "Question or concept front of card" },
              back: { type: Type.STRING, description: "Answer or explanation back of card" },
              difficulty: { type: Type.STRING, description: "Easy, Medium, or Hard" },
              category: { type: Type.STRING, description: "Category tag" }
            },
            required: ["front", "back", "difficulty"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from flashcard generator");
    const cards = JSON.parse(jsonText);

    return res.json({ cards });
  } catch (error: any) {
    console.error("Error in /api/generate-flashcards:", error);
    return res.status(500).json({ error: error.message || "Failed to generate flashcards" });
  }
});

// 4. AI Lesson Concept Explanation & Summarizer
app.post("/api/explain", async (req, res) => {
  try {
    const { conceptTitle, content, style = "intuitive" } = req.body;
    const aiClient = getGenAIClient();

    const prompt = `Explain the following concept in an ${style} style for a student:
Title: "${conceptTitle}"
Content context: ${content || "Explain from basic principles to advanced insights."}

Format the response as JSON with:
1. "summary": A concise 2-sentence executive summary.
2. "explanation": A detailed, clear breakdown with intuitive analogy and core mechanism.
3. "keyTakeaways": An array of 3-5 bullet points.
4. "analogy": A relatable real-world comparison.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            explanation: { type: Type.STRING },
            analogy: { type: Type.STRING },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["summary", "explanation", "analogy", "keyTakeaways"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return res.json(result);
  } catch (error: any) {
    console.error("Error in /api/explain:", error);
    return res.status(500).json({ error: error.message || "Failed to generate explanation" });
  }
});

// 5. AI Text-To-Speech Endpoint using gemini-3.1-flash-tts-preview
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;
    if (!text) return res.status(400).json({ error: "Text is required" });

    const aiClient = getGenAIClient();

    // Clean text of markdown characters for smooth speech
    const cleanText = text.replace(/[*#_`>]/g, "").slice(0, 800);

    const response = await aiClient.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly: ${cleanText}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio payload returned from Gemini TTS");
    }

    return res.json({ audioBase64: base64Audio });
  } catch (error: any) {
    console.error("Error in /api/tts:", error);
    return res.status(500).json({ error: error.message || "Failed to generate audio" });
  }
});

// 6. Real-time AI Coding Proctor Monitor
app.post("/api/code/monitor", async (req, res) => {
  try {
    const { assignmentTitle, description, currentCode, conceptsTested, timeSpentSeconds, attemptsCount } = req.body;
    const aiClient = getGenAIClient();

    const prompt = `You are the LearnLens AI Real-Time Coding Proctor.
The student is currently working on: "${assignmentTitle}"
Description: ${description}
Target Concepts: ${JSON.stringify(conceptsTested || [])}
Time Elapsed: ${timeSpentSeconds}s | Execution Attempts: ${attemptsCount}

Student's Current Code:
\`\`\`python
${currentCode || "# Empty code"}
\`\`\`

Analyze the code in real-time. Do NOT give away the complete solution directly.
Provide:
1) "status": "On Track" | "Syntax Issue" | "Logic Check Recommended" | "Stuck"
2) "observation": A short 1-2 sentence proctor observation about what they have written so far.
3) "nudge": A subtle, encouraging hint or suggestion to guide them to the next line without spoiling the answer.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING },
            observation: { type: Type.STRING },
            nudge: { type: Type.STRING }
          },
          required: ["status", "observation", "nudge"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return res.json(result);
  } catch (error: any) {
    console.error("Error in /api/code/monitor:", error);
    return res.status(500).json({
      status: "Active",
      observation: "AI monitor is observing your code structure...",
      nudge: "Keep writing code and click 'Check Code with AI' or 'Run Test Cases' to verify."
    });
  }
});

// 7. Comprehensive Coding Diagnostic & Personalized Video Roadmap Generator
app.post("/api/code/evaluate", async (req, res) => {
  try {
    const { assignment, code, timeSpentSeconds, attemptsCount, hintsUsedCount } = req.body;
    const aiClient = getGenAIClient();

    const prompt = `You are an expert AI Computer Science Evaluator and Pedagogical Diagnostician.
Evaluate this student's submission for the coding assignment: "${assignment?.title || 'Coding Assignment'}"
Description: ${assignment?.description}
Tested Concepts: ${JSON.stringify(assignment?.conceptsTested || [])}

Performance Telemetry:
- Time Spent: ${timeSpentSeconds} seconds
- Total Attempts Made: ${attemptsCount}
- Hints Requested: ${hintsUsedCount}

Student Submitted Code:
\`\`\`python
${code}
\`\`\`

Evaluate the submission thoroughly based on correctness, efficiency, attempts taken, and time efficiency.
Generate a comprehensive JSON report containing:
1. "overallScore": Integer score 0 to 100 based on code correctness, speed, and attempt efficiency.
2. "strongAreas": Array of objects [{ "concept": string, "reason": string }] highlighting concepts the student demonstrated mastery in.
3. "weakAreas": Array of objects [{ "concept": string, "reason": string, "severity": "High" | "Medium" | "Low" }] identifying specific misunderstandings or missing logic.
4. "revisionRoadmap": Array of 3-4 structured learning phases [{ "phase": string, "title": string, "actionStep": string, "estimatedTime": string }] guiding the student to master weak areas.
5. "recommendedVideos": Array of 2-3 specific video recommendations [{ "title": string, "youtubeId": string, "reason": string }] with relevant YouTube IDs (e.g. '4Bdc55j80l8' for Self-Attention, 'vYp4LYbnnW8' for Raft, 'u31-64xRksc' for Neural Plasticity, or 'aircAruvnKk' for Neural Nets).
6. "aiSummary": A 2-3 sentence personalized summary of their performance and key takeaways.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            strongAreas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  concept: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["concept", "reason"]
              }
            },
            weakAreas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  concept: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  severity: { type: Type.STRING }
                },
                required: ["concept", "reason", "severity"]
              }
            },
            revisionRoadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  title: { type: Type.STRING },
                  actionStep: { type: Type.STRING },
                  estimatedTime: { type: Type.STRING }
                },
                required: ["phase", "title", "actionStep", "estimatedTime"]
              }
            },
            recommendedVideos: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  youtubeId: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["title", "youtubeId", "reason"]
              }
            },
            aiSummary: { type: Type.STRING }
          },
          required: ["overallScore", "strongAreas", "weakAreas", "revisionRoadmap", "recommendedVideos", "aiSummary"]
        }
      }
    });

    const diagnostic = JSON.parse(response.text || "{}");
    return res.json({ diagnostic });
  } catch (error: any) {
    console.error("Error in /api/code/evaluate:", error);
    return res.status(500).json({ error: error.message || "Failed to evaluate code" });
  }
});


// ----------------------------------------------------
// VITE / STATIC SERVING
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LearnLens AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
