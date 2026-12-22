export type Track = "علمي" | "أدبي";
export type SubTrack = "علمي علوم" | "علمي رياضة" | "أدبي";

export interface Profile {
  name: string;
  avatar: string; // emoji or dataURL image
  track: Track;
  subTrack: SubTrack;
  createdAt: number;
}

export interface StoredQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface SubjectData {
  lessons: Record<string, { summary: string; points: string[]; raw: string }>;
  quizzes: Record<string, StoredQuestion[]>;
}

export interface WrongEntry {
  id: string;
  question: string;
  chosen: string;
  correct: string;
  why: string;
  subject: string;
  lesson: string;
  date: number;
  resolved: boolean;
  // Present on AI-generated questions so the same question can be solved again.
  options?: string[];
  correctIndex?: number;
  chosenIndex?: number;
  idea?: string;
  optionFeedback?: string[];
}

export interface Stats {
  studyMinutes: number;
  lessonsDone: number;
  quizScores: number[]; // percentages
  daily?: Record<string, DailyProgress>;
}

export interface DailyProgress {
  studyMinutes: number;
  attempts: number;
  correct: number;
  lessons: number;
  ideas: number;
  level: string;
}

export interface IdeaEntry {
  id: string;
  subject: string;
  lesson: string;
  idea: string;
  sourceQuestion: string;
  date: number;
  mastered?: boolean;
  masteredAt?: number;
}

export interface TaskEntry {
  id: string;
  text: string;
  createdAt: number;
  dayKey: string;
  done: boolean;
  doneAt?: number;
  carried?: boolean;
}

export interface WeekRecord {
  weekKey: string;
  totalTasks: number;
  doneFromCarry: number;
  carriedIds: string[];
}

export interface BreakQuota {
  dayKey: string;
  quranMinutes: number;
  sportMinutes: number;
  funMinutes: number;
}

export interface FavoriteCard {
  id: string;
  text: string;
  category: string;
  at: number;
}

export interface AppData {
  accountPreferences?: {
    goalPeriod: "daily" | "weekly";
    goalMinutes: number;
    studyGoal: string;
    focus: string;
    studyMinutes: number;
    restMinutes: number;
    activeSubjects: string[];
    readingMode: boolean;
  };
  profile: Profile | null;
  subjects: Record<string, SubjectData>;
  mistakes: WrongEntry[];
  ideas: IdeaEntry[];
  stats: Stats;
  doneLessons: Record<string, boolean>;
  tasks?: TaskEntry[];
  weeks?: Record<string, WeekRecord>;
  breakQuota?: BreakQuota;
  favoriteCards?: FavoriteCard[];
  usedCardIds?: string[];
  dhikr?: { dayKey: string; istighfar: number; salah: number; points: number };
  humanScore?: number;
  lastActive?: number;
  prayerDone?: { dayKey: string; times: string[] };
}

export const SUBJECTS: Record<SubTrack, string[]> = {
  "علمي رياضة": [
    "الرياضيات",
    "الفيزياء",
    "الكيمياء",
    "اللغة العربية",
    "اللغة الإنجليزية",
    "اللغة الفرنسية",
  ],
  "علمي علوم": [
    "الأحياء",
    "الجيولوجيا",
    "الفيزياء",
    "الكيمياء",
    "اللغة العربية",
    "اللغة الإنجليزية",
    "اللغة الفرنسية",
  ],
  أدبي: ["التاريخ", "الجغرافيا", "الإحصاء", "اللغة العربية", "اللغة الإنجليزية", "اللغة الفرنسية"],
};

export const MATH_UNITS = ["استاتيكا", "فراغية", "ديناميكا", "تفاضل وتكامل"];
