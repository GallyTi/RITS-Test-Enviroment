// src/types/index.ts

// Všetky importy na začiatku súboru
import { SerializedEditorState } from 'lexical';

// Typové definície
export type TestStepStatus = 'Passed' | 'Failed' | 'In Progress' | 'Not Started';
export type TestCaseStatus = 'Passed' | 'Failed' | 'In Progress' | 'Not Started';

// Interfejsy
export interface StepComment {
  id: string;
  timestamp: string;
  content: string; // V budúcnosti môžeme zmeniť na SerializedEditorState
  author_id: string;
  author_name: string;
}

export interface StepHistory {
  timestamp: string;
  change: string;
  user: string;
}

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string | null;
}

export interface BugReport {
  id: string;
  description: string;
  status: string;
  created_at: string;
  reporter_id: string | null;
  image_url: string | null;
}

export interface Epic {
  id: string;
  title: string;
  description: string | null;
  status: string | null;
}

export interface TestStep {
  id: number;
  description: string; // Ponecháme pre full-text search a jednoduché zobrazenie
  expectedResult: string | null; // Ponecháme pre full-text search
  imageGallery?: { id: string; url: string; caption?: string }[];
  status: TestStepStatus;
  comments?: StepComment[];
  history?: StepHistory[];
  notes?: string;
  
  assignee_id: string | null;
  updated_at: string | null;
  updated_by: string | null;

  // Polia pre Lexical editor
  description_json: SerializedEditorState | null;
  expected_result_json: SerializedEditorState | null;
}

export interface TestCase {
  id: string;
  title: string;
  description: string; // Ponecháme pre full-text search
  responsible: string;
  status: TestCaseStatus;
  dateCompleted?: string;
  steps: TestStep[];
  category: string | null;
  failureReason: string | null;

  updated_at: string | null;
  updated_by: string | null;
  created_by: string | null;

  // KĽÚČOVÉ CHÝBAJÚCE POLE
  description_json: SerializedEditorState | null;

  // New features
  relatedTests?: TestCase[];
  epic_id?: string | null;
}
