import { NextResponse } from 'next/server';
import { readDb, writeDb, Submission } from '../../../lib/dbFallback';
import { supabase } from '../../../lib/supabaseClient';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const assignmentId = searchParams.get('assignment_id');
    const studentId = searchParams.get('student_id');

    if (supabase) {
      let query = supabase.from('submissions').select('*');
      if (assignmentId) query = query.eq('assignment_id', assignmentId);
      if (studentId) query = query.eq('student_id', studentId);
      const { data, error } = await query;
      if (!error) return NextResponse.json(data);
    }

    // Fallback
    const db = readDb();
    let data = db.submissions;
    if (assignmentId) data = data.filter(s => s.assignment_id === assignmentId);
    if (studentId) data = data.filter(s => s.student_id === studentId);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, assignment_id, student_id, student_name, roll_no, file_url, grade, feedback, outcome, isGrading } = body;

    const db = readDb();

    // Case 1: Trainer is grading the submission
    if (isGrading) {
      const submissionIndex = db.submissions.findIndex(s => s.id === id);
      if (submissionIndex === -1) {
        return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
      }

      const existing = db.submissions[submissionIndex];
      const assignment = db.assignments?.find(a => a.id === existing.assignment_id);
      
      if (grade !== undefined) {
        const numGrade = Number(grade);
        const maxScore = assignment?.max_score ?? 100;
        if (numGrade > maxScore || numGrade < 0) {
          return NextResponse.json({ error: `Grade cannot exceed max score of ${maxScore} or be negative.` }, { status: 400 });
        }
      }

      const updated = {
        ...existing,
        grade: grade !== undefined ? Number(grade) : existing.grade,
        feedback: feedback || existing.feedback,
        outcome: outcome || existing.outcome,
        status: 'graded' as const,
        updated_at: new Date().toISOString()
      };

      db.submissions[submissionIndex] = updated;
      writeDb(db);
      return NextResponse.json(updated);
    }

    // Case 2: Student is submitting/resubmitting
    const existingIndex = db.submissions.findIndex(
      s => s.assignment_id === assignment_id && s.student_id === student_id
    );

    let finalSubmission: Submission;

    if (existingIndex !== -1) {
      const existing = db.submissions[existingIndex];
      const assignment = db.assignments?.find(a => a.id === assignment_id);
      const isPastDueDate = assignment && assignment.due_date ? new Date(assignment.due_date) < new Date() : false;
      const isResubmissionRequested = existing.outcome === 'Requires Resubmission' || existing.outcome === 'Not Yet Satisfactory';

      if (!isResubmissionRequested && isPastDueDate) {
        return NextResponse.json({ error: 'Multiple submissions are not allowed after the due date.' }, { status: 403 });
      }

      if (!isResubmissionRequested && !isPastDueDate) {
        // Replace previous submission
        finalSubmission = {
          ...existing,
          file_url: file_url || existing.file_url,
          submitted_at: new Date().toISOString(),
          status: 'pending',
          grade: undefined,
          feedback: undefined,
          outcome: undefined
        };
        db.submissions[existingIndex] = finalSubmission;
      } else {
        // Resubmission requested - perform version control
      const historyItem = {
        version: existing.version,
        file_url: existing.file_url,
        submitted_at: existing.submitted_at,
        grade: existing.grade,
        feedback: existing.feedback,
        outcome: existing.outcome,
        status: existing.status
      };

      const newVersion = existing.version + 1;

      // Simulated Plagiarism & AI content check
      const plagiarism_score = Math.floor(Math.random() * 12); // e.g. 0-11% match
      const ai_likelihood = Math.floor(Math.random() * 25); // e.g. 0-24% AI check

      // Simulated AI marking suggestions based on Criteria
      const ai_feedback_suggestions = {
        criteria: [
          { name: "Criterion 1: L&D Strategy Alignment", score: "Satisfactory", comments: "L&D objectives are clearly aligned with business goals." },
          { name: "Criterion 2: Methodology & Implementation", score: "Satisfactory", comments: "Implementation timeline is detailed with distinct phases." },
          { name: "Criterion 3: Evaluation & KPI Framework", score: "Satisfactory", comments: "KPIs are measurable, but could benefit from more quantitative targets." }
        ],
        overall_recommendation: "Satisfactory",
        draft_feedback: `AI Review Summary: Excellent v${newVersion} submission. The L&D strategy is comprehensively defined. Recommended score: 90/100. Plagiarism: ${plagiarism_score}%. AI Likelihood: ${ai_likelihood}%.`
      };

      finalSubmission = {
        ...existing,
        file_url: file_url || existing.file_url,
        submitted_at: new Date().toISOString(),
        status: 'pending',
        grade: undefined,
        feedback: undefined,
        outcome: undefined,
        version: newVersion,
        plagiarism_score,
        ai_likelihood,
        ai_feedback_suggestions,
        resubmission_history: [...(existing.resubmission_history || []), historyItem]
      };

        db.submissions[existingIndex] = finalSubmission;
      }
    } else {
      // First time submission
      const plagiarism_score = Math.floor(Math.random() * 8); 
      const ai_likelihood = Math.floor(Math.random() * 18);

      const ai_feedback_suggestions = {
        criteria: [
          { name: "Criterion 1: L&D Strategy Alignment", score: "Satisfactory", comments: "L&D objectives are clearly aligned with business goals." },
          { name: "Criterion 2: Methodology & Implementation", score: "Requires Resubmission", comments: "Implementation timeline is missing major milestones." },
          { name: "Criterion 3: Evaluation & KPI Framework", score: "Not Yet Satisfactory", comments: "KPIs are generic and not aligned with L&D objectives." }
        ],
        overall_recommendation: "Requires Resubmission",
        draft_feedback: `AI Review Summary: First draft shows good core intent. However, Criterion 2 & 3 need further detail. Recommended score: 45/100. Plagiarism: ${plagiarism_score}%. AI Likelihood: ${ai_likelihood}%.`
      };

      finalSubmission = {
        id: `sub-${Date.now()}`,
        assignment_id,
        student_id,
        student_name: student_name || 'Alex Johnson',
        roll_no: roll_no || 'CS101-042',
        file_url,
        submitted_at: new Date().toISOString(),
        status: 'pending',
        version: 1,
        plagiarism_score,
        ai_likelihood,
        ai_feedback_suggestions,
        resubmission_history: []
      };

      db.submissions.push(finalSubmission);
    }

    writeDb(db);
    return NextResponse.json(finalSubmission);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
