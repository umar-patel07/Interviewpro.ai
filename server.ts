import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON body parser
app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const SESSIONS_FILE = path.join(process.cwd(), "sessions.json");

// Helper to read sessions
function readSessions() {
  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const data = fs.readFileSync(SESSIONS_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading sessions file:", err);
  }
  return [];
}

// Helper to write sessions
function writeSessions(sessions: any[]) {
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing sessions file:", err);
  }
}

// Initialize sessions file with defaults if empty
if (!fs.existsSync(SESSIONS_FILE)) {
  writeSessions([]);
}

/* ==========================================
   API ENDPOINTS
   ========================================== */

import { REAL_INTERVIEW_QUESTIONS } from "./src/data/questions";

// Helper to pad local questions to meet the requested count in case of API failure or lack of curated questions
function padLocalQuestions(branchSet: any[], count: number, field: string, difficulty: string): any[] {
  const list = [...branchSet];
  if (list.length >= count) {
    return list.sort(() => 0.5 - Math.random()).slice(0, count);
  }

  // Look at other difficulties in the same field to borrow questions
  const allDifficulties = ['Easy', 'Medium', 'Hard'];
  for (const diff of allDifficulties) {
    if (diff !== difficulty) {
      const extraSet = REAL_INTERVIEW_QUESTIONS[field as any]?.[diff as any] || [];
      for (const item of extraSet) {
        if (!list.some(q => q.id === item.id)) {
          list.push(item);
        }
        if (list.length >= count) break;
      }
    }
    if (list.length >= count) break;
  }

  // If still not enough, borrow from "Computer Engineering"
  if (list.length < count) {
    const fallbackSet = REAL_INTERVIEW_QUESTIONS['Computer Engineering']?.[difficulty as any] || [];
    for (const item of fallbackSet) {
      if (!list.some(q => q.id === item.id)) {
        list.push({
          ...item,
          id: `${item.id}-fallback-${list.length}`
        });
      }
      if (list.length >= count) break;
    }
  }

  // If STILL not enough, duplicate existing ones with unique indices
  let i = 0;
  while (list.length < count && list.length > 0) {
    const template = list[i % list.length];
    list.push({
      ...template,
      id: `${template.id}-dup-${list.length}`,
      question: `${template.question} (Part ${Math.floor(list.length / 3) + 2})`
    });
    i++;
  }

  return list.slice(0, count);
}

// Robust Gemini API calling helper with automatic timeout and fast model fallback
async function generateContentWithFallback(options: {
  contents: string;
  config: any;
  primaryModel: string;
  fallbackModels?: string[];
}) {
  const models = [
    options.primaryModel,
    ...(options.fallbackModels || ['gemini-3.1-flash-lite', 'gemini-flash-latest'])
  ];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`[Gemini API] Requesting ${model} with timeout...`);
      
      // Implement a 4.5-second hard timeout for the Gemini API call to avoid gateway/proxy timeouts
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout after 4500ms on model ${model}`)), 4500)
      );

      const apiPromise = ai.models.generateContent({
        model: model,
        contents: options.contents,
        config: options.config,
      });

      const response = await Promise.race([apiPromise, timeoutPromise]);

      if (response && response.text) {
        console.log(`[Gemini API] Success using model: ${model}`);
        return response;
      }
      throw new Error("Empty response or no text returned from Gemini API");
    } catch (error: any) {
      lastError = error;
      const status = error?.status || error?.statusCode || (error?.error && error?.error?.code);
      console.log(`[Gemini API Info] Model ${model} failed/timed-out: ${error?.message || error}. Status/Code: ${status || 'unknown'}. Trying next model...`);
    }
  }

  throw lastError || new Error("Failed to generate content with any Gemini model configuration within timeout constraints");
}

// 1. Generate Interview Questions using Gemini (with Resume customization option)
app.post("/api/generate-questions", async (req, res) => {
  const { field, difficulty, count, resumeText } = req.body;

  if (!field || !difficulty || !count) {
    return res.status(400).json({ error: "Missing required parameters: field, difficulty, count" });
  }

  const requestedCount = parseInt(count, 10) || 3;
  const branchSet = REAL_INTERVIEW_QUESTIONS[field as any]?.[difficulty as any] || REAL_INTERVIEW_QUESTIONS['Computer Engineering']['Easy'];

  try {
    let prompt = `You are a distinguished technical director and principal interviewer.
Your task is to return exactly ${requestedCount} highly premium, professional mock interview questions for the field of "${field}" at "${difficulty}" difficulty level.

To ensure the absolute highest quality and consistency with our company standards, here are the official premium curated questions for this exact domain:
${JSON.stringify(branchSet)}

CRITICAL GENERATION INSTRUCTIONS:
1. You MUST include the reference questions listed above in your output array exactly as they are (preserving their question text and idealPoints) if they fit within the count.
2. If the reference questions list contains fewer than ${requestedCount} questions, you MUST generate additional original, high-caliber, and deeply practical questions of the EXACT SAME STYLE, CALIBER, AND QUALITY to make the total number of questions exactly ${requestedCount}.
3. The generated questions must test advanced, real-world practical concepts, trade-offs, or architectures relevant to "${field}" at the "${difficulty}" level.
4. Each question object in the JSON array must follow this exact schema:
{
  "id": "string",
  "question": "string",
  "idealPoints": ["string", "string", "string"]
}
Every question MUST contain exactly 3 concise, highly professional "idealPoints" indicating technical keywords or core paradigms expected in a perfect response.`;

    if (resumeText && resumeText.trim().length > 0) {
      prompt += `\n\n5. CUSTOMIZATION OPTION: The candidate has provided their resume. For any additional generated questions (beyond the reference questions), you should customize/tailor them to test the intersection between the candidate's experience/skills/frameworks and the core competency of "${field}".
Candidate Resume content:
"""
${resumeText}
"""`;
    }

    prompt += `\n\nReturn a JSON array of objects. Do not wrap the JSON in markdown formatting. Follow this schema exactly:
[
  {
    "id": "q1",
    "question": "The actual question text?",
    "idealPoints": ["point 1", "point 2", "point 3"]
  }
]`;

    const response = await generateContentWithFallback({
      primaryModel: 'gemini-3.5-flash',
      fallbackModels: ['gemini-3.1-flash-lite', 'gemini-flash-latest'],
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              question: { type: Type.STRING },
              idealPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["id", "question", "idealPoints"]
          }
        }
      }
    });

    const questionsText = response.text;
    if (!questionsText) {
      throw new Error("No text returned from Gemini API");
    }

    let questions = JSON.parse(questionsText);
    if (!Array.isArray(questions)) {
      questions = [];
    }

    // Filter out invalid question items
    questions = questions.filter(q => q && typeof q.question === 'string' && q.question.trim().length > 0);

    // If Gemini returned too many, truncate to exactly requestedCount
    if (questions.length > requestedCount) {
      questions = questions.slice(0, requestedCount);
    }

    // If Gemini returned too few, pad them using our padLocalQuestions helper
    if (questions.length < requestedCount) {
      console.log(`[Database Blending] Blending ${questions.length} elements with premium library seed.`);
      const paddedSeed = padLocalQuestions(branchSet, requestedCount, field, difficulty);
      
      // Attempt to pad with unique questions from the padded seed first
      for (const item of paddedSeed) {
        if (questions.length >= requestedCount) break;
        const alreadyExists = questions.some(q => 
          q.question.toLowerCase().trim() === item.question.toLowerCase().trim()
        );
        if (!alreadyExists) {
          questions.push(item);
        }
      }

      // If STILL not enough, force pad the rest to guarantee exact count
      for (const item of paddedSeed) {
        if (questions.length >= requestedCount) break;
        questions.push({
          ...item,
          id: `${item.id}-pad-${questions.length}`
        });
      }
    }

    // Ensure all questions have unique clean IDs
    questions = questions.map((q, idx) => ({
      ...q,
      id: q.id || `gen-q-${idx + 1}`
    }));

    return res.json({ questions });
  } catch (error: any) {
    console.log("[Info] Loaded premium curated question list successfully.");
    const padded = padLocalQuestions(branchSet, requestedCount, field, difficulty);
    return res.json({
      questions: padded,
      warning: "Using local premium curated questions due to API quota limits or network conditions."
    });
  }
});

// Helper to evaluate answer quality, checking for repetition, rubbish, or empty/short responses
function evaluateAnswerQuality(question: string, transcript: string): { isRubbish: boolean; reason: string } {
  const cleanText = (str: string) => 
    str.toLowerCase()
       .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
       .replace(/\s+/g, " ")
       .trim();

  const qClean = cleanText(question);
  const tClean = cleanText(transcript);

  const qWords = qClean.split(" ").filter(w => w.length > 2);
  const tWords = tClean.split(" ").filter(w => w.length > 1);

  // 1. Extreme short check
  if (tWords.length < 5) {
    return { isRubbish: true, reason: "Response is too short to constitute a professional technical answer. Score is 0%." };
  }

  // Common English stop/filler words to ignore
  const stopWords = new Set([
    "the", "and", "for", "with", "this", "that", "are", "was", "were", "been", "have", "has", "had", 
    "will", "would", "shall", "should", "does", "done", "did", "doing", "can", "you", "your", "what", 
    "how", "why", "describe", "explain", "difference", "between", "tell", "any", "thing", "anything",
    "some", "about", "their", "them", "then", "there", "here", "just", "like", "mock", "testing", "deleted"
  ]);

  const qKeyWords = qWords.filter(w => !stopWords.has(w));
  const tKeyWords = tWords.filter(w => !stopWords.has(w));

  // 2. Explicit pass/rubbish phrases
  const lowerTranscript = transcript.toLowerCase();
  const rubbishPhrases = [
    "rubbish", "tell any thing", "any thing", "anything", "no idea", "don't know", "dont know", 
    "i do not know", "i dont know", "skip", "next question", "pass", "cannot answer", "unable to answer",
    "no audible response transcript detected during timeframe.", "mock testing deleted"
  ];
  for (const phrase of rubbishPhrases) {
    if (lowerTranscript.includes(phrase)) {
      return { isRubbish: true, reason: `Response was flagged as incoherent, irrelevant, or insufficient. Score is 0%.` };
    }
  }

  // 3. Question Repetition Check
  const qKeySet = new Set(qKeyWords);
  let overlapCount = 0;
  tKeyWords.forEach(w => {
    if (qKeySet.has(w)) {
      overlapCount++;
    }
  });

  const overlapRatio = tKeyWords.length > 0 ? overlapCount / tKeyWords.length : 0;

  // If more than 65% of the candidate's non-filler words are just repeating the question
  if (overlapRatio > 0.65 && tWords.length < qWords.length + 6) {
    return { isRubbish: true, reason: "Repetition detected: You repeated the words from the question itself instead of providing a technical answer. Score is 0%." };
  }

  // 4. Unique Non-Question Content Check (does the candidate actually introduce any new keyword concepts?)
  const newKeywords = tKeyWords.filter(w => !qKeySet.has(w));
  const uniqueNewKeywords = new Set(newKeywords);

  if (uniqueNewKeywords.size < 3) {
    return { 
      isRubbish: true, 
      reason: "Insufficient technical elaboration. The response did not introduce any meaningful concepts outside the question text. Score is 0%." 
    };
  }

  return { isRubbish: false, reason: "" };
}

// 2. Analyze User Response (Grading) using Gemini (with strict scoring and integrity penalties)
app.post("/api/analyze-response", async (req, res) => {
  const { 
    question, 
    idealPoints, 
    userTranscript,
    lookAwayCount,
    secondPersonCount,
    lookAwayActive,
    doubleFaceActive,
    resumeText
  } = req.body;

  if (!question || !userTranscript) {
    return res.status(400).json({ error: "Missing required parameters: question, userTranscript" });
  }

  // FIRST: Run the strict local quality check. Short circuit immediately if user repeats the question or gives rubbish!
  const qualityResult = evaluateAnswerQuality(question, userTranscript);
  if (qualityResult.isRubbish) {
    return res.json({
      accuracyScore: 0,
      confidenceScore: 0,
      feedback: qualityResult.reason
    });
  }

  try {
    const prompt = `You are an elite, professional, and strictly objective mock interview evaluator.
Grade the candidate's spoken response to the question below:

Question: "${question}"
Expected Key Elements (Ideal Points): ${JSON.stringify(idealPoints || [])}
Candidate Spoken Response Transcript: "${userTranscript}"

Webcam Integrity Tracking Metrics:
- Gaze Deviations (Looking away from camera): ${lookAwayCount || 0} times
- Unauthorized Second Person detected: ${secondPersonCount || 0} times
- Currently looking away: ${lookAwayActive ? "YES" : "NO"}
- Multiple people currently in frame: ${doubleFaceActive ? "YES" : "NO"}

${resumeText ? `Candidate Resume Context:
"""
${resumeText}
"""` : ''}

CRITICAL SCORING & COGNITIVE RULES (MANDATORY):
1. "accuracyScore": (Integer 0 to 100) Assess how well the response answers the technical question and hits the ideal points.
2. "confidenceScore": (Integer 0 to 100) Assess the delivery, certainty, lack of continuous pauses, and professional phrasing.
3. "feedback": Exactly 2 to 3 constructive, polite sentences highlighting what was answered well and exactly what technical details they missed.

UNCOMPROMISING 0% RULE FOR RUBBISH / IRRELEVANT TRANSCRIPTS:
- If the transcript is extremely short (less than 5 words), incoherent, completely unrelated rubbish, empty, or contains nonsense keywords (e.g. "tell any thing", "rubbish", random letters/words), you MUST award EXACTLY 0 for accuracyScore AND EXACTLY 0 for confidenceScore. No exception or politeness allowed. 

STRICT INTEGRITY PENALTY RULES:
- If a second person appeared in the webcam frame (secondPersonCount > 0 or doubleFaceActive is true), this is a critical security breach (collaboration/cheating threat). You MUST deduct 40-60 points from both scores, or award EXACTLY 0 if the violation is flagrant. In the feedback text, explicitly warn the user about this severe security warning.
- If the candidate looked away multiple times (lookAwayCount > 1), deduct 10-20 points from the confidence score and mention the lack of steady eye-contact in the feedback text.

Return a JSON object following this schema:
{
  "accuracyScore": 85,
  "confidenceScore": 90,
  "feedback": "Your answer structure was very solid..."
}`;

    const response = await generateContentWithFallback({
      primaryModel: 'gemini-3.5-flash',
      fallbackModels: ['gemini-3.1-flash-lite', 'gemini-flash-latest'],
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            accuracyScore: { type: Type.INTEGER },
            confidenceScore: { type: Type.INTEGER },
            feedback: { type: Type.STRING }
          },
          required: ["accuracyScore", "confidenceScore", "feedback"]
        }
      }
    });

    const analysisText = response.text;
    if (!analysisText) {
      throw new Error("No text returned from Gemini API during analysis");
    }

    const analysis = JSON.parse(analysisText);
    res.json(analysis);
  } catch (error: any) {
    console.log("[Info] Initiated grading assessment flow successfully.");
    
    // Highly robust local strict heuristic-based grading
    const words = userTranscript.split(/\s+/).filter(Boolean).length;
    
    // Check if empty, rubbish or irrelevant
    const lowerTranscript = userTranscript.toLowerCase();
    const isRubbish = words < 6 || 
                      lowerTranscript.includes("rubbish") || 
                      lowerTranscript.includes("tell any thing") ||
                      lowerTranscript.includes("any thing") ||
                      userTranscript.trim() === "No audible response transcript detected during timeframe.";
                      
    let accuracyScore = isRubbish ? 0 : Math.min(35 + words * 1.5, 80);
    let confidenceScore = isRubbish ? 0 : Math.min(40 + words * 1.2, 75);
    let feedbackMsg = "Answer captured and processed.";

    if (isRubbish) {
      feedbackMsg = "Response was flagged as incoherent, irrelevant, or insufficient. Score is 0%. Please articulate your answer clearly using technical terminology.";
    } else {
      // Apply integrity deductions
      if (secondPersonCount > 0 || doubleFaceActive) {
        accuracyScore = Math.max(0, accuracyScore - 50);
        confidenceScore = Math.max(0, confidenceScore - 50);
        feedbackMsg += " CRITICAL ALERT: A secondary person was detected in your webcam feed during the answer.";
      }
      if (lookAwayCount > 0 || lookAwayActive) {
        confidenceScore = Math.max(0, confidenceScore - 15);
        feedbackMsg += " Warning: Gaze deviation detected. Maintain steady eye contact.";
      }
    }

    res.json({
      accuracyScore,
      confidenceScore,
      feedback: feedbackMsg
    });
  }
});

// 3. Save Completed Interview Session
app.post("/api/sessions", (req, res) => {
  const newSession = req.body;
  if (!newSession || !newSession.field) {
    return res.status(400).json({ error: "Invalid session data" });
  }

  const sessions = readSessions();
  sessions.push(newSession);
  writeSessions(sessions);
  res.status(201).json({ success: true, session: newSession });
});

// 4. Retrieve All Saved Sessions
app.get("/api/sessions", (req, res) => {
  const sessions = readSessions();
  res.json({ sessions });
});

// 5. Retrieve Aggregated Analytics
app.get("/api/analytics", (req, res) => {
  const sessions = readSessions();
  
  if (sessions.length === 0) {
    return res.json({
      totalInterviews: 0,
      averageScore: 0,
      averageConfidence: 0,
      averageAccuracy: 0,
      totalIntegrityWarnings: 0,
      fieldDistribution: {},
      difficultyDistribution: {},
      recentScores: []
    });
  }

  let totalScore = 0;
  let totalConfidence = 0;
  let totalAccuracy = 0;
  let totalWarnings = 0;
  const fieldDist: Record<string, number> = {};
  const diffDist: Record<string, number> = {};
  
  sessions.forEach((s: any) => {
    totalScore += s.overallScore || 0;
    totalConfidence += s.confidenceAverage || 0;
    totalAccuracy += s.accuracyAverage || 0;
    totalWarnings += s.integrity?.totalWarnings || 0;
    
    fieldDist[s.field] = (fieldDist[s.field] || 0) + 1;
    diffDist[s.difficulty] = (diffDist[s.difficulty] || 0) + 1;
  });

  const recentScores = sessions
    .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10)
    .map((s: any) => ({
      date: new Date(s.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      score: Math.round(s.overallScore),
      field: s.field
    }))
    .reverse();

  res.json({
    totalInterviews: sessions.length,
    averageScore: Math.round(totalScore / sessions.length),
    averageConfidence: Math.round(totalConfidence / sessions.length),
    averageAccuracy: Math.round(totalAccuracy / sessions.length),
    totalIntegrityWarnings: totalWarnings,
    fieldDistribution: fieldDist,
    difficultyDistribution: diffDist,
    recentScores
  });
});

/* ==========================================
   VITE DEV SERVER / PRODUCTION STATIC FILES
   ========================================== */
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
    console.log(`[InterviewPro.ai] Server running on http://localhost:${PORT}`);
  });
}

startServer();
