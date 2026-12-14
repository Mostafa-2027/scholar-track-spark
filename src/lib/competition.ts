import { dayKey } from './progress';
export const CIRCLE_CAPACITY = 4;
export interface Competitor { user_id: string; display_name: string; level: string; lessons: number; ideas: number }
export interface CompetitionDay { user_id: string; day: string; study_minutes: number; attempts: number; correct: number }
export function competitionStart(period: 'week' | 'month', now = new Date()) {
  return dayKey(new Date(now.getFullYear(), now.getMonth(), period === 'week' ? now.getDate() - 6 : 1));
}
export function rankCompetitors(members: Competitor[], days: CompetitionDay[], period: 'week' | 'month' | 'mastery', now = new Date()) {
  const start = competitionStart(period === 'month' ? 'month' : 'week', now);
  return members.map((member) => {
    const rows = days.filter((day) => day.user_id === member.user_id && day.day >= start && day.day <= dayKey(now));
    const minutes = rows.reduce((sum, day) => sum + Number(day.study_minutes), 0);
    const attempts = rows.reduce((sum, day) => sum + day.attempts, 0);
    const correct = rows.reduce((sum, day) => sum + day.correct, 0);
    return { ...member, minutes, accuracy: attempts ? Math.round(correct / attempts * 100) : null, points: period === 'mastery' ? member.lessons + member.ideas : minutes };
  }).sort((a, b) => b.points - a.points || a.display_name.localeCompare(b.display_name));
}
