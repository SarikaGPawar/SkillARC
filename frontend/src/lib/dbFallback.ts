import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'db.json');

// Types based on the database schema
export interface Assignment {
  id: string;
  subject_id: string;
  faculty_id: string;
  title: string;
  description: string;
  due_date: string;
  created_at: string;
  updated_at: string;
  max_score?: number;
  type?: 'Assignment' | 'Quiz' | 'Coding Assignment' | 'Material';
  questions?: any[];
  language?: string;
  testCases?: any[];
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  roll_no: string;
  file_url?: string;
  submitted_at: string;
  grade?: number;
  feedback?: string;
  status: 'pending' | 'graded';
  outcome?: 'Satisfactory' | 'Not Yet Satisfactory' | 'Requires Resubmission';
  plagiarism_score?: number;
  ai_likelihood?: number;
  ai_feedback_suggestions?: any;
  version: number;
  resubmission_history?: any[];
  code_content?: string;
  language?: string;
  quiz_answers?: number[];
  text_response?: string;
}

export interface Resource {
  id: string;
  subject_id: string;
  faculty_id: string;
  title: string;
  file_url: string;
  uploaded_at: string;
  resource_type: 'Learner Guide' | 'PowerPoint' | 'Learning Materials' | 'Supporting Resources';
}

export interface OnlineSession {
  id: string;
  title: string;
  description?: string;
  host_id: string;
  institution_id: string;
  session_link: string;
  start_time: string;
  end_time?: string;
  created_at: string;
}

export interface DatabaseSchema {
  assignments: Assignment[];
  submissions: Submission[];
  resources: Resource[];
  online_sessions: OnlineSession[];
}

// Initial Seed Data for BSB80120 Graduate Diploma of Management (Learning)
const SEED_DATA: DatabaseSchema = {
  assignments: [
    {
      id: 'a-hrm613-1',
      subject_id: 'sub-hrm613', // BSBHRM613
      faculty_id: 'fac-smith',
      title: 'Assessment Task 1: Learning & Development Strategy Plan',
      description: 'Develop a comprehensive learning and development strategy plan for a case study organization. Follow the guidelines in the assessor guide and make sure to detail all critical milestones.',
      due_date: '2026-10-15T23:59:00.000Z',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      max_score: 100,
      type: 'Assignment'
    },
    {
      id: 'a-hrm613-2',
      subject_id: 'sub-hrm613',
      faculty_id: 'fac-smith',
      title: 'Assessment Task 2: Implement and Evaluate L&D Programs',
      description: 'Create an implementation plan and evaluation matrix for the proposed L&D programs. Identify KPIs and feedback collection methods.',
      due_date: '2026-11-01T23:59:00.000Z',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      max_score: 100,
      type: 'Assignment'
    }
  ],
  submissions: [
    {
      id: 'sub-alex-1',
      assignment_id: 'a-hrm613-1',
      student_id: 's1',
      student_name: 'Alex Johnson',
      roll_no: 'CS101-042',
      file_url: 'assessment_task1_draft_v1.pdf',
      submitted_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      status: 'pending',
      version: 1,
      resubmission_history: []
    }
  ],
  resources: [
    {
      id: 'res-hrm613-guide',
      subject_id: 'sub-hrm613',
      faculty_id: 'fac-smith',
      title: 'BSBHRM613 Learner Guide',
      file_url: 'BSBHRM613_Learner_Guide.pdf',
      uploaded_at: new Date().toISOString(),
      resource_type: 'Learner Guide'
    },
    {
      id: 'res-hrm613-ppt',
      subject_id: 'sub-hrm613',
      faculty_id: 'fac-smith',
      title: 'BSBHRM613 PowerPoint Presentation',
      file_url: 'BSBHRM613_Lecture_Slides.pptx',
      uploaded_at: new Date().toISOString(),
      resource_type: 'PowerPoint'
    },
    {
      id: 'res-hrm613-marking',
      subject_id: 'sub-hrm613',
      faculty_id: 'fac-smith',
      title: 'BSBHRM613 Assessor & Marking Guide',
      file_url: 'BSBHRM613_Marking_Guide.pdf',
      uploaded_at: new Date().toISOString(),
      resource_type: 'Supporting Resources'
    }
  ],
  online_sessions: []
};

// Reads the DB from disk, initializes with seed data if file doesn't exist
export function readDb(): DatabaseSchema {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
      return SEED_DATA;
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local JSON database:', error);
    return SEED_DATA;
  }
}

// Writes the DB to disk
export function writeDb(data: DatabaseSchema): void {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing local JSON database:', error);
  }
}
