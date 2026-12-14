import { useState } from 'react';
import {
  ArrowLeft, BookOpen, CheckCircle2, ChevronLeft, ClipboardPaste, Clock3,
  FileText, Languages, Lightbulb, Loader2, Sparkles, Target, X,
} from 'lucide-react';
import type { AppData, WrongEntry } from '../lib/types';
import { ENGLISH_TENSES, type TenseLesson } from '../lib/english';
import { explainEnglishText, generateEnglishQuiz, type QuizCount } from '../lib/pollinations';
import type { QuizQuestion } from '../lib/quiz';
import EnglishQuiz from './EnglishQuiz';
import ProficiencyPanel from './ProficiencyPanel';
import { dailyEntry, recordAnswer, reviewableMistakes } from '@/lib/progress';

interface Props {
  data: AppData;
  mutate: (fn: (data: AppData) => void) => void;
}

type Screen = 'subjects' | 'english';
type Mode = 'tenses' | 'paste';
type QuizSource = { topic: string; content: string };

const EXTERNAL_TOPIC = 'نص خارجي';

export default function EnglishTab({ data, mutate }: Props) {
  const savedExternal = data.subjects['English']?.lessons[EXTERNAL_TOPIC];
  const [screen, setScreen] = useState<Screen>('subjects');
  const [mode, setMode] = useState<Mode>('tenses');
  const [selectedTense, setSelectedTense] = useState<TenseLesson | null>(null);
  const [raw, setRaw] = useState(savedExternal?.raw || '');
  const [explanation, setExplanation] = useState(savedExternal?.summary || '');
  const [busy, setBusy] = useState<'explanation' | 'quiz' | null>(null);
  const [error, setError] = useState('');
  const [quizSource, setQuizSource] = useState<QuizSource | null>(null);
  const [countPickerOpen, setCountPickerOpen] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [quizCount, setQuizCount] = useState<QuizCount>(5);

  const saveExternal = (nextRaw: string, nextExplanation = explanation) => {
    mutate((draft) => {
      const english = draft.subjects['English'] || { lessons: {}, quizzes: {} };
      draft.subjects['English'] = english;
      english.lessons[EXTERNAL_TOPIC] = { raw: nextRaw, summary: nextExplanation, points: [] };
    });
  };

  const addMistake = (entry: Omit<WrongEntry, 'id' | 'date' | 'resolved'>) => {
    mutate((draft) => {
      const now = Date.now();
      const existing = draft.mistakes.find((item) => !item.resolved && item.subject === entry.subject && item.lesson === entry.lesson && item.question === entry.question);
      if (existing) Object.assign(existing, entry, { date: now });
      else draft.mistakes.unshift({ ...entry, id: crypto.randomUUID(), date: now, resolved: false });

      const ideaText = entry.idea || entry.why;
      if (!draft.ideas.some((idea) => idea.subject === entry.subject && idea.idea === ideaText)) {
        draft.ideas.unshift({
          id: crypto.randomUUID(),
          subject: entry.subject,
          lesson: entry.lesson,
          idea: ideaText,
          sourceQuestion: entry.question,
          date: now,
        });
      }
    });
  };

  const finishQuiz = (percentage: number) => {
    if (!quizSource) return;
    mutate((draft) => {
      draft.stats.quizScores = [...draft.stats.quizScores, percentage].slice(-50);
      if (percentage >= 60 && !draft.doneLessons[`English::${quizSource.topic}`]) {
        draft.doneLessons[`English::${quizSource.topic}`] = true;
        draft.stats.lessonsDone = Object.keys(draft.doneLessons).length;
        dailyEntry(draft).lessons += 1;
      }
    });
  };

  const openQuizPicker = (source: QuizSource) => {
    setQuizSource(source);
    setError('');
    setCountPickerOpen(true);
  };

  const startQuizRequest = async (count: QuizCount) => {
    if (!quizSource) return;
    setQuizCount(count);
    setQuestions(null);
    setBusy('quiz');
    setError('');
    const previousMistakes = reviewableMistakes(data, quizSource.topic)
      .slice(0, 8)
      .map((mistake) => ({
        question: mistake.question,
        correct: mistake.correct,
        why: mistake.why,
        ...(mistake.idea ? { idea: mistake.idea } : {}),
      }));
    try {
      const masteredIdeas = data.ideas.filter((idea) => idea.mastered && idea.subject === 'English' && idea.lesson === quizSource.topic).map((idea) => idea.idea);
      const generated = await generateEnglishQuiz({ ...quizSource, count, previousMistakes, masteredIdeas });
      setQuestions(generated);
      setCountPickerOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'حصلت مشكلة غير متوقعة. حاول مرة أخرى.');
    } finally {
      setBusy(null);
    }
  };

  const generateExplanation = async () => {
    setBusy('explanation');
    setError('');
    try {
      const generated = await explainEnglishText(raw);
      setExplanation(generated);
      saveExternal(raw, generated);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'حصلت مشكلة غير متوقعة. حاول مرة أخرى.');
    } finally {
      setBusy(null);
    }
  };

  if (questions && quizSource) {
    return (
      <EnglishQuiz
        questions={questions}
        topic={quizSource.topic}
        onMistake={addMistake}
        onAnswer={(correct) => mutate((draft) => recordAnswer(draft, correct))}
        onFinish={finishQuiz}
        onExit={() => setQuestions(null)}
        onRestart={() => startQuizRequest(quizCount)}
      />
    );
  }

  if (screen === 'subjects') {
    const completed = ENGLISH_TENSES.filter((tense) => data.doneLessons[`English::${tense.name}`]).length;
    return (
      <div className="space-y-6 animate-fade-up">
        <ProficiencyPanel data={data} />
        <div className="mb-7">
          <p className="mb-2 text-sm font-bold text-brand-300">منهجك يبدأ من هنا</p>
          <h2 className="font-display text-3xl font-bold">موادي</h2>
          <p className="mt-2 text-sm leading-7 text-ink-soft">المتاح حاليًا English، وباقي المواد هتنضاف قريبًا 🚀</p>
        </div>
        <button onClick={() => setScreen('english')} className="glass-card group relative w-full max-w-xl overflow-hidden p-6 text-right transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/45 sm:p-8">
          <div className="absolute -left-10 -top-12 h-40 w-40 rounded-full bg-brand-500/10 blur-2xl transition-colors group-hover:bg-brand-500/20" />
          <div className="relative flex items-start gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-brand-400/30 bg-brand-500/10">
              <Languages className="h-8 w-8 text-brand-300" />
            </div>
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h3 className="font-display text-2xl font-bold" dir="ltr">English</h3>
                <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-bold text-brand-300">متاحة الآن</span>
              </div>
              <p className="text-sm leading-7 text-ink-muted">اشرح أي نص خارجي، وراجع الأزمنة، واختبر نفسك بأسئلة بتتطور مع مستواك.</p>
              <div className="mt-5 flex items-center justify-between text-xs font-bold">
                <span className="text-ink-soft">{completed} من {ENGLISH_TENSES.length} أزمنة متقنة</span>
                <span className="flex items-center gap-1 text-brand-300">ادخل المادة <ChevronLeft className="h-4 w-4" /></span>
              </div>
            </div>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <ProficiencyPanel data={data} />
      <button onClick={() => { setScreen('subjects'); setSelectedTense(null); }} className="btn-ghost text-sm"><ChevronLeft className="h-4 w-4" /> موادي</button>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 text-sm font-bold text-brand-300">مادتك الأساسية</p>
          <h2 className="font-display text-3xl font-bold" dir="ltr">English</h2>
        </div>
        <div className="grid grid-cols-2 rounded-2xl border border-night-700 bg-night-900/70 p-1.5">
          <button onClick={() => setMode('paste')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors sm:px-5 ${mode === 'paste' ? 'bg-brand-500/15 text-brand-300' : 'text-ink-soft hover:text-ink-strong'}`}><ClipboardPaste className="h-4 w-4" /> لصق نص خارجي</button>
          <button onClick={() => setMode('tenses')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors sm:px-5 ${mode === 'tenses' ? 'bg-brand-500/15 text-brand-300' : 'text-ink-soft hover:text-ink-strong'}`}><Clock3 className="h-4 w-4" /> القواعد الثابتة · Tenses</button>
        </div>
      </div>

      {mode === 'paste' ? (
        <div className="space-y-5">
          <section className="glass-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <FileText className="h-5 w-5 text-brand-300" />
              <div><h3 className="font-bold">الصق أي فقرة أو قاعدة أو سؤال</h3><p className="mt-1 text-xs text-ink-soft">من يوتيوب أو ملزمة أو أي مصدر، والذكاء الاصطناعي هيبسطها لك.</p></div>
            </div>
            <textarea value={raw} onChange={(event) => setRaw(event.target.value)} onBlur={() => raw.trim() && saveExternal(raw)} maxLength={7000} className="input-field min-h-52 leading-7" dir="auto" placeholder="Paste an English paragraph, grammar rule, or question here..." />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button onClick={generateExplanation} disabled={raw.trim().length < 20 || busy !== null} className="btn-primary bg-brand-400 text-night-950 hover:bg-brand-300">
                {busy === 'explanation' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {busy === 'explanation' ? 'بنشرح النص...' : 'اشرحلي النص'}
              </button>
              {raw.trim().length < 20 && <span className="text-xs text-ink-soft">اكتب 20 حرفًا على الأقل</span>}
            </div>
          </section>

          {explanation && (
            <section className="glass-card border-brand-400/25 p-5 animate-fade-in sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold"><Sparkles className="h-5 w-5 text-brand-300" /> الشرح المبسط والتريكات</h3>
              <p className="whitespace-pre-line text-sm leading-8 text-ink-muted" dir="auto">{explanation}</p>
              <button onClick={() => openQuizPicker({ topic: EXTERNAL_TOPIC, content: `${raw}\n${explanation}` })} disabled={busy !== null} className="btn-primary mt-5 bg-brand-400 text-night-950 hover:bg-brand-300"><Target className="h-4 w-4" /> اختبرني 🎯</button>
            </section>
          )}
        </div>
      ) : selectedTense ? (
        <TenseDetail tense={selectedTense} onBack={() => setSelectedTense(null)} onQuiz={() => openQuizPicker({ topic: selectedTense.name, content: tenseAsPrompt(selectedTense) })} disabled={busy !== null} />
      ) : (
        <section>
          <div className="mb-5"><h3 className="font-display text-xl font-bold">الأزمنة خطوة بخطوة</h3><p className="mt-1 text-sm text-ink-soft">اختار الزمن واقرأ القاعدة والكلمات الدالة والتريكات، وبعدها اختبر فهمك.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {ENGLISH_TENSES.map((tense, index) => {
              const done = data.doneLessons[`English::${tense.name}`];
              return (
                <button key={tense.id} onClick={() => setSelectedTense(tense)} className="card group p-5 text-right transition-all hover:-translate-y-0.5 hover:border-brand-400/40">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 font-display text-sm font-bold text-brand-300">{String(index + 1).padStart(2, '0')}</span>
                    {done ? <CheckCircle2 className="h-5 w-5 text-brand-300" /> : <ChevronLeft className="h-5 w-5 text-ink-soft transition-transform group-hover:-translate-x-1" />}
                  </div>
                  <h4 className="font-display text-lg font-bold" dir="ltr">{tense.name}</h4>
                  <p className="mt-1 text-sm text-ink-muted">{tense.arabicName}</p>
                  <p className="mt-3 line-clamp-2 text-xs leading-6 text-ink-soft">{tense.summary}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {error && !countPickerOpen && <div role="alert" className="rounded-xl border border-destructive/35 bg-destructive/10 p-4 text-sm leading-7 text-ink-strong">{error}</div>}

      {countPickerOpen && quizSource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-950/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="عدد أسئلة الاختبار" onClick={() => busy !== 'quiz' && setCountPickerOpen(false)}>
          <div className="glass-card w-full max-w-md p-6 text-center animate-pop-in" onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10"><Target className="h-5 w-5 text-brand-300" /></div>
              <button onClick={() => setCountPickerOpen(false)} disabled={busy === 'quiz'} className="btn-ghost h-9 w-9 p-0" aria-label="إغلاق"><X className="h-4 w-4" /></button>
            </div>
            <p className="text-xs font-bold text-brand-300" dir="ltr">English · {quizSource.topic}</p>
            <h3 className="mt-2 font-display text-2xl font-bold">تحب كام سؤال؟</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">لو عندك أخطاء سابقة هنا، 40% من الاختبار هيراجع أفكارها بأمثلة جديدة.</p>
            {busy === 'quiz' ? (
              <div className="py-8"><Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-brand-300" /><p className="font-bold">بنجهز {quizCount} أسئلة مخصوص لك...</p></div>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-3">
                {([5, 10, 15] as QuizCount[]).map((count) => <button key={count} onClick={() => startQuizRequest(count)} className="btn-ghost flex-col py-5 text-lg hover:border-brand-400/50 hover:bg-brand-500/10"><span className="font-display text-2xl text-brand-300">{count}</span><span className="text-xs">أسئلة</span></button>)}
              </div>
            )}
            {error && <div role="alert" className="mt-4 rounded-xl border border-destructive/35 bg-destructive/10 p-3 text-xs leading-6">{error}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function tenseAsPrompt(tense: TenseLesson): string {
  return `${tense.name} (${tense.arabicName})\n${tense.summary}\nForm: ${tense.form}\nKeywords: ${tense.keywords.join(', ')}\nTricks: ${tense.tricks.join(' | ')}\nExample: ${tense.example}`;
}

function TenseDetail({ tense, onBack, onQuiz, disabled }: { tense: TenseLesson; onBack: () => void; onQuiz: () => void; disabled: boolean }) {
  return (
    <article className="glass-card overflow-hidden animate-fade-in">
      <div className="border-b border-night-700/60 bg-brand-500/5 p-5 sm:p-7">
        <button onClick={onBack} className="btn-ghost mb-5 text-xs"><ChevronLeft className="h-4 w-4" /> كل الأزمنة</button>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div><h3 className="font-display text-2xl font-bold sm:text-3xl" dir="ltr">{tense.name}</h3><p className="mt-2 font-bold text-brand-300">{tense.arabicName}</p></div>
          <button onClick={onQuiz} disabled={disabled} className="btn-primary shrink-0 bg-brand-400 text-night-950 hover:bg-brand-300"><Target className="h-4 w-4" /> اختبرني 🎯</button>
        </div>
      </div>
      <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-2">
        <section className="rounded-2xl border border-night-700/60 bg-night-800/40 p-5 lg:col-span-2">
          <h4 className="mb-3 flex items-center gap-2 font-bold text-brand-300"><BookOpen className="h-5 w-5" /> الشرح المفصل</h4>
          <p className="text-sm leading-8 text-ink-muted">{tense.summary}</p>
        </section>
        <section className="rounded-2xl border border-night-700/60 bg-night-800/40 p-5">
          <h4 className="mb-3 font-bold text-cyan-glow" dir="ltr">Form · التكوين</h4>
          <pre className="whitespace-pre-wrap font-sans text-sm font-bold leading-8 text-ink-strong" dir="ltr">{tense.form}</pre>
          <div className="mt-4 rounded-xl bg-brand-500/10 p-3 text-sm leading-7 text-brand-300" dir="auto"><strong>Example: </strong>{tense.example}</div>
        </section>
        <section className="rounded-2xl border border-night-700/60 bg-night-800/40 p-5">
          <h4 className="mb-3 font-bold text-cyan-glow">الكلمات الدالة</h4>
          <div className="flex flex-wrap gap-2">{tense.keywords.map((keyword) => <span key={keyword} className="rounded-lg border border-night-700 bg-night-900 px-2.5 py-1.5 text-xs font-bold text-ink-muted" dir="ltr">{keyword}</span>)}</div>
        </section>
        <section className="rounded-2xl border border-brand-400/20 bg-brand-500/5 p-5 lg:col-span-2">
          <h4 className="mb-4 flex items-center gap-2 font-bold text-brand-300"><Lightbulb className="h-5 w-5" /> تريكات الامتحان</h4>
          <ul className="space-y-3">{tense.tricks.map((trick, index) => <li key={trick} className="flex gap-3 text-sm leading-7 text-ink-muted"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-xs font-black text-brand-300">{index + 1}</span>{trick}</li>)}</ul>
        </section>
      </div>
    </article>
  );
}
