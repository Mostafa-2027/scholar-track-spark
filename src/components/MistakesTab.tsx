import type { WrongEntry } from '../lib/types';
import { RotateCcw, Trash2, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface Props {
  mistakes: WrongEntry[];
  onResolve: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function MistakesTab({ mistakes, onResolve, onDelete, onClearAll }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);

  const active = mistakes.filter((m) => !m.resolved);
  const resolved = mistakes.filter((m) => m.resolved);
  const shown = showResolved ? mistakes : active;

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black mb-1">أخطائي</h2>
          <p className="text-slate-400 text-sm">
            {active.length ? `${active.length} سؤال بانتظار المراجعة — أتقنها ثم علّمها كمُراجَعة.` : 'لا أخطاء حاليًا — واصل على هذا المستوى!'}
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
          <p className="text-slate-500 text-sm mt-1">كل خطأ تُخطئه في الاختبارات سيُحفظ هنا تلقائيًا مع إجابته الصحيحة وتفسيرها.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((m) => (
            <div key={m.id} className={`card overflow-hidden transition-all ${m.resolved ? 'opacity-50' : ''}`}>
              <button
                onClick={() => setOpen(open === m.id ? null : m.id)}
                className="w-full p-5 text-right flex items-start gap-3"
              >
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
                {open === m.id ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
              </button>

              {open === m.id && (
                <div className="px-5 pb-5 animate-fade-in space-y-3">
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-sm">
                    <span className="text-rose-300 font-bold">إجابتك: </span>
                    {m.chosen}
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-sm">
                    <span className="text-emerald-300 font-bold">الصحيحة: </span>
                    {m.correct}
                  </div>
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-sm leading-relaxed text-amber-100">
                    <strong className="block mb-1 text-amber-300">التفسير</strong>
                    {m.why}
                  </div>
                  <div className="flex gap-2">
                    {!m.resolved && (
                      <button onClick={() => onResolve(m.id)} className="btn-primary text-sm py-2">
                        <RotateCcw className="w-4 h-4" /> راجعتها وأتقنتها
                      </button>
                    )}
                    <button onClick={() => onDelete(m.id)} className="btn-ghost text-sm py-2 text-rose-300 hover:bg-rose-500/10">
                      <Trash2 className="w-4 h-4" /> حذف
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
