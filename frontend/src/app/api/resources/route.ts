import { NextResponse } from 'next/server';
import { readDb, writeDb } from '../../../lib/dbFallback';
import { supabase } from '../../../lib/supabaseClient';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subject_id');

    if (supabase) {
      let query = supabase.from('resources').select('*');
      if (subjectId) {
        query = query.eq('subject_id', subjectId);
      }
      const { data, error } = await query;
      if (!error) return NextResponse.json(data);
    }

    // Fallback
    const db = readDb();
    let data = db.resources;
    if (subjectId) {
      data = data.filter(r => r.subject_id === subjectId);
    }
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject_id, faculty_id, title, file_url, resource_type } = body;

    const newResource = {
      id: `res-${Date.now()}`,
      subject_id: subject_id || 'sub-hrm613',
      faculty_id: faculty_id || 'fac-smith',
      title: title || 'New Material',
      file_url: file_url || 'sample_document.pdf',
      uploaded_at: new Date().toISOString(),
      resource_type: resource_type || 'Learning Materials'
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('resources')
        .insert([{
          subject_id: newResource.subject_id,
          faculty_id: newResource.faculty_id,
          title: newResource.title,
          file_url: newResource.file_url,
          uploaded_at: newResource.uploaded_at
        }])
        .select();
      if (!error && data && data.length > 0) {
        return NextResponse.json(data[0]);
      }
    }

    // Fallback
    const db = readDb();
    db.resources.push(newResource);
    writeDb(db);
    return NextResponse.json(newResource);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
