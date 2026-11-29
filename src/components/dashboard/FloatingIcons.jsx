import React from 'react';
import { BookOpen, GraduationCap, Bot, Pencil, Ruler } from 'lucide-react';

const ITEMS = [
  { Icon: GraduationCap, pos: 'top-5 right-5 sm:right-8', size: 'w-9 h-9 sm:w-11 sm:h-11', delay: '0s', small: false },
  { Icon: BookOpen, pos: 'bottom-6 right-8 sm:right-16', size: 'w-8 h-8 sm:w-9 sm:h-9', delay: '1.4s', small: false },
  { Icon: Bot, pos: 'top-1/3 right-24', size: 'w-10 h-10', delay: '2.2s', small: true },
  { Icon: Pencil, pos: 'bottom-8 right-40', size: 'w-7 h-7', delay: '0.8s', small: true },
  { Icon: Ruler, pos: 'top-8 right-1/2', size: 'w-7 h-7', delay: '1.9s', small: true },
];

/** Lightweight floating educational illustrations for the welcome hero. */
export default function FloatingIcons() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {ITEMS.map(({ Icon, pos, size, delay, small }) => (
        <div key={pos} className={`absolute ${pos} ${small ? 'hidden sm:block' : ''}`}>
          <Icon className={`${size} text-brand-deep/20 animate-float`} style={{ animationDelay: delay }} />
        </div>
      ))}
    </div>
  );
}