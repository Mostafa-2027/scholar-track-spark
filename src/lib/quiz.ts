// @ts-nocheck -- imported from Bolt; written without strict index checks
import type { SubTrack, WrongEntry } from './types';
import { MATH_UNITS } from './types';

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
  idea?: string;
  optionFeedback?: string[];
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const splitSentences = (text: string): string[] =>
  text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.؟!،؛])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

// Split a sentence into two segments around a comma, avoiding numbers at edges.
function splitIntoTwo(sentence: string): [string, string] | null {
  const parts = sentence.split(/،\s*/);
  if (parts.length >= 2) {
    const first = parts[0].trim();
    const second = parts.slice(1).join('، ').trim();
    if (first.length >= 6 && second.length >= 6) {
      const numEdge = (s: string) => /\d/.test(s[0]) || /\d/.test(s[s.length - 1]);
      if (!numEdge(first) && !numEdge(second)) return [first, second];
    }
  }
  const words = sentence.split(' ');
  if (words.length >= 6) {
    const mid = Math.floor(words.length / 2);
    const first = words.slice(0, mid).join(' ');
    const second = words.slice(mid).join(' ');
    if (!/\d/.test(first[first.length - 1]) && !/\d/.test(second[0])) return [first, second];
  }
  return null;
}

function sentenceToQuestion(sentence: string, subject: string): QuizQuestion | null {
  const pair = splitIntoTwo(sentence);
  if (!pair) return null;
  const [a, b] = pair;
  const showSecond = Math.random() < 0.5;
  const stem = showSecond ? a : b;
  const answer = showSecond ? b : a;

  const options: string[] = [answer];
  const others: string[] = [];
  for (const w of KEYWORDS) {
    if (!answer.includes(w)) others.push(w);
  }
  while (others.length < 3) {
    const f = FILLERS[Math.floor(Math.random() * FILLERS.length)];
    if (!others.includes(f)) others.push(f);
  }
  shuffle(others).slice(0, 3).forEach((o) => options.push(o));

  return {
    q: `في ضوء منهج ${subject}: أكمل «${stem}»`,
    options: shuffle(options),
    answer: options.indexOf(answer),
    why: `العبارة كاملة: «${a}، ${b}». ركّز على العلاقة بين جزأي الجملة في النص.`,
  };
}

const KEYWORDS = [
  'الطاقة الحركية',
  'قانون أوم',
  'المتوازيات',
  'الجذور',
  'التفاضل',
  'التكامل',
  'الاشتقاق',
  'النسبة',
  'التسلسل',
  'المتجهات',
  'الكتلة',
  'الجاذبية',
  'التأين',
  'التفاعل',
  'المولات',
  'الحمض',
  'القاعدة',
  'الخلية',
  'البروتين',
  'الحمض النووي',
  'التنفس',
  'التمثيل الضوئي',
  'الصخور',
  'الزلازل',
  'المعادن',
  'الحضارة',
  'الثورة',
  'المعاهدة',
  'المناخ',
  'السكان',
  'التصحر',
  'الوسيط',
  'المنوال',
  'الانحراف المعياري',
  'الاحتمال',
  'النثر',
  'الشعر',
  'التشبيه',
  'الاستعارة',
  'النحو',
  'الإعراب',
  'البلاغة',
  'الزمن الماضي',
  'المضارع',
  'المبني للمجهول',
];

const FILLERS = [
  'قيمة تعتمد على المعطيات السابقة',
  'العلاقة العكسية بين الطرفين',
  'حالة الاتزان عند الدرجة المذكورة',
  'النتيجة المباشرة للقانون المستخدم',
  'الحالة التي يتوقف فيها المعدل ثابتًا',
  'الشرط الأساسي لتحقق الظاهرة',
];

const GUIDED: Record<string, QuizQuestion[]> = {
  'الفيزياء': [
    {
      q: 'وحدة قياس المقاومة الكهربائية في النظام الدولي هي:',
      options: ['الأوم', 'الأمبير', 'الفولت', 'الواط'],
      answer: 0,
      why: 'المقاومة تقاس بالأوم (Ω) نسبة إلى العالم جورج أوم صاحب قانون أوم: V = IR.',
    },
    {
      q: 'الطاقة الحركية لجسم متحرك تعطى بالعلاقة:',
      options: ['½ ك ع²', 'ك ع', 'ك ع²', '½ ك ع'],
      answer: 0,
      why: 'الطاقة الحركية = نصف الكتلة مضروبة في مربع السرعة: K.E = ½ m v².',
    },
    {
      q: 'عند مضاعفة سرعة جسم متحرك، تنقص طاقته الحركية إلى:',
      options: ['تتضاعف 4 مرات', 'تتضاعف مرتين', 'لا تتغير', 'تنقص للنصف'],
      answer: 0,
      why: 'الطاقة الحركية تتناسب مع مربع السرعة، لذلك مضاعفة السرعة تجعلها 4 أضعاف.',
    },
  ],
  'الرياضيات': [
    {
      q: 'إذا كان ∆ABC فيه زاويتان قائمتان فيتكامل الثالثة إلى:',
      options: ['صفر درجة', '90 درجة', '180 درجة', '270 درجة'],
      answer: 0,
      why: 'مجموع زوايا المثلث 180°، فإذا كانت زاويتان 180° فلا يوجد مثلث أصلًا — لذلك الزاوية الثالثة تُكمل الباقي إلى الصفر.',
    },
    {
      q: 'مشتقة الدالة الثابتة f(x) = 5 هي:',
      options: ['صفر', '5', '1', 'غير معرفة'],
      answer: 0,
      why: 'مشتقة الدالة الثابتة دائمًا صفر لأن معدل تغيرها صفر.',
    },
    {
      q: 'المتجهان اللذان لهما نفس القدر والاتجاه يسميان:',
      options: ['متجهين متساويين', 'متجهين متعامدين', 'متجهين متوازيين فقط', 'متجهين متعاكسين'],
      answer: 0,
      why: 'تساوي المتجهين يعني تساوي القدر وتطابق الاتجاه معًا.',
    },
  ],
  'الأحياء': [
    {
      q: 'العضية المسؤولة عن إنتاج الطاقة (ATP) في الخلية هي:',
      options: ['الميتوكندريا', 'النواة', 'الرايبوسوم', 'الجسم الجولجي'],
      answer: 0,
      why: 'الميتوكندريا تُسمى بيت الطاقة في الخلية لأنها تنتج ATP عبر التنفس الخلوي.',
    },
    {
      q: 'الحمض النووي الذي ينقل رسالة التشفير من النواة إلى الرايبوسوم هو:',
      options: ['mRNA', 'tRNA', 'DNA', 'rRNA'],
      answer: 0,
      why: 'الرنا الرسول mRNA ينقل الشفرة من الـDNA في النواة إلى الرايبوسوم لبناء البروتين.',
    },
  ],
  'اللغة العربية': [
    {
      q: 'إعراب كلمة «الطالبُ» في: جاء الطالبُ:',
      options: ['فاعل مرفوع', 'مفعول به منصوب', 'مبتدأ مرفوع', 'خبر مرفوع'],
      answer: 0,
      why: 'الفاعل مرفوع دائمًا، وهو هنا «الطالبُ» لأنه قام بفعل الجاء.',
    },
    {
      q: '«استعارة» في البلاغة تعني:',
      options: ['تشبيه بلفظ أحد طرفيه', 'المبالغة في الوصف', 'تشابه أسماء الأشياء', 'تكرار اللفظ للفائدة'],
      answer: 0,
      why: 'الاستعارة تشبيه بليّ حُذف أحد طرفيه (المشبه أو المشبه به).',
    },
  ],
};

const GENERIC: QuizQuestion[] = [
  {
    q: 'أي العبارات التالية تعبّر عن علاقة السبب والنتيجة في المنهج؟',
    options: ['لكل فعل رد فعل', 'الظواهر منفصلة تمامًا', 'لا توجد قواعد عامة', 'المصادفة تحكم الطبيعة'],
    answer: 0,
    why: 'مبدأ السببية أساس المنهج العلمي: كل نتيجة لها سبب محدد يمكن دراسته.',
  },
  {
    q: 'عند مراجعة أي درس، ما الخطوة الأفضل بعد القراءة الأولى؟',
    options: ['تلخيص المعلومة بكلماتك', 'حفظ النص حرفيًا', 'تجاهل الأمثلة', 'الانتقال للدرس التالي فورًا'],
    answer: 0,
    why: 'التلخيص بكلماتك الخاصة يثبّت الفهم ويكشف نقاط الضعف مبكرًا.',
  },
];

export function generateQuiz(subject: string, lesson: string, _subTrack: SubTrack, raw: string): QuizQuestion[] {
  const pool: QuizQuestion[] = [];

  if (subject === 'الرياضيات' && MATH_UNITS.includes(lesson)) {
    const guided = GUIDED['الرياضيات'];
    if (lesson === 'استاتيكا') {
      pool.push({ ...guided[2], q: 'في الاستاتيكا، المتجهان اللذان لهما نفس القدر والاتجاه يسميان:' });
    } else if (lesson === 'فراغية') {
      pool.push(guided[2]);
    } else if (lesson === 'ديناميكا') {
      pool.push({ ...guided[1], q: 'في الديناميكا، جسم سرعته ثابتة فتساوي مشتقة موقعه:' });
    } else {
      pool.push(guided[1]);
    }
  } else if (GUIDED[subject]) {
    pool.push(...GUIDED[subject]);
  }

  const sentences = splitSentences(raw);
  const shuffled = shuffle(sentences);
  for (const s of shuffled) {
    if (pool.length >= 12) break;
    const q = sentenceToQuestion(s, subject);
    if (q) pool.push(q);
  }

  while (pool.length < 4) pool.push(GENERIC[pool.length % GENERIC.length]);
  return shuffle(pool).slice(0, Math.min(10, Math.max(6, pool.length)));
}

export function buildWrongEntry(
  question: QuizQuestion,
  chosenIdx: number,
  subject: string,
  lesson: string
): Omit<WrongEntry, 'id' | 'date' | 'resolved'> {
  return {
    question: question.q,
    chosen: question.options[chosenIdx] || '—',
    correct: question.options[question.answer],
    why: question.why,
    subject,
    lesson,
    options: [...question.options],
    correctIndex: question.answer,
    chosenIndex: chosenIdx,
    idea: question.idea,
    ...(question.optionFeedback ? { optionFeedback: question.optionFeedback } : {}),
  };
}
