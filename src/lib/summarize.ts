import { MATH_UNITS } from './types';

export interface Summary {
  title: string;
  intro: string;
  points: string[];
}

const GENERIC_POINTS = [
  'اقرأ الملخص بتركيز، ثم أعد صياغة كل نقطة بكلماتك — هذا أسرع طريق للحفظ.',
  'اربط كل نقطة بمثال من الدرس الأصلي حتى لا تنفصل المعلومة عن سياقها.',
  'حوّل النقاط إلى خريطة ذهنية صغيرة على ورقة واحدة قبل الاختبار.',
  'راجع الملخص بعد 24 ساعة مرة واحدة؛ التكرار المتباعد يرفع التثبيت بشكل كبير.',
];

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function splitSentences(text: string): string[] {
  const flat = text.replace(/\s+/g, ' ');
  return flat
    .split(/(?<=[.؟!؛])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function summarize(subject: string, lesson: string, raw: string): Summary {
  const paragraphs = splitParagraphs(raw);
  const sentences = splitSentences(raw);

  // Score sentences: position + keyword density + length
  const keywords = KEYWORDS.filter((k) => raw.includes(k));
  const scored = sentences.map((s, i) => {
    let score = 0;
    if (i < 3) score += 2; // definitions usually come early
    if (s.length > 40 && s.length < 260) score += 1;
    for (const k of keywords) if (s.includes(k)) score += 2;
    if (/[=تساوي يساوي يعرف تعريف قانون العلاقة]/.test(s)) score += 2;
    return { s, score, i };
  });

  const top = [...scored].sort((a, b) => b.score - a.score).slice(0, 6);
  const picked = [...top].sort((a, b) => a.i - b.i);

  const points = picked.map(({ s }) => s.replace(/^[-–—•]\s*/, ''));

  const lessonLabel =
    subject === 'الرياضيات' && MATH_UNITS.includes(lesson) ? `${lesson} (منهج الرياضيات)` : lesson;

  const intro =
    paragraphs.length > 1
      ? `هذا ملخص ذكي لدرس «${lessonLabel}» في مادة ${subject}، أُعدّ من ${paragraphs.length} مقطعًا و${sentences.length} جملة من النص الذي أدخلته.`
      : `هذا ملخص ذكي لدرس «${lessonLabel}» في مادة ${subject}، مستخرج من النص الذي أدخلته.`;

  const finalPoints = points.length >= 3 ? points : [...points, ...GENERIC_POINTS].slice(0, Math.max(3, points.length + 2));

  return { title: lessonLabel, intro, points: finalPoints.slice(0, 8) };
}

const KEYWORDS = [
  'الطاقة', 'القانون', 'المعادلة', 'التعريف', 'الدالة', 'المتجه', 'الزاوية', 'القوة',
  'الخلية', 'البروتين', 'الحمض', 'التأين', 'المول', 'التفاعل', 'الصخر', 'المعدن',
  'الحضارة', 'الثورة', 'المعاهدة', 'المناخ', 'السكان', 'المنوال', 'الوسيط', 'الانحراف',
  'النحو', 'البلاغة', 'الاستعارة', 'الإعراب', 'الشعر', 'النثر',
];
