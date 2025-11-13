import { z } from "zod";
import { pgTable, varchar, integer, jsonb, timestamp, boolean, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

export type DifficultyLevel = "hour" | "half" | "fiveMin" | "oneMin";
export type ProblemType = "matchDigital" | "readInput" | "drawTime" | "timeCalculation";

export interface TimeValue {
  hours: number;
  minutes: number;
}

export interface Problem {
  id: string;
  type: ProblemType;
  difficulty: DifficultyLevel;
  correctTime: TimeValue;
  options?: TimeValue[];
}

export interface ProblemAnswer {
  problemId: string;
  userAnswer: TimeValue;
  isCorrect: boolean;
  timestamp: number;
}

export interface Session {
  id: string;
  difficulty: DifficultyLevel;
  problemType: ProblemType;
  score: number;
  total: number;
  problems: Problem[];
  answers: ProblemAnswer[];
}

export const timeValueSchema = z.object({
  hours: z.number().min(1).max(12),
  minutes: z.number().min(0).max(59),
});

export const checkAnswerSchema = z.object({
  problemId: z.string(),
  userAnswer: timeValueSchema,
  sessionId: z.string(),
});

export const generateProblemSchema = z.object({
  difficulty: z.enum(["hour", "half", "fiveMin", "oneMin"]),
  type: z.enum(["matchDigital", "readInput", "drawTime"]),
});

export type CheckAnswerRequest = z.infer<typeof checkAnswerSchema>;
export type GenerateProblemRequest = z.infer<typeof generateProblemSchema>;

export interface CheckAnswerResponse {
  isCorrect: boolean;
  correctAnswer: TimeValue;
  score: number;
  total: number;
}

export interface GenerateProblemResponse {
  problem?: Problem;
  sessionId: string;
  completed?: boolean;
  stats?: {
    total: number;
    score: number;
    accuracy: number;
  };
}

// ==================== DATABASE TABLES ====================

// Users table for tracking individual learners
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  name: varchar("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Sessions table for practice sessions
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  difficulty: varchar("difficulty").notNull(),
  problemType: varchar("problem_type").notNull(),
  score: integer("score").default(0).notNull(),
  total: integer("total").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Problems table
export const problems = pgTable("problems", {
  id: varchar("id").primaryKey(),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  type: varchar("type").notNull(),
  difficulty: varchar("difficulty").notNull(),
  correctTime: jsonb("correct_time").notNull(),
  options: jsonb("options"),
  calculationData: jsonb("calculation_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Answers table
export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  problemId: varchar("problem_id").references(() => problems.id).notNull(),
  userAnswer: jsonb("user_answer").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Achievements/Badges table
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  badgeType: varchar("badge_type").notNull(),
  difficulty: varchar("difficulty"),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
  metadata: jsonb("metadata"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  achievements: many(achievements),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
  problems: many(problems),
  answers: many(answers),
}));

export const problemsRelations = relations(problems, ({ one, many }) => ({
  session: one(sessions, {
    fields: [problems.sessionId],
    references: [sessions.id],
  }),
  answers: many(answers),
}));

export const answersRelations = relations(answers, ({ one }) => ({
  session: one(sessions, {
    fields: [answers.sessionId],
    references: [sessions.id],
  }),
  problem: one(problems, {
    fields: [answers.problemId],
    references: [problems.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProblemSchema = createInsertSchema(problems).omit({ id: true, createdAt: true });
export const insertAnswerSchema = createInsertSchema(answers).omit({ id: true, createdAt: true });
export const insertAchievementSchema = createInsertSchema(achievements).omit({ id: true, earnedAt: true });

// Select types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type DbSession = typeof sessions.$inferSelect;
export type InsertDbSession = z.infer<typeof insertSessionSchema>;
export type DbProblem = typeof problems.$inferSelect;
export type InsertDbProblem = z.infer<typeof insertProblemSchema>;
export type DbAnswer = typeof answers.$inferSelect;
export type InsertDbAnswer = z.infer<typeof insertAnswerSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
