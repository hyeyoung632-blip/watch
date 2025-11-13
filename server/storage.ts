import { randomUUID } from "crypto";
import { Session, Problem, ProblemAnswer, DifficultyLevel, ProblemType, TimeValue } from "@shared/schema";
import { db } from "db";
import { sessions, problems, answers, users } from "@shared/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";

export interface UserStatistics {
  totalProblems: number;
  totalCorrect: number;
  accuracy: number;
  byDifficulty: Record<DifficultyLevel, { total: number; correct: number; accuracy: number }>;
  byProblemType: Record<ProblemType, { total: number; correct: number; accuracy: number }>;
  recentSessions: Array<{ id: string; difficulty: DifficultyLevel; problemType: ProblemType; score: number; total: number; createdAt: Date }>;
}

export interface IStorage {
  createSession(difficulty: DifficultyLevel, problemType: ProblemType, userId?: string): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  updateSession(id: string, updates: Partial<Session>): Promise<Session>;
  addProblemToSession(sessionId: string, problem: Problem): Promise<void>;
  addAnswerToSession(sessionId: string, answer: ProblemAnswer): Promise<void>;
  getUserStatistics(userId?: string): Promise<UserStatistics>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;

  constructor() {
    this.sessions = new Map();
  }

  async createSession(difficulty: DifficultyLevel, problemType: ProblemType): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      id,
      difficulty,
      problemType,
      score: 0,
      total: 0,
      problems: [],
      answers: [],
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session> {
    const session = this.sessions.get(id);
    if (!session) {
      throw new Error("Session not found");
    }
    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  async addProblemToSession(sessionId: string, problem: Problem): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }
    session.problems.push(problem);
  }

  async addAnswerToSession(sessionId: string, answer: ProblemAnswer): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }
    session.answers.push(answer);
    session.total += 1;
    if (answer.isCorrect) {
      session.score += 1;
    }
  }

  async getUserStatistics(userId?: string): Promise<UserStatistics> {
    const allSessions = Array.from(this.sessions.values());
    const allAnswers = allSessions.flatMap(s => s.answers);
    
    const totalProblems = allAnswers.length;
    const totalCorrect = allAnswers.filter(a => a.isCorrect).length;
    const accuracy = totalProblems > 0 ? (totalCorrect / totalProblems) * 100 : 0;

    const byDifficulty: any = {
      hour: { total: 0, correct: 0, accuracy: 0 },
      half: { total: 0, correct: 0, accuracy: 0 },
      fiveMin: { total: 0, correct: 0, accuracy: 0 },
      oneMin: { total: 0, correct: 0, accuracy: 0 },
    };

    const byProblemType: any = {
      matchDigital: { total: 0, correct: 0, accuracy: 0 },
      readInput: { total: 0, correct: 0, accuracy: 0 },
      drawTime: { total: 0, correct: 0, accuracy: 0 },
      timeCalculation: { total: 0, correct: 0, accuracy: 0 },
    };

    allSessions.forEach(session => {
      const sessionAnswers = session.answers;
      sessionAnswers.forEach(answer => {
        byDifficulty[session.difficulty].total++;
        byProblemType[session.problemType].total++;
        if (answer.isCorrect) {
          byDifficulty[session.difficulty].correct++;
          byProblemType[session.problemType].correct++;
        }
      });
    });

    Object.keys(byDifficulty).forEach(key => {
      const stats = byDifficulty[key];
      stats.accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    });

    Object.keys(byProblemType).forEach(key => {
      const stats = byProblemType[key];
      stats.accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    });

    return {
      totalProblems,
      totalCorrect,
      accuracy,
      byDifficulty,
      byProblemType,
      recentSessions: [],
    };
  }
}

// Database storage implementation
export class DbStorage implements IStorage {
  async createSession(difficulty: DifficultyLevel, problemType: ProblemType, userId?: string): Promise<Session> {
    const id = randomUUID();
    
    await db.insert(sessions).values({
      id,
      userId,
      difficulty,
      problemType: problemType,
      score: 0,
      total: 0,
    });

    return {
      id,
      difficulty,
      problemType,
      score: 0,
      total: 0,
      problems: [],
      answers: [],
    };
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    if (!session) return undefined;

    const sessionProblems = await db.select().from(problems).where(eq(problems.sessionId, id)).orderBy(problems.createdAt);
    const sessionAnswers = await db.select().from(answers).where(eq(answers.sessionId, id)).orderBy(answers.createdAt);

    return {
      id: session.id,
      difficulty: session.difficulty as DifficultyLevel,
      problemType: session.problemType as ProblemType,
      score: session.score,
      total: session.total,
      problems: sessionProblems.map(p => ({
        id: p.id,
        type: p.type as ProblemType,
        difficulty: p.difficulty as DifficultyLevel,
        correctTime: p.correctTime as TimeValue,
        options: (p.options === null ? undefined : p.options) as TimeValue[] | undefined,
      })),
      answers: sessionAnswers.map(a => ({
        problemId: a.problemId,
        userAnswer: a.userAnswer as TimeValue,
        isCorrect: a.isCorrect,
        timestamp: a.createdAt.getTime(),
      })),
    };
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session> {
    const updateData: any = { updatedAt: new Date() };
    if (updates.score !== undefined) updateData.score = updates.score;
    if (updates.total !== undefined) updateData.total = updates.total;

    await db.update(sessions).set(updateData).where(eq(sessions.id, id));

    const session = await this.getSession(id);
    if (!session) throw new Error("Session not found after update");
    return session;
  }

  async addProblemToSession(sessionId: string, problem: Problem): Promise<void> {
    await db.insert(problems).values({
      id: problem.id,
      sessionId,
      type: problem.type,
      difficulty: problem.difficulty,
      correctTime: problem.correctTime,
      options: problem.options || null,
    });
  }

  async addAnswerToSession(sessionId: string, answer: ProblemAnswer): Promise<void> {
    await db.insert(answers).values({
      sessionId,
      problemId: answer.problemId,
      userAnswer: answer.userAnswer,
      isCorrect: answer.isCorrect,
    });

    // Use atomic SQL update to avoid race conditions
    await db.execute(
      sql`UPDATE sessions 
          SET total = total + 1, 
              score = score + ${answer.isCorrect ? 1 : 0},
              updated_at = NOW()
          WHERE id = ${sessionId}`
    );
  }

  async getUserStatistics(userId?: string): Promise<UserStatistics> {
    // Get all sessions (optionally filtered by userId)
    const allSessions = userId
      ? await db.select().from(sessions).where(eq(sessions.userId, userId))
      : await db.select().from(sessions);

    // Get all answers for those sessions
    const sessionIds = allSessions.map(s => s.id);
    const allAnswers = sessionIds.length > 0
      ? await db.select().from(answers).where(inArray(answers.sessionId, sessionIds))
      : [];

    const totalProblems = allAnswers.length;
    const totalCorrect = allAnswers.filter(a => a.isCorrect).length;
    const accuracy = totalProblems > 0 ? (totalCorrect / totalProblems) * 100 : 0;

    const byDifficulty: any = {
      hour: { total: 0, correct: 0, accuracy: 0 },
      half: { total: 0, correct: 0, accuracy: 0 },
      fiveMin: { total: 0, correct: 0, accuracy: 0 },
      oneMin: { total: 0, correct: 0, accuracy: 0 },
    };

    const byProblemType: any = {
      matchDigital: { total: 0, correct: 0, accuracy: 0 },
      readInput: { total: 0, correct: 0, accuracy: 0 },
      drawTime: { total: 0, correct: 0, accuracy: 0 },
      timeCalculation: { total: 0, correct: 0, accuracy: 0 },
    };

    // Build a map of sessionId -> session for lookup
    const sessionMap = new Map(allSessions.map(s => [s.id, s]));

    allAnswers.forEach(answer => {
      const session = sessionMap.get(answer.sessionId);
      if (session) {
        byDifficulty[session.difficulty].total++;
        byProblemType[session.problemType].total++;
        if (answer.isCorrect) {
          byDifficulty[session.difficulty].correct++;
          byProblemType[session.problemType].correct++;
        }
      }
    });

    Object.keys(byDifficulty).forEach(key => {
      const stats = byDifficulty[key];
      stats.accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    });

    Object.keys(byProblemType).forEach(key => {
      const stats = byProblemType[key];
      stats.accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    });

    // Get recent sessions (last 10)
    const recentSessionsQuery = userId
      ? db.select().from(sessions).where(eq(sessions.userId, userId)).orderBy(desc(sessions.createdAt)).limit(10)
      : db.select().from(sessions).orderBy(desc(sessions.createdAt)).limit(10);
    
    const recentSessions = await recentSessionsQuery;

    return {
      totalProblems,
      totalCorrect,
      accuracy,
      byDifficulty,
      byProblemType,
      recentSessions: recentSessions.map(s => ({
        id: s.id,
        difficulty: s.difficulty as DifficultyLevel,
        problemType: s.problemType as ProblemType,
        score: s.score,
        total: s.total,
        createdAt: s.createdAt,
      })),
    };
  }
}

export const storage = new DbStorage();
