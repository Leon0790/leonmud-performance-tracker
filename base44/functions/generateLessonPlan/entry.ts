import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const GRADES = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];
const TERMS = ['Term 1', 'Term 2', 'Term 3'];

const clean = (value, max = 160) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

const V1_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    strand: { type: 'string' },
    sub_strand: { type: 'string' },
    specific_outcomes: { type: 'string' },
    core_competency: { type: 'string' },
    key_inquiry_question: { type: 'string' },
    learning_resources: { type: 'string' },
    organization_of_learning: { type: 'string' },
    introduction: { type: 'string' },
    lesson_development: { type: 'string' },
    conclusion: { type: 'string' },
  },
};

const V2_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    strand: { type: 'string' },
    sub_strand: { type: 'string' },
    big_idea: { type: 'string' },
    mission_vision: { type: 'string' },
    lesson_target: { type: 'string' },
    learning_resources: { type: 'string' },
    core_competency: { type: 'string' },
    v2_introduction: { type: 'string' },
    v2_grapple: { type: 'string' },
    v2_mini_lesson: { type: 'string' },
    v2_guided_practice: { type: 'string' },
    v2_work_time: { type: 'string' },
    v2_debrief: { type: 'string' },
  },
};

function v1Prompt(input) {
  const duration = input.duration;
  const introDuration = Math.round(duration * 0.15);
  const devDuration = Math.round(duration * 0.6);
  const concDuration = duration - introDuration - devDuration;
  return `You are a Kenya CBE (Competency Based Education) lesson plan generator for ${input.grade} ${input.subject}, ${input.term}, Week ${input.week}, Lesson ${input.lesson}.

Lesson Duration: ${duration} minutes
Strand: ${input.strand}
Sub Strand: ${input.sub_strand || '(generate an appropriate sub strand)'}

Generate a complete lesson plan following the CBE format used in Kenya schools. Time allocations: Introduction (${introDuration} min), Lesson Development (${devDuration} min), Conclusion (${concDuration} min). Use this JSON schema:

{
  "title": "short descriptive title",
  "strand": "strand name",
  "sub_strand": "sub strand name",
  "specific_outcomes": "By the end of the lesson, the learner should be able to:\na) ...\nb) ...\nc) ...",
  "core_competency": "List the CBE core competencies addressed, e.g. Communication and Collaboration, Critical Thinking and Problem Solving, Creativity and Imagination, Citizenship, Digital Literacy, Learning to Learn, Self-Efficacy",
  "key_inquiry_question": "A single key inquiry question",
  "learning_resources": "Learner's book, relevant materials, digital devices etc.",
  "organization_of_learning": "In the Classroom: individual, in pairs and group work.",
  "introduction": "${introDuration}-minute introduction — what the teacher says/does to introduce the lesson",
  "lesson_development": "Step 1\\n[${devDuration}-minute description]\\n\\nStep 2\\n[description]\\n\\nStep 3\\n[description]\\n\\nExtended Activities\\n[homework activity for learners with parent/guardian]",
  "conclusion": "${concDuration}-minute conclusion — closing question the teacher asks learners"
}

Make it age-appropriate for ${input.grade}, CBE-aligned, activity-based with group work, pairs, and individual tasks. The extended activity should involve using the internet or working with a parent/guardian at home. Return ONLY the JSON object.`;
}

function v2Prompt(input) {
  const d = input.duration;
  const introduction = Math.round(d * 0.125);
  const grapple = Math.round(d * 0.125);
  const miniLesson = Math.round(d * 0.325);
  const guidedPractice = Math.round(d * 0.25);
  const workTime = Math.round(d * 0.1);
  const debrief = d - introduction - grapple - miniLesson - guidedPractice - workTime;
  return `You are a Kenya CBE (Competency Based Education) lesson plan generator using the Big Idea / Grapple format for ${input.grade} ${input.subject}, ${input.term}, Week ${input.week}, Lesson ${input.lesson}.

Lesson Duration: ${d} minutes
Big Idea: ${input.big_idea || input.strand}
Strand: ${input.strand || input.big_idea}
Sub Strand: ${input.sub_strand || '(generate an appropriate sub strand)'}

Generate a complete V2 lesson plan with these timed steps:
- Introduction (${introduction} min): Hook activity, short video or engaging opener. Include a Strategic Question and TPT (Think, Pair, Share).
- Grapple (${grapple} min): Introduce a real-world scenario/problem. Strategic Question. Students brainstorm in pairs.
- Mini-Lesson (${miniLesson} min): Direct instruction — define key concepts, explain, highlight local examples.
- Guided Practice (${guidedPractice} min): Group activity with guiding questions/worksheet.
- Work-Time (${workTime} min): Individual/creative task (paragraph, poster, diagram).
- Debrief (${debrief} min): Share out, closing question, self-reflection.

Use this JSON schema:
{
  "title": "short descriptive title",
  "strand": "strand name",
  "sub_strand": "sub strand name",
  "big_idea": "the overarching big idea/theme",
  "mission_vision": "Create [skills/values]. e.g. Create real world and critical thinking skills, self-efficacy.",
  "lesson_target": "I can... statement that the learner will achieve",
  "learning_resources": "list of materials needed",
  "core_competency": "list the CBE core competencies addressed e.g. Critical thinking, Communication, Creativity, Citizenship",
  "v2_introduction": "${introduction}-minute introduction step content including strategic question and TPT activity",
  "v2_grapple": "${grapple}-minute grapple scenario, strategic question, pair brainstorm",
  "v2_mini_lesson": "${miniLesson}-minute direct instruction content",
  "v2_guided_practice": "${guidedPractice}-minute guided group activity with guiding questions",
  "v2_work_time": "${workTime}-minute individual/creative task instructions",
  "v2_debrief": "${debrief}-minute debrief, sharing and self-reflection prompt"
}

Make it CBE-aligned, practical, and age-appropriate for ${input.grade}. Return ONLY the JSON object.`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const input = {
      version: body.version === 'v2' ? 'v2' : 'v1',
      grade: clean(body.grade, 20),
      subject: clean(body.subject, 60),
      term: clean(body.term, 10),
      week: Number(body.week),
      lesson: Number(body.lesson),
      duration: Number(body.duration),
      strand: clean(body.strand),
      sub_strand: clean(body.sub_strand),
      big_idea: clean(body.big_idea),
    };

    if (!GRADES.includes(input.grade)) return Response.json({ error: 'Invalid grade' }, { status: 400 });
    if (!input.subject) return Response.json({ error: 'Subject is required' }, { status: 400 });
    if (!TERMS.includes(input.term)) return Response.json({ error: 'Invalid term' }, { status: 400 });
    if (!Number.isInteger(input.week) || input.week < 1 || input.week > 14) return Response.json({ error: 'Invalid week' }, { status: 400 });
    if (!Number.isInteger(input.lesson) || input.lesson < 1 || input.lesson > 10) return Response.json({ error: 'Invalid lesson' }, { status: 400 });
    if (!Number.isFinite(input.duration) || input.duration < 15 || input.duration > 180) return Response.json({ error: 'Invalid duration' }, { status: 400 });
    if (input.version === 'v1' && !input.strand) return Response.json({ error: 'Strand is required' }, { status: 400 });
    if (input.version === 'v2' && !input.strand && !input.big_idea) return Response.json({ error: 'Big idea or strand is required' }, { status: 400 });

    const plan = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: input.version === 'v2' ? v2Prompt(input) : v1Prompt(input),
      response_json_schema: input.version === 'v2' ? V2_SCHEMA : V1_SCHEMA,
    });

    return Response.json({ plan: plan || {} });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}