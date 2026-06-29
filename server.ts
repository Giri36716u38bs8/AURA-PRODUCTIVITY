import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

async function createServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini client safely
  let ai: GoogleGenAI | null = null;
  const key = process.env.GEMINI_API_KEY;
  if (key && key !== 'MY_GEMINI_API_KEY') {
    ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // API Endpoints
  app.post('/api/prioritize', async (req, res) => {
    try {
      const { tasks } = req.body;
      if (!tasks || !Array.isArray(tasks)) {
        return res.status(400).json({ error: 'Tasks list is required' });
      }

      if (!ai) {
        // Safe interactive fallback prioritization
        const categories = ['High Risk', 'Scheduled', 'Autonomous'];
        const fallback = tasks.map((task, idx) => ({
          ...task,
          aiPriority: categories[idx % categories.length],
          explanation: `Prioritized via local heuristics. (Provide a GEMINI_API_KEY to unlock real AI priority mapping!)`
        }));
        return res.json({ prioritizedTasks: fallback });
      }

      const prompt = `Analyze the following tasks and categorize each task into one of the three priorities: "High Risk", "Scheduled", or "Autonomous".
You MUST return a JSON object containing a property "prioritizedTasks" which is an array of tasks. Each task in the array must contain its original title, original status, its new "aiPriority" value (strictly "High Risk", "Scheduled", or "Autonomous"), and a brief "explanation" (maximum 1 sentence) explaining the prioritization reasoning.

Tasks:
${JSON.stringify(tasks, null, 2)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          systemInstruction: 'You are an elite, professional AI productivity planner that analyzes user tasks and organizes them into an optimized flow.'
        },
      });

      const text = response.text || '{"prioritizedTasks": []}';
      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error('Gemini prioritizing error:', error);
      res.status(500).json({ error: error.message || 'AI prioritizing failed' });
    }
  });

  app.post('/api/recommend', async (req, res) => {
    try {
      const { tasks, focusScore, habitStreak } = req.body;

      if (!ai) {
        return res.json({
          recommendation: "You've been in high-focus mode. I recommend blocking out 15 minutes for a transition walk before your next deep-work session."
        });
      }

      const prompt = `Based on the user's current tasks: ${JSON.stringify(tasks)}, current focus score: ${focusScore || 90}, and current habit streak: ${habitStreak || 0}, generate a single, highly inspiring, actionable, proactive productivity advice or daily recommendation (maximum 2 sentences). Write it in the first person ("I've noticed...", "I recommend...") as an elite, supportive AI productivity assistant. Do not use markdown styling like asterisks.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      res.json({ recommendation: response.text?.trim() });
    } catch (error: any) {
      console.error('Gemini recommendation error:', error);
      res.status(500).json({ error: error.message || 'AI recommendation failed' });
    }
  });

  // Serve static files / Vite integration
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server is running at http://0.0.0.0:${port}`);
  });
}

createServer();
