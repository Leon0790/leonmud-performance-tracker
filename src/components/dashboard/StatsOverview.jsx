import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users, BookOpen, Trophy, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StatsOverview({ studentCount, avgScore }) {
  const stats = [
    { label: 'Total Students', value: studentCount, icon: Users, color: 'text-brand-deep' },
    { label: 'Learning Areas', value: 9, icon: BookOpen, color: 'text-brand-deep' },
    { label: 'Class Average', value: avgScore ? `${avgScore.toFixed(1)}%` : '--', icon: TrendingUp, color: 'text-brand-deep' },
    { label: 'Top Score', value: studentCount > 0 ? 'View' : '--', icon: Trophy, color: 'text-brand-deep' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 * i, duration: 0.4 }}
        >
          <Card className="shadow-sm hover:shadow-md transition-shadow border-brand-light bg-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1 text-brand-ink">{stat.value}</p>
                </div>
                <div className={`p-2 rounded-lg bg-brand-light ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}