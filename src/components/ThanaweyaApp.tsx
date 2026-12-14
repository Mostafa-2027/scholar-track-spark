import { useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, GraduationCap, Sparkles, X } from 'lucide-react';
import type { AppData } from '@/lib/types';
import { ENGLISH_TENSES } from '@/lib/english';
import { loadData, saveData, defaultData } from '@/lib/storage';
import ProfileSetup from '@/components/ProfileSetup';
import Sidebar, { type Tab } from '@/components/Sidebar';
import ProfileTab from '@/components/ProfileTab';
import EnglishTab from '@/components/EnglishTab';
import MistakesTab from '@/components/MistakesTab';
import IdeasTab from '@/components/IdeasTab';
import TimerTab from '@/components/TimerTab';
import DonateModal from '@/components/DonateModal';
import AchievementsTab from '@/components/AchievementsTab';
import { earnedBadges, masterIdea, proficiency, recordAnswer, recordStudy } from '@/lib/progress';
import { useAccount } from '@/contexts/AccountContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import AccountButtons from '@/components/AccountButtons';

type Step = 'profile' | 'app';

export default function App({ initialData, onData }: { initialData: AppData; onData?: (data: AppData) => void }) {
  const { user } = useAccount();
  const [data, setData] = useState<AppData>(initialData);
  const [tab, setTab] = useState<Tab>('profile');
  const [donate, setDonate] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => !!initialData.profile);
  const [step, setStep] = useState<Step>(() => initialData.profile ? 'app' : 'profile');
  const [celebration, setCelebration] = useState('');
  const previousProgress = useRef({ level: proficiency(initialData).level, badges: earnedBadges(initialData) });

  useEffect(() => { if (onData) onData(data); else saveData(data); }, [data, onData]);
  useEffect(() => {
    const level = proficiency(data).level;
    const badges = earnedBadges(data);
    const newBadge = badges.find((badge) => !previousProgress.current.badges.includes(badge));
    if (newBadge === 'focus') setCelebration('يا أسطورة الدفعة! 10 ساعات تركيز في يوم واحد 🔥 تعبك ومجهودك يستحقوا كل التقدير، وحش التركيز اتفتح لك!');
    else if (newBadge) setCelebration(newBadge === 'sniper' ? 'عاش يا قناص الأخطاء! أتقنت 20 فكرة، مستواك بيكبر بمجهودك 🎯' : 'نجم الأسبوع! سبع أيام من الاستمرار، برافو عليك ⭐');
    else if (level !== previousProgress.current.level) setCelebration(`الله ينور يا هندسة! مستواك التدريبي ارتفع إلى ${level} 🦅 كمل بنفس العزيمة!`);
    previousProgress.current = { level, badges };
  }, [data]);
  useEffect(() => {
    if (!showWelcome) return;
    const timeout = setTimeout(() => setShowWelcome(false), 7000);
    return () => clearTimeout(timeout);
  }, [showWelcome]);

  const mutate = (fn: (draft: AppData) => void) => {
    setData((previous) => {
      const next: AppData = JSON.parse(JSON.stringify(previous));
      fn(next);
      return next;
    });
  };

  const doneCount = useMemo(() => Object.keys(data.doneLessons).filter((key) => key.startsWith('English::')).length, [data.doneLessons]);
  const totalLessons = ENGLISH_TENSES.length + 1;

  if (step === 'profile') {
    return (
      <ProfileSetup
        subTrack="علمي رياضة"
        onDone={(name, avatar) => {
          setData((current) => ({ ...current, profile: { name, avatar, track: 'علمي', subTrack: 'علمي رياضة', createdAt: Date.now() } }));
          setTab('subjects');
          setShowWelcome(true);
          setStep('app');
        }}
      />
    );
  }

  const profile = data.profile;
  if (!profile) return null;

  return (
    <div className="min-h-screen bg-night-950 text-ink-strong">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-brand-500/5 blur-3xl" />
        <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-cyan-glow/5 blur-3xl" />
      </div>

      <header className="sticky top-0 z-40 border-b border-night-700/60 bg-night-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/15"><GraduationCap className="h-5 w-5 text-brand-300" /></div>
            <div><h1 className="font-display text-base font-bold leading-tight">مصطفى الجوكر 🦅</h1><p className="text-[11px] leading-tight text-ink-soft">علمي رياضة · دفعة 2027</p></div>
          </div>
          <div className="order-3 flex w-full items-center gap-2 rounded-xl border border-brand-400/20 bg-brand-500/10 px-3 py-2 text-xs font-bold text-brand-300 sm:order-none sm:mx-auto sm:w-auto">
            <span className="relative flex"><BellRing className="h-4 w-4" /><span className="absolute -left-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-brand-300" /></span>
            <span>سيتم إضافة المواد الأخرى قريباً 🚀</span>
          </div>
          <span className="mr-auto rounded-full border border-night-700 bg-night-800/80 px-3 py-1.5 text-xs text-ink-muted sm:mr-0">{profile.name}</span>
        </div>
      </header>

      {showWelcome && (
        <div className="fixed left-1/2 top-24 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 animate-pop-in" role="status">
          <div className="glass-card flex items-center gap-3 border-brand-400/35 p-4 shadow-2xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15"><Sparkles className="h-5 w-5 text-brand-300" /></div>
            <p className="flex-1 text-sm font-bold leading-7">أهلًا بك يا {profile.name}، يا بطل 2027.. جاهز للتركيز؟ 🦅</p>
            <button onClick={() => setShowWelcome(false)} className="btn-ghost h-8 w-8 p-0" aria-label="إغلاق الترحيب"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      <main className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row">
        <Sidebar
          profile={profile}
          stats={data.stats}
          tab={tab}
          onTab={setTab}
          ideaCount={data.ideas.length}
          onDonate={() => setDonate(true)}
          onLogout={() => {
            if (user) { void supabase.auth.signOut(); return; }
            if (confirm('سيتم حذف بياناتك المحفوظة على هذا الجهاز. متأكد؟')) {
              localStorage.removeItem('thanaweya_v1');
              setData(defaultData());
              setShowWelcome(false);
              setStep('profile');
            }
          }}
        />

        <section className="min-w-0 flex-1">
          {tab === 'profile' && <><ProfileTab profile={profile} stats={data.stats} doneCount={doneCount} totalLessons={totalLessons} mistakeCount={data.mistakes.filter((mistake) => !mistake.resolved).length} /><section className="mt-6 border-t border-night-700 py-5"><h3 className="font-bold mb-3">{user ? 'حسابك متصل ✓' : 'اربط تقدمك بحسابك'}</h3>{user ? <Button variant="outline" className="btn-ghost h-auto" onClick={() => supabase.auth.signOut()}>تسجيل الخروج من الحساب</Button> : <AccountButtons />}</section></>}
          {tab === 'subjects' && <EnglishTab data={data} mutate={mutate} />}
          {tab === 'mistakes' && (
            <MistakesTab
              mistakes={data.mistakes}
              onAnswer={(correct) => mutate((draft) => recordAnswer(draft, correct))}
              onResolve={(id) => mutate((draft) => { const mistake = draft.mistakes.find((item) => item.id === id); if (mistake) mistake.resolved = true; })}
              onRetryWrong={(id, chosenIndex) => mutate((draft) => {
                const mistake = draft.mistakes.find((item) => item.id === id);
                if (mistake?.options?.[chosenIndex]) {
                  mistake.chosenIndex = chosenIndex;
                  mistake.chosen = mistake.options[chosenIndex];
                  mistake.date = Date.now();
                  mistake.resolved = false;
                }
              })}
              onDelete={(id) => mutate((draft) => { draft.mistakes = draft.mistakes.filter((item) => item.id !== id); })}
              onClearAll={() => { if (confirm('سيتم حذف كل الأخطاء المحفوظة. متأكد؟')) mutate((draft) => { draft.mistakes = []; }); }}
            />
          )}
          {tab === 'ideas' && <IdeasTab ideas={data.ideas} onMaster={(id) => mutate((draft) => masterIdea(draft, id))} />}
          {tab === 'achievements' && <AchievementsTab data={data} />}
          <div hidden={tab !== 'timer'}><TimerTab onSessionMinutes={(minutes) => mutate((draft) => recordStudy(draft, minutes))} /></div>
        </section>
      </main>

      {donate && <DonateModal onClose={() => setDonate(false)} />}
      {celebration && <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-950/90 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="تهنئة بإنجازك"><div className="glass-card max-w-lg p-8 text-center motion-safe:animate-pop-in"><div className="text-6xl mb-5" aria-hidden="true">🏆</div><h2 className="font-display text-2xl font-bold text-brand-300">إنجاز يليق ببطل!</h2><p className="mt-5 font-bold leading-9">{celebration}</p><Button autoFocus className="btn-primary h-auto mt-6" onClick={() => setCelebration('')}>نكمل يا بطل 🦅</Button></div></div>}
    </div>
  );
}
