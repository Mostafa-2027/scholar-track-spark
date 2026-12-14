import { useState } from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import type { WrongEntry } from '../lib/types';
import QuestionAttempt from './QuestionAttempt';
import { Button } from './ui/button';

interface Props {
  mistakes: WrongEntry[];
  onResolve: (id: string) => void;
  onRetryWrong: (id: string, chosenIndex: number) => void;
  onAnswer: (correct: boolean) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}
export default function MistakesTab({ mistakes, onResolve, onRetryWrong, onAnswer, onDelete, onClearAll }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const shown = mistakes.filter((item) => showAll || !item.resolved || recent.includes(item.id));
  const grouped = shown.reduce<Record<string, WrongEntry[]>>((groups, item) => { (groups[item.subject] ||= []).push(item); return groups; }, {});
  return <div className="space-y-6 animate-fade-up">
    <header className="flex flex-wrap justify-between gap-3"><h2 className="font-display text-2xl font-bold">أخطائي</h2><div className="flex gap-2">
      <Button variant="outline" className="btn-ghost h-auto" onClick={() => setShowAll(!showAll)}>{showAll ? 'إخفاء المُراجَعة' : 'عرض الكل'}</Button>
      {mistakes.length > 0 && <Button variant="outline" className="btn-ghost h-auto text-destructive" onClick={onClearAll}><Trash2 />تفريغ البنك</Button>}
    </div></header>
    {shown.length === 0 && <p className="py-8 text-ink-muted text-center">لا أخطاء حاليًا — واصل على هذا المستوى!</p>}
    {Object.entries(grouped).map(([subject, items]) => <section key={subject}><h3 className="mb-4 flex gap-2 font-bold"><BookOpen className="text-brand-300" /><span dir="ltr">{subject}</span></h3><div className="space-y-3">{items.map((item) => <article key={item.id} className="card p-5">
      <Button variant="ghost" className="h-auto w-full justify-start whitespace-normal text-right text-ink-strong hover:bg-night-800" onClick={() => setOpen(open === item.id ? null : item.id)}><span dir="auto">{item.question}</span></Button>
      <p className="mt-2 text-xs text-ink-soft">{item.lesson} · {new Date(item.date).toLocaleDateString('ar-EG')} {item.resolved ? '· مراجَع' : ''}</p>
      {open === item.id && <div className="mt-5 space-y-4">
        {item.options?.length === 4 && item.correctIndex !== undefined ? <QuestionAttempt question={{ q: item.question, options: item.options, answer: item.correctIndex, why: item.why, ...(item.idea ? { idea: item.idea } : {}), ...(item.optionFeedback ? { optionFeedback: item.optionFeedback } : {}) }} onAnswer={onAnswer} onFirstWrong={(index) => onRetryWrong(item.id, index)} onComplete={(_, solved) => { if (solved) { setRecent((ids) => [...ids, item.id]); onResolve(item.id); } }} /> : <div className="text-sm leading-7"><p>إجابتك: {item.chosen}</p><p>الصحيحة: {item.correct}</p><p>{item.why}</p></div>}
        <Button variant="outline" className="btn-ghost h-auto text-destructive" onClick={() => onDelete(item.id)}><Trash2 />حذف</Button>
      </div>}
    </article>)}</div></section>)}
  </div>;
}
