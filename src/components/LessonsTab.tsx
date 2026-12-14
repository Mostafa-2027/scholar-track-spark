import { useState } from 'react';
import type { AppData, SubjectData, SubTrack, WrongEntry } from '../lib/types';
import { SUBJECTS, MATH_UNITS } from '../lib/types';
import { buildWrongEntry, type QuizQuestion } from '../lib/quiz';
import { generateLessonWithPollinations } from '../lib/pollinations';
import { getAnswerFeedback } from '../lib/feedback';
import {
  ChevronLeft, Sparkles, ClipboardList, Copy, Loader2,
  XCircle, CheckCircle2, ArrowRight, FileText, RotateCcw,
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

type LessonPatch = {
  raw?: string;
  summary?: string;
  points?: string[];
  questions?: QuizQuestion[];
};

export default function LessonsTab({ subTrack, data, mutate }: Props) {
  const [view, setView] = useState<View>({ kind: 'subjects' });
  const subjects = SUBJECTS[subTrack];
  const doneMap: Record<string, boolean> = data.doneLessons;

  const getSubject = (name: string): SubjectData =>
    data.subjects[name] || { lessons: {}, quizzes: {} };

  const persistLesson = (subject: string, lesson: string, patch: LessonPatch) => {
    mutate((d) => {
      const currentSubject = d.subjects[subject] || { lessons: {}, quizzes: {} };
      d.subjects[subject] = currentSubject;
      const cur = currentSubject.lessons[lesson] || { summary: '', points: [], raw: '' };
      currentSubject.lessons[lesson] = {
        summary: patch.summary ?? cur.summary,
        points: patch.points ?? cur.points,
        raw: patch.raw ?? cur.raw,
      };
      if (patch.questions) currentSubject.quizzes[lesson] = patch.questions;
    });
  };

  const addQuizScore = (pct: number) =>
    mutate((d) => {
      d.stats.quizScores = [...d.stats.quizScores, pct].slice(-50);
    });

  const addMistake = (entry: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) =>
    mutate((d) => {
      const existing = d.mistakes.find(
        (m) => !m.resolved && m.subject === entry.subject && m.lesson === entry.lesson && m.question === entry.question,
      );
      if (existing) {
        Object.assign(existing, entry, { date: Date.now() });
      } else {
        d.mistakes = [{ ...entry, id: crypto.randomUUID(), date: Date.now(), resolved: false }, ...d.mistakes];
      }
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
          subTrack={subTrack}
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
      <p className="text-slate-400 mb-6">اختر المادة، أضف محتوى الدرس، وولّد شرحًا و7 أسئلة بالذكاء الاصطناعي.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {subjects.map((s, i) => {
          const sd = data.subjects[s];
          const lessonCount = Object.keys(sd?.lessons || {}).length;
          return (
            <button
              key={s}
              onClick={() => onPick(s)}
              className={`card p-6 text-right bg-gradient-to-bl ${colors[i % colors.length] ?? colors[0]} to-night-900 hover:-translate-y-1 hover:border-emerald-500/40 transition-all duration-300 group`}
            >
              <div className="text-3xl mb-3">{icons[i % icons.length] ?? '📚'}</div>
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
  subTrack, subject, lesson, subjectData, onBack, onPersist, onScore, onMistake, onDone,
}: {
  subTrack: SubTrack;
  subject: string;
  lesson: string;
  subjectData: SubjectData;
  onBack: () => void;
  onPersist: (patch: LessonPatch) => void;
  onScore: (pct: number) => void;
  onMistake: (e: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) => void;
  onDone: () => void;
}) {
  const saved = subjectData.lessons[lesson];
  const [raw, setRaw] = useState(saved?.raw || '');
  const [summary, setSummary] = useState(saved?.summary || '');
  const [points, setPoints] = useState<string[]>(saved?.points || []);
  const [questions, setQuestions] = useState<QuizQuestion[]>(subjectData.quizzes[lesson] || []);
  const [busy, setBusy] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [error, setError] = useState('');

  const canGenerate = raw.trim().length >= 80 && !busy;

  const doGenerate = async () => {
    setBusy(true);
    setError('');
    try {
      const generated = await generateLessonWithPollinations({ subject, lesson, subTrack, raw });
      setSummary(generated.explanation);
      setPoints([]);
      setQuestions(generated.questions);
      onPersist({ raw, summary: generated.explanation, points: [], questions: generated.questions });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'حصلت مشكلة غير متوقعة. حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRaw((r) => (r ? r + '\n' + text : text).slice(0, 9000));
    } catch {
      /* clipboard unavailable */
    }
  };

  if (quizActive) {
    return (
      <QuizRunner
        questions={questions}
        subject={subject}
        lesson={lesson}
        onMistake={onMistake}
        onFinish={(pct) => {
          onScore(pct);
          if (pct >= 60) onDone();
        }}
        onExit={() => setQuizActive(false)}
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
          maxLength={9000}
          onChange={(e) => setRaw(e.target.value)}
          onBlur={() => raw.trim() && onPersist({ raw })}
        />
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <button onClick={doGenerate} disabled={!canGenerate} className="btn-primary">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {busy ? 'بنجهز الشرح و7 أسئلة...' : 'توليد الشرح والأسئلة'}
          </button>
          <button
            onClick={() => setQuizActive(true)}
            disabled={busy || questions.length !== 7}
            className="btn-ghost border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
          >
            <ClipboardList className="w-4 h-4" /> ابدأ الاختبار {questions.length === 7 ? '(7 أسئلة)' : ''}
          </button>
          {raw.trim().length < 80 && <span className="text-slate-500 text-xs">أضف 80 حرفًا على الأقل لتفعيل التوليد</span>}
        </div>
        <p className="text-slate-500 text-xs mt-3">مدعوم بـ Pollinations بدون مفتاح API · الشرح والأسئلة بيتحفظوا على جهازك.</p>
        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm leading-relaxed text-rose-200">
            {error}
          </div>
        )}
      </div>

      {summary && (
        <div className="card p-6 border-emerald-500/30 animate-fade-in">
          <h3 className="font-bold flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-emerald-400" /> الشرح وتريكات الحل
          </h3>
          <p className="text-slate-300 leading-loose mb-4 whitespace-pre-line">{summary}</p>
          {points.length > 0 && (
            <ul className="space-y-2.5">
              {points.map((p, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-200 bg-night-800/60 rounded-xl p-3.5">
                  <span className="text-emerald-400 font-black shrink-0">{i + 1}.</span>
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {questions.length === 7 && !quizActive && (
        <button onClick={() => setQuizActive(true)} className="card w-full p-5 flex items-center gap-4 text-right border-amber-500/30 hover:border-amber-400/60 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5 text-amber-300" />
          </div>
          <div className="flex-1">
            <div className="font-bold">اختبار الدرس جاهز</div>
            <div className="text-slate-400 text-xs mt-1">7 أسئلة، وكل غلطة هتتحفظ فورًا في «أخطائي» مع فكرة الحل.</div>
          </div>
          <ChevronLeft className="w-5 h-5 text-amber-300" />
        </button>
      )}
    </div>
  );
}

function QuizRunner({
  questions, subject, lesson, onFinish, onMistake, onExit,
}: {
  questions: QuizQuestion[];
  subject: string;
  lesson: string;
  onFinish: (pct: number) => void;
  onMistake: (e: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) => void;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  if (!q) return null;

  const pick = (i: number) => {
    if (chosen !== null) return;
    const correct = i === q.answer;
    setChosen(i);
    setFeedback(getAnswerFeedback(correct));
    if (correct) {
      setScore((s) => s + 1);
    } else {
      setMistakeCount((count) => count + 1);
      onMistake(buildWrongEntry(q, i, subject, lesson));
    }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      onFinish(Math.round((score / questions.length) * 100));
    } else {
      setIdx((i) => i + 1);
      setChosen(null);
      setFeedback('');
    }
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="card p-8 text-center animate-pop-in">
        <div className="text-6xl mb-4">{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
        <h3 className="text-2xl font-black mb-2">نتيجتك: {pct}%</h3>
        <p className="text-slate-400 mb-2">{score} إجابة صحيحة من {questions.length}</p>
        {mistakeCount > 0 && (
          <p className="text-amber-300 text-sm mb-6">اتحفظ {mistakeCount} من الأسئلة في «أخطائي»، وتقدر تعيد حلها هناك.</p>
        )}
        <button onClick={onExit} className="btn-primary">
          <ArrowRight className="w-4 h-4" /> رجوع للدرس
        </button>
      </div>
    );
  }

  const isCorrectAnswer = chosen === q.answer;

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
        <div className="mt-6 animate-fade-in" aria-live="polite">
          <div className={`rounded-xl p-4 text-sm leading-relaxed border ${isCorrectAnswer ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-100'}`}>
            <strong className="block mb-2 text-base">{feedback}</strong>
            {!isCorrectAnswer && (
              <>
                <span className="block mb-2">الإجابة الصحيحة: <strong>{q.options[q.answer]}</strong></span>
                <span className="block text-amber-200"><strong>فكرة الحل: </strong>{q.why}</span>
              </>
            )}
          </div>
          <button onClick={next} className="btn-primary w-full mt-4">
            {idx + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
          </button>
        </div>
      )}
    </div>
  );
}
