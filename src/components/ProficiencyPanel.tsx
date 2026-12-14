import type { AppData } from '@/lib/types';
import { LEVELS, performance, proficiency } from '@/lib/progress';
import { TrendingUp } from 'lucide-react';

export default function ProficiencyPanel({ data }: { data: AppData }) {
  const progress = proficiency(data);
  const stats = performance(data);
  return <section className="border-y border-night-700 py-5">
    <div className="flex flex-wrap justify-between gap-3"><h3 className="font-display font-bold">مستواك التدريبي <span className="text-brand-300" dir="ltr">{progress.level}</span></h3><span className="text-sm text-ink-muted">{progress.done} / {progress.total} أزمنة متقنة · {progress.percent}%</span></div>
    <progress value={progress.done} max={progress.total} aria-label="تقدم مستوى الإنجليزية" className="mt-4 h-3 w-full accent-brand-400" />
    <div className="mt-2 flex justify-between text-xs text-ink-soft" dir="ltr">{LEVELS.map((level) => <span key={level} className={level === progress.level ? 'font-bold text-brand-300' : ''}>{level}</span>)}</div>
    <p className="mt-3 text-xs text-ink-soft">تصنيف تدريبي حسب الأزمنة المتقنة، وليس شهادة CEFR.</p>
    <div className="mt-5 grid gap-4 sm:grid-cols-3 text-sm">
      <div><p className="text-ink-soft">دقة الحل اليوم</p><strong>{stats.accuracy === null ? 'لم تحل اليوم بعد' : `${stats.accuracy}%`}</strong></div>
      <div><p className="text-ink-soft flex items-center gap-1"><TrendingUp className="h-4 w-4" />تغير الدقة</p><strong>{stats.change === null ? 'نحتاج أيامًا سابقة للمقارنة' : `${stats.change > 0 ? '+' : ''}${stats.change} نقطة`}</strong></div>
      <div><p className="text-ink-soft">انخفاض الأخطاء مقابل الأيام السابقة</p><strong>{stats.change === null ? 'لا مقارنة بعد' : `${stats.change} نقطة`} </strong><p className="text-xs text-ink-soft mt-1">أتقنت اليوم {stats.today?.lessons ?? 0} درسًا و{stats.today?.ideas ?? 0} فكرة</p></div>
    </div>
  </section>;
}
