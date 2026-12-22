import type { AppData, SubjectData } from './types';

const KEY = 'thanaweya_v1';

export const emptySubject = (): SubjectData => ({ lessons: {}, quizzes: {} });

export const defaultData = (): AppData => ({
  profile: null,
  subjects: {},
  mistakes: [],
  ideas: [],
  doneLessons: {},
  stats: { studyMinutes: 0, lessonsDone: 0, quizScores: [] },
});

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw) as AppData;
    return {
      ...defaultData(),
      ...parsed,
      stats: { ...defaultData().stats, ...(parsed.stats || {}) },
    };
  } catch {
    return defaultData();
  }
}

export function saveData(data: AppData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('storage save failed', e);
    return false;
  }
}
