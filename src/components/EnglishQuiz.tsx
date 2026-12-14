import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import type { WrongEntry } from '../lib/types';
import { buildWrongEntry, type QuizQuestion } from '../lib/quiz';
import { getAnswerFeedback } from '../lib/feedback';

interface Props {
  questions: QuizQuestion[];
  topic: string;
  onMistake: (entry: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) => void;
  onFinish: (percentage: number) => void;
  onExit: () => void;
  onRestart: () => void;
}

export default function EnglishQuiz({ questions, topic, onMistake, onFinish, onExit, onRestart }: Props) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [finished, setFinished] = useState(false);
  const question = questions[index];

  if (!question) return null;

  const pick = (optionIndex: number) => {
    if (chosen !== null) return;
    const correct = optionIndex === question.answer;
    setChosen(optionIndex);
    setFeedback(getAnswerFeedback(correct));
    if (correct) {
      setScore((value) => value + 1);
    } else {
      setMistakeCount((value) => value + 1);
      onMistake(buildWrongEntry(question, optionIndex, 'English', topic));
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      onFinish(Math.round((score / questions.length) * 100));
    } else {
      setIndex((value) => value + 1);
      setChosen(null);
      setFeedback('');
    }
  };

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="glass-card mx-auto max-w-2xl p-8 text-center animate-pop-in">
        <div className="mb-4 text-6xl">{percentage >= 80 ? '🏆' : percentage >= 50 ? '👏' : '💪'}</div>
        <p className="text-sm font-bold text-brand-300">خلّصت اختبار {topic}</p>
        <h2 className="mt-2 font-display text-3xl font-bold">نتيجتك {percentage}%</h2>
        <p className="mt-3 text-ink-muted">{score} إجابة صحيحة من {questions.length}</p>
        {mistakeCount > 0 && <p className="mt-3 text-sm leading-7 text-ink-soft">اتحفظت الأخطاء وتحليلها في «أخطائي»، والقواعد المستفادة في «أفكاري». الاختبار الجاي هيراجع 40% من الأفكار دي بصياغة جديدة.</p>}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={onRestart} className="btn-primary bg-brand-400 text-night-950 hover:bg-brand-300"><RotateCcw className="h-4 w-4" /> اختبار جديد بنفس الجزئية</button>
          <button onClick={onExit} className="btn-ghost"><ArrowRight className="h-4 w-4" /> رجوع للمادة</button>
        </div>
      </div>
    );
  }

  const isCorrect = chosen === question.answer;
  return (
    <div className="glass-card p-5 text-ink-strong animate-fade-in sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <span className="text-sm font-bold text-ink-muted">سؤال {index + 1} / {questions.length}</span>
        <span className="rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-300" dir="ltr">English · {topic}</span>
      </div>
      <div className="mb-8 h-2 overflow-hidden rounded-full bg-night-800">
        <div className="h-full rounded-full bg-brand-400 transition-all duration-300" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <h3 dir="auto" className="mb-6 text-lg font-bold leading-9 sm:text-xl">{question.q}</h3>

      <div className="space-y-3">
        {question.options.map((option, optionIndex) => {
          const correctOption = optionIndex === question.answer;
          const chosenOption = optionIndex === chosen;
          let classes = 'border-night-700 bg-night-800/60 hover:border-brand-400/50 hover:bg-night-800';
          if (chosen !== null) {
            if (correctOption) classes = 'border-brand-400 bg-brand-500/15';
            else if (chosenOption) classes = 'border-destructive bg-destructive/15';
            else classes = 'border-night-700 bg-night-800/40 opacity-50';
          }
          return (
            <button key={optionIndex} onClick={() => pick(optionIndex)} disabled={chosen !== null} className={`flex w-full items-center gap-3 rounded-xl border p-4 text-right transition-all ${classes}`}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-night-700 bg-night-900 text-sm font-bold">{['A', 'B', 'C', 'D'][optionIndex]}</span>
              <span dir="auto" className="flex-1">{option}</span>
              {chosen !== null && correctOption && <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-300" />}
              {chosen !== null && chosenOption && !correctOption && <XCircle className="h-5 w-5 shrink-0 text-destructive" />}
            </button>
          );
        })}
      </div>

      {chosen !== null && (
        <div className="mt-6 animate-fade-in" aria-live="polite">
          <div className={`rounded-2xl border p-4 text-sm leading-7 ${isCorrect ? 'border-brand-400/30 bg-brand-500/10 text-brand-300' : 'border-destructive/40 bg-destructive/10 text-ink-strong'}`}>
            <strong className="mb-2 block text-base">{feedback}</strong>
            {isCorrect ? (
              <p><strong>ليه صح؟ </strong>{question.why}</p>
            ) : (
              <>
                <p><strong>تحليل الخطأ: </strong>اخترت «{question.options[chosen]}»، والإجابة الصحيحة «{question.options[question.answer]}».</p>
                <p className="mt-2"><strong>تعليل الإجابة: </strong>{question.why}</p>
              </>
            )}
            {question.idea && <p className="mt-3 flex items-start gap-2 border-t border-current/15 pt-3 text-ink-muted"><Lightbulb className="mt-1 h-4 w-4 shrink-0 text-brand-300" /><span><strong>الفكرة المستفادة: </strong>{question.idea}</span></p>}
          </div>
          <button onClick={next} className="btn-primary mt-4 w-full bg-brand-400 text-night-950 hover:bg-brand-300">{index + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}</button>
        </div>
      )}
    </div>
  );
}
