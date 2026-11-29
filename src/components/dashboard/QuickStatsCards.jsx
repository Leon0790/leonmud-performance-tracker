import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Users, TrendingUp, BookOpen, Award } from 'lucide-react';

const STAT_STYLES = [
  { tint: 'bg-brand-light', accent: 'text-brand-deep' },
  { tint: 'bg-brand/30', accent: 'text-brand-deep' },
  { tint: 'bg-brand-light', accent: 'text-brand-deep' },
  { tint: 'bg-brand/30', accent: 'text-brand-deep', small: true },
];

export default function QuickStatsCards({ studentCount, avgScore, topStudentName }) {
  const reduceMotion = useReducedMotion();

  const stats = [
    { label: 'Total Students', value: studentCount, icon: Users },
    { label: 'Class Average', value: avgScore > 0 ? `${avgScore.toFixed(1)}%` : '—', icon: TrendingUp },
    { label: 'Learning Areas', value: '9', icon: BookOpen },
    { label: 'Top Performer', value: topStudentName || '—', icon: Award },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s, i) => {
        const style = STAT_STYLES[i];
        return (
          <motion.div
            key={s.label}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : i * 0.07, duration: reduceMotion ? 0 : 0.35 }}
            className="rounded-xl border border-brand-light bg-card p-4 shadow-sm flex items-center gap-3"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${style.tint}`}>
              <s.icon className={`w-5 h-5 ${style.accent}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`font-bold text-brand-ink ${style.small ? 'text-sm truncate' : 'text-xl'}`}>{s.value}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}