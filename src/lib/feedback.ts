const CORRECT_MESSAGES = [
  'عاش يا وحش الدفعة 🔥',
  'الله ينور يا هندسة، كمل!',
  'إجابة معلمين 🦅',
  'شغل أوائل والله، كمل بنفس التركيز 👏',
  'جامد! كده انت قربت تخلص المنهج 🚀',
];

const WRONG_MESSAGES = [
  'ولا يهمك، الغلطة دلوقتي بتعلمك عشان متغلطش في آخر السنة 💪',
  'طبطبة عليك، الغلطة دي خطوة للإجابة الصح 🤍',
  'مفيش مشكلة يا بطل، ركز في فكرة الحل والجاي أحسن 🌟',
  'عادي، إنت هنا عشان تتعلم. راجع الفكرة وارجع اكسرها 💪',
];

export function getAnswerFeedback(correct: boolean): string {
  const messages = correct ? CORRECT_MESSAGES : WRONG_MESSAGES;
  return messages[Math.floor(Math.random() * messages.length)] ?? messages[0]!;
}
