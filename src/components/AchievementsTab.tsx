import { Award, Lock, Trophy } from 'lucide-react';
import type { AppData } from '@/lib/types';
import { bestDays, earnedBadges } from '@/lib/progress';

export const BADGES = [
  { id: 'focus', title: 'وحش التركيز', requirement: '10 ساعات مذاكرة في يوم واحد', emoji: '🔥' },
  { id: 'sniper', title: 'قناص الأخطاء', requirement: 'إتقان 20 فكرة', emoji: '🎯' },
  { id: 'week', title: 'نجم الأسبوع', requirement: '30 دقيقة يوميًا خلال آخر 7 أيام متتالية', emoji: '⭐' },
];
export default function AchievementsTab({ data }: { data: AppData }) {
  const badges = earnedBadges(data);
  const days = bestDays(data);
  return <div className="space-y-8 animate-fade-up">
    <header><h2 className="font-display text-2xl font-bold">إنجازاتي 🏅</h2><p className="mt-2 text-ink-muted text-sm">كل دقيقة تركيز وكل فكرة أتقنتها بتفرق.</p></header>
    <div className="grid gap-4 sm:grid-cols-3">{BADGES.map((badge) => <article key={badge.id} className={`card p-5 ${badges.includes(badge.id) ? 'border-brand-400/50' : ''}`}>
      <div className="flex justify-between mb-4"><span className="text-4xl">{badge.emoji}</span>{badges.includes(badge.id) ? <Award className="text-brand-300" /> : <Lock className="text-ink-soft" />}</div>
      <h3 className="font-bold">{badge.title}</h3><p className="text-xs text-ink-muted mt-2 leading-6">{badge.requirement}</p><p className="text-xs text-brand-300 mt-3">{badges.includes(badge.id) ? 'وسام مفتوح ✓' : 'في انتظار إنجازك'}</p>
    </article>)}</div>
    <section><h3 className="font-display text-xl font-bold mb-4 flex gap-2"><Trophy className="text-cyan-glow" />لوحة الأرقام القياسية · أفضل 5 أيام</h3>
      {days.length === 0 ? <p className="text-sm text-ink-soft">لسه مفيش أيام مسجلة. إنجازك القادم يبدأ النهارده.</p> : <div className="overflow-x-auto"><table className="w-full text-right text-sm"><thead className="text-ink-soft"><tr><th className="py-3">اليوم</th><th>المستوى</th><th>ساعات</th><th>دروس</th><th>أفكار</th></tr></thead><tbody>{days.map(([date, day]) => <tr key={date} className="border-t border-night-700"><td className="py-4">{date}</td><td>{day.level}</td><td>{(day.studyMinutes / 60).toFixed(1)}</td><td>{day.lessons}</td><td>{day.ideas}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="border-t border-night-700 pt-5"><h3 className="font-bold mb-3">منافسة الأصدقاء الأربعة</h3><p className="text-sm text-ink-soft">متصدر الأسبوع · متصدر الشهر · الأكثر إتقانًا</p><p className="text-sm text-ink-muted mt-2">لم تُربط بيانات الأصدقاء بعد.</p></section>
  </div>;
}
