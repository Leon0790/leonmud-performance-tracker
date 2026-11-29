import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Save, User, Mail, MessageSquare } from 'lucide-react';

const GRADES = ['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9'];

function buildWelcomeMailto(email, name) {
  if (!email) return null;
  const subject = encodeURIComponent('Welcome to LeonMud Performance Tracker!');
  const body = encodeURIComponent(
    `Hello ${name || 'Teacher'},\n\nWelcome to LeonMud Performance Tracker!\n\nYour teacher profile has been successfully registered. You can now:\n• Enter & track student marks\n• Generate report cards\n• Monitor class performance\n\nHappy teaching!`
  );
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

export default function TeacherProfileCard({ profile, onSave, isSaving, isNewProfile }) {
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    class_grade: profile?.class_grade || '',
    class_name: profile?.class_name || '',
    email: profile?.email || '',
  });

  const [showWelcomePrompt, setShowWelcomePrompt] = useState(false);
  const [savedPhone, setSavedPhone] = useState(null);
  const [savedName, setSavedName] = useState(null);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        class_grade: profile.class_grade || '',
        class_name: profile.class_name || '',
        email: profile.email || '',
      });
    }
  }, [profile?.id]);

  const handleSave = () => {
    const isFirstSave = !profile;
    onSave(form, (savedProfile) => {
      if (isFirstSave && form.email) {
        setSavedPhone(form.email);
        setSavedName(form.full_name);
        setShowWelcomePrompt(true);
      }
    });
  };

  const handleSendWelcome = () => {
    const url = buildWelcomeMailto(savedPhone, savedName);
    if (url) window.location.href = url;
    setShowWelcomePrompt(false);
  };

  return (
    <Card className="shadow-sm border-brand-light bg-card">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg text-brand-ink">
          <User className="w-5 h-5 text-brand-deep" />
          Teacher Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            placeholder="Enter your full name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
        </div>
        <div>
          <Label>Class Grade</Label>
          <Select value={form.class_grade} onValueChange={(v) => setForm({ ...form, class_grade: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select grade" />
            </SelectTrigger>
            <SelectContent>
              {GRADES.map((g) => (
                <SelectItem key={g} value={g}>{g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="className">Class Name / Section</Label>
          <Input
            id="className"
            placeholder="e.g. East, West, A, B"
            value={form.class_name}
            onChange={(e) => setForm({ ...form, class_name: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="teacher-email" className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5" /> Email Address
          </Label>
          <Input
            id="teacher-email"
            type="email"
            placeholder="e.g. teacher@school.ac.ke"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <p className="text-xs text-muted-foreground mt-1">Used to send a welcome email after first registration.</p>
        </div>

        <Button onClick={handleSave} disabled={isSaving} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Profile'}
        </Button>

        {/* Welcome message prompt */}
        {showWelcomePrompt && (
          <div className="rounded-lg border border-brand bg-brand-light p-4 space-y-3">
            <div className="flex items-center gap-2 text-brand-deep font-semibold text-sm">
              <MessageSquare className="w-4 h-4" />
              Profile registered! Send welcome message?
            </div>
            <p className="text-xs text-brand-ink/80">
              A welcome email will be sent to <strong>{savedPhone}</strong>.
            </p>
            <div className="flex gap-2">
              <Button size="sm" className="bg-brand-deep hover:bg-brand-deep/90 text-white gap-1.5" onClick={handleSendWelcome}>
                <Mail className="w-3.5 h-3.5" /> Send Welcome Email
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowWelcomePrompt(false)}>
                Skip
              </Button>
            </div>
          </div>
        )}

        {/* Manual send button if phone is on file and already registered */}
        {profile && profile.email && !showWelcomePrompt && (
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2 text-brand-deep border-brand"
            onClick={() => {
              const url = buildWelcomeMailto(profile.email, profile.full_name);
              if (url) window.location.href = url;
            }}
          >
            <Mail className="w-4 h-4" />
            Re-send Welcome Email
          </Button>
        )}
      </CardContent>
    </Card>
  );
}