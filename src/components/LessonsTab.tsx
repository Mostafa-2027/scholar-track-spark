// @ts-nocheck -- imported from Bolt; written without strict index checks
import { useState } from 'react';
import type { AppData, SubjectData, SubTrack, WrongEntry } from '../lib/types';
import { SUBJECTS, MATH_UNITS } from '../lib/types';
import { summarize } from '../lib/summarize';
import { generateQuiz, buildWrongEntry, type QuizQuestion } from '../lib/quiz';
import { playPhaseEnd } from '../lib/sound';
import {
  ChevronLeft, Sparkles, ClipboardList, Copy, Loader2,
  XCircle, CheckCircle2, ArrowRight, FileText,
} from 'lucide-react';

interface Props {
  subTrack: SubTrack;
  data: AppData;
  mutate: (fn: (d: AppData) => void) => void;
}

type View =
  | { kind: 'subjects' }
  | { kind: 'subject'; subject: string }
  | { kind: 'lesson'; subject: string; lesson: string };

export default function LessonsTab({ subTrack, data, mutate }: Props) {
  const [view, setView] = useState<View>({ kind: 'subjects' });
  const subjects = SUBJECTS[subTrack];
  const doneMap: Record<string, boolean> = data.doneLessons;

  const getSubject = (name: string): SubjectData =>
    data.subjects[name] || { lessons: {}, quizzes: {} };

  const persistLesson = (subject: string, lesson: string, patch: { raw?: string; summary?: string; points?: string[] }) => {
    mutate((d) => {
      if (!d.subjects[subject]) d.subjects[subject] = { lessons: {}, quizzes: {} };
      const cur = d.subjects[subject].lessons[lesson] || { summary: '', points: [], raw: '' };
      d.subjects[subject].lessons[lesson] = {
        summary: patch.summary ?? cur.summary,
        points: patch.points ?? cur.points,
        raw: patch.raw ?? cur.raw,
      };
    });
  };

  const addQuizScore = (pct: number) =>
    mutate((d) => {
      d.stats.quizScores = [...d.stats.quizScores, pct].slice(-50);
    });

  const addMistake = (e: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) =>
    mutate((d) => {
      d.mistakes = [{ ...e, id: crypto.randomUUID(), date: Date.now(), resolved: false }, ...d.mistakes];
    });

  const markDone = (subject: string, lesson: string) =>
    mutate((d) => {
      d.doneLessons[`${subject}::${lesson}`] = true;
      d.stats.lessonsDone = Object.keys(d.doneLessons).length;
    });

  switch (view.kind) {
    case 'subjects':
      return <SubjectList subjects={subjects} data={data} onPick={(s) => setView({ kind: 'subject', subject: s })} />;
    case 'subject':
      return (
        <SubjectView
          subject={view.subject}
          subjectData={getSubject(view.subject)}
          doneMap={doneMap}
          onBack={() => setView({ kind: 'subjects' })}
          onOpenLesson={(l) => setView({ kind: 'lesson', subject: view.subject, lesson: l })}
        />
      );
    case 'lesson':
      return (
        <LessonView
          key={view.subject + view.lesson}
          subject={view.subject}
          lesson={view.lesson}
          subjectData={getSubject(view.subject)}
          onBack={() => setView({ kind: 'subject', subject: view.subject })}
          onPersist={(patch) => persistLesson(view.subject, view.lesson, patch)}
          onScore={addQuizScore}
          onMistake={addMistake}
          onDone={() => markDone(view.subject, view.lesson)}
        />
      );
  }
}

function SubjectList({ subjects, data, onPick }: { subjects: string[]; data: AppData; onPick: (s: string) => void }) {
  const colors = ['from-emerald-500/20', 'from-sky-500/20', 'from-amber-500/20', 'from-rose-500/20', 'from-teal-500/20', 'from-orange-500/20', 'from-cyan-500/20'];
  const icons = ['📐', '⚛️', '🧪', '📖', '🔤', '🗼', '🧬', '🌍', '📊', '📜', '🗺️'];
  return (
    <div className="animate-fade-up">
      <h2 className="text-2xl font-black mb-2">دروسي</h2>
      <p className="text-slate-400 mb-6">اختر المادة، ثم أضف محتوى الدرس ودع المنصة تلخّصه وتختبرك.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {subjects.map((s, i) => {
          const sd = data.subjects[s];
          const lessonCount = Object.keys(sd?.lessons || {}).length;
          return (
            <button
              key={s}
              onClick={() => onPick(s)}
              className={`card p-6 text-right bg-gradient-to-bl ${colors[i % colors.length]} to-night-900 hover:-translate-y-1 hover:border-emerald-500/40 transition-all duration-300 group`}
            >
              <div className="text-3xl mb-3">{icons[i % icons.length]}</div>
              <div className="text-xl font-black mb-1 group-hover:text-emerald-300 transition-colors">{s}</div>
              <div className="text-slate-400 text-sm">
                {s === 'الرياضيات' ? `${MATH_UNITS.length} فروع + دروسك` : lessonCount ? `${lessonCount} درس محفوظ` : 'لم تبدأ بعد'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SubjectView({
  subject, subjectData, doneMap, onBack, onOpenLesson,
}: {
  subject: string;
  subjectData: SubjectData;
  doneMap: Record<string, boolean>;
  onBack: () => void;
  onOpenLesson: (l: string) => void;
}) {
  const lessons = subject === 'الرياضيات' ? MATH_UNITS : ['الدرس الحالي'];
  return (
    <div className="animate-fade-up">
      <button onClick={onBack} className="btn-ghost text-sm mb-5">
        <ChevronLeft className="w-4 h-4" /> كل المواد
      </button>
      <h2 className="text-2xl font-black mb-6">{subject}</h2>
      <div className="space-y-3">
        {lessons.map((l) => {
          const has = !!subjectData.lessons[l];
          const done = doneMap[`${subject}::${l}`];
          return (
            <button
              key={l}
              onClick={() => onOpenLesson(l)}
              className="card w-full p-5 flex items-center gap-4 text-right hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="w-11 h-11 rounded-xl bg-night-800 border border-night-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-slate-300" />
              </div>
              <div className="flex-1">
                <div className="font-bold">{l}</div>
                <div className="text-slate-400 text-xs mt-0.5">
                  {done ? 'أنجزته' : has ? 'يحتوي محتوى محفوظًا' : 'فارغ — أضف المحتوى'}
                </div>
              </div>
              {done && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              <ChevronLeft className="w-5 h-5 text-slate-500" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LessonView({
  subject, lesson, subjectData, onBack, onPersist, onScore, onMistake, onDone,
}: {
  subject: string;
  lesson: string;
  subjectData: SubjectData;
  onBack: () => void;
  onPersist: (patch: { raw?: string; summary?: string; points?: string[] }) => void;
  onScore: (pct: number) => void;
  onMistake: (e: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) => void;
  onDone: () => void;
}) {
  const saved = subjectData.lessons[lesson];
  const [raw, setRaw] = useState(saved?.raw || '');
  const [summary, setSummary] = useState(saved?.summary || '');
  const [points, setPoints] = useState<string[]>(saved?.points || []);
  const [busy, setBusy] = useState<'summary' | 'quiz' | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);

  const canGenerate = raw.trim().length >= 80;

  const doSummarize = () => {
    setBusy('summary');
    setTimeout(() => {
      const s = summarize(subject, lesson, raw);
      setSummary(s.intro);
      setPoints(s.points);
      onPersist({ raw, summary: s.intro, points: s.points });
      setBusy(null);
    }, 600);
  };

  const startQuiz = () => {
    setBusy('quiz');
    setTimeout(() => {
      setQuiz(generateQuiz(subject, lesson, subTrackFallback(subject), raw));
      setBusy(null);
    }, 400);
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRaw((r) => (r ? r + '\n' + text : text));
    } catch {
      /* clipboard unavailable */
    }
  };

  if (quiz) {
    return (
      <QuizRunner
        questions={quiz}
        subject={subject}
        lesson={lesson}
        onFinish={(pct, mistakes) => {
          onScore(pct);
          mistakes.forEach((m) => onMistake(m));
          if (pct >= 60) onDone();
        }}
        onExit={() => setQuiz(null)}
      />
    );
  }

  return (
    <div className="animate-fade-up space-y-5">
      <button onClick={onBack} className="btn-ghost text-sm">
        <ChevronLeft className="w-4 h-4" /> {subject}
      </button>
      <h2 className="text-2xl font-black">{lesson} <span className="text-slate-400 text-lg font-bold">— {subject}</span></h2>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold flex items-center gap-2"><FileText className="w-5 h-5 text-emerald-400" /> محتوى الدرس</h3>
          <button onClick={pasteFromClipboard} className="btn-ghost text-xs py-1.5 px-3">
            <Copy className="w-3.5 h-3.5" /> لصق من الحافظة
          </button>
        </div>
        <textarea
          className="input-field min-h-48 leading-relaxed"
          placeholder={`الصق أو اكتب محتوى درس «${lesson}» من الكتاب الخارجي هنا...`}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          onBlur={() => raw.trim() && onPersist({ raw })}
        />
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <button onClick={doSummarize} disabled={!canGenerate || busy !== null} className="btn-primary">
            {busy === 'summary' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            اشرح ولخّص بالذكاء الاصطناعي
          </button>
          <button onClick={startQuiz} disabled={!canGenerate || busy !== null} className="btn-ghost border-amber-500/40 text-amber-300 hover:bg-amber-500/10">
            {busy === 'quiz' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardList className="w-4 h-4" />}
            اختبرني تفاعليًا
          </button>
          {!canGenerate && <span className="text-slate-500 text-xs">أضف 80 حرفًا على الأقل لتفعيل الأدوات</span>}
        </div>
      </div>

      {summary && (
        <div className="card p-6 border-emerald-500/30 animate-fade-in">
          <h3 className="font-bold flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-emerald-400" /> الشرح والملخص
          </h3>
          <p className="text-slate-300 leading-relaxed mb-4">{summary}</p>
          <ul className="space-y-2.5">
            {points.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-200 bg-night-800/60 rounded-xl p-3.5">
                <span className="text-emerald-400 font-black shrink-0">{i + 1}.</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function subTrackFallback(_s: string): SubTrack {
  return 'علمي علوم';
}

function QuizRunner({
  questions, subject, lesson, onFinish, onExit,
}: {
  questions: QuizQuestion[];
  subject: string;
  lesson: string;
  onFinish: (pct: number, mistakes: Omit<WrongEntry, 'id' | 'date' | 'resolved'>[]) => void;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<Omit<WrongEntry, 'id' | 'date' | 'resolved'>[]>([]);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];

  const pick = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q.answer) {
      setScore((s) => s + 1);
    } else {
      setMistakes((m) => [...m, buildWrongEntry(q, i, subject, lesson)]);
    }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      const pct = Math.round((score / questions.length) * 100);
      setFinished(true);
      onFinish(pct, mistakes);
    } else {
      setIdx((i) => i + 1);
      setChosen(null);
    }
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="card p-8 text-center animate-pop-in">
        <div className="text-6xl mb-4">{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
        <h3 className="text-2xl font-black mb-2">نتيجتك: {pct}%</h3>
        <p className="text-slate-400 mb-2">{score} إجابة صحيحة من {questions.length}</p>
        {mistakes.length > 0 && (
          <p className="text-amber-300 text-sm mb-6">أُضيفت {mistakes.length} أسئلة إلى بنك «أخطائي» للمراجعة.</p>
        )}
        <button onClick={onExit} className="btn-primary">
          <ArrowRight className="w-4 h-4" /> رجوع للدرس
        </button>
      </div>
    );
  }

  return (
    <div className="card p-6 md:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <span className="text-slate-400 text-sm font-bold">سؤال {idx + 1} / {questions.length}</span>
        <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full px-3 py-1 text-xs font-bold">
          {subject} · {lesson}
        </span>
      </div>
      <div className="h-2 rounded-full bg-night-800 mb-8 overflow-hidden">
        <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
      </div>

      <h3 className="text-lg md:text-xl font-bold leading-relaxed mb-6">{q.q}</h3>

      <div className="space-y-3">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.answer;
          const isChosen = i === chosen;
          let cls = 'border-night-700 bg-night-800/60 hover:border-emerald-500/50 hover:bg-night-800';
          if (chosen !== null) {
            if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/15';
            else if (isChosen) cls = 'border-rose-500 bg-rose-500/15';
            else cls = 'border-night-700 bg-night-800/40 opacity-50';
          }
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              disabled={chosen !== null}
              className={`w-full text-right rounded-xl border p-4 flex items-center gap-3 transition-all duration-200 ${cls}`}
            >
              <span className="w-7 h-7 rounded-lg bg-night-900 border border-night-700 flex items-center justify-center text-sm font-bold shrink-0">
                {['أ', 'ب', 'ج', 'د'][i]}
              </span>
              <span className="flex-1">{opt}</span>
              {chosen !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
              {chosen !== null && isChosen && !isCorrect && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {chosen !== null && (
        <div className="mt-6 animate-fade-in">
          <div className={`rounded-xl p-4 text-sm leading-relaxed border ${chosen === q.answer ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-amber-500/10 border-amber-500/30 text-amber-100'}`}>
            <strong className="block mb-1">{chosen === q.answer ? 'إجابة صحيحة' : `الإجابة الصحيحة: ${q.options[q.answer]}`}</strong>
            {q.why}
          </div>
          <button onClick={next} className="btn-primary w-full mt-4">
            {idx + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
          </button>
        </div>
      )}
    </div>
  );
}
