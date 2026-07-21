export const courseInfo = {
  name: "Graduate Diploma of Management (Learning)",
  code: "BSB80120",
  cricos: "105907F"
};

export const classes = [
  {
    id: "c-hrm613",
    name: "BSBHRM613 - Contribute to L&D Strategies",
    section: "Core Unit",
    studentsCount: 15,
    color: "bg-indigo-600",
    lightColor: "bg-indigo-50",
    textColor: "text-indigo-600",
    subjectCode: "BSBHRM613"
  },
  {
    id: "c-ldr811",
    name: "BSBLDR811 - Lead Strategic Transformation",
    section: "Core Unit",
    studentsCount: 12,
    color: "bg-teal-600",
    lightColor: "bg-teal-50",
    textColor: "text-teal-600",
    subjectCode: "BSBLDR811"
  },
  {
    id: "c-led803",
    name: "TAELED803 - Implement Improved Learning",
    section: "Core Unit",
    studentsCount: 14,
    color: "bg-rose-600",
    lightColor: "bg-rose-50",
    textColor: "text-rose-600",
    subjectCode: "TAELED803"
  },
  {
    id: "c-hrm611",
    name: "BSBHRM611 - Organiser Performance Dev",
    section: "Elective Unit",
    studentsCount: 10,
    color: "bg-amber-600",
    lightColor: "bg-amber-50",
    textColor: "text-amber-600",
    subjectCode: "BSBHRM611"
  },
  {
    id: "c-ins603",
    name: "BSBINS603 - Lead Applied Research",
    section: "Elective Unit",
    studentsCount: 11,
    color: "bg-purple-600",
    lightColor: "bg-purple-50",
    textColor: "text-purple-600",
    subjectCode: "BSBINS603"
  }
];

export type QuizQuestion = { q: string; options: string[]; answer: number };
export type TestCase = { input: string; output: string };

export const assignments = [
  {
    id: "a-hrm613-1",
    classId: "c-hrm613",
    title: "Assessment Task 1: Learning & Development Strategy Plan",
    dueDate: "2026-10-15",
    type: "Assignment" as const,
    status: "Active",
    description: "Develop a comprehensive learning and development strategy plan for a case study organization. Follow the guidelines in the assessor guide and make sure to detail all critical milestones.",
    maxScore: 100
  },
  {
    id: "a-hrm613-2",
    classId: "c-hrm613",
    title: "Assessment Task 2: Implement and Evaluate L&D Programs",
    dueDate: "2026-11-01",
    type: "Assignment" as const,
    status: "Active",
    description: "Create an implementation plan and evaluation matrix for the proposed L&D programs. Identify KPIs and feedback collection methods.",
    maxScore: 100
  },
  {
    id: "a-hrm613-3",
    classId: "c-hrm613",
    title: "BSBHRM613 Learner Guide",
    dueDate: "",
    type: "Material" as const,
    status: "Posted",
    description: "Comprehensive learner guide covering units of competency for BSBHRM613.",
    maxScore: 0,
    files: ["BSBHRM613_Learner_Guide.pdf"]
  },
  {
    id: "a-hrm613-4",
    classId: "c-hrm613",
    title: "BSBHRM613 PowerPoint Presentation",
    dueDate: "",
    type: "Material" as const,
    status: "Posted",
    description: "Lecture slides and core theoretical concepts for strategy contribution.",
    maxScore: 0,
    files: ["BSBHRM613_Lecture_Slides.pptx"]
  }
];

export type SubmissionStatus = "pending" | "graded";

export interface StudentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  submittedAt: string;
  status: SubmissionStatus;
  score?: number;
  feedback?: string;
  outcome?: 'Satisfactory' | 'Not Yet Satisfactory' | 'Requires Resubmission';
  plagiarism_score?: number;
  ai_likelihood?: number;
  ai_feedback_suggestions?: any;
  version: number;
  resubmission_history?: any[];
  codeContent?: string;
  language?: string;
  quizAnswers?: number[];
  textResponse?: string;
  files?: string[];
}

export const submittedStudents: StudentSubmission[] = [
  {
    id: "sub-alex-1",
    assignmentId: "a-hrm613-1",
    studentId: "s1",
    studentName: "Alex Johnson",
    rollNo: "CS101-042",
    submittedAt: "2d ago",
    status: "pending",
    version: 1,
    resubmission_history: []
  }
];

export const notSubmitted = [
  { id: "ns1", name: "Ishita Verma", rollNo: "CS101-011" },
  { id: "ns2", name: "Rohan Gupta", rollNo: "CS101-027" },
  { id: "ns3", name: "Meera Joshi", rollNo: "CS101-019" }
];

export const studentsQueue = [
  { id: "s1", name: "Alex Johnson", rollNo: "CS101-042", submittedAt: "2d ago", status: "pending", viewing: true }
];
