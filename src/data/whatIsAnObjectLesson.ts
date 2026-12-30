import { Lesson, QuizQuestion } from '../types';

export interface ObjectQuizItem {
  id: string;
  questionEn: string;
  questionKh: string;
  sentence: string;
  highlightedWord: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; en: string; kh: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanationEn: string;
  explanationKh: string;
}

export interface ObjectFillQuizItem {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  hintEn: string;
  hintKh: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  typeLabel: string;
  explanationEn: string;
  explanationKh: string;
}

export const OBJECT_LESSON_DATA = {
  id: 'lesson-what-is-an-object',
  level: 'beginner' as const,
  titleEn: 'What Is an Object?',
  titleKh: 'តើ Object (កម្មបទ) ជាអ្វី?',
  summaryEn:
    'Understand what an object is, compare nouns vs. objects, and note complements.',
  summaryKh:
    'ស្វែងយល់ពីអត្ថន័យនៃ Object (កម្មបទ) ប្រៀបធៀប Noun និង Object និងសម្គាល់ Complement (C)។',
  objective: {
    titleEn: 'Lesson Objective',
    titleKh: 'គោលបំណងមេរៀន',
    goalEn:
      'Understand what an Object is in an English sentence—how a noun or pronoun receives the action of a verb—and distinguish it clearly from a Subject, Adjective, and Complement.',
    goalKh:
      'យល់ដឹងពីអ្វីទៅជា Object (កម្មបទ) នៅក្នុងប្រយោគភាសាអង់គ្លេស — របៀបដែលនាម ឬសព្វនាមទទួលអំពើពីកិរិយាសព្ទ — និងចេះបែងចែកវាឱ្យច្បាស់ពី Subject (ប្រធាន), Adjective (គុណនាម) និង Complement (បំពេញន័យ)។',
    keyTakeaways: [
      {
        en: 'Identify how an Object fits into the core sentence pattern: Sub + Verb + Object.',
        kh: 'ស្គាល់ទីតាំងរបស់ Object ក្នុងទម្រង់ប្រយោគស្នូល៖ Sub + Verb + Object។',
      },
      {
        en: 'Compare how the same noun changes roles between Subject (before verb) and Object (after verb).',
        kh: 'ប្រៀបធៀបតួនាទីរបស់ Noun ដូចគ្នា រវាង Subject (មុនកិរិយាសព្ទ) និង Object (ក្រោយកិរិយាសព្ទ)។',
      },
      {
        en: 'Avoid confusing Adjectives or Linking-Verb Complements with true Objects.',
        kh: 'ជៀសវាងការច្រឡំ Adjective ឬ Complement ជាមួយកិរិយាសព្ទភ្ជាប់ ថាជា Object។',
      },
    ],
  },
  rules: [
    {
      id: 'rule-1',
      titleEn: '1. An Adjective cannot be an Object',
      titleKh: '១. គុណនាម (Adjective) មិនអាចធ្វើជា Object បានទេ',
      descriptionEn:
        'Adjectives describe nouns (e.g., tall, happy, new). They cannot receive a verb action as a standalone Object.',
      descriptionKh:
        'គុណនាម (ដូចជា tall, happy, new) ប្រើសម្រាប់ពណ៌នានាម មិនអាចធ្វើជា Object ដោយឯកឯងបានទេ។',
    },
    {
      id: 'rule-2',
      titleEn: '2. An Object is always a Noun or Pronoun',
      titleKh: '២. Object តែងតែជានាម (Noun) ឬសព្វនាម (Pronoun)',
      descriptionEn:
        'Only a noun (music, book, Sophea) or an object pronoun (me, you, him, her, it, us, them) can act as the Object.',
      descriptionKh:
        'មានតែនាម (music, book, Sophea) ឬសព្វនាមកម្មបទ (me, you, him, her, it, us, them) ប៉ុណ្ណោះដែលអាចធ្វើជា Object បាន។',
    },
    {
      id: 'rule-3',
      titleEn: '3. Linking Verbs have NO Object',
      titleKh: '៣. កិរិយាសព្ទភ្ជាប់ (Linking Verbs) មិនមាន Object ទេ',
      descriptionEn:
        'Linking verbs (be, become, seem, feel, look) connect the Subject to a Complement (C), never an Object.',
      descriptionKh:
        'កិរិយាសព្ទភ្ជាប់ (ដូចជា be, become, seem, feel, look) ភ្ជាប់ប្រធានទៅនឹង Complement (C) មិនមែន Object ទេ។',
    },
    {
      id: 'rule-4',
      titleEn: '4. Stative Verbs take an Object (No -ing)',
      titleKh: '៤. Stative Verbs មាន Object ប៉ុន្តែមិនប្រើទម្រង់ -ing ទេ',
      descriptionEn:
        'Verbs of state/feeling/thinking (like, know, want, love, hate) take an Object directly and normally do not use -ing.',
      descriptionKh:
        'កិរិយាសព្ទបង្ហាញសភាព ឬអារម្មណ៍ (ដូចជា like, know, want, love, hate) ត្រូវការ Object ផ្ទាល់ ហើយជាទូទៅមិនប្រើ -ing ទេ។',
    },
  ],
  comparisons: [
    {
      id: 'cmp-1',
      sentence: 'I like music.',
      patternEn: 'Subject (Pronoun) + Stative Verb + Object (Noun)',
      patternKh: 'ប្រធាន (សព្វនាម) + កិរិយាសព្ទសភាព + កម្មបទ (នាម)',
      noteEn: '"music" is a Noun acting as the Object after the stative verb "like".',
      noteKh: '«music» គឺជានាមដែលធ្វើជា Object នៅពីក្រោយកិរិយាសព្ទ «like»។',
    },
    {
      id: 'cmp-2',
      sentence: 'She knows him.',
      patternEn: 'Subject (Pronoun) + Stative Verb + Object (Pronoun)',
      patternKh: 'ប្រធាន (សព្វនាម) + កិរិយាសព្ទសភាព + កម្មបទ (សព្វនាម)',
      noteEn: '"him" is an Object Pronoun receiving the verb "knows".',
      noteKh: '«him» គឺជាសព្វនាមកម្មបទ (Object Pronoun) ដែលទទួលកិរិយាសព្ទ «knows»។',
    },
    {
      id: 'cmp-3',
      sentence: 'Book is new. / I read a book.',
      patternEn: 'Same Noun ("book"): Subject vs. Object',
      patternKh: 'នាមដូចគ្នា («book»)៖ តួនាទីជា Subject ទល់នឹង Object',
      noteEn: 'In "The book is new", "book" is the Subject (followed by Linking Verb "is"). In "I read a book", "a book" is the Object.',
      noteKh: 'ក្នុង «The book is new» ពាក្យ «book» ជា Subject (មាន Linking Verb "is")។ ក្នុង «I read a book» ពាក្យ «a book» ជា Object។',
    },
    {
      id: 'cmp-4',
      sentence: 'Sophea is a student. / I see Sophea.',
      patternEn: 'Proper Noun ("Sophea"): Subject vs. Object',
      patternKh: 'នាមអសាធារណៈ («Sophea»)៖ Subject ទល់នឹង Object',
      noteEn: 'In "Sophea is a student", "Sophea" is Subject and "a student" is Complement (C). In "I see Sophea", "Sophea" is Object.',
      noteKh: 'ក្នុង «Sophea is a student» ពាក្យ «Sophea» ជា Subject ហើយ «a student» ជា Complement (C)។ ក្នុង «I see Sophea» ពាក្យ «Sophea» ជា Object។',
    },
  ],
  complementNote: {
    titleEn: 'Note: Complement (C)',
    titleKh: 'សម្គាល់៖ Complement (C) — បំពេញន័យឱ្យប្រធាន',
    subtitleEn: 'Used after Linking Verbs (be, become, seem, look) — NOT an Object:',
    subtitleKh: 'ប្រើនៅពីក្រោយ Linking Verbs (be, become, seem, look) — មិនមែនជា Object ទេ៖',
    items: [
      {
        num: '1.',
        labelEn: 'Adjective',
        labelKh: 'គុណនាម (Adjective)',
        example: 'She is happy.',
        exampleKh: 'នាងសប្បាយចិត្ត។',
      },
      {
        num: '2.',
        labelEn: 'Noun',
        labelKh: 'នាម (Noun)',
        example: 'He is a doctor.',
        exampleKh: 'គាត់ជាវេជ្ជបណ្ឌិត។',
      },
      {
        num: '3.',
        labelEn: 'Place (Prepositional phrase)',
        labelKh: 'ទីកន្លែង (ឃ្លាមានធ្នាក់)',
        example: 'They are at school.',
        exampleKh: 'ពួកគេនៅឯសាលារៀន។',
      },
      {
        num: '4.',
        labelEn: 'Phrase of time / reason',
        labelKh: 'ឃ្លាបង្ហាញពេលវេលា ឬមូលហេតុ',
        example: 'The meeting is at 9 AM.',
        exampleKh: 'កិច្ចប្រជុំនៅម៉ោង ៩ ព្រឹក។',
      },
    ],
  },
  quiz: [
    {
      id: 'obj-q1',
      questionEn: 'Which sentence has an Object?',
      questionKh: 'តើប្រយោគមួយណាដែលមាន Object (កម្មបទ)?',
      sentence: 'Choose the sentence with Sub + Action Verb + Object.',
      highlightedWord: '',
      options: [
        { key: 'A', en: 'She is tall.', kh: 'នាងខ្ពស់។ (Linking Verb + Adjective Complement)' },
        { key: 'B', en: 'She drinks coffee.', kh: 'នាងផឹកកាហ្វេ។ (coffee = Object)' },
        { key: 'C', en: 'They are at home.', kh: 'ពួកគេនៅផ្ទះ។ (Place Complement)' },
        { key: 'D', en: 'He looks happy.', kh: 'គាត់មើលទៅសប្បាយចិត្ត។ (Linking Verb + Adjective)' },
      ],
      correctKey: 'B',
      explanationEn: '"Coffee" is a noun that receives the action verb "drinks", so it is an Object.',
      explanationKh: '«coffee» គឺជានាមដែលទទួលអំពើពីកិរិយាសព្ទ «drinks» ដូច្នេះវាជា Object។',
    },
    {
      id: 'obj-q2',
      questionEn: 'What is the highlighted word in "She knows him."?',
      questionKh: 'តើពាក្យដែលគូសបញ្ជាក់ក្នុង «She knows him.» ជាអ្វី?',
      sentence: 'She knows him.',
      highlightedWord: 'him',
      options: [
        { key: 'A', en: 'Subject (Pronoun)', kh: 'ប្រធាន (សព្វនាម)' },
        { key: 'B', en: 'Object (Pronoun)', kh: 'កម្មបទ (សព្វនាម)' },
        { key: 'C', en: 'Adjective', kh: 'គុណនាម' },
        { key: 'D', en: 'Linking Verb', kh: 'កិរិយាសព្ទភ្ជាប់' },
      ],
      correctKey: 'B',
      explanationEn: '"him" is an object pronoun placed after the stative verb "knows".',
      explanationKh: '«him» គឺជាសព្វនាមកម្មបទ (Object Pronoun) នៅក្រោយកិរិយាសព្ទ «knows»។',
    },
    {
      id: 'obj-q3',
      questionEn: 'In "He is happy.", what is "happy"?',
      questionKh: 'ក្នុងប្រយោគ «He is happy.» តើពាក្យ «happy» ជាអ្វី?',
      sentence: 'He is happy.',
      highlightedWord: 'happy',
      options: [
        { key: 'A', en: 'Object (Noun)', kh: 'កម្មបទ (នាម)' },
        { key: 'B', en: 'Object (Pronoun)', kh: 'កម្មបទ (សព្វនាម)' },
        { key: 'C', en: 'Complement (Adjective)', kh: 'បំពេញន័យ (គុណនាម)' },
        { key: 'D', en: 'Stative Verb', kh: 'កិរិយាសព្ទសភាព' },
      ],
      correctKey: 'C',
      explanationEn: '"is" is a linking verb, and "happy" is an adjective Complement describing "He"—not an Object.',
      explanationKh: '«is» ជា Linking Verb ដូច្នេះ «happy» ជា Complement (គុណនាម) មិនមែន Object ទេ។',
    },
    {
      id: 'obj-q4',
      questionEn: 'Can an adjective (like "tall" or "happy") be an Object by itself?',
      questionKh: 'តើគុណនាម (ដូចជា "tall" ឬ "happy") អាចធ្វើជា Object ដោយខ្លួនឯងបានទេ?',
      sentence: 'Rule check: Part of speech for an Object',
      highlightedWord: '',
      options: [
        { key: 'A', en: 'Yes, any adjective can be an object.', kh: 'បាន គុណនាមណាក៏អាចធ្វើជា Object បានដែរ។' },
        { key: 'B', en: 'No, an object must be a noun or pronoun.', kh: 'ទេ Object ត្រូវតែជា Noun ឬ Pronoun។' },
        { key: 'C', en: 'Yes, after linking verbs like "is".', kh: 'បាន នៅក្រោយ Linking Verb ដូចជា "is"។' },
        { key: 'D', en: 'Only when it ends with -ing.', kh: 'បានតែពេលមាន -ing ប៉ុណ្ណោះ។' },
      ],
      correctKey: 'B',
      explanationEn: 'Rule 1 & 2: An Adjective cannot be an Object; an Object is always a Noun or Pronoun.',
      explanationKh: 'តាមក្បួនទី ១ និងទី ២ គុណនាមមិនអាចធ្វើជា Object បានទេ Object ត្រូវតែជា Noun ឬ Pronoun។',
    },
    {
      id: 'obj-q5',
      questionEn: 'Which sentence uses a Stative Verb with an Object correctly?',
      questionKh: 'តើប្រយោគមួយណាប្រើ Stative Verb ជាមួយ Object បានត្រឹមត្រូវ?',
      sentence: 'Stative verbs take an Object without -ing.',
      highlightedWord: '',
      options: [
        { key: 'A', en: 'I am knowing the answer.', kh: 'ខ្ញុំកំពុងដឹងចម្លើយ។ (ខុសទម្រង់ -ing)' },
        { key: 'B', en: 'I know the answer.', kh: 'ខ្ញុំដឹងចម្លើយ។ (Stative Verb + Object ត្រឹមត្រូវ)' },
        { key: 'C', en: 'She is liking music.', kh: 'នាងកំពុងចូលចិត្តតន្ត្រី។ (ខុសទម្រង់ -ing)' },
        { key: 'D', en: 'They are wanting water.', kh: 'ពួកគេកំពុងចង់បានទឹក។ (ខុសទម្រង់ -ing)' },
      ],
      correctKey: 'B',
      explanationEn: '"know" is a stative verb, so we use "I know the answer." (no -ing) with "the answer" as the Object.',
      explanationKh: '«know» ជា Stative Verb មិនប្រើ -ing ទេ ដូច្នេះ «I know the answer.» ត្រឹមត្រូវ។',
    },
    {
      id: 'obj-q6',
      questionEn: 'In "I read a book.", what role does "a book" play?',
      questionKh: 'ក្នុងប្រយោគ «I read a book.» តើ «a book» មានតួនាទីជាអ្វី?',
      sentence: 'I read a book.',
      highlightedWord: 'book',
      options: [
        { key: 'A', en: 'Subject', kh: 'ប្រធាន (Subject)' },
        { key: 'B', en: 'Object (Noun)', kh: 'កម្មបទ (Object - នាម)' },
        { key: 'C', en: 'Adjective Complement', kh: 'គុណនាមបំពេញន័យ' },
        { key: 'D', en: 'Linking Verb', kh: 'កិរិយាសព្ទភ្ជាប់' },
      ],
      correctKey: 'B',
      explanationEn: '"a book" receives the action verb "read", so it acts as the Object.',
      explanationKh: '«a book» ទទួលអំពើពីកិរិយាសព្ទ «read» ដូច្នេះវាជា Object (កម្មបទ)។',
    },
    {
      id: 'obj-q7',
      questionEn: 'In "They are at school.", why is "at school" NOT an Object?',
      questionKh: 'ក្នុង «They are at school.» ហេតុអ្វីបានជា «at school» មិនមែនជា Object?',
      sentence: 'They are at school.',
      highlightedWord: 'school',
      options: [
        { key: 'A', en: 'Because "are" is a linking verb followed by a place Complement', kh: 'ព្រោះ "are" ជា Linking Verb តាមដោយ Complement បង្ហាញទីកន្លែង' },
        { key: 'B', en: 'Because "They" is plural', kh: 'ព្រោះ "They" ជាពហុវចនៈ' },
        { key: 'C', en: 'Because "school" is a verb', kh: 'ព្រោះ "school" ជាកិរិយាសព្ទ' },
        { key: 'D', en: 'Because it has a capital letter', kh: 'ព្រោះវាមានអក្សរធំ' },
      ],
      correctKey: 'A',
      explanationEn: 'Linking verbs (be, seem, become) never take an Object; "at school" is a Place Complement (C).',
      explanationKh: 'Linking Verbs មិនមាន Object ទេ ដូច្នេះ «at school» គឺជា Place Complement (C)។',
    },
  ] as ObjectQuizItem[],
  fillQuiz: [
    {
      id: 'obj-fill-1',
      beforeBlank: 'I like ',
      afterBlank: '. (noun object for songs/melody)',
      hintEn: 'Noun Object from the lesson (music)',
      hintKh: 'នាមជា Object ពីមេរៀន (music)',
      acceptedAnswers: ['music'],
      displayAnswer: 'music',
      typeLabel: 'Stative Verb + Noun Object',
      explanationEn: '"music" is a noun acting as the Object after the stative verb "like".',
      explanationKh: '«music» ជានាមដែលធ្វើជា Object នៅក្រោយ Stative Verb «like»។',
    },
    {
      id: 'obj-fill-2',
      beforeBlank: 'She knows ',
      afterBlank: '. (object pronoun for a man)',
      hintEn: 'Object Pronoun (me / him / her)',
      hintKh: 'សព្វនាមកម្មបទសម្រាប់បុរស (him)',
      acceptedAnswers: ['him'],
      displayAnswer: 'him',
      typeLabel: 'Object Pronoun',
      explanationEn: '"him" is an Object Pronoun receiving the stative verb "knows".',
      explanationKh: '«him» គឺជាសព្វនាមកម្មបទ (Object Pronoun) នៅក្រោយ «knows»។',
    },
    {
      id: 'obj-fill-3',
      beforeBlank: 'I read a ',
      afterBlank: ' every night.',
      hintEn: 'Noun Object you read (book)',
      hintKh: 'នាមជា Object ដែលអ្នកអាន (book)',
      acceptedAnswers: ['book'],
      displayAnswer: 'book',
      typeLabel: 'Action Verb + Object',
      explanationEn: '"book" is a Noun receiving the action verb "read" (Sub + Verb + Object).',
      explanationKh: '«book» ជានាមដែលធ្វើជា Object ទទួលអំពើពីកិរិយាសព្ទ «read»។',
    },
    {
      id: 'obj-fill-4',
      beforeBlank: 'In "She is happy.", "happy" is a ',
      afterBlank: ' (not an Object).',
      hintEn: 'Word starting with C (Complement)',
      hintKh: 'ពាក្យផ្តើមដោយ C (Complement)',
      acceptedAnswers: ['complement', 'c'],
      displayAnswer: 'Complement',
      typeLabel: 'Linking Verb Rule',
      explanationEn: 'After linking verb "is", an adjective like "happy" is a Complement (C), never an Object.',
      explanationKh: 'នៅក្រោយ Linking Verb «is» គុណនាម «happy» គឺជា Complement (C) មិនមែន Object ទេ។',
    },
  ] as ObjectFillQuizItem[],
};

export const BEGINNER_OBJECT_LESSON: Lesson = {
  id: OBJECT_LESSON_DATA.id,
  level: 'beginner',
  levelNumber: 1,
  order: 10,
  titleEn: OBJECT_LESSON_DATA.titleEn,
  titleKh: OBJECT_LESSON_DATA.titleKh,
  category: 'grammar',
  descriptionEn: OBJECT_LESSON_DATA.summaryEn,
  descriptionKh: OBJECT_LESSON_DATA.summaryKh,
  iconName: 'BookOpen',
  xpReward: 60,
  durationMinutes: 15,
  vocabulary: [
    {
      id: 'v-obj-1',
      english: 'Object',
      phonetic: '/ˈɒbdʒɪkt/',
      khmerPhonetic: 'អប់ជិក',
      khmerMeaning: 'កម្មបទ',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាម',
      exampleEn: 'In "I like music.", "music" is the object.',
      exampleKh: 'ក្នុង «I like music.» ពាក្យ «music» គឺជាកម្មបទ។',
      level: 'beginner',
      topicId: 'grammar-object',
    },
    {
      id: 'v-obj-2',
      english: 'Noun',
      phonetic: '/naʊn/',
      khmerPhonetic: 'ណោន',
      khmerMeaning: 'នាម',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាម',
      exampleEn: 'A noun like "book" can be a subject or an object.',
      exampleKh: 'នាមដូចជា «book» អាចធ្វើជាប្រធាន ឬកម្មបទបាន។',
      level: 'beginner',
      topicId: 'grammar-object',
    },
    {
      id: 'v-obj-3',
      english: 'Pronoun',
      phonetic: '/ˈprəʊnaʊn/',
      khmerPhonetic: 'ប្រូណោន',
      khmerMeaning: 'សព្វនាម',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាម',
      exampleEn: 'She knows him ("him" is an object pronoun).',
      exampleKh: 'She knows him («him» គឺជាសព្វនាមកម្មបទ)។',
      level: 'beginner',
      topicId: 'grammar-object',
    },
    {
      id: 'v-obj-4',
      english: 'Linking Verb',
      phonetic: '/ˈlɪŋkɪŋ vɜːrb/',
      khmerPhonetic: 'លីងឃីង វើប',
      khmerMeaning: 'កិរិយាសព្ទភ្ជាប់',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'Linking verbs like "be" and "seem" take a complement, not an object.',
      exampleKh: 'កិរិយាសព្ទភ្ជាប់ដូចជា «be» និង «seem» មាន Complement មិនមែន Object ទេ។',
      level: 'beginner',
      topicId: 'grammar-object',
    },
    {
      id: 'v-obj-5',
      english: 'Stative Verb',
      phonetic: '/ˈsteɪtɪv vɜːrb/',
      khmerPhonetic: 'ស្តេធីវ វើប',
      khmerMeaning: 'កិរិយាសព្ទសភាព',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'Stative verbs like "like" and "know" take an object without -ing.',
      exampleKh: 'Stative verbs ដូចជា «like» និង «know» មាន Object ដោយមិនប្រើ -ing ទេ។',
      level: 'beginner',
      topicId: 'grammar-object',
    },
    {
      id: 'v-obj-6',
      english: 'Complement',
      phonetic: '/ˈkɒmplɪmənt/',
      khmerPhonetic: 'ខំភ្លីមិន',
      khmerMeaning: 'បំពេញន័យ',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាម',
      exampleEn: 'In "She is happy.", "happy" is an adjective complement.',
      exampleKh: 'ក្នុង «She is happy.» ពាក្យ «happy» ជាបំពេញន័យ។',
      level: 'beginner',
      topicId: 'grammar-object',
    },
  ],
  grammar: {
    titleEn: 'What Is an Object? (Sub + Verb + Object)',
    titleKh: 'តើ Object (កម្មបទ) ជាអ្វី? (Sub + Verb + Object)',
    explanationEn: OBJECT_LESSON_DATA.objective.goalEn,
    explanationKh: OBJECT_LESSON_DATA.objective.goalKh,
    formula: 'Subject + Action/Stative Verb + Object (Noun / Pronoun)',
    examples: OBJECT_LESSON_DATA.comparisons.map((c) => ({
      en: c.sentence,
      kh: c.patternKh,
      tip: c.noteKh,
    })),
  },
};

export const BEGINNER_OBJECT_QUIZ: QuizQuestion[] = [
  ...OBJECT_LESSON_DATA.quiz.map((q) => {
    const promptWithSentence =
      q.sentence && !q.questionEn.includes(q.sentence) && !q.sentence.startsWith('Choose') && !q.sentence.startsWith('Rule check') && !q.sentence.startsWith('Stative verbs')
        ? `${q.questionEn} ("${q.sentence}")`
        : q.questionEn;

    return {
      id: q.id,
      level: 'beginner' as const,
      lessonId: OBJECT_LESSON_DATA.id,
      type: 'grammar' as const,
      promptEn: promptWithSentence,
      promptKh: q.questionKh,
      audioText: q.highlightedWord ? `${q.questionEn} ${q.sentence}` : q.questionEn,
      options: q.options.map((opt) => ({
        id: opt.key,
        text: opt.en,
        subtext: opt.kh,
      })),
      correctOptionId: q.correctKey,
      explanationEn: q.explanationEn,
      explanationKh: q.explanationKh,
    };
  }),
  {
    id: 'obj-q8',
    level: 'beginner',
    lessonId: OBJECT_LESSON_DATA.id,
    type: 'grammar',
    promptEn: 'Fill in the blank with an Object Pronoun: "She knows ___."',
    promptKh: 'បំពេញដោយសព្វនាមកម្មបទ (Object Pronoun)៖ "She knows ___."',
    audioText: 'She knows him.',
    options: [
      { id: 'A', text: 'he', subtext: 'Subject Pronoun' },
      { id: 'B', text: 'him', subtext: 'Object Pronoun' },
      { id: 'C', text: 'happy', subtext: 'Adjective' },
      { id: 'D', text: 'tall', subtext: 'Adjective' },
    ],
    correctOptionId: 'B',
    explanationEn: '"him" is an Object Pronoun that correctly receives the verb "knows".',
    explanationKh: '«him» គឺជា Object Pronoun ដែលត្រឹមត្រូវនៅក្រោយកិរិយាសព្ទ «knows»។',
  },
  {
    id: 'obj-q9',
    level: 'beginner',
    lessonId: OBJECT_LESSON_DATA.id,
    type: 'grammar',
    promptEn: 'In "Sophea is a student.", what is "a student"?',
    promptKh: 'ក្នុង «Sophea is a student.» តើ «a student» ជាអ្វី?',
    audioText: 'Sophea is a student.',
    options: [
      { id: 'A', text: 'Complement (C) after linking verb "is"', subtext: 'បំពេញន័យ (Complement)' },
      { id: 'B', text: 'Direct Object', subtext: 'កម្មបទផ្ទាល់' },
      { id: 'C', text: 'Stative Verb', subtext: 'កិរិយាសព្ទសភាព' },
      { id: 'D', text: 'Pronoun', subtext: 'សព្វនាម' },
    ],
    correctOptionId: 'A',
    explanationEn: 'Because "is" is a linking verb, "a student" is a Noun Complement (C), not an Object.',
    explanationKh: 'ព្រោះ «is» ជា Linking Verb ដូច្នេះ «a student» ជា Noun Complement (C)។',
  },
  {
    id: 'obj-q10',
    level: 'beginner',
    lessonId: OBJECT_LESSON_DATA.id,
    type: 'grammar',
    promptEn: 'In "I see Sophea.", what role does "Sophea" play?',
    promptKh: 'ក្នុង «I see Sophea.» តើ «Sophea» មានតួនាទីជាអ្វី?',
    audioText: 'I see Sophea.',
    options: [
      { id: 'A', text: 'Linking Verb', subtext: 'កិរិយាសព្ទភ្ជាប់' },
      { id: 'B', text: 'Adjective', subtext: 'គុណនាម' },
      { id: 'C', text: 'Object (Proper Noun)', subtext: 'កម្មបទ (នាមអសាធារណៈ)' },
      { id: 'D', text: 'Place Complement', subtext: 'បំពេញន័យទីកន្លែង' },
    ],
    correctOptionId: 'C',
    explanationEn: '"Sophea" receives the verb "see", so it is the Object of the sentence.',
    explanationKh: '«Sophea» ទទួលកិរិយាសព្ទ «see» ដូច្នេះវាជា Object។',
  },
  {
    id: 'obj-q11',
    level: 'beginner',
    lessonId: OBJECT_LESSON_DATA.id,
    type: 'grammar',
    promptEn: 'What is the core sentence order for an Object?',
    promptKh: 'តើលំដាប់ប្រយោគស្នូលសម្រាប់ Object មានទម្រង់យ៉ាងដូចម្តេច?',
    audioText: 'Subject plus Verb plus Object.',
    options: [
      { id: 'A', text: 'Object + Adjective + Subject', subtext: 'កម្មបទ + គុណនាម + ប្រធាន' },
      { id: 'B', text: 'Subject + Verb + Object', subtext: 'ប្រធាន + កិរិយាសព្ទ + កម្មបទ' },
      { id: 'C', text: 'Verb + Subject + Linking Verb', subtext: 'កិរិយាសព្ទ + ប្រធាន + ភ្ជាប់' },
      { id: 'D', text: 'Adjective + Verb + Adverb', subtext: 'គុណនាម + កិរិយាសព្ទ + គុណកិរិយា' },
    ],
    correctOptionId: 'B',
    explanationEn: 'The core English sentence pattern with an object is Subject + Verb + Object.',
    explanationKh: 'ទម្រង់ប្រយោគស្នូលគឺ Subject + Verb + Object (ប្រធាន + កិរិយាសព្ទ + កម្មបទ)។',
  },
];
