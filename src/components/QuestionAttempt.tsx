import { useState } from 'react';
import { CheckCircle2, Flag, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { attemptAnswer, initialAttempt, surrender } from '@/lib/attempts';
import { getAnswerFeedback } from '@/lib/feedback';
import type { QuizQuestion } from '@/lib/quiz';

interface Props {
  question: QuizQuestion;
  onFirstWrong: (index: number) => void;
  onAnswer?: (correct: boolean) => void;
  onComplete: (firstTry: boolean, solved: boolean) => void;
}

export default function QuestionAttempt({ question, onFirstWrong, onAnswer, onComplete }: Props) {
  const [attempt, setAttempt] = useState(initialAttempt);
  const [feedback, setFeedback] = useState('');
  const pick = (index: number) => {
    const next = attemptAnswer(attempt, index, question.answer, question.options.length);
    if (next === attempt) return;
    const correct = index === question.answer;
    setAttempt(next);
    setFeedback(getAnswerFeedback(correct));
    onAnswer?.(correct);
    if (!correct && attempt.wrong.length === 0) onFirstWrong(index);
    if (next.revealed) onComplete(correct && attempt.wrong.length === 0, correct);
  };
  return <div className="space-y-4">
    <div className="space-y-3">
      {question.options.map((option, index) => {
        const wrong = attempt.wrong.includes(index);
        const correct = attempt.revealed && index === question.answer;
        return <Button key={index} variant="ghost" disabled={attempt.revealed || wrong} onClick={() => pick(index)} className={`h-auto min-h-14 w-full justify-start whitespace-normal border p-4 text-right disabled:opacity-100 ${correct ? 'border-brand-400 bg-brand-500/15 text-ink-strong' : wrong ? 'border-destructive bg-destructive/15 text-ink-strong' : 'border-night-700 bg-night-800/60 text-ink-strong hover:bg-night-800'}`}>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-night-700 text-xs">{['A', 'B', 'C', 'D'][index]}</span>
          <span dir="auto" className="flex-1">{option}</span>
          {correct && <CheckCircle2 className="text-brand-300" />}{wrong && <XCircle className="text-destructive" />}
        </Button>;
      })}
    </div>
    {attempt.chosen !== null && <div aria-live="polite" className="border border-night-700 bg-night-800/40 p-4 text-sm leading-7">
      <strong className="block mb-2">{feedback}</strong>
      {!attempt.revealed && <p><strong>سبب خطأ اختيارك: </strong>{question.optionFeedback?.[attempt.chosen] || 'الاختيار ده لا يوافق تركيب الجملة. راجع الزمن والفاعل وصيغة الفعل في اختيارك، وجرب اختيارًا آخر.'}</p>}
      {attempt.revealed && <><p><strong>{attempt.solved ? 'ليه صح؟ ' : 'الإجابة الصحيحة: '}</strong>{!attempt.solved && question.options[question.answer]}</p><p>{question.why}</p>{question.idea && <p className="mt-2 text-brand-300"><strong>الفكرة المستفادة: </strong>{question.idea}</p>}</>}
    </div>}
    {!attempt.revealed && attempt.wrong.length > 0 && <Button variant="outline" className="btn-ghost h-auto whitespace-normal" onClick={() => { setAttempt(surrender(attempt)); onComplete(false, false); }}><Flag />استسلمت، وريني الإجابة 🏳️</Button>}
  </div>;
}