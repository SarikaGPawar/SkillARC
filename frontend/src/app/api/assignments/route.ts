import { NextResponse } from 'next/server';
import { readDb, writeDb } from '../../../lib/dbFallback';
import { supabase } from '../../../lib/supabaseClient';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subject_id');

    if (supabase) {
      let query = supabase.from('assignments').select('*');
      if (subjectId) {
        query = query.eq('subject_id', subjectId);
      }
      const { data, error } = await query;
      if (!error) return NextResponse.json(data);
    }

    // Fallback
    const db = readDb();
    let data = db.assignments;
    if (subjectId) {
      data = data.filter(a => a.subject_id === subjectId);
    }
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject_id, faculty_id, title, description, due_date, max_score, type, questions, language, testCases, files } = body;

    const newAssignment = {
      id: `a-${Date.now()}`,
      subject_id: subject_id || 'sub-hrm613',
      faculty_id: faculty_id || 'fac-smith',
      title: title || 'New Assessment',
      description: description || '',
      due_date: due_date || new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      max_score: max_score || 100,
      type: type || 'Assignment',
      questions,
      language,
      testCases,
      files
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('assignments')
        .insert([{
          subject_id: newAssignment.subject_id,
          faculty_id: newAssignment.faculty_id,
          title: newAssignment.title,
          description: newAssignment.description,
          due_date: newAssignment.due_date,
          created_at: newAssignment.created_at,
          updated_at: newAssignment.updated_at,
          files: newAssignment.files
        }])
        .select();
      if (!error && data && data.length > 0) {
        return NextResponse.json(data[0]);
      }
    }

    // Fallback
    const db = readDb();
    db.assignments.push(newAssignment);
    writeDb(db);
    return NextResponse.json(newAssignment);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Assignment ID is required' }, { status: 400 });
    }

    if (supabase) {
      const { error } = await supabase.from('assignments').delete().eq('id', id);
      if (!error) return NextResponse.json({ success: true });
    }

    // Fallback
    const db = readDb();
    db.assignments = db.assignments.filter((a: any) => a.id !== id);
    writeDb(db);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
