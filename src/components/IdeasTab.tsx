import { BookOpenCheck, Lightbulb, Sparkles } from 'lucide-react';
import type { IdeaEntry } from '../lib/types';

export default function IdeasTab({ ideas }: { ideas: IdeaEntry[] }) {
  const grouped = ideas.reduce<Record<string, IdeaEntry[]>>((groups, idea) => {
    (groups[idea.subject] ||= []).push(idea);
    return groups;
  }, {});

  return (
    <div className="animate-fade-up">
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2">
          <Lightbulb className="h-7 w-7 text-brand-300" />
          <h2 className="font-display text-2xl font-bold">أفكاري 💡</h2>
        </div>
        <p className="text-sm leading-7 text-ink-soft">كل غلطة بتتحول لقاعدة سريعة تراجعها قبل الامتحان، مرتبة حسب المادة.</p>
      </div>

      {ideas.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <Sparkles className="mx-auto mb-4 h-12 w-12 text-brand-300" />
          <h3 className="font-bold text-ink-strong">لسه مفيش أفكار محفوظة</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-soft">حل اختبار من مادة English، وأول ما تغلط هنستخلص القاعدة المستفادة ونحفظها هنا تلقائيًا.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([subject, items]) => (
            <section key={subject}>
              <div className="mb-3 flex items-center gap-2">
                <BookOpenCheck className="h-5 w-5 text-brand-300" />
                <h3 className="font-display text-lg font-bold" dir="ltr">{subject}</h3>
                <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-xs font-bold text-brand-300">{items.length} فكرة</span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {items.map((item) => (
                  <article key={item.id} className="card p-5 transition-colors hover:border-brand-400/35">
                    <div className="mb-3 flex items-center justify-between gap-3 text-xs text-ink-soft">
                      <span className="rounded-lg bg-night-800 px-2.5 py-1" dir="ltr">{item.lesson}</span>
                      <time>{new Date(item.date).toLocaleDateString('ar-EG')}</time>
                    </div>
                    <p className="text-sm font-bold leading-7 text-ink-strong">{item.idea}</p>
                    <details className="mt-3 text-xs text-ink-soft">
                      <summary className="cursor-pointer font-bold text-brand-300">السؤال اللي اتعلمتها منه</summary>
                      <p dir="auto" className="mt-2 leading-6">{item.sourceQuestion}</p>
                    </details>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
