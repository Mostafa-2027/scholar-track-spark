import type { AppData, DailyProgress, WrongEntry } from './types';
import { ENGLISH_TENSES } from './english';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
export function dayKey(now = new Date()): string {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}
export function proficiency(data: AppData) {
  const total = ENGLISH_TENSES.length;
  const done = ENGLISH_TENSES.filter((lesson) => data.doneLessons[`English::${lesson.name}`]).length;
  const percent = Math.round(done / total * 100);
  const level = LEVELS[Math.min(4, Math.floor(done / total * 4))] ?? 'A1';
  return { done, total, percent, level };
}
export function dailyEntry(data: AppData, now = new Date()): DailyProgress {
  data.stats.daily ||= {};
  const key = dayKey(now);
  const entry = data.stats.daily[key] ||= { studyMinutes: 0, attempts: 0, correct: 0, lessons: 0, ideas: 0, level: proficiency(data).level };
  entry.level = proficiency(data).level;
  return entry;
}
export function recordAnswer(data: AppData, correct: boolean) {
  const day = dailyEntry(data);
  day.attempts += 1;
  if (correct) day.correct += 1;
}
export function recordStudy(data: AppData, minutes: number) {
  if (!Number.isFinite(minutes) || minutes <= 0) return;
  data.stats.studyMinutes += minutes;
  dailyEntry(data).studyMinutes += minutes;
}
export function masterIdea(data: AppData, id: string) {
  const idea = data.ideas.find((item) => item.id === id);
  if (!idea || idea.mastered) return;
  idea.mastered = true;
  idea.masteredAt = Date.now();
  dailyEntry(data).ideas += 1;
}
export function reviewableMistakes(data: AppData, topic: string): WrongEntry[] {
  const mastered = new Set(data.ideas.filter((idea) => idea.mastered).map((idea) => idea.idea));
  return data.mistakes.filter((mistake) => mistake.subject === 'English' && mistake.lesson === topic && !mastered.has(mistake.idea ?? mistake.why));
}
export function performance(data: AppData, now = new Date()) {
  const today = data.stats.daily?.[dayKey(now)];
  const past = Object.entries(data.stats.daily ?? {}).filter(([key]) => key < dayKey(now));
  const attempts = past.reduce((sum, [, day]) => sum + day.attempts, 0);
  const correct = past.reduce((sum, [, day]) => sum + day.correct, 0);
  const accuracy = today?.attempts ? Math.round(today.correct / today.attempts * 100) : null;
  const previousAccuracy = attempts ? Math.round(correct / attempts * 100) : null;
  return { accuracy, previousAccuracy, change: accuracy !== null && previousAccuracy !== null ? accuracy - previousAccuracy : null, today };
}
export function earnedBadges(data: AppData, now = new Date()): string[] {
  const days = Object.entries(data.stats.daily ?? {});
  const badges: string[] = [];
  if (days.some(([, day]) => day.studyMinutes >= 600)) badges.push('focus');
  if (data.ideas.filter((idea) => idea.mastered).length >= 20) badges.push('sniper');
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  if (days.filter(([key, day]) => key >= dayKey(start) && key <= dayKey(now) && day.studyMinutes >= 30).length >= 7) badges.push('week');
  return badges;
}
export function bestDays(data: AppData) {
  return Object.entries(data.stats.daily ?? {}).sort((a, b) => LEVELS.indexOf(b[1].level as typeof LEVELS[number]) - LEVELS.indexOf(a[1].level as typeof LEVELS[number]) || b[1].studyMinutes - a[1].studyMinutes).slice(0, 5);
}