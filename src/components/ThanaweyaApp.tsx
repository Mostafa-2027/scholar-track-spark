import { useEffect, useMemo, useState } from 'react';
import type { AppData, SubTrack } from '@/lib/types';
import { SUBJECTS } from '@/lib/types';
import { loadData, saveData, defaultData } from '@/lib/storage';
import ProfileSetup from '@/components/ProfileSetup';
import TrackSelect from '@/components/TrackSelect';
import Sidebar from '@/components/Sidebar';
import ProfileTab from '@/components/ProfileTab';
import LessonsTab from '@/components/LessonsTab';
import MistakesTab from '@/components/MistakesTab';
import TimerTab from '@/components/TimerTab';
import DonateModal from '@/components/DonateModal';
import { GraduationCap } from 'lucide-react';

type Step = 'profile' | 'track' | 'app';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [tab, setTab] = useState<'profile' | 'lessons' | 'mistakes' | 'timer'>('profile');
  const [donate, setDonate] = useState(false);
  const [step, setStep] = useState<Step>(() => {
    const d = loadData();
    if (d.profile) return 'app';
    return 'profile';
  });

  useEffect(() => {
    saveData(data);
  }, [data]);

  const mutate = (fn: (d: AppData) => void) => {
    setData((prev) => {
      const next: AppData = JSON.parse(JSON.stringify(prev));
      fn(next);
      return next;
    });
  };

  const totalLessons = useMemo(() => {
    if (!data.profile) return 0;
    const subs = SUBJECTS[data.profile.subTrack];
    return subs.reduce((acc, s) => acc + (s === 'الرياضيات' ? 4 : 1), 0);
  }, [data.profile]);

  const doneCount = useMemo(
    () => Object.keys(data.doneLessons).length,
    [data]
  );

  if (step === 'profile') {
    return (
      <ProfileSetup
        subTrack="علمي علوم"
        onDone={(name, avatar) => {
          setStep('track');
          setData((d) => ({ ...d, profile: { name, avatar, track: 'علمي', subTrack: 'علمي علوم', createdAt: Date.now() } }));
        }}
      />
    );
  }

  if (step === 'track') {
    return (
      <TrackSelect
        onDone={(track, subTrack) => {
          mutate((d) => {
            if (d.profile) {
              d.profile.track = track;
              d.profile.subTrack = subTrack;
            }
          });
          setStep('app');
        }}
      />
    );
  }

  const profile = data.profile;
  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-night-950 via-night-900 to-night-950">
      <header className="sticky top-0 z-40 border-b border-night-700/60 bg-night-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-black text-lg leading-tight">ثانوية</h1>
            <p className="text-[11px] text-slate-400 leading-tight">رفيق الثالث الثانوي الذكي</p>
          </div>
          <span className="mr-auto text-xs text-slate-500 bg-night-800/80 border border-night-700 rounded-full px-3 py-1">
            {profile.name} · {profile.subTrack}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <Sidebar
          profile={profile}
          stats={data.stats}
          tab={tab}
          onTab={setTab}
          onDonate={() => setDonate(true)}
          onLogout={() => {
            if (confirm('سيتم حذف بياناتك المحفوظة على هذا الجهاز. متأكد؟')) {
              localStorage.removeItem('thanaweya_v1');
              setData(defaultData());
              setStep('profile');
            }
          }}
        />

        <section className="flex-1 min-w-0">
          {tab === 'profile' && (
            <ProfileTab
              profile={profile}
              stats={data.stats}
              doneCount={doneCount}
              totalLessons={totalLessons}
              mistakeCount={data.mistakes.filter((m) => !m.resolved).length}
            />
          )}
          {tab === 'lessons' && <LessonsTab subTrack={profile.subTrack as SubTrack} data={data} mutate={mutate} />}
          {tab === 'mistakes' && (
            <MistakesTab
              mistakes={data.mistakes}
              onResolve={(id) =>
                mutate((d) => {
                  const m = d.mistakes.find((x) => x.id === id);
                  if (m) m.resolved = true;
                })
              }
              onRetryWrong={(id, chosenIndex) =>
                mutate((d) => {
                  const mistake = d.mistakes.find((x) => x.id === id);
                  if (mistake?.options?.[chosenIndex]) {
                    mistake.chosenIndex = chosenIndex;
                    mistake.chosen = mistake.options[chosenIndex];
                    mistake.date = Date.now();
                    mistake.resolved = false;
                  }
                })
              }
              onDelete={(id) => mutate((d) => { d.mistakes = d.mistakes.filter((x) => x.id !== id); })}
              onClearAll={() => {
                if (confirm('سيتم حذف كل الأخطاء المحفوظة. متأكد؟')) mutate((d) => { d.mistakes = []; });
              }}
            />
          )}
          {tab === 'timer' && (
            <TimerTab
              onSessionMinutes={(mins) =>
                mutate((d) => {
                  d.stats.studyMinutes += mins;
                })
              }
            />
          )}
        </section>
      </main>

      {donate && <DonateModal onClose={() => setDonate(false)} />}
    </div>
  );
}
