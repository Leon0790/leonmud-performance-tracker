import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, GraduationCap, School, Sun, CloudSun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FloatingIcons from './FloatingIcons';
import SkySparkles from './SkySparkles';

const SUBTITLE = "Your classroom. Your impact. Every learner's progress matters.";

function greetingFor(date) {
  const hour = date.getHours();
  if (hour < 12) return { text: 'Good morning!', Icon: Sun };
  if (hour < 17) return { text: 'Good afternoon!', Icon: CloudSun };
  return { text: 'Good evening!', Icon: Moon };
}

export default function WelcomeHero({ teacherName, schoolName, schoolLogo, onExplore }) {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : 0.5;
  const { text: greeting, Icon: GreetingIcon } = greetingFor(new Date());
  const name = teacherName?.trim() || 'Teacher';
  const nameWords = name.split(/\s+/);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl border border-brand-light bg-gradient-to-br from-brand-light via-card to-brand/40 bg-[length:200%_200%] p-6 shadow-sm animate-gradient-pan sm:p-8 md:p-10"
    >
      <SkySparkles />
      <FloatingIcons />

      <div className="relative z-10 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduceMotion ? 0 : 0.1, duration }}
          className="mb-4 flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-brand-deep shadow-sm">
            <GreetingIcon className="h-3.5 w-3.5" />
            {greeting}
          </span>
          {schoolName && (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-brand-ink">
              {schoolLogo ? (
                <img src={schoolLogo} alt="" className="h-4 w-4 rounded-full object-cover" />
              ) : (
                <School className="h-3.5 w-3.5 text-brand-deep" />
              )}
              <span className="truncate">{schoolName}</span>
            </span>
          )}
        </motion.div>

        <h1 className="text-2xl font-bold leading-tight tracking-tight text-brand-ink sm:text-3xl md:text-4xl">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.2, duration }}
            className="inline"
          >
            Welcome back,{' '}
          </motion.span>
          <span className="inline">
            {nameWords.map((word, i) => (
              <motion.span
                key={`${word}-${i}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduceMotion ? 0 : 0.4 + i * 0.12, duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
                className="inline-block text-brand-deep"
              >
                {word}
                {i < nameWords.length - 1 ? '\u00A0' : ''}
              </motion.span>
            ))}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduceMotion ? 0 : 0.5 + nameWords.length * 0.12, duration }}
              className="inline"
            >
              ! 👋
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduceMotion ? 0 : 0.7, duration }}
          className="mt-3 text-sm text-brand-ink/75 sm:text-base"
        >
          {SUBTITLE}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduceMotion ? 0 : 0.85, duration }}
          className="mt-6 flex flex-wrap items-center gap-3"
        >
          <Button
            onClick={onExplore}
            className="gap-2 rounded-full bg-brand-deep px-5 text-white shadow-sm hover:bg-brand-deep/90"
          >
            Explore My Dashboard
            <ArrowRight className="h-4 w-4" />
          </Button>
          <span className="inline-flex items-center gap-1.5 text-xs text-brand-ink/60">
            <GraduationCap className="h-4 w-4 text-brand-deep/70" />
            LeonMud Performance Tracker
          </span>
        </motion.div>
      </div>
    </motion.section>
  );
}