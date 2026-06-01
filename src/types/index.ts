// ===== 口语模块类型 =====

export interface SpeakTopic {
  id: string;
  title: string;
  description: string | null;
  category: string;
  examType: string | null;
  examPart: string | null;
  icon: string | null;
  difficulty: string;
  content: string | null;
  prepTime: number;
  speakTime: number;
  prompts: string[];
}

export interface SpeakMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;
  roundNumber: number;
  createdAt: string;
}

export interface SpeakFeedback {
  id: string;
  sessionId: string;
  overallScore: number;
  fluencyScore: number;
  lexicalScore: number;
  grammarScore: number;
  pronunciationScore: number;
  taskAchievement: number;
  corrections: Correction[];
  strengths: string[];
  weaknesses: string[];
  aiFeedback: string | null;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

// ===== 写作模块类型 =====

export interface WritingPrompt {
  id: string;
  title: string;
  content: string;
  category: string;
  difficulty: string;
  wordLimit: number;
  timeLimit: number;
  tags: string[];
}

export interface WriteFeedback {
  id: string;
  sessionId: string;
  overallScore: number;
  grade: string;
  grammarScore: number;
  vocabularyScore: number;
  coherenceScore: number;
  taskAchievementScore: number;
  annotations: Annotation[];
  suggestions: string[];
  summary: string | null;
  sampleEssay: string | null;
}

export interface Annotation {
  sentence: string;
  type: "grammar" | "vocabulary" | "logic";
  start: number;
  end: number;
  correction: string;
  explanation: string;
}

// ===== 通用类型 =====

export interface UserStats {
  totalSpeakSessions: number;
  totalWriteSessions: number;
  totalSpeakDuration: number;
  totalWriteDuration: number;
  speakScoreAverage: number;
  writeScoreAverage: number;
  recentSpeakScores: { date: string; score: number }[];
  recentWriteScores: { date: string; score: number }[];
}

export interface DailyUsage {
  speakCount: number;
  writeCount: number;
  speakLimit: number;
  writeLimit: number;
}

export interface SubscriptionInfo {
  plan: string;
  status: string;
  currentPeriodEnd: string;
  canceledAt: string | null;
}
