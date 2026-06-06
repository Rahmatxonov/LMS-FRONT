export type StaticGameMode = 'quiz' | 'rapid_tf' | 'word_race';

export interface StaticQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: number;
  timeLimitSec: number;
}

export interface StaticTopic {
  id: string;
  title: string;
  description: string;
  questionsByMode: Record<StaticGameMode, StaticQuestion[]>;
}

export interface GameModeMeta {
  id: StaticGameMode;
  title: string;
  description: string;
  badge: string;
}

export const GAME_MODES: GameModeMeta[] = [
  {
    id: 'quiz',
    title: 'Quiz Blitz',
    description: 'Klassik test, tez javob - ko‘proq ball.',
    badge: 'Kahoot style',
  },
  {
    id: 'rapid_tf',
    title: 'True/False Turbo',
    description: 'Faqat 2 variant: To‘g‘ri yoki Noto‘g‘ri.',
    badge: 'Tezkor',
  },
  {
    id: 'word_race',
    title: 'Word Race',
    description: 'Mavzuga oid kalit so‘zni topish o‘yini.',
    badge: 'Yangi',
  },
];

export const STATIC_TOPICS: StaticTopic[] = [
  {
    id: 'algebra-basic',
    title: 'Algebra asoslari',
    description: 'Oddiy algebraik amallar va tenglamalar.',
    questionsByMode: {
      quiz: [
        { id: 'alg-q1', prompt: '2x + 6 = 16. x ni toping.', options: ['4', '5', '6', '8'], correctAnswer: 1, timeLimitSec: 20 },
        { id: 'alg-q2', prompt: '3(2 + x) = 15 bo‘lsa, x = ?', options: ['1', '2', '3', '4'], correctAnswer: 2, timeLimitSec: 20 },
        { id: 'alg-q3', prompt: 'x/4 = 3 bo‘lsa, x = ?', options: ['7', '10', '12', '14'], correctAnswer: 2, timeLimitSec: 15 },
      ],
      rapid_tf: [
        { id: 'alg-tf1', prompt: '5x = 25 bo‘lsa, x = 5.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 0, timeLimitSec: 10 },
        { id: 'alg-tf2', prompt: '2(x + 1) = 2x + 1.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 1, timeLimitSec: 10 },
        { id: 'alg-tf3', prompt: 'x^2 ifodasi har doim manfiy emas.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 0, timeLimitSec: 10 },
      ],
      word_race: [
        { id: 'alg-w1', prompt: 'Noma’lum son odatda qaysi harf bilan belgilanadi?', options: ['x', 'z', 'm', 'p'], correctAnswer: 0, timeLimitSec: 12 },
        { id: 'alg-w2', prompt: '2x + 3 ifoda turi nima?', options: ['Tenglama', 'Formulа', 'Ifoda', 'Funksiya'], correctAnswer: 2, timeLimitSec: 12 },
        { id: 'alg-w3', prompt: 'x ning qiymatini topish jarayoni nima deyiladi?', options: ['Soddalashtirish', 'Yechish', 'Taqqoslash', 'Isbot'], correctAnswer: 1, timeLimitSec: 12 },
      ],
    },
  },
  {
    id: 'english-grammar',
    title: 'English Grammar',
    description: 'Present/Past tenses va basic grammar.',
    questionsByMode: {
      quiz: [
        { id: 'eng-q1', prompt: 'She ____ to school every day.', options: ['go', 'goes', 'going', 'gone'], correctAnswer: 1, timeLimitSec: 20 },
        { id: 'eng-q2', prompt: 'They ____ football yesterday.', options: ['play', 'played', 'plays', 'playing'], correctAnswer: 1, timeLimitSec: 20 },
        { id: 'eng-q3', prompt: 'I have ____ my homework.', options: ['do', 'did', 'done', 'doing'], correctAnswer: 2, timeLimitSec: 15 },
      ],
      rapid_tf: [
        { id: 'eng-tf1', prompt: '"He don’t like coffee" grammatically correct.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 1, timeLimitSec: 10 },
        { id: 'eng-tf2', prompt: '"We were happy" past tense.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 0, timeLimitSec: 10 },
        { id: 'eng-tf3', prompt: '"An apple" maqolasi to‘g‘ri ishlatilgan.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 0, timeLimitSec: 10 },
      ],
      word_race: [
        { id: 'eng-w1', prompt: 'Present simpleda "he/she" bilan qaysi qo‘shimcha?', options: ['-ed', '-ing', '-s', '-ly'], correctAnswer: 2, timeLimitSec: 12 },
        { id: 'eng-w2', prompt: 'Past tense signali bo‘ladigan so‘z:', options: ['now', 'always', 'yesterday', 'tomorrow'], correctAnswer: 2, timeLimitSec: 12 },
        { id: 'eng-w3', prompt: '"I ___ a student."', options: ['is', 'am', 'are', 'be'], correctAnswer: 1, timeLimitSec: 12 },
      ],
    },
  },
  {
    id: 'it-fundamentals',
    title: 'IT Fundamentals',
    description: 'Frontend, backend va internet asoslari.',
    questionsByMode: {
      quiz: [
        { id: 'it-q1', prompt: 'HTML nimani belgilaydi?', options: ['Stil', 'Struktura', 'Server', 'Database'], correctAnswer: 1, timeLimitSec: 20 },
        { id: 'it-q2', prompt: 'CSS ning vazifasi?', options: ['Mantiq', 'Ma’lumot saqlash', 'Dizayn va stil', 'Deploy'], correctAnswer: 2, timeLimitSec: 20 },
        { id: 'it-q3', prompt: 'HTTP status 404 nimani bildiradi?', options: ['Server xato', 'Topilmadi', 'Success', 'Forbidden'], correctAnswer: 1, timeLimitSec: 15 },
      ],
      rapid_tf: [
        { id: 'it-tf1', prompt: 'JavaScript browserda ham ishlaydi.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 0, timeLimitSec: 10 },
        { id: 'it-tf2', prompt: 'CSS backend tilidir.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 1, timeLimitSec: 10 },
        { id: 'it-tf3', prompt: 'Git versiya nazorati tizimi.', options: ['To‘g‘ri', 'Noto‘g‘ri'], correctAnswer: 0, timeLimitSec: 10 },
      ],
      word_race: [
        { id: 'it-w1', prompt: 'Frontendda tugma yaratish uchun odatda qaysi tag?', options: ['<a>', '<p>', '<button>', '<img>'], correctAnswer: 2, timeLimitSec: 12 },
        { id: 'it-w2', prompt: 'Kod ombori platformasi:', options: ['Notion', 'Figma', 'GitHub', 'Canva'], correctAnswer: 2, timeLimitSec: 12 },
        { id: 'it-w3', prompt: 'Serverga so‘rov yuborish protokoli:', options: ['HTTP', 'SSD', 'RAM', 'USB'], correctAnswer: 0, timeLimitSec: 12 },
      ],
    },
  },
];
