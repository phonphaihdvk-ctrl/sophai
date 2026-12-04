import { QuizQuestion, QuizQuestionType } from '../../types';

const PASSAGE_BEG_T9 = {
  titleEn: 'A Full Day of Telling Time in English',
  titleKh: 'A Full Day of Telling Time in English',
  textEn:
    'Early morning at 04:50:00 is "four fifty a.m." or "ten to five". Exact morning hours run from 7 o\'clock to 11 o\'clock. At 07:30:00, say "half past seven" or "seven thirty". When the bus arrives at 08:05:00, say "eight oh five". Lunch starts at 12 noon (12:00:00 PM), afternoon break is at 14:45:00 ("two forty-five p.m."), and evening starts at 7 o\'clock p.m. (19:00:00).',
  textKh:
    'Early morning at 04:50:00 is "four fifty a.m." or "ten to five". Exact morning hours run from 7 o\'clock to 11 o\'clock. At 07:30:00, say "half past seven" or "seven thirty". When the bus arrives at 08:05:00, say "eight oh five". Lunch starts at 12 noon (12:00:00 PM), afternoon break is at 14:45:00 ("two forty-five p.m."), and evening starts at 7 o\'clock p.m. (19:00:00).',
};

const PASSAGE_INT_T9 = {
  titleEn: 'Natural Spoken Times & Airport Schedules',
  titleKh: 'Natural Spoken Times & Airport Schedules',
  textEn:
    'In everyday conversation and travel schedules, fluent speakers switch smoothly between 24-hour timetables and natural 12-hour English. Flight K6-102 departs at 00:25:00 ("twelve twenty-five a.m."). Conference registration opens at 08:30:00 ("at half past eight") and speeches begin at 09:00:00 ("nine o\'clock sharp"). Later, the team meets at 14:15:00 ("quarter past two"), prepares slides at 15:40:00 ("twenty to four"), welcomes the client at 16:10:00 ("ten past four"), and meets for dinner at 19:45:00 ("quarter to eight").',
  textKh:
    'In everyday conversation and travel schedules, fluent speakers switch smoothly between 24-hour timetables and natural 12-hour English. Flight K6-102 departs at 00:25:00 ("twelve twenty-five a.m."). Conference registration opens at 08:30:00 ("at half past eight") and speeches begin at 09:00:00 ("nine o\'clock sharp"). Later, the team meets at 14:15:00 ("quarter past two"), prepares slides at 15:40:00 ("twenty to four"), welcomes the client at 16:10:00 ("ten past four"), and meets for dinner at 19:45:00 ("quarter to eight").',
};

const PASSAGE_ADV_T9 = {
  titleEn: 'Precision HH:MM:SS Broadcasts & International UTC+7 Summits',
  titleKh: 'Precision HH:MM:SS Broadcasts & International UTC+7 Summits',
  textEn:
    'Live broadcasts and international summits require exact timing. At zero six zero five hours (06:05:00 ICT), the Phnom Penh desk opens, and at 07:05:09 ("seven oh-five and nine seconds a.m.") the morning feed begins. Later, zero seven hundred UTC matches fourteen hundred hours ICT (14:00:00), ending after 02:45:30 at sixteen forty-five thirty (16:45:30), before the night broadcast signs off at 22:30:45 ("half past ten and forty-five seconds p.m."). Remember: 60 seconds make 1 minute, and 3,600 seconds make 1 hour.',
  textKh:
    'Live broadcasts and international summits require exact timing. At zero six zero five hours (06:05:00 ICT), the Phnom Penh desk opens, and at 07:05:09 ("seven oh-five and nine seconds a.m.") the morning feed begins. Later, zero seven hundred UTC matches fourteen hundred hours ICT (14:00:00), ending after 02:45:30 at sixteen forty-five thirty (16:45:30), before the night broadcast signs off at 22:30:45 ("half past ten and forty-five seconds p.m."). Remember: 60 seconds make 1 minute, and 3,600 seconds make 1 hour.',
};

function makeQ(
  id: string,
  level: 'beginner' | 'intermediate' | 'advanced',
  lessonId: string,
  type: QuizQuestionType,
  promptEn: string,
  promptKh: string,
  options: { id: string; text: string; subtext?: string }[],
  correctOptionId: string,
  explanationEn: string,
  explanationKh: string,
  extra?: Partial<QuizQuestion>
): QuizQuestion {
  return {
    id,
    level,
    lessonId,
    type,
    promptEn,
    promptKh,
    options,
    correctOptionId,
    explanationEn,
    explanationKh,
    ...extra,
  };
}

// =========================================================================
// BEGINNER LESSON 09: TELLING TIME IN ENGLISH (beg-time-09) — 20 QUESTIONS
// =========================================================================
export const BEGINNER_TIME_09_QUIZ: QuizQuestion[] = [
  makeQ('q-bt9-1', 'beginner', 'beg-time-09', 'grammar', 'How do you say 07:00:00 naturally in English?', '',
    [
      { id: 'a', text: "7 o'clock in the morning (7:00:00 AM)" },
      { id: 'b', text: "7 o'clock at night" },
      { id: 'c', text: 'Half past seven' },
      { id: 'd', text: 'Quarter to seven' },
    ], 'a', '07:00:00 is "7 o\'clock" (7:00:00 AM) in the morning.', ''),
  makeQ('q-bt9-2', 'beginner', 'beg-time-09', 'multiple-choice', 'How do you say 04:50:00 (4:50:00 AM) in English?', '',
    [
      { id: 'a', text: 'Four fifty / Ten to five' },
      { id: 'b', text: "Four o'clock" },
      { id: 'c', text: 'Half past four' },
      { id: 'd', text: 'Five past four' },
    ], 'a', '4:50:00 AM is read as "four fifty" or "ten to five".', ''),
  makeQ('q-bt9-3', 'beginner', 'beg-time-09', 'multiple-choice', 'Which sequence correctly counts morning hours 7 to 11 in English?', '',
    [
      { id: 'a', text: "7 o'clock, 8 o'clock, 9 o'clock, 10 o'clock, 11 o'clock" },
      { id: 'b', text: '7 thirty, 8 thirty, 9 thirty, 10 thirty, 11 thirty' },
      { id: 'c', text: '7 past, 8 past, 9 past, 10 past, 11 past' },
      { id: 'd', text: '19:00, 20:00, 21:00, 22:00, 23:00' },
    ], 'a', 'Exact morning hours 07:00 to 11:00 use "o\'clock": 7 o\'clock through 11 o\'clock.', ''),
  makeQ('q-bt9-4', 'beginner', 'beg-time-09', 'multiple-choice', 'What is 12:00:00 PM called in English?', '',
    [
      { id: 'a', text: 'Twelve noon (Midday)' },
      { id: 'b', text: 'Twelve midnight' },
      { id: 'c', text: "Twelve oh'clock" },
      { id: 'd', text: 'Zero hundred hours' },
    ], 'a', '12:00:00 PM is called "twelve noon" or "midday".', ''),
  makeQ('q-bt9-5', 'beginner', 'beg-time-09', 'grammar', 'What is 19:00:00 in 12-hour spoken English?', '',
    [
      { id: 'a', text: "Seven o'clock p.m. (Seven in the evening)" },
      { id: 'b', text: "Seven o'clock a.m." },
      { id: 'c', text: "Nine o'clock p.m." },
      { id: 'd', text: "Five o'clock p.m." },
    ], 'a', '19 − 12 = 7 PM -> "seven o\'clock p.m." or "seven in the evening".', ''),
  makeQ('q-bt9-6', 'beginner', 'beg-time-09', 'multiple-choice', 'Which phrase means 07:30:00 in English?', '',
    [
      { id: 'a', text: 'Half past seven / Seven thirty' },
      { id: 'b', text: 'Quarter to seven' },
      { id: 'c', text: "Seven o'clock" },
      { id: 'd', text: 'Eight thirty' },
    ], 'a', '07:30:00 is spoken as "half past seven" or "seven thirty".', ''),
  makeQ('q-bt9-7', 'beginner', 'beg-time-09', 'multiple-choice', 'How do you say 08:05:00 naturally in English?', '',
    [
      { id: 'a', text: 'Eight oh five' },
      { id: 'b', text: 'Eight fifty' },
      { id: 'c', text: 'Five oh eight' },
      { id: 'd', text: 'Eight zero fifty' },
    ], 'a', 'For single-digit minutes (01–09), say "oh": "eight oh five".', ''),
  makeQ('q-bt9-8', 'beginner', 'beg-time-09', 'fill-blank', 'Fill in the blank: "09:00:00 is spoken as nine ___ in the morning."', '',
    [
      { id: 'a', text: "o'clock" },
      { id: 'b', text: 'thirty' },
      { id: 'c', text: 'quarter' },
      { id: 'd', text: 'half' },
    ], 'a', 'Exact hours with :00 minutes use "o\'clock": nine o\'clock.', '', { correctTextAnswer: "o'clock" }),
  makeQ('q-bt9-9', 'beginner', 'beg-time-09', 'grammar', 'How is 09:09:00 pronounced aloud?', '',
    [
      { id: 'a', text: 'Nine oh nine' },
      { id: 'b', text: 'Nine ninety' },
      { id: 'c', text: 'Ninety-nine' },
      { id: 'd', text: 'Nine zero nine zero' },
    ], 'a', 'Say "nine oh nine" for 09:09:00.', ''),
  makeQ('q-bt9-10', 'beginner', 'beg-time-09', 'multiple-choice', 'Which spoken phrase matches 14:45:00?', '',
    [
      { id: 'a', text: 'Two forty-five p.m. / Quarter to three' },
      { id: 'b', text: 'Two fifteen p.m.' },
      { id: 'c', text: 'Four forty-five p.m.' },
      { id: 'd', text: 'Quarter past two' },
    ], 'a', '14:45:00 = 2:45 PM -> "two forty-five p.m." or "quarter to three".', ''),
  makeQ('q-bt9-11', 'beginner', 'beg-time-09', 'multiple-choice', 'How is 20:30:00 read in 12-hour English?', '',
    [
      { id: 'a', text: 'Eight thirty p.m. / Half past eight' },
      { id: 'b', text: 'Eight thirty a.m.' },
      { id: 'c', text: 'Ten thirty p.m.' },
      { id: 'd', text: 'Six thirty p.m.' },
    ], 'a', '20 − 12 = 8 PM -> "eight thirty p.m." or "half past eight".', ''),
  makeQ('q-bt9-12', 'beginner', 'beg-time-09', 'grammar', 'When should you use the word "o\'clock"?', '',
    [
      { id: 'a', text: 'Only when the minutes are :00 (on the exact hour)' },
      { id: 'b', text: 'With 8:30 (eight thirty o\'clock)' },
      { id: 'c', text: 'With 7:05 (seven oh five o\'clock)' },
      { id: 'd', text: 'Only for seconds' },
    ], 'a', 'Use "o\'clock" only on exact hours like 7 o\'clock or 9 o\'clock.', ''),
  makeQ('q-bt9-13', 'beginner', 'beg-time-09', 'multiple-choice', 'Write 90 minutes in HH:MM:SS duration format:', '',
    [
      { id: 'a', text: '01:30:00' },
      { id: 'b', text: '00:90:00' },
      { id: 'c', text: '01:09:00' },
      { id: 'd', text: '02:30:00' },
    ], 'a', '90 minutes = 60 minutes (1 hour) + 30 minutes -> 01:30:00.', ''),
  makeQ('q-bt9-14', 'beginner', 'beg-time-09', 'fill-blank', 'Complete: "08:05:00 is spoken as eight ___ five."', '',
    [
      { id: 'a', text: 'oh' },
      { id: 'b', text: 'and' },
      { id: 'c', text: 'past' },
      { id: 'd', text: 'to' },
    ], 'a', 'Use "oh" before single-digit minutes 01–09: "eight oh five".', '', { correctTextAnswer: 'oh' }),
  makeQ('q-bt9-15', 'beginner', 'beg-time-09', 'reading', 'Reading: How does the passage describe waking up at 04:50:00?', '',
    [
      { id: 'a', text: "'Four fifty a.m.' or 'ten to five'" },
      { id: 'b', text: "'Four o'clock'" },
      { id: 'c', text: "'Twelve noon'" },
      { id: 'd', text: "'Half past four'" },
    ], 'a', 'The passage says 04:50:00 is "four fifty a.m." or "ten to five".', '', { readingPassage: PASSAGE_BEG_T9 }),
  makeQ('q-bt9-16', 'beginner', 'beg-time-09', 'reading', 'Reading: When does the bus arrive in the passage?', '',
    [
      { id: 'a', text: '08:05:00 ("eight oh five")' },
      { id: 'b', text: '07:30:00 ("seven thirty")' },
      { id: 'c', text: '12:00:00 ("twelve noon")' },
      { id: 'd', text: '14:45:00 ("two forty-five p.m.")' },
    ], 'a', 'The bus arrives at 08:05:00 ("eight oh five").', '', { readingPassage: PASSAGE_BEG_T9 }),
  makeQ('q-bt9-17', 'beginner', 'beg-time-09', 'reading', 'Reading: At what 24-hour time does evening start?', '',
    [
      { id: 'a', text: "19:00:00 (7 o'clock p.m.)" },
      { id: 'b', text: "07:00:00 (7 o'clock a.m.)" },
      { id: 'c', text: '14:45:00 (2:45 p.m.)' },
      { id: 'd', text: '11:00:00 (11 o\'clock)' },
    ], 'a', 'Evening starts at 7 o\'clock p.m. (19:00:00).', '', { readingPassage: PASSAGE_BEG_T9 }),
  makeQ('q-bt9-18', 'beginner', 'beg-time-09', 'audio-listen', 'Listen carefully: Which times did the speaker mention?', '',
    [
      { id: 'a', text: 'Half past seven (7:30 AM) and eight oh five (8:05 AM)' },
      { id: 'b', text: 'Nine oh nine and ten thirty' },
      { id: 'c', text: 'Seven fifteen and eight fifty' },
      { id: 'd', text: 'Two forty-five and eight thirty' },
    ], 'a', 'The audio says "half past seven" and "eight oh five a.m.".', '',
    { audioText: 'We meet at half past seven, and the bus arrives at eight oh five a.m.' }),
  makeQ('q-bt9-19', 'beginner', 'beg-time-09', 'multiple-choice', 'Student: "How do I say 19:00:00 in English?" Teacher: ___', '',
    [
      { id: 'a', text: "Say 'seven o'clock in the evening' or 'seven p.m.'." },
      { id: 'b', text: "Say 'seven o'clock in the morning'." },
      { id: 'c', text: "Say 'nineteen o'clock a.m.'." },
      { id: 'd', text: "Say 'twelve midnight'." },
    ], 'a', '19:00:00 = 7:00 PM -> "seven o\'clock in the evening" or "seven p.m.".', ''),
  makeQ('q-bt9-20', 'beginner', 'beg-time-09', 'speaking', 'Speaking Practice: Say "Seven o\'clock sharp, half past seven, and eight oh five."', '',
    [
      { id: 'a', text: "Seven o'clock sharp, half past seven, and eight oh five." },
      { id: 'b', text: "Seven thirty o'clock and eight fifty." },
      { id: 'c', text: 'Half to seven and five oh eight.' },
      { id: 'd', text: 'Nineteen midnight.' },
    ], 'a', '07:00 = seven o\'clock; 07:30 = half past seven; 08:05 = eight oh five.', '',
    {
      audioText: "Seven o'clock sharp, half past seven, and eight oh five.",
      speakingPrompt: {
        targetSentence: "Seven o'clock sharp, half past seven, and eight oh five.",
        targetPhonetic: '/ˈsevən əˈklɒk ʃɑːrp hæf pæst ˈsevən ænd eɪt oʊ faɪv/',
        targetKhmer: '7:00 AM · 7:30 AM · 8:05 AM',
      },
    }),
];

// =========================================================================
// INTERMEDIATE LESSON 10: QUARTER PAST/TO & 12H <-> 24H SCHEDULES (int-time-09) — 20 QUESTIONS
// =========================================================================
export const INTERMEDIATE_TIME_09_QUIZ: QuizQuestion[] = [
  makeQ('q-it9-1', 'intermediate', 'int-time-09', 'multiple-choice', 'How do you say 14:15:00 (2:15:00 PM) using "quarter"?', '',
    [
      { id: 'a', text: 'Quarter past two' },
      { id: 'b', text: 'Quarter to two' },
      { id: 'c', text: 'Half past two' },
      { id: 'd', text: 'Quarter past three' },
    ], 'a', ':15 is "quarter past [hour]" -> quarter past two (or two fifteen).', ''),
  makeQ('q-it9-2', 'intermediate', 'int-time-09', 'multiple-choice', "How do you say 7:45:00 PM using 'to'?", '',
    [
      { id: 'a', text: 'Quarter to eight' },
      { id: 'b', text: 'Quarter past seven' },
      { id: 'c', text: 'Half past eight' },
      { id: 'd', text: 'Quarter to seven' },
    ], 'a', '7:45 PM is 15 minutes before 8:00 -> "quarter to eight" (or seven forty-five).', ''),
  makeQ('q-it9-3', 'intermediate', 'int-time-09', 'multiple-choice', 'Which two phrases both express 16:10:00 (4:10:00 PM)?', '',
    [
      { id: 'a', text: 'Ten past four / Four ten' },
      { id: 'b', text: 'Ten to four / Four ten' },
      { id: 'c', text: 'Four past ten / Ten four' },
      { id: 'd', text: 'Quarter past four / Four fifteen' },
    ], 'a', '4:10 PM is "ten past four" or "four ten".', ''),
  makeQ('q-it9-4', 'intermediate', 'int-time-09', 'multiple-choice', 'How is 15:40:00 (3:40:00 PM) spoken using "to"?', '',
    [
      { id: 'a', text: 'Twenty to four' },
      { id: 'b', text: 'Twenty past three' },
      { id: 'c', text: 'Forty to four' },
      { id: 'd', text: 'Twenty to three' },
    ], 'a', '60 − 40 = 20 minutes before 4:00 -> "twenty to four" (or three forty).', ''),
  makeQ('q-it9-5', 'intermediate', 'int-time-09', 'grammar', 'Which minute range uses "past" instead of "to"?', '',
    [
      { id: 'a', text: 'Minutes 01 to 30' },
      { id: 'b', text: 'Minutes 31 to 59' },
      { id: 'c', text: 'Minutes 45 to 59' },
      { id: 'd', text: 'Only minute 00' },
    ], 'a', 'Use "past" for minutes 01–30 and "to" for minutes 31–59.', ''),
  makeQ('q-it9-6', 'intermediate', 'int-time-09', 'multiple-choice', 'How do you read 00:25:00 on an airport board in 12-hour English?', '',
    [
      { id: 'a', text: 'Twelve twenty-five a.m.' },
      { id: 'b', text: 'Twelve twenty-five p.m.' },
      { id: 'c', text: 'Two twenty-five a.m.' },
      { id: 'd', text: 'Zero twenty-five p.m.' },
    ], 'a', '00:xx maps to 12:xx AM -> "twelve twenty-five a.m.".', ''),
  makeQ('q-it9-7', 'intermediate', 'int-time-09', 'multiple-choice', 'How do you say 12:40:00 in 12-hour English?', '',
    [
      { id: 'a', text: 'Twelve forty p.m. / Twenty to one' },
      { id: 'b', text: 'Twelve forty a.m.' },
      { id: 'c', text: 'Two forty p.m.' },
      { id: 'd', text: 'Twenty past twelve' },
    ], 'a', '12:00–12:59 stays 12 PM -> "twelve forty p.m." or "twenty to one".', ''),
  makeQ('q-it9-8', 'intermediate', 'int-time-09', 'fill-blank', 'Complete: "11:55:00 is spoken as ___ to twelve."', '',
    [
      { id: 'a', text: 'five' },
      { id: 'b', text: 'fifty-five' },
      { id: 'c', text: 'fifteen' },
      { id: 'd', text: 'ten' },
    ], 'a', '5 minutes before 12:00 -> "five to twelve".', '', { correctTextAnswer: 'five' }),
  makeQ('q-it9-9', 'intermediate', 'int-time-09', 'grammar', 'Which preposition goes before exact clock times: "The train leaves ___ 09:00 sharp"?', '',
    [
      { id: 'a', text: 'at' },
      { id: 'b', text: 'on' },
      { id: 'c', text: 'in' },
      { id: 'd', text: 'by' },
    ], 'a', 'Always use "at" before specific clock times (at 09:00, at half past eight).', ''),
  makeQ('q-it9-10', 'intermediate', 'int-time-09', 'multiple-choice', 'Convert 15:45:00 into natural spoken 12-hour English:', '',
    [
      { id: 'a', text: 'Three forty-five p.m. / Quarter to four' },
      { id: 'b', text: 'Five forty-five p.m.' },
      { id: 'c', text: 'Three fifteen p.m.' },
      { id: 'd', text: 'Quarter past four' },
    ], 'a', '15 − 12 = 3 PM -> "three forty-five p.m." or "quarter to four".', ''),
  makeQ('q-it9-11', 'intermediate', 'int-time-09', 'multiple-choice', 'What does "nine o\'clock sharp" (or "on the dot") mean?', '',
    [
      { id: 'a', text: 'Exactly 09:00 with zero delay' },
      { id: 'b', text: 'Around 09:15' },
      { id: 'c', text: 'Before 08:30' },
      { id: 'd', text: 'Nine hours later' },
    ], 'a', '"Sharp" and "on the dot" mean punctual to the exact minute (09:00).', ''),
  makeQ('q-it9-12', 'intermediate', 'int-time-09', 'grammar', 'Which sentence uses "past/to" correctly?', '',
    [
      { id: 'a', text: 'Dinner starts at a quarter to eight.' },
      { id: 'b', text: 'Dinner starts at half to eight.' },
      { id: 'c', text: 'Dinner starts at quarter of eight past.' },
      { id: 'd', text: 'Dinner starts at forty-five past seven.' },
    ], 'a', '7:45 uses "a quarter to eight" (never "half to" or "forty-five past").', ''),
  makeQ('q-it9-13', 'intermediate', 'int-time-09', 'multiple-choice', 'Convert 21:45:00 into 12-hour spoken English:', '',
    [
      { id: 'a', text: 'Nine forty-five p.m. / Quarter to ten' },
      { id: 'b', text: 'Nine fifteen p.m.' },
      { id: 'c', text: 'Eleven forty-five p.m.' },
      { id: 'd', text: 'Nine forty-five a.m.' },
    ], 'a', '21 − 12 = 9 PM -> "nine forty-five p.m." or "quarter to ten".', ''),
  makeQ('q-it9-14', 'intermediate', 'int-time-09', 'fill-blank', 'Complete: "1:55:20 PM in 24-hour clock format is ___."', '',
    [
      { id: 'a', text: '13:55:20' },
      { id: 'b', text: '01:55:20' },
      { id: 'c', text: '15:55:20' },
      { id: 'd', text: '23:55:20' },
    ], 'a', '1 + 12 = 13 -> 13:55:20.', '', { correctTextAnswer: '13:55:20' }),
  makeQ('q-it9-15', 'intermediate', 'int-time-09', 'reading', 'Reading: How is Flight K6-102\'s 00:25:00 departure read aloud?', '',
    [
      { id: 'a', text: 'Twelve twenty-five a.m.' },
      { id: 'b', text: 'Twelve forty p.m.' },
      { id: 'c', text: 'Half past eight' },
      { id: 'd', text: 'Quarter past two' },
    ], 'a', '00:25:00 is read aloud as "twelve twenty-five a.m.".', '', { readingPassage: PASSAGE_INT_T9 }),
  makeQ('q-it9-16', 'intermediate', 'int-time-09', 'reading', 'Reading: When do conference speeches begin?', '',
    [
      { id: 'a', text: "09:00:00 ('nine o'clock sharp')" },
      { id: 'b', text: "08:30:00 ('half past eight')" },
      { id: 'c', text: '14:15:00 ("quarter past two")' },
      { id: 'd', text: '19:45:00 ("quarter to eight")' },
    ], 'a', 'Speeches begin at 09:00:00 ("nine o\'clock sharp").', '', { readingPassage: PASSAGE_INT_T9 }),
  makeQ('q-it9-17', 'intermediate', 'int-time-09', 'reading', 'Reading: Which 24-hour time matches "quarter to eight" for dinner?', '',
    [
      { id: 'a', text: '19:45:00 (7:45 PM)' },
      { id: 'b', text: '15:40:00 (3:40 PM)' },
      { id: 'c', text: '14:15:00 (2:15 PM)' },
      { id: 'd', text: '16:10:00 (4:10 PM)' },
    ], 'a', 'Dinner is at 19:45:00 ("quarter to eight").', '', { readingPassage: PASSAGE_INT_T9 }),
  makeQ('q-it9-18', 'intermediate', 'int-time-09', 'audio-listen', 'Listen carefully: When are the meeting and the workshop?', '',
    [
      { id: 'a', text: 'Quarter past two (2:15 PM) and ten past four (4:10 PM)' },
      { id: 'b', text: 'Quarter to two and ten to four' },
      { id: 'c', text: 'Half past two and quarter to four' },
      { id: 'd', text: 'Twenty to four and quarter to eight' },
    ], 'a', 'The audio says "quarter past two" and "ten past four".', '',
    { audioText: 'The meeting begins at quarter past two, and the workshop starts at ten past four.' }),
  makeQ('q-it9-19', 'intermediate', 'int-time-09', 'multiple-choice', 'Passenger: "My pass says 15:45:00. Is that 3:45 PM?" Agent: ___', '',
    [
      { id: 'a', text: 'Yes! Boarding begins at a quarter to four sharp.' },
      { id: 'b', text: 'No, 15:45:00 is 5:45 PM.' },
      { id: 'c', text: 'No, it is 3:45 AM.' },
      { id: 'd', text: 'Yes, it is a quarter past three.' },
    ], 'a', '15:45:00 = 3:45 PM ("a quarter to four").', ''),
  makeQ('q-it9-20', 'intermediate', 'int-time-09', 'speaking', 'Speaking Practice: Say "The keynote starts at nine o\'clock sharp, and boarding closes at a quarter to four."', '',
    [
      { id: 'a', text: "The keynote starts at nine o'clock sharp, and boarding closes at a quarter to four." },
      { id: 'b', text: "The keynote starts on nine o'clock sharp." },
      { id: 'c', text: 'Boarding closes at a quarter past four.' },
      { id: 'd', text: 'The keynote starts in nine sharp.' },
    ], 'a', 'Use "at" + "nine o\'clock sharp" and "a quarter to four".', '',
    {
      audioText: "The keynote starts at nine o'clock sharp, and boarding closes at a quarter to four.",
      speakingPrompt: {
        targetSentence: "The keynote starts at nine o'clock sharp, and boarding closes at a quarter to four.",
        targetPhonetic: '/naɪn əˈklɒk ʃɑːrp ... ə ˈkwɔːrtər tuː fɔːr/',
        targetKhmer: '9:00 AM · 3:45 PM',
      },
    }),
];

// =========================================================================
// ADVANCED LESSON 06: PRECISION HH:MM:SS, OFFICIAL 24H & UTC+7 (adv-time-09) — 20 QUESTIONS
// =========================================================================
export const ADVANCED_TIME_09_QUIZ: QuizQuestion[] = [
  makeQ('q-at9-1', 'advanced', 'adv-time-09', 'multiple-choice', 'How is 07:05:09 read aloud in English with seconds?', '',
    [
      { id: 'a', text: 'Seven oh-five and nine seconds AM' },
      { id: 'b', text: 'Seven fifty-nine AM' },
      { id: 'c', text: 'Nine past seven and five seconds' },
      { id: 'd', text: "Seven o'clock sharp" },
    ], 'a', '07:05:09 is read as "seven oh-five and nine seconds AM" or "five past seven and nine seconds".', ''),
  makeQ('q-at9-2', 'advanced', 'adv-time-09', 'multiple-choice', 'How is 22:30:45 expressed in English with seconds?', '',
    [
      { id: 'a', text: 'Half past ten and forty-five seconds PM' },
      { id: 'b', text: "Ten o'clock sharp" },
      { id: 'c', text: 'Quarter past ten PM' },
      { id: 'd', text: 'Ten forty-five and thirty seconds AM' },
    ], 'a', '22:30:45 = 10:30:45 PM -> "half past ten and forty-five seconds PM".', ''),
  makeQ('q-at9-3', 'advanced', 'adv-time-09', 'multiple-choice', 'How many seconds are in 1 full hour (01:00:00)?', '',
    [
      { id: 'a', text: '3,600 seconds' },
      { id: 'b', text: '360 seconds' },
      { id: 'c', text: '6,000 seconds' },
      { id: 'd', text: '1,200 seconds' },
    ], 'a', '60 minutes × 60 seconds = 3,600 seconds.', ''),
  makeQ('q-at9-4', 'advanced', 'adv-time-09', 'multiple-choice', 'How do you read 00:00:01 aloud in English?', '',
    [
      { id: 'a', text: 'Twelve a.m. and one second / One second past midnight' },
      { id: 'b', text: 'Twelve p.m. and one minute' },
      { id: 'c', text: "One o'clock sharp" },
      { id: 'd', text: 'Ten seconds to midnight' },
    ], 'a', '00:00:01 is "twelve a.m. and one second" or "one second past midnight".', ''),
  makeQ('q-at9-5', 'advanced', 'adv-time-09', 'grammar', 'Why does 09:14:59 + 1 second become 09:15:00?', '',
    [
      { id: 'a', text: 'Time uses base-60, so 60 seconds roll over to +1 minute and 00 seconds.' },
      { id: 'b', text: 'Seconds reset every 100 ticks.' },
      { id: 'c', text: 'Minutes always advance by 5.' },
      { id: 'd', text: 'It only rolls over at noon.' },
    ], 'a', 'Base-60 rollover carries 60 seconds into 1 minute.', ''),
  makeQ('q-at9-6', 'advanced', 'adv-time-09', 'multiple-choice', 'If it is 07:00:00 UTC, what time is it in Phnom Penh (ICT = UTC+7)?', '',
    [
      { id: 'a', text: '14:00:00 ICT (fourteen hundred hours ICT)' },
      { id: 'b', text: '00:00:00 ICT (Midnight)' },
      { id: 'c', text: '12:00:00 ICT (Noon)' },
      { id: 'd', text: '15:00:00 ICT (3:00 PM)' },
    ], 'a', 'Phnom Penh is UTC+7: 07:00:00 + 07:00 = 14:00:00 ICT.', ''),
  makeQ('q-at9-7', 'advanced', 'adv-time-09', 'multiple-choice', 'A summit begins at 14:00:00 and lasts 02:45:30. When does it end?', '',
    [
      { id: 'a', text: '16:45:30 (four forty-five and thirty seconds p.m.)' },
      { id: 'b', text: '16:30:45' },
      { id: 'c', text: '17:45:30' },
      { id: 'd', text: '15:45:30' },
    ], 'a', '14:00:00 + 02:45:30 = 16:45:30.', ''),
  makeQ('q-at9-8', 'advanced', 'adv-time-09', 'fill-blank', 'Complete: "01:02:05 equals ___ total seconds."', '',
    [
      { id: 'a', text: '3,725' },
      { id: 'b', text: '3,625' },
      { id: 'c', text: '3,785' },
      { id: 'd', text: '1,205' },
    ], 'a', '3,600 + 120 + 5 = 3,725 seconds.', '', { correctTextAnswer: '3,725', alternativeAnswers: ['3725'] }),
  makeQ('q-at9-9', 'advanced', 'adv-time-09', 'multiple-choice', 'What is the elapsed time between 08:15:20 and 10:20:05?', '',
    [
      { id: 'a', text: '02:04:45 (two hours four minutes and forty-five seconds)' },
      { id: 'b', text: '02:05:15' },
      { id: 'c', text: '01:55:45' },
      { id: 'd', text: '02:04:15' },
    ], 'a', 'Borrow 1 min from 20m -> 10:19:65 − 08:15:20 = 02:04:45.', ''),
  makeQ('q-at9-10', 'advanced', 'adv-time-09', 'multiple-choice', 'If it is 21:30:00 UTC, what time is it in Phnom Penh (UTC+7)?', '',
    [
      { id: 'a', text: '04:30:00 ICT (next day)' },
      { id: 'b', text: '14:30:00 ICT (same day)' },
      { id: 'c', text: '28:30:00 ICT' },
      { id: 'd', text: '03:30:00 ICT (next day)' },
    ], 'a', '21:30 + 7h = 28:30 -> 04:30:00 ICT the next morning.', ''),
  makeQ('q-at9-11', 'advanced', 'adv-time-09', 'multiple-choice', 'How is "zero six zero five hours" written digitally?', '',
    [
      { id: 'a', text: '06:05:00' },
      { id: 'b', text: '16:05:00' },
      { id: 'c', text: '06:50:00' },
      { id: 'd', text: '00:65:00' },
    ], 'a', '"Zero six zero five hours" = 06:05:00.', ''),
  makeQ('q-at9-12', 'advanced', 'adv-time-09', 'grammar', 'Which statement accurately describes Cambodia\'s standard time zone?', '',
    [
      { id: 'a', text: 'Cambodia uses ICT (Indochina Time), which is always UTC+7.' },
      { id: 'b', text: 'Cambodia uses UTC−7.' },
      { id: 'c', text: 'Cambodia shifts forward by 1 hour every summer.' },
      { id: 'd', text: 'Cambodia matches UTC+0.' },
    ], 'a', 'Cambodia stays on ICT (UTC+7) year-round.', ''),
  makeQ('q-at9-13', 'advanced', 'adv-time-09', 'multiple-choice', 'How is 23:59:58 read naturally in 12-hour English?', '',
    [
      { id: 'a', text: 'Eleven fifty-nine and fifty-eight seconds PM' },
      { id: 'b', text: 'Eleven fifty-eight AM' },
      { id: 'c', text: 'Twelve fifty-nine PM' },
      { id: 'd', text: 'Two seconds past midnight' },
    ], 'a', '23:59:58 = 11:59:58 PM -> "eleven fifty-nine and fifty-eight seconds PM".', ''),
  makeQ('q-at9-14', 'advanced', 'adv-time-09', 'fill-blank', 'Complete: "15:00:00 ICT (UTC+7) equals ___ UTC."', '',
    [
      { id: 'a', text: '08:00:00' },
      { id: 'b', text: '22:00:00' },
      { id: 'c', text: '07:00:00' },
      { id: 'd', text: '09:00:00' },
    ], 'a', '15:00:00 − 07:00 = 08:00:00 UTC.', '', { correctTextAnswer: '08:00:00' }),
  makeQ('q-at9-15', 'advanced', 'adv-time-09', 'reading', 'Reading: How is the 07:05:09 morning feed time spoken in the passage?', '',
    [
      { id: 'a', text: 'Seven oh-five and nine seconds a.m.' },
      { id: 'b', text: 'Half past ten and forty-five seconds p.m.' },
      { id: 'c', text: 'Zero six zero five hours' },
      { id: 'd', text: 'Sixteen forty-five thirty' },
    ], 'a', '07:05:09 is spoken as "seven oh-five and nine seconds a.m.".', '', { readingPassage: PASSAGE_ADV_T9 }),
  makeQ('q-at9-16', 'advanced', 'adv-time-09', 'reading', 'Reading: What UTC phrase matches 14:00:00 ICT in the passage?', '',
    [
      { id: 'a', text: 'Zero seven hundred UTC (07:00:00 UTC)' },
      { id: 'b', text: 'Zero six zero five hours' },
      { id: 'c', text: 'Sixteen forty-five thirty' },
      { id: 'd', text: '22:30:45 ICT' },
    ], 'a', '14:00:00 ICT matches zero seven hundred UTC.', '', { readingPassage: PASSAGE_ADV_T9 }),
  makeQ('q-at9-17', 'advanced', 'adv-time-09', 'reading', 'Reading: At what timestamp does the night broadcast sign off?', '',
    [
      { id: 'a', text: '22:30:45 ("half past ten and forty-five seconds p.m.")' },
      { id: 'b', text: '07:05:09' },
      { id: 'c', text: '06:05:00' },
      { id: 'd', text: '16:45:30' },
    ], 'a', 'The night broadcast signs off at 22:30:45 ("half past ten and forty-five seconds p.m.").', '', { readingPassage: PASSAGE_ADV_T9 }),
  makeQ('q-at9-18', 'advanced', 'adv-time-09', 'audio-listen', 'Listen carefully: Which Phnom Penh timestamp matches 07:00:00 UTC?', '',
    [
      { id: 'a', text: '14:00:00 ICT (fourteen hundred ICT)' },
      { id: 'b', text: '06:05:00 ICT (zero six zero five)' },
      { id: 'c', text: '16:45:30 ICT' },
      { id: 'd', text: '00:00:00 ICT' },
    ], 'a', 'The audio states fourteen hundred ICT equals zero seven hundred UTC.', '',
    { audioText: 'Zero six zero five hours ICT precedes our fourteen hundred ICT briefing, which equals zero seven hundred UTC.' }),
  makeQ('q-at9-19', 'advanced', 'adv-time-09', 'multiple-choice', 'Director: "London set 07:00:00 UTC for 02:45:30." Analyst: ___', '',
    [
      { id: 'a', text: 'Since Phnom Penh is UTC+7, we begin at 14:00:00 ICT and end at 16:45:30.' },
      { id: 'b', text: 'We begin at 00:00:00 ICT and end at 02:45:30.' },
      { id: 'c', text: 'We begin at 07:00:00 ICT and end at 09:45:30.' },
      { id: 'd', text: 'We begin at 14:00:00 ICT and end at 15:45:30.' },
    ], 'a', '07:00 UTC + 7h = 14:00 ICT; + 02:45:30 = 16:45:30.', ''),
  makeQ('q-at9-20', 'advanced', 'adv-time-09', 'speaking', 'Speaking Practice: Say "Seven oh-five and nine seconds a.m., and fourteen hundred hours ICT."', '',
    [
      { id: 'a', text: 'Seven oh-five and nine seconds a.m., and fourteen hundred hours ICT.' },
      { id: 'b', text: 'Seven fifty and nine seconds a.m.' },
      { id: 'c', text: 'Fourteen zero zero o\'clock ICT.' },
      { id: 'd', text: 'Ten o\'clock sharp.' },
    ], 'a', 'Read HH:MM:SS as hour/minute + "and [SS] seconds", and exact 24h hours as "[H] hundred hours".', '',
    {
      audioText: 'Seven oh-five and nine seconds a.m., and fourteen hundred hours ICT.',
      speakingPrompt: {
        targetSentence: 'Seven oh-five and nine seconds a.m., and fourteen hundred hours ICT.',
        targetPhonetic: '/ˈsevən oʊ faɪv ænd naɪn ˈsekəndz ... ˌfɔːrˈtiːn ˈhʌndrəd ˈaʊərz aɪ siː tiː/',
        targetKhmer: '7:05:09 AM · 14:00:00 ICT (2:00 PM)',
      },
    }),
];
