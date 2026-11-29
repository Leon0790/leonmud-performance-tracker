import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const STUDENT_SCHEMA = {
  type: 'object',
  properties: {
    students: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          admission_number: { type: 'string' },
          date_of_birth: { type: 'string' },
          gender: { type: 'string' },
          grade: { type: 'string' },
          class_name: { type: 'string' },
          stream: { type: 'string' },
          parent_name: { type: 'string' },
          parent_phone: { type: 'string' },
          parent_email: { type: 'string' },
          address: { type: 'string' },
          status: { type: 'string' },
          notes: { type: 'string' },
        },
      },
    },
  },
};

const MARKS_SCHEMA = {
  type: 'object',
  properties: {
    students: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          admission_number: { type: 'string' },
          mathematics: { type: 'number' },
          english_p1: { type: 'number' },
          english_p2: { type: 'number' },
          english: { type: 'number' },
          kiswahili_p1: { type: 'number' },
          kiswahili_p2: { type: 'number' },
          kiswahili: { type: 'number' },
          integrated_science_p1: { type: 'number' },
          integrated_science_p2: { type: 'number' },
          integrated_science: { type: 'number' },
          agriculture: { type: 'number' },
          social_studies: { type: 'number' },
          pretechnical_studies: { type: 'number' },
          religious_studies: { type: 'number' },
          creative_art: { type: 'number' },
        },
      },
    },
  },
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const fileUrl = typeof body.file_url === 'string' ? body.file_url.trim() : '';
    const kind = body.kind === 'marks' ? 'marks' : 'students';

    if (!fileUrl.startsWith('https://') || fileUrl.length > 500) {
      return Response.json({ error: 'A valid uploaded file is required' }, { status: 400 });
    }

    const result = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
      file_url: fileUrl,
      json_schema: kind === 'marks' ? MARKS_SCHEMA : STUDENT_SCHEMA,
    });

    return Response.json({
      status: result?.status || 'error',
      details: result?.details || null,
      output: result?.output || null,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}