import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { getBand, normalizeBand } from '@/utils/bands';

const SUBJECTS = [
  { key: 'mathematics', label: 'Mathematics' },
  { key: 'english', label: 'English' },
  { key: 'kiswahili', label: 'Kiswahili' },
  { key: 'integrated_science', label: 'Integrated Science' },
  { key: 'agriculture', label: 'Agriculture' },
  { key: 'social_studies', label: 'Social Studies' },
  { key: 'pretechnical_studies', label: 'Pre-Technical Studies' },
  { key: 'religious_studies', label: 'Religious Studies' },
  { key: 'creative_art', label: 'Creative Art' },
];

const BAND_LABELS = {
  EE: 'Exceeding Expectations (EE, 80–100%)',
  ME: 'Meeting Expectations (ME, 65–79%)',
  AE: 'Approaching Expectations (AE, 50–64%)',
  BE: 'Below Expectations (BE, 0–49%)',
};

function getTotal(student) {
  return SUBJECTS.reduce((sum, s) => sum + (Number(student[s.key]) || 0), 0);
}

function buildSubjectSummary(student) {
  return SUBJECTS
    .map(s => {
      const mark = student[s.key];
      const band = getBand(mark) || normalizeBand(student[`${s.key}_band`]);
      if (mark === null || mark === undefined || mark === '') return null;
      return `${s.label}: ${mark}/100 (${BAND_LABELS[band] || band || 'N/A'})`;
    })
    .filter(Boolean)
    .join(', ');
}

export default function AICommentGenerator({ student, onCommentGenerated, role = 'class' }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = async () => {
    setIsGenerating(true);

    const total = getTotal(student);
    const avg = (total / SUBJECTS.length).toFixed(1);
    const overallBand = student.overall_band || '';
    const subjectSummary = buildSubjectSummary(student);

    const isHeadTeacher = role === 'headteacher';

    const res = await base44.functions.invoke('generateReportComment', {
      role: isHeadTeacher ? 'headteacher' : 'class',
      name: student.name,
      grade: student.grade,
      term: student.term,
      exam_type: student.exam_type,
      average: avg,
      overall_band: overallBand,
      subject_summary: subjectSummary,
    });
    const result = res.data?.comment || '';
    onCommentGenerated(result.trim());
    setIsGenerating(false);
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={generate}
      disabled={isGenerating}
      className="gap-1.5 text-primary border-primary/40 hover:bg-primary/5 text-xs h-7"
    >
      {isGenerating ? (
        <><Loader2 className="w-3 h-3 animate-spin" /> Generating...</>
      ) : (
        <><Sparkles className="w-3 h-3" /> AI Generate</>
      )}
    </Button>
  );
}