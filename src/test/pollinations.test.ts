import { describe, expect, it } from 'vitest';
import { parseEnglishExplanation, parseEnglishQuiz, reviewQuestionCount, type QuizCount } from '@/lib/pollinations';

function quizResponse(count: QuizCount) {
  return JSON.stringify({
    questions: Array.from({ length: count }, (_, index) => ({
      question: `Question ${index + 1}: She ___ to school every day.`,
      options: ['go', 'goes', 'going', 'gone'],
      correctIndex: 1,
      explanation: 'الفاعل She مفرد غائب والجملة عادة يومية، لذلك نضيف s للفعل.',
      idea: 'مع He/She/It في Present Simple نضيف s للفعل الأساسي.',
    })),
  });
}

describe('English Pollinations contracts', () => {
  it('parses an explanation from strict JSON only', () => {
    expect(parseEnglishExplanation('{"explanation":"القاعدة دي بتتكوّن من have والتصريف الثالث."}')).toBe('القاعدة دي بتتكوّن من have والتصريف الثالث.');
    expect(() => parseEnglishExplanation('الشرح خارج JSON')).toThrow('صيغة غير صحيحة');
  });

  it.each([5, 10, 15] as QuizCount[])('returns exactly %i questions with explanations and reusable ideas', (count) => {
    const questions = parseEnglishQuiz(quizResponse(count), count);
    expect(questions).toHaveLength(count);
    expect(questions[0]).toEqual({
      q: 'Question 1: She ___ to school every day.',
      options: ['go', 'goes', 'going', 'gone'],
      answer: 1,
      why: 'الفاعل She مفرد غائب والجملة عادة يومية، لذلك نضيف s للفعل.',
      idea: 'مع He/She/It في Present Simple نضيف s للفعل الأساسي.',
    });
  });

  it('rejects an incomplete quiz instead of starting it', () => {
    expect(() => parseEnglishQuiz(quizResponse(5), 10)).toThrow('10 أسئلة');
  });

  it('allocates exactly 40% of a new quiz to previous mistake ideas', () => {
    expect(reviewQuestionCount(5, true)).toBe(2);
    expect(reviewQuestionCount(10, true)).toBe(4);
    expect(reviewQuestionCount(15, true)).toBe(6);
    expect(reviewQuestionCount(15, false)).toBe(0);
  });
});
