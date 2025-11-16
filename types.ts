// types.ts

export interface UserProfile {
  fullName: string;
  birthday: string;
  standard: string;
  stars: number;
}

export interface StudySet {
  id: string;
  createdAt: string;
  title: string;
  subject: string;
  content: string;
}

export type View = 'DASHBOARD' | 'CREATE_LESSON' | 'LESSON_VIEW' | 'PROFILE' | 'HELPER_ASSISTANT';

export type QuestionType = 'mcq' | 'true-false' | 'fill-in-the-blanks' | 'short-answer' | 'long-answer' | 'define-the-following' | 'assertion-reason' | 'draw-a-diagram';

export interface Question {
  question: string;
  answer: string;
  marks: number;
  type: QuestionType;
  options?: string[];
  explanation?: string;
}

export interface Quiz {
  title: string;
  questions: Question[];
}

export interface Exam extends Quiz {
    duration: number; // in minutes
}

export interface GradedQuestion {
    question: string;
    studentAnswer: string;
    feedback: string;
    marksAwarded: number;
    totalMarks: number;
}

export interface ExamResult {
    awardedMarks: number;
    totalMarks: number;
    overallFeedback: string;
    results: GradedQuestion[];
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts: { text: string }[];
}

export interface ConceptMapNode {
  id: string;
  label: string;
  details: string;
  children: ConceptMapNode[];
}

export type ConceptMapData = ConceptMapNode; // The root node