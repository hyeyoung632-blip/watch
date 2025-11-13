import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { randomUUID } from "crypto";
import {
  generateProblemSchema,
  checkAnswerSchema,
  DifficultyLevel,
  ProblemType,
  TimeValue,
  Problem,
  CheckAnswerResponse,
  GenerateProblemResponse,
} from "@shared/schema";

function generateRandomTime(difficulty: DifficultyLevel): TimeValue {
  const hours = Math.floor(Math.random() * 12) + 1;
  let minutes = 0;

  switch (difficulty) {
    case "hour":
      minutes = 0;
      break;
    case "half":
      minutes = Math.random() < 0.5 ? 0 : 30;
      break;
    case "fiveMin":
      minutes = Math.floor(Math.random() * 12) * 5;
      break;
    case "oneMin":
      minutes = Math.floor(Math.random() * 60);
      break;
  }

  return { hours, minutes };
}

function generateWrongOptions(correctTime: TimeValue, count: number): TimeValue[] {
  const options: TimeValue[] = [];
  const used = new Set([`${correctTime.hours}:${correctTime.minutes}`]);

  while (options.length < count) {
    const hours = Math.floor(Math.random() * 12) + 1;
    const minutes = Math.floor(Math.random() * 12) * 5;
    const key = `${hours}:${minutes}`;

    if (!used.has(key)) {
      options.push({ hours, minutes });
      used.add(key);
    }
  }

  return options;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/problems/generate", async (req, res) => {
    try {
      const difficulty = (req.query.difficulty as DifficultyLevel) || "hour";
      const type = (req.query.type as ProblemType) || "matchDigital";
      const sessionId = req.query.sessionId as string | undefined;

      const validation = generateProblemSchema.safeParse({ difficulty, type });
      if (!validation.success) {
        res.status(400).json({ error: "Invalid parameters" });
        return;
      }

      let activeSessionId = sessionId;
      let session = sessionId ? await storage.getSession(sessionId) : null;

      const MAX_PROBLEMS_PER_SESSION = 30;

      if (!session || session.difficulty !== difficulty || session.problemType !== type) {
        const newSession = await storage.createSession(difficulty, type);
        activeSessionId = newSession.id;
        session = newSession;
      }

      if (session.total >= MAX_PROBLEMS_PER_SESSION) {
        res.status(200).json({ 
          completed: true,
          sessionId: activeSessionId,
          stats: {
            total: session.total,
            score: session.score,
            accuracy: Math.round((session.score / session.total) * 100)
          }
        });
        return;
      }

      const correctTime = generateRandomTime(difficulty);
      const problemId = randomUUID();

      const problem: Problem = {
        id: problemId,
        type,
        difficulty,
        correctTime,
      };

      if (type === "matchDigital") {
        const wrongOptions = generateWrongOptions(correctTime, 3);
        problem.options = shuffleArray([correctTime, ...wrongOptions]);
      }

      await storage.addProblemToSession(activeSessionId!, problem);

      const response: GenerateProblemResponse = {
        problem,
        sessionId: activeSessionId!,
      };

      res.json(response);
    } catch (error) {
      console.error("Error generating problem:", error);
      res.status(500).json({ error: "Failed to generate problem" });
    }
  });

  app.post("/api/problems/check", async (req, res) => {
    try {
      const validation = checkAnswerSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: "Invalid request body" });
        return;
      }

      const { problemId, userAnswer, sessionId } = validation.data;

      if (!sessionId) {
        res.status(400).json({ error: "No session ID provided" });
        return;
      }

      const session = await storage.getSession(sessionId);
      if (!session) {
        res.status(404).json({ error: "Session not found" });
        return;
      }

      const problem = session.problems.find((p) => p.id === problemId);
      if (!problem) {
        res.status(404).json({ error: "Problem not found" });
        return;
      }

      const isCorrect =
        problem.correctTime.hours === userAnswer.hours &&
        problem.correctTime.minutes === userAnswer.minutes;

      const answer = {
        problemId,
        userAnswer,
        isCorrect,
        timestamp: Date.now(),
      };

      await storage.addAnswerToSession(sessionId, answer);

      const updatedSession = await storage.getSession(sessionId);
      if (!updatedSession) {
        res.status(500).json({ error: "Failed to update session" });
        return;
      }

      const response: CheckAnswerResponse = {
        isCorrect,
        correctAnswer: problem.correctTime,
        score: updatedSession.score,
        total: updatedSession.total,
      };

      res.json(response);
    } catch (error) {
      console.error("Error checking answer:", error);
      res.status(500).json({ error: "Failed to check answer" });
    }
  });

  // Statistics endpoint
  app.get("/api/statistics", async (req, res) => {
    try {
      const userId = req.query.userId as string | undefined;
      const stats = await storage.getUserStatistics(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error getting statistics:", error);
      res.status(500).json({ error: "Failed to get statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
