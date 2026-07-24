"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  classes as initialClasses,
  assignments as initialAssignments,
  submittedStudents as initialSubmissions,
  courseInfo as initialCourseInfo
} from '../data/mockData';
import type { QuizQuestion, TestCase, StudentSubmission } from '../data/mockData';

export type { QuizQuestion, TestCase, StudentSubmission };

export type ClassItem = typeof initialClasses[0] & { subjectCode?: string; joinCode?: string };

export type AssignmentItem = {
  id: string;
  classId: string;
  title: string;
  type: 'Assignment' | 'Quiz' | 'Coding Assignment' | 'Material';
  dueDate: string;
  status: string;
  description?: string;
  maxScore?: number;
  files?: any[];
  // Quiz
  questions?: QuizQuestion[];
  // Coding
  language?: string;
  testCases?: TestCase[];
};

export interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  note: string;
}

export type AnnouncementAttachment = {
  name: string;
  type: string;
  url?: string;
};

export type AnnouncementItem = {
  id: string;
  classId: string;
  author: string;
  text: string;
  attachments?: AnnouncementAttachment[];
  createdAt: string;
};

export type StudentNotification = {
  id: string;
  type: 'announcement' | 'assignment_graded' | 'new_assignment';
  title: string;
  message: string;
  date: string;
  read: boolean;
  classId: string;
  link?: string;
};

interface AppContextType {
  courseInfo: typeof initialCourseInfo;
  classes: ClassItem[];
  addClass: (newClass: Omit<ClassItem, 'id' | 'color' | 'lightColor' | 'textColor' | 'studentsCount'>) => void;
  updateClass: (id: string, updates: Partial<ClassItem>) => void;
  deleteClass: (id: string) => void;
  assignments: AssignmentItem[];
  addAssignment: (newAssignment: Omit<AssignmentItem, 'id'>) => void;
  updateAssignment: (id: string, updates: Partial<AssignmentItem>) => void;
  deleteAssignment: (id: string) => void;
  submissions: StudentSubmission[];
  gradeSubmission: (submissionId: string, score: number, feedback: string, outcome: 'Satisfactory' | 'Not Yet Satisfactory' | 'Requires Resubmission') => void;
  addSubmission: (submission: Omit<StudentSubmission, 'id'>) => void;
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  announcements: AnnouncementItem[];
  addAnnouncement: (announcement: Omit<AnnouncementItem, 'id' | 'createdAt'>) => void;
  deleteAnnouncement: (id: string) => void;
  notifications: StudentNotification[];
  markNotificationRead: (id: string) => void;
  isCreateModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;
  joinedClassIds: string[];
  joinClass: (classId: string) => void;
  resources: any[];
  addResource: (newResource: { subject_id: string; title: string; file_url: string; resource_type: string }) => void;
}

const defaultContext: AppContextType = {
  courseInfo: initialCourseInfo,
  classes: initialClasses,
  addClass: () => {},
  updateClass: () => {},
  deleteClass: () => {},
  assignments: [],
  addAssignment: () => {},
  updateAssignment: () => {},
  deleteAssignment: () => {},
  submissions: [],
  gradeSubmission: () => {},
  addSubmission: () => {},
  events: [],
  addEvent: () => {},
  announcements: [],
  addAnnouncement: () => {},
  deleteAnnouncement: () => {},
  notifications: [],
  markNotificationRead: () => {},
  isCreateModalOpen: false,
  setCreateModalOpen: () => {},
  joinedClassIds: [],
  joinClass: () => {},
  resources: [],
  addResource: () => {}
};

const AppContext = createContext<AppContextType>(defaultContext);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [classes, setClasses] = useState<ClassItem[]>(initialClasses);
  const [joinedClassIds, setJoinedClassIds] = useState<string[]>(['c-hrm613', 'c-ldr811', 'c-led803']);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: 'h1', date: new Date('2026-10-31T00:00:00'), title: 'Diwali', note: 'Festival Holiday' },
    { id: 'h2', date: new Date('2026-12-25T00:00:00'), title: 'Christmas', note: 'Festival Holiday' },
    { id: 'h3', date: new Date('2026-01-26T00:00:00'), title: 'Republic Day', note: 'National Holiday' },
  ]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([
    {
      id: 'ann1',
      classId: 'c-hrm613',
      author: 'Dr. Smith (Trainer)',
      text: 'Welcome to BSBHRM613 - Contribute to L&D strategies. Please review the Learner Guide and PowerPoint materials posted below.',
      attachments: [{ name: 'BSBHRM613_Learner_Guide.pdf', type: 'PDF Document' }],
      createdAt: new Date().toISOString()
    }
  ]);
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  // Sync state with API endpoints
  const fetchState = async () => {
    try {
      const resAssignments = await fetch('/api/assignments');
      const dataAssignments = await resAssignments.json();
      
      // Adapt DB model back to frontend model (e.g. max_score to maxScore)
      const mappedAssignments = dataAssignments.map((a: any) => ({
        id: a.id,
        classId: a.subject_id === 'sub-hrm613' ? 'c-hrm613' : a.subject_id,
        title: a.title,
        dueDate: a.due_date ? a.due_date.split('T')[0] : '',
        type: a.type || 'Assignment',
        status: 'Active',
        description: a.description,
        maxScore: a.max_score || 100,
        questions: a.questions,
        language: a.language,
        testCases: a.testCases,
        files: a.files
      }));
      setAssignments(mappedAssignments);

      const resSubmissions = await fetch('/api/submissions');
      const dataSubmissions = await resSubmissions.json();
      const mappedSubmissions = dataSubmissions.map((s: any) => ({
        id: s.id,
        assignmentId: s.assignment_id,
        studentId: s.student_id,
        studentName: s.student_name,
        rollNo: s.roll_no,
        submittedAt: s.submitted_at,
        status: s.status,
        score: s.grade,
        feedback: s.feedback,
        outcome: s.outcome,
        plagiarism_score: s.plagiarism_score,
        ai_likelihood: s.ai_likelihood,
        ai_feedback_suggestions: s.ai_feedback_suggestions,
        version: s.version || 1,
        resubmission_history: s.resubmission_history || [],
        file_url: s.file_url,
        codeContent: s.code_content,
        language: s.language,
        quizAnswers: s.quiz_answers,
        textResponse: s.text_response
      }));
      setSubmissions(mappedSubmissions);

      const resResources = await fetch('/api/resources');
      const dataResources = await resResources.json();
      setResources(dataResources);
    } catch (e) {
      console.error("Error syncing with Next.js API Routes:", e);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const addClass = (newClass: any) => {
    const colors = [
      { color: "bg-blue-600", lightColor: "bg-blue-50", textColor: "text-blue-600" },
      { color: "bg-purple-600", lightColor: "bg-purple-50", textColor: "text-purple-600" },
      { color: "bg-emerald-600", lightColor: "bg-emerald-50", textColor: "text-emerald-600" },
      { color: "bg-amber-600", lightColor: "bg-amber-50", textColor: "text-amber-600" },
    ];
    const theme = colors[classes.length % colors.length];
    setClasses([...classes, { id: `c${Date.now()}`, studentsCount: 0, ...newClass, ...theme }]);
  };

  const updateClass = (id: string, updates: Partial<ClassItem>) => {
    setClasses(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteClass = (id: string) => {
    setClasses(prev => prev.filter(c => c.id !== id));
  };

  const joinClass = (classId: string) => {
    if (!joinedClassIds.includes(classId)) {
      setJoinedClassIds(prev => [...prev, classId]);
    }
  };

  const addAssignment = async (newAssignment: Omit<AssignmentItem, 'id'>) => {
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject_id: newAssignment.classId === 'c-hrm613' ? 'sub-hrm613' : newAssignment.classId,
          faculty_id: 'fac-smith',
          title: newAssignment.title,
          description: newAssignment.description,
          due_date: newAssignment.dueDate ? new Date(newAssignment.dueDate).toISOString() : null,
          max_score: newAssignment.maxScore,
          type: newAssignment.type,
          questions: newAssignment.questions,
          language: newAssignment.language,
          testCases: newAssignment.testCases,
          files: newAssignment.files
        })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateAssignment = (id: string, updates: Partial<AssignmentItem>) => {
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const deleteAssignment = async (id: string) => {
    try {
      const res = await fetch(`/api/assignments?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setAssignments(prev => prev.filter(a => a.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const gradeSubmission = async (submissionId: string, score: number, feedback: string, outcome: 'Satisfactory' | 'Not Yet Satisfactory' | 'Requires Resubmission') => {
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: submissionId,
          grade: score,
          feedback,
          outcome,
          isGrading: true
        })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const addSubmission = async (submission: Omit<StudentSubmission, 'id'>) => {
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignment_id: submission.assignmentId,
          student_id: submission.studentId,
          student_name: submission.studentName,
          roll_no: submission.rollNo,
          file_url: submission.files ? submission.files[0] : 'submission.pdf'
        })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const addResource = async (newResource: { subject_id: string; title: string; file_url: string; resource_type: string }) => {
    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newResource)
      });
      if (res.ok) {
        fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const addEvent = (event: Omit<CalendarEvent, 'id'>) => {
    setEvents(prev => [...prev, { id: `e${Date.now()}`, ...event }]);
  };

  const addAnnouncement = (newAnnouncement: Omit<AnnouncementItem, 'id' | 'createdAt'>) => {
    const id = `ann${Date.now()}`;
    const announcement = { ...newAnnouncement, id, createdAt: new Date().toISOString() };
    setAnnouncements([announcement, ...announcements]);
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <AppContext.Provider value={{
      courseInfo: initialCourseInfo,
      classes, addClass, updateClass, deleteClass,
      assignments, addAssignment, updateAssignment, deleteAssignment,
      submissions, gradeSubmission, addSubmission,
      events, addEvent,
      announcements, addAnnouncement, deleteAnnouncement,
      notifications, markNotificationRead,
      isCreateModalOpen, setCreateModalOpen,
      joinedClassIds, joinClass,
      resources, addResource
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  return useContext(AppContext);
};
