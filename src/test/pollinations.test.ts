import { describe, expect, it } from 'vitest';
import { parsePollinationsLesson } from '@/lib/pollinations';

function responseWith(count = 7) {
  return JSON.stringify({
    explanation: 'شرح مبسط للدرس مع تريكات الحل السريع.',
    questions: Array.from({ length: count }, (_, index) => ({
      question: `السؤال ${index + 1}: ما مشتقة الدالة الثابتة؟`,
      options: ['صفر', 'واحد', 'اثنان', 'خمسة'],
      correctIndex: 0,
      hint: 'الدالة الثابتة لا تتغير، لذلك معدل تغيرها صفر.',
    })),
  });
}

describe('Pollinations lesson contract', () => {
  it('accepts exactly seven four-option questions and maps their answer indexes and hints', () => {
    const result = parsePollinationsLesson(responseWith());

    expect(result.questions).toHaveLength(7);
    expect(result.questions[0]).toEqual({
      q: 'السؤال 1: ما مشتقة الدالة الثابتة؟',
      options: ['صفر', 'واحد', 'اثنان', 'خمسة'],
      answer: 0,
      why: 'الدالة الثابتة لا تتغير، لذلك معدل تغيرها صفر.',
    });
  });

  it('rejects six questions instead of silently starting an incomplete quiz', () => {
    expect(() => parsePollinationsLesson(responseWith(6))).toThrow('7 أسئلة');
  });

  it('rejects any text outside the JSON object', () => {
    expect(() => parsePollinationsLesson(`تفضل الرد\n${responseWith()}`)).toThrow('صيغة غير صحيحة');
  });

  it('rejects a correctIndex outside 0 to 3', () => {
    const value = JSON.parse(responseWith()) as { questions: Array<{ correctIndex: number }> };
    value.questions[0]!.correctIndex = 4;
    expect(() => parsePollinationsLesson(JSON.stringify(value))).toThrow('من 0 إلى 3');
  });
});
