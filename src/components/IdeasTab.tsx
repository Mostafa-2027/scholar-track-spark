import { useState } from 'react';
import { BookOpenCheck, Lightbulb, Trophy } from 'lucide-react';
import type { IdeaEntry } from '../lib/types';
import { Button } from './ui/button';

export default function IdeasTab({ ideas, onMaster }: { ideas: IdeaEntry[]; onMaster: (id: string) => void }) {
  const [archive, setArchive] = useState(false);
  const shown = ideas.filter((idea) => Boolean(idea.mastered) === archive);
  const grouped = shown.reduce<Record<string, IdeaEntry[]>>((groups, idea) => { (groups[idea.subject] ||= []).push(idea); return groups; }, {});
  return <div className="animate-fade-up">
    <h2 className="mb-5 flex gap-2 font-display text-2xl font-bold"><Lightbulb className="text-brand-300" />أفكاري 💡</h2>
    <div className="flex flex-wrap gap-3 mb-6">
      <Button variant="outline" onClick={() => setArchive(false)} className={`btn-ghost h-auto ${!archive ? 'border-brand-400 text-brand-300' : ''}`}>أفكار للمراجعة ({ideas.filter((idea) => !idea.mastered).length})</Button>
      <Button variant="outline" onClick={() => setArchive(true)} className={`btn-ghost h-auto whitespace-normal ${archive ? 'border-brand-400 text-brand-300' : ''}`}><Trophy />أفكار أتقنتها 🏆 ({ideas.filter((idea) => idea.mastered).length})</Button>
    </div>
    {shown.length === 0 && <p className="py-8 text-center text-ink-muted">{archive ? 'أفكارك المتقنة هتفضل محفوظة هنا.' : 'لسه مفيش أفكار للمراجعة.'}</p>}
    <div className="space-y-6">{Object.entries(grouped).map(([subject, items]) => <section key={subject}>
      <h3 className="mb-3 flex gap-2 font-bold"><BookOpenCheck className="text-brand-300" /><span dir="ltr">{subject}</span></h3>
      <div className="grid gap-3 md:grid-cols-2">{items.map((item) => <article key={item.id} className="card p-5">
        <div className="flex justify-between gap-3 text-xs text-ink-soft mb-3"><span dir="auto">{item.lesson}</span><time>{new Date(item.masteredAt ?? item.date).toLocaleDateString('ar-EG')}</time></div>
        <p className="text-sm font-bold leading-7">{item.idea}</p>
        <details className="mt-3 text-xs text-ink-muted"><summary className="cursor-pointer">السؤال اللي اتعلمتها منه</summary><p dir="auto" className="mt-2 leading-6">{item.sourceQuestion}</p></details>
        {!archive && <Button onClick={() => onMaster(item.id)} className="btn-primary mt-4 h-auto">أتقنت الفكرة ✅</Button>}
      </article>)}</div>
    </section>)}</div>
  </div>;
}
