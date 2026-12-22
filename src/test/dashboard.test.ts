import { describe, expect, it } from 'vitest';
import { dashboardSummary, defaultPreferences, parseBackup } from '@/lib/dashboard';
import { defaultData } from '@/lib/storage';
import { recordStudy } from '@/lib/progress';

describe('account dashboard rules', () => {
  const now = new Date(2026, 11, 22, 12);
  it('daily goal automatically uses today only and caps progress at 100', () => {
    const data = defaultData();
    data.accountPreferences = { ...defaultPreferences(), goalMinutes: 60 };
    data.stats.daily = { '2026-12-22': { studyMinutes: 90, attempts: 0, correct: 0, lessons: 0, ideas: 0, level: 'A1' }, '2026-12-21': { studyMinutes: 500, attempts: 0, correct: 0, lessons: 0, ideas: 0, level: 'A1' } };
    expect(dashboardSummary(data, now).goalDone).toBe(90);
    expect(dashboardSummary(data, now).goalPercent).toBe(100);
  });
  it('weekly goal aggregates last seven days but not older data', () => {
    const data = defaultData(); data.accountPreferences = { ...defaultPreferences(), goalPeriod: 'weekly', goalMinutes: 120 };
    const entry = { studyMinutes: 30, attempts: 1, correct: 1, lessons: 1, ideas: 0, level: 'A1' };
    data.stats.daily = { '2026-12-22': entry, '2026-12-16': entry, '2026-12-15': entry };
    expect(dashboardSummary(data, now).goalPercent).toBe(50);
    expect(dashboardSummary(data, now).weekLessons).toBe(2);
  });
  it('streak counts consecutive active days, allowing today to be pending', () => {
    const data = defaultData(); const entry = { studyMinutes: 1, attempts: 0, correct: 0, lessons: 0, ideas: 0, level: 'A1' };
    data.stats.daily = { '2026-12-21': entry, '2026-12-20': entry, '2026-12-18': entry };
    expect(dashboardSummary(data, now).streak).toBe(2);
  });
  it('error health is resolved errors divided by total, not invented for empty bank', () => {
    const data = defaultData(); expect(dashboardSummary(data, now).health).toBeNull();
    const wrong = { id: '1', question: 'q', chosen: 'a', correct: 'b', why: 'why', subject: 'English', lesson: 'Past', date: 1, resolved: false };
    data.mistakes = [wrong, { ...wrong, id: '2', resolved: true }];
    expect(dashboardSummary(data, now).health).toBe(50);
  });
  it('backup round-trip preserves goals and rejects corrupt data before replacement', () => {
    const data = defaultData(); data.accountPreferences = defaultPreferences(); recordStudy(data, 15);
    expect(parseBackup(JSON.stringify(data))).toEqual(data);
    expect(() => parseBackup(JSON.stringify({ ...data, mistakes: 'bad' }))).toThrow();
    expect(() => parseBackup(JSON.stringify({ ...data, accountPreferences: { ...defaultPreferences(), studyMinutes: -1 } }))).toThrow();
  });
});
