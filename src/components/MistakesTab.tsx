import type { WrongEntry } from '../lib/types';
import { BookOpen, RotateCcw, Trash2, CheckCircle2, ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getAnswerFeedback } from '../lib/feedback';

interface Props {
  mistakes: WrongEntry[];
  onResolve: (id: string) => void;
  onRetryWrong: (id: string, chosenIndex: number) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function MistakesTab({ mistakes, onResolve, onRetryWrong, onDelete, onClearAll }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);
  const [recentlyResolved, setRecentlyResolved] = useState<string[]>([]);

  const active = mistakes.filter((m) => !m.resolved);
  const shown = showResolved ? mistakes : mistakes.filter((m) => !m.resolved || recentlyResolved.includes(m.id));
  const grouped = shown.reduce<Record<string, WrongEntry[]>>((groups, mistake) => {
    (groups[mistake.subject] ||= []).push(mistake);
    return groups;
  }, {});

  const resolve = (id: string) => {
    setRecentlyResolved((ids) => (ids.includes(id) ? ids : [...ids, id]));
    onResolve(id);
  };

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black mb-1">أخطائي</h2>
          <p className="text-slate-400 text-sm">
            {active.length ? `${active.length} سؤال بانتظار المراجعة — أعد حله وشوف فكرة الحل من تاني.` : 'لا أخطاء حاليًا — واصل على هذا المستوى!'}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowResolved((v) => !v)} className="btn-ghost text-xs">
            {showResolved ? 'إخفاء المُراجَعة' : 'عرض الكل'}
          </button>
          {mistakes.length > 0 && (
            <button onClick={onClearAll} className="btn-ghost text-xs text-rose-300 border-rose-500/30 hover:bg-rose-500/10">
              <Trash2 className="w-3.5 h-3.5" /> تفريغ البنك
            </button>
          )}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="card p-12 text-center">
          <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto mb-4" />
          <p className="text-slate-300 font-bold">بنك الأخطاء فارغ</p>
          <p className="text-slate-500 text-sm mt-1">أي إجابة غلط في الاختبارات بتتحفظ هنا تلقائيًا مع اختياراتها وفكرة حلها.</p>
        </div>
      ) : (
        <div className="space-y-7">
          {Object.entries(grouped).map(([subject, items]) => (
            <section key={subject}>
              <div className="mb-3 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-400" />
                <h3 className="font-display text-lg font-bold" dir="ltr">{subject}</h3>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-300">{items.length} خطأ</span>
              </div>
              <div className="space-y-3">
                {items.map((m) => (
                  <MistakeCard
                    key={m.id}
                    mistake={m}
                    isOpen={open === m.id}
                    keepVisible={recentlyResolved.includes(m.id)}
                    onToggle={() => setOpen(open === m.id ? null : m.id)}
                    onResolve={() => resolve(m.id)}
                    onRetryWrong={(chosenIndex) => onRetryWrong(m.id, chosenIndex)}
                    onDelete={() => onDelete(m.id)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function MistakeCard({
  mistake: m,
  isOpen,
  keepVisible,
  onToggle,
  onResolve,
  onRetryWrong,
  onDelete,
}: {
  mistake: WrongEntry;
  isOpen: boolean;
  keepVisible: boolean;
  onToggle: () => void;
  onResolve: () => void;
  onRetryWrong: (chosenIndex: number) => void;
  onDelete: () => void;
}) {
  const [attempt, setAttempt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const canRetake = m.options?.length === 4 && Number.isInteger(m.correctIndex) && (m.correctIndex ?? -1) >= 0 && (m.correctIndex ?? 4) < 4;
  const correctIndex = m.correctIndex ?? 0;

  useEffect(() => {
    if (!isOpen) {
      setAttempt(null);
      setFeedback('');
    }
  }, [isOpen]);

  const pick = (index: number) => {
    if (attempt !== null) return;
    const correct = index === correctIndex;
    setAttempt(index);
    setFeedback(getAnswerFeedback(correct));
    if (correct) onResolve();
    else onRetryWrong(index);
  };

  const resetAttempt = () => {
    setAttempt(null);
    setFeedback('');
  };

  return (
    <div className={`card overflow-hidden transition-all ${m.resolved && !keepVisible ? 'opacity-50' : ''}`}>
      <button onClick={onToggle} className="w-full p-5 text-right flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 font-black text-sm">
          {m.subject.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold leading-relaxed text-sm">{m.question}</p>
          <div className="text-xs text-slate-500 mt-1.5">
            {m.subject} · {m.lesson} · {new Date(m.date).toLocaleDateString('ar-EG')}
            {m.resolved && <span className="text-emerald-400 font-bold"> · مراجَع</span>}
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
      </button>

      {isOpen && (
        <div className="px-5 pb-5 animate-fade-in space-y-3">
          {canRetake ? (
            <>
              <details className="rounded-xl border border-night-700 bg-night-800/40 p-3.5 text-sm">
                <summary className="cursor-pointer font-bold text-slate-300">بيانات الخطأ والتحليل المحفوظ</summary>
                <div className="mt-3 space-y-2 leading-7">
                  <p className="text-rose-300"><strong>إجابتك: </strong>{m.chosen}</p>
                  <p className="text-emerald-300"><strong>الإجابة الصحيحة: </strong>{m.correct}</p>
                  <p className="text-amber-200"><strong>تحليل الخطأ: </strong>{m.why}</p>
                  {m.idea && <p className="text-slate-300"><strong>الفكرة المستفادة: </strong>{m.idea}</p>}
                </div>
              </details>
              <p className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-emerald-400" /> أعد حل السؤال
              </p>
              <div className="space-y-2">
                {m.options!.map((option, index) => {
                  const isCorrect = index === correctIndex;
                  const isChosen = index === attempt;
                  let cls = 'border-night-700 bg-night-800/60 hover:border-emerald-500/50';
                  if (attempt !== null) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/15';
                    else if (isChosen) cls = 'border-rose-500 bg-rose-500/15';
                    else cls = 'border-night-700 bg-night-800/40 opacity-50';
                  }
                  return (
                    <button
                      key={index}
                      onClick={() => pick(index)}
                      disabled={attempt !== null}
                      className={`w-full text-right rounded-xl border p-3 flex items-center gap-3 text-sm transition-colors ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-night-900 border border-night-700 flex items-center justify-center text-xs font-bold shrink-0">
                        {['أ', 'ب', 'ج', 'د'][index]}
                      </span>
                      <span className="flex-1">{option}</span>
                      {attempt !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                      {attempt !== null && isChosen && !isCorrect && <XCircle className="w-5 h-5 text-rose-400" />}
                    </button>
                  );
                })}
              </div>

              {attempt !== null && (
                <div aria-live="polite" className={`rounded-xl p-4 text-sm leading-relaxed border ${attempt === correctIndex ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-100'}`}>
                  <strong className="block mb-2 text-base">{feedback}</strong>
                  {attempt !== correctIndex && <span className="block mb-2">الإجابة الصحيحة: <strong>{m.options![correctIndex]}</strong></span>}
                  <span className="block text-amber-200"><strong>فكرة الحل: </strong>{m.why}</span>
                  <button onClick={resetAttempt} className="btn-ghost mt-3 text-xs py-2">
                    <RotateCcw className="w-3.5 h-3.5" /> حاول تاني
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-sm">
                <span className="text-rose-300 font-bold">إجابتك: </span>{m.chosen}
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-sm">
                <span className="text-emerald-300 font-bold">الصحيحة: </span>{m.correct}
              </div>
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-sm leading-relaxed text-amber-100">
                <strong className="block mb-1 text-amber-300">فكرة الحل</strong>{m.why}
              </div>
              {!m.resolved && (
                <button onClick={onResolve} className="btn-primary text-sm py-2">
                  <RotateCcw className="w-4 h-4" /> راجعتها وأتقنتها
                </button>
              )}
            </>
          )}
          <button onClick={onDelete} className="btn-ghost text-sm py-2 text-rose-300 hover:bg-rose-500/10">
            <Trash2 className="w-4 h-4" /> حذف
          </button>
        </div>
      )}
    </div>
  );
}
