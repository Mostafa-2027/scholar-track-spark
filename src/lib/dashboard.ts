import { z } from 'zod';
import type { AppData } from './types';
import { dayKey } from './progress';

export const defaultPreferences = () => ({ goalPeriod: 'daily' as 'daily' | 'weekly', goalMinutes: 120, studyGoal: 'إتقان قواعد اللغة الإنجليزية', focus: 'اللغة الإنجليزية', studyMinutes: 50, restMinutes: 10, activeSubjects: ['English'], readingMode: false });
export function dashboardSummary(data: AppData, now = new Date()) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
    const key = dayKey(date);
    return { key, label: date.toLocaleDateString('ar-EG', { weekday: 'short' }), ...{ studyMinutes: 0, attempts: 0, correct: 0, lessons: 0, ideas: 0 }, ...data.stats.daily?.[key] };
  });
  const active = (key: string) => { const d = data.stats.daily?.[key]; return !!d && (d.studyMinutes > 0 || d.attempts > 0 || d.lessons > 0 || d.ideas > 0); };
  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!active(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (active(dayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  const weekMinutes = days.reduce((sum, d) => sum + d.studyMinutes, 0);
  const weekLessons = days.reduce((sum, d) => sum + d.lessons, 0);
  const resolved = data.mistakes.filter(m => m.resolved).length;
  const preferences = { ...defaultPreferences(), ...data.accountPreferences };
  const goalDone = preferences.goalPeriod === 'daily' ? days[6]?.studyMinutes ?? 0 : weekMinutes;
  const goalPercent = Math.min(100, Math.round(goalDone / Math.max(1, preferences.goalMinutes) * 100));
  const activities = [
    ...(data.tasks ?? []).map(t => ({ at: t.doneAt ?? t.createdAt, text: `${t.done ? 'أنجزت مهمة' : 'أضفت مهمة'}: ${t.text}`, type: 'مهمة' })),
    ...data.mistakes.map(m => ({ at: m.date, text: `مراجعة مطلوبة: ${m.lesson}`, type: 'خطأ' })),
    ...data.ideas.map(i => ({ at: i.masteredAt ?? i.date, text: `${i.mastered ? 'أتقنت فكرة' : 'حفظت فكرة'}: ${i.idea}`, type: 'فكرة' })),
    ...(data.favoriteCards ?? []).map(c => ({ at: c.at, text: `حفظت بطاقة: ${c.text}`, type: 'بطاقة' })),
  ].sort((a, b) => b.at - a.at).slice(0, 7);
  return { days, streak, weekMinutes, weekLessons, resolved, health: data.mistakes.length ? Math.round(resolved / data.mistakes.length * 100) : null, goalDone, goalPercent, activities };
}
const num = z.number().finite().nonnegative();
const daily = z.object({ studyMinutes: num, attempts: num, correct: num, lessons: num, ideas: num, level: z.string() });
const question = z.object({ q: z.string(), options: z.array(z.string()), answer: num, why: z.string() });
const backupSchema = z.object({
  profile: z.object({ name: z.string(), avatar: z.string(), track: z.enum(['علمي', 'أدبي']), subTrack: z.enum(['علمي علوم', 'علمي رياضة', 'أدبي']), createdAt: num }).nullable(),
  subjects: z.record(z.string(), z.object({ lessons: z.record(z.string(), z.object({ summary: z.string(), points: z.array(z.string()), raw: z.string() })), quizzes: z.record(z.string(), z.array(question.passthrough())) })),
  mistakes: z.array(z.object({ id: z.string(), question: z.string(), chosen: z.string(), correct: z.string(), why: z.string(), subject: z.string(), lesson: z.string(), date: num, resolved: z.boolean(), options: z.array(z.string()).optional(), correctIndex: num.optional(), chosenIndex: num.optional(), idea: z.string().optional(), optionFeedback: z.array(z.string()).optional() })),
  ideas: z.array(z.object({ id: z.string(), subject: z.string(), lesson: z.string(), idea: z.string(), sourceQuestion: z.string(), date: num, mastered: z.boolean().optional(), masteredAt: num.optional() })).default([]),
  stats: z.object({ studyMinutes: num, lessonsDone: num, quizScores: z.array(z.number().min(0).max(100)), daily: z.record(z.string(), daily).optional() }),
  doneLessons: z.record(z.string(), z.boolean()),
  tasks: z.array(z.object({ id: z.string(), text: z.string(), createdAt: num, dayKey: z.string(), done: z.boolean(), doneAt: num.optional(), carried: z.boolean().optional() })).optional(),
  weeks: z.record(z.string(), z.object({ weekKey: z.string(), totalTasks: num, doneFromCarry: num, carriedIds: z.array(z.string()) })).optional(),
  breakQuota: z.object({ dayKey: z.string(), quranMinutes: num, sportMinutes: num, funMinutes: num }).optional(),
  favoriteCards: z.array(z.object({ id: z.string(), text: z.string(), category: z.string(), at: num })).optional(),
  usedCardIds: z.array(z.string()).optional(),
  dhikr: z.object({ dayKey: z.string(), istighfar: num, salah: num, points: num }).optional(),
  humanScore: num.optional(), lastActive: num.optional(), prayerDone: z.object({ dayKey: z.string(), times: z.array(z.string()) }).optional(),
  accountPreferences: z.object({ goalPeriod: z.enum(['daily', 'weekly']), goalMinutes: z.number().int().min(1).max(10080), studyGoal: z.string().max(160), focus: z.string().max(100), studyMinutes: z.number().int().min(1).max(240), restMinutes: z.number().int().min(1).max(120), activeSubjects: z.array(z.enum(['English'])), readingMode: z.boolean() }).optional(),
});
export function parseBackup(text: string): AppData {
  return backupSchema.parse(JSON.parse(text)) as AppData;
}
export function downloadBackup(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `zakerly-backup-${dayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
