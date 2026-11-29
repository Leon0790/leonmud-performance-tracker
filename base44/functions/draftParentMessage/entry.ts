import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const clean = (value, max = 160) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function buildPrompt(input) {
  const parent = input.parent_name || 'Parent/Guardian';
  if (input.type === 'low_marks') {
    const subjectList = input.subjects.length
      ? input.subjects.map((s) => `${s.label}: ${s.mark}/100`).join(', ')
      : 'several subjects';
    return `Write a short, polite SMS (max 160 chars) to a parent named "${parent}" about their child "${input.student_name}" who is struggling in: ${subjectList}. Encourage home support. Sign off with "School".`;
  }
  const dateStr = input.exam_date || 'an upcoming date';
  return `Write a short, polite SMS (max 160 chars) to a parent named "${parent}" reminding them their child "${input.student_name}" has a ${input.exam_name} exam on ${dateStr}. Encourage preparation. Sign off with "School".`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const input = {
      type: body.type === 'low_marks' ? 'low_marks' : 'exam_reminder',
      student_name: clean(body.student_name, 80),
      parent_name: clean(body.parent_name, 80),
      exam_name: clean(body.exam_name, 30),
      exam_date: clean(body.exam_date, 30),
      subjects: Array.isArray(body.subjects)
        ? body.subjects.slice(0, 12).map((s) => ({ label: clean(s?.label, 40), mark: clean(s?.mark, 10) }))
        : [],
    };

    if (!input.student_name) return Response.json({ error: 'Student name is required' }, { status: 400 });

    const message = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt: buildPrompt(input) });
    return Response.json({ message: String(message || '').trim() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}