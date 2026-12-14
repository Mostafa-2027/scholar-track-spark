export interface TenseLesson {
  id: string;
  name: string;
  arabicName: string;
  summary: string;
  form: string;
  keywords: string[];
  tricks: string[];
  example: string;
}

export const ENGLISH_TENSES: TenseLesson[] = [
  {
    id: 'present-simple',
    name: 'Present Simple',
    arabicName: 'المضارع البسيط',
    summary: 'بنستخدمه للحقائق الثابتة، والعادات، والروتين، والجداول الرسمية. الفعل بيكون في صورته الأساسية، وبنضيف s أو es مع He / She / It.',
    form: 'Subject + base verb (+ s/es with he/she/it)\nNegative: don’t / doesn’t + base verb\nQuestion: Do / Does + subject + base verb?',
    keywords: ['always', 'usually', 'often', 'sometimes', 'never', 'every day', 'on Fridays'],
    tricks: ['بعد does أو doesn’t الفعل يرجع للمصدر من غير s.', 'لو الجملة حقيقة علمية، متدورش على كلمة دالة؛ استخدم المضارع البسيط مباشرة.', 'مع الجداول الرسمية مثل مواعيد القطارات بنستخدمه حتى لو المعنى مستقبل.'],
    example: 'She plays tennis every Friday. / Water boils at 100°C.',
  },
  {
    id: 'present-continuous',
    name: 'Present Continuous',
    arabicName: 'المضارع المستمر',
    summary: 'بيصف حدث شغال دلوقتي، أو تغيير مؤقت، أو ترتيب مستقبلي متفق عليه. لازم فعل مساعد من am / is / are قبل الفعل المضاف له ing.',
    form: 'Subject + am/is/are + verb-ing\nNegative: am/is/are + not + verb-ing\nQuestion: Am/Is/Are + subject + verb-ing?',
    keywords: ['now', 'right now', 'at the moment', 'currently', 'Look!', 'Listen!', 'tonight'],
    tricks: ['أفعال الحالة مثل know وlike وwant عادة لا تستخدم في المستمر.', 'لو مفيش am/is/are قبل ing، راجع تكوين الجملة.', 'مع tonight أو tomorrow ممكن يدل على ترتيب مستقبلي مؤكد.'],
    example: 'I am studying for my exams at the moment. / We are meeting our teacher tomorrow.',
  },
  {
    id: 'present-perfect',
    name: 'Present Perfect',
    arabicName: 'المضارع التام',
    summary: 'بيربط الماضي بالحاضر: خبرة حصلت قبل كده، أو حدث لسه مؤثر دلوقتي، أو مدة بدأت في الماضي ومستمرة. ممنوع نستخدمه مع وقت ماضي محدد ومنتهي.',
    form: 'Subject + have/has + past participle (V3)\nNegative: haven’t / hasn’t + V3\nQuestion: Have/Has + subject + V3?',
    keywords: ['just', 'already', 'yet', 'ever', 'never', 'recently', 'since', 'for', 'so far'],
    tricks: ['since + بداية المدة، أما for + طول المدة.', 'yet غالبًا في النفي والسؤال، وalready غالبًا في الإثبات.', 'مع yesterday أو in 2020 استخدم Past Simple مش Present Perfect.'],
    example: 'I have just finished my homework. / She has lived here since 2022.',
  },
  {
    id: 'past-simple',
    name: 'Past Simple',
    arabicName: 'الماضي البسيط',
    summary: 'بنستخدمه لحدث بدأ وانتهى في الماضي، غالبًا مع وقت محدد. الأفعال المنتظمة تاخذ ed، والأفعال الشاذة لها تصريف ثانٍ لازم نحفظه.',
    form: 'Subject + V2\nNegative: didn’t + base verb\nQuestion: Did + subject + base verb?',
    keywords: ['yesterday', 'ago', 'last week', 'in 2020', 'once', 'then'],
    tricks: ['بعد did أو didn’t استخدم المصدر، مش V2.', 'وجود ago أو yesterday بيرشح الماضي البسيط بقوة.', 'في السرد، الحدث الأساسي المنتهي يكون Past Simple.'],
    example: 'They visited Alexandria last summer. / Did you watch the match yesterday?',
  },
  {
    id: 'past-continuous',
    name: 'Past Continuous',
    arabicName: 'الماضي المستمر',
    summary: 'بيصف حدث كان مستمرًا في وقت معين في الماضي، أو خلفية لحدث قصير قطعه. بنستخدم was مع I/He/She/It وwere مع You/We/They.',
    form: 'Subject + was/were + verb-ing\nNegative: was/were + not + verb-ing\nQuestion: Was/Were + subject + verb-ing?',
    keywords: ['while', 'at this time yesterday', 'at 8 pm yesterday', 'as', 'when'],
    tricks: ['غالبًا: while + Past Continuous، وwhen + Past Simple.', 'لو حدثين مستمرين في نفس الوقت، الاتنين ممكن يكونوا Past Continuous.', 'متستخدمش was مع They أو were مع He.'],
    example: 'While I was studying, my phone rang. / They were playing at 6 pm.',
  },
  {
    id: 'past-perfect',
    name: 'Past Perfect',
    arabicName: 'الماضي التام',
    summary: 'بيحدد الحدث الأسبق بين حدثين في الماضي. الحدث الأول يكون had + V3، والحدث اللاحق غالبًا Past Simple.',
    form: 'Subject + had + past participle (V3)\nNegative: had not + V3\nQuestion: Had + subject + V3?',
    keywords: ['before', 'after', 'by the time', 'already', 'just', 'never'],
    tricks: ['اسأل نفسك: مين حصل الأول؟ اللي حصل الأول Past Perfect.', 'بعد had دايمًا V3 مهما كان الفاعل.', 'مع by the time، حدد الحدث الأسبق ولا تعتمد على ترتيب الجملة.'],
    example: 'By the time we arrived, the train had left.',
  },
  {
    id: 'future-simple',
    name: 'Future Simple',
    arabicName: 'المستقبل البسيط',
    summary: 'بنستخدم will للقرارات اللحظية، والتوقعات، والوعود والعروض. بعد will يأتي الفعل في المصدر من غير to أو أي إضافة.',
    form: 'Subject + will + base verb\nNegative: will not / won’t + base verb\nQuestion: Will + subject + base verb?',
    keywords: ['I think', 'probably', 'perhaps', 'tomorrow', 'soon', 'in the future'],
    tricks: ['بعد will مصدر دائمًا: will go مش will goes.', 'I think وprobably غالبًا مع will للتوقع.', 'القرار لحظة الكلام = will، أما خطة سابقة = going to.'],
    example: 'I think our team will win. / I’ll help you with that question.',
  },
  {
    id: 'future-forms',
    name: 'Future forms',
    arabicName: 'صور التعبير عن المستقبل',
    summary: 'المستقبل مش will بس: going to للخطة أو الدليل الحالي، والمضارع المستمر للترتيب المتفق عليه، والمضارع البسيط للجداول الرسمية.',
    form: 'Plans/evidence: am/is/are + going to + base verb\nArrangements: am/is/are + verb-ing\nTimetables: Present Simple',
    keywords: ['going to', 'tonight', 'tomorrow', 'next week', 'Look at those clouds!', 'the train leaves'],
    tricks: ['خطة نويتها قبل الكلام = going to.', 'دليل تشوفه دلوقتي مثل سحب سوداء = going to.', 'موعد رسمي ثابت = Present Simple، وترتيب شخصي مؤكد = Present Continuous.'],
    example: 'We are going to revise tonight. / The exam starts at nine tomorrow.',
  },
];
