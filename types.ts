/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type InterviewField =
  | 'Computer Engineering'
  | 'Mechanical Engineering'
  | 'Civil Engineering'
  | 'Electronics Engineering'
  | 'AI/ML Specialization'
  | 'Finance & Banking'
  | 'Marketing & Strategy'
  | 'UI/UX Design'
  | 'Healthcare & Medicine'
  | 'Human Resources';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface QuestionItem {
  id: string;
  question: string;
  idealPoints: string[];
}

export interface QuestionResponse {
  question: string;
  userTranscript: string;
  confidenceScore: number; // 0 to 100
  accuracyScore: number; // 0 to 100
  feedback: string;
}

export interface IntegrityReport {
  lookAwayCount: number;
  secondPersonCount: number;
  totalWarnings: number;
  details: string[];
}

export interface InterviewSession {
  id: string;
  timestamp: string;
  field: InterviewField;
  difficulty: Difficulty;
  questionCount: number;
  questions: QuestionResponse[];
  overallScore: number;
  confidenceAverage: number;
  accuracyAverage: number;
  integrity: IntegrityReport;
  overallFeedback: string;
}

export interface AnalyticsSummary {
  totalInterviews: number;
  averageScore: number;
  averageConfidence: number;
  averageAccuracy: number;
  totalIntegrityWarnings: number;
  fieldDistribution: Record<string, number>;
  difficultyDistribution: Record<string, number>;
  recentScores: { date: string; score: number; field: string }[];
}
