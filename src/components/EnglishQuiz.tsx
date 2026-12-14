import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { WrongEntry } from '../lib/types';
import { buildWrongEntry, type QuizQuestion } from '../lib/quiz';
import QuestionAttempt from './QuestionAttempt';
import { Button } from './ui/button';

interface Props {
  questions: QuizQuestion[];
  topic: string;
  onMistake: (entry: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) => void;
  onAnswer: (correct: boolean) => void;
  onFinish: (percentage: number) => void;
  onExit: () => void;
  onRestart: () => void;
}

export default function EnglishQuiz({ questions, topic, onMistake, onAnswer, onFinish, onExit, onRestart }: Props) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const [finished, setFinished] = useState(false);
  const question = questions[index];
  if (!question) return null;
  const percentage = Math.round(score / questions.length * 100);
  const next = () => {
    if (index + 1 === questions.length) { setFinished(true); onFinish(percentage); }
    else { setIndex(index + 1); setComplete(false); }
  };
  if (finished) return <div className="glass-card mx-auto max-w-2xl p-8 text-center">
    <div className="text-6xl mb-5">{percentage >= 80 ? '🏆' : '💪'}</div>
    <h2 className="font-display text-3xl font-bold">نتيجتك {percentage}%</h2>
    <p className="mt-3 text-ink-muted">{score} إجابة صحيحة من أول محاولة من {questions.length}</p>
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <Button onClick={onRestart} className="btn-primary h-auto whitespace-normal"><RotateCcw />اختبار جديد بنفس الجزئية</Button>
      <Button onClick={onExit} variant="outline" className="btn-ghost h-auto"><ArrowRight />رجوع للمادة</Button>
    </div>
  </div>;
  return <div className="glass-card p-5 sm:p-8">
    <div className="flex justify-between gap-3 mb-5 text-sm text-ink-muted"><span>سؤال {index + 1} / {questions.length}</span><span dir="auto">English · {topic}</span></div>
    <progress className="w-full h-2 mb-7 accent-brand-400" value={index + 1} max={questions.length} aria-label="تقدم الاختبار" />
    <h3 dir="auto" className="mb-6 text-xl font-bold leading-9">{question.q}</h3>
    <QuestionAttempt key={index} question={question} onAnswer={onAnswer} onFirstWrong={(chosen) => onMistake(buildWrongEntry(question, chosen, 'English', topic))} onComplete={(firstTry) => { if (firstTry) setScore((value) => value + 1); setComplete(true); }} />
    {complete && <Button onClick={next} className="btn-primary mt-5 h-auto w-full">{index + 1 === questions.length ? 'عرض النتيجة' : 'السؤال التالي'}</Button>}
  </div>;
}
