import { describe, expect, it } from 'vitest';
import { ENGLISH_TENSES } from '@/lib/english';

describe('Fixed English tense lessons', () => {
  it('includes the requested core tenses and future forms', () => {
    const names = ENGLISH_TENSES.map((tense) => tense.name);
    expect(names).toEqual(expect.arrayContaining(['Present Simple', 'Past Simple', 'Present Perfect', 'Past Perfect', 'Future forms']));
  });

  it('provides a form, signal words, tricks, and an example for every tense', () => {
    for (const tense of ENGLISH_TENSES) {
      expect(tense.form.length).toBeGreaterThan(10);
      expect(tense.keywords.length).toBeGreaterThan(2);
      expect(tense.tricks.length).toBeGreaterThan(1);
      expect(tense.example.length).toBeGreaterThan(10);
    }
  });
});
