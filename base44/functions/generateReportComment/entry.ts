import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const BAND_LABELS = {
  EE: 'Exceeding Expectations (EE, 80–100%)',
  ME: 'Meeting Expectations (ME, 65–79%)',
  AE: 'Approaching Expectations (AE, 50–64%)',
  BE: 'Below Expectations (BE, 0–49%)',
};

const clean = (value, max = 200) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function buildPrompt(input) {
  const header = `Student Name: ${input.name}
Grade: ${input.grade}
Term: ${input.term}
Exam Type: ${input.exam_type}
Class Average Score: ${input.average}/100
Overall Performance Band: ${BAND_LABELS[input.overall_band] || input.overall_band || 'Not specified'}`;

  const firstName = input.name.split(' ')[0];

  if (input.role === 'headteacher') {
    return `
You are a school Head Teacher in Kenya writing a formal, brief end-of-term report card endorsement comment for a learner under the CBC curriculum.

${header}

Write a brief, formal Head Teacher's report card comment that:
1. Is 2–3 sentences only — concise and authoritative
2. Affirms the student's overall performance and the school's commitment to their growth
3. Encourages the learner and their family
4. Is written in third person (referring to the student by first name)
5. Does NOT repeat subject details — focus on overall character, effort, and school values
6. Is aligned with Kenyan CBC standards and school leadership tone

Write only the comment text, nothing else.
    `.trim();
  }

  return `
You are an experienced CBC (Competency-Based Curriculum) class teacher in Kenya writing a formal, personalized end-of-term report card comment for a learner.

${header}

Subject Performance Summary:
${input.subject_summary || 'Marks not available.'}

Write a detailed class teacher's report card comment that:
1. Is written in formal, professional teacher language
2. Is 5–6 sentences long
3. Addresses the student by their first name (${firstName})
4. References their academic performance across subjects, specifically mentioning strong and weak areas
5. Comments on key CBC competencies such as critical thinking, communication, collaboration, and problem-solving
6. Mentions the learner's attitude, participation, and effort during the term
7. Identifies one or two clear areas requiring improvement
8. Ends with a specific, constructive recommendation for the next term
9. Is encouraging and positive, even for low-performing learners
10. Is aligned with Kenyan CBC reporting standards
11. Does NOT use bullet points or numbered lists — write in continuous prose paragraphs only

Write only the comment text, nothing else.
    `.trim();
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const input = {
      role: body.role === 'headteacher' ? 'headteacher' : 'class',
      name: clean(body.name, 80),
      grade: clean(body.grade, 20),
      term: clean(body.term, 20),
      exam_type: clean(body.exam_type, 30),
      average: clean(body.average, 10),
      overall_band: clean(body.overall_band, 5),
      subject_summary: clean(body.subject_summary, 1200),
    };

    if (!input.name) return Response.json({ error: 'Student name is required' }, { status: 400 });

    const comment = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt: buildPrompt(input) });
    return Response.json({ comment: String(comment || '').trim() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}