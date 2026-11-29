import { subjectToSlug, type Question } from '@/lib/questions';

// One Question type for the whole app lives in @/lib/questions.
// Re-exported here so existing imports keep working.
export type { Question };

export interface NewsPost {
  id: string;
  title: string;
  category: 'JAMB CAPS' | 'Admission List' | 'Post-UTME' | 'Noticeboard';
  schoolName: string;
  date: string;
  commentsCount: number;
  summary: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  school: string;
  score: number;
  subjects: string[];
  timeTaken: string;
}

export { SUBJECTS } from '@/lib/questions';

const SEED_QUESTIONS: Question[] = [
  // Use of English
  {
    id: 'eng-1',
    examType: 'JAMB',
    subject: 'Use of English',
    year: 2025,
    questionText:
      'Choose the option that best completes the gap: Neither the principal nor the teachers _____ aware of the sudden change in the timetable.',
    options: { A: 'was', B: 'were', C: 'is', D: 'has been' },
    correctOption: 'B',
    explanation:
      'With "neither...nor", the verb agrees with the nearer subject ("the teachers", which is plural), so "were" is correct.',
  },
  {
    id: 'eng-2',
    examType: 'JAMB',
    subject: 'Use of English',
    year: 2025,
    questionText:
      'Choose the word opposite in meaning to the underlined word: The governor gave a **candid** assessment of the state’s finances.',
    options: { A: 'frank', B: 'evasive', C: 'honest', D: 'detailed' },
    correctOption: 'B',
    explanation:
      '"Candid" means truthful and straightforward. Its opposite among the options is "evasive" (avoiding giving a direct answer).',
  },
  {
    id: 'eng-3',
    examType: 'JAMB',
    subject: 'Use of English',
    year: 2024,
    questionText:
      'Select the option that best explains the meaning of the idiom: "Tunde decided to **bite the bullet** and retake the UTME."',
    options: {
      A: 'To eat something hard',
      B: 'To face a difficult situation with courage',
      C: 'To give up on his dream',
      D: 'To argue with the invigilator',
    },
    correctOption: 'B',
    explanation:
      '"Bite the bullet" means to endure a painful or difficult situation with courage and determination.',
  },
  {
    id: 'eng-4',
    examType: 'JAMB',
    subject: 'Use of English',
    year: 2024,
    questionText:
      'Identify the word that has the same vowel sound as the underlined letters in "b**ea**d".',
    options: { A: 'bread', B: 'head', C: 'seed', D: 'said' },
    correctOption: 'C',
    explanation:
      '"Bead" has the long /iː/ vowel sound, which matches "seed" (/siːd/). "Bread", "head", and "said" have /e/.',
  },

  // Mathematics
  {
    id: 'math-1',
    examType: 'JAMB',
    subject: 'Mathematics',
    year: 2025,
    questionText: 'If 3^(2x - 1) = 27, find the value of x.',
    options: { A: '1', B: '2', C: '3', D: '4' },
    correctOption: 'B',
    explanation:
      '27 = 3³. Therefore, 3^(2x - 1) = 3³ ⇒ 2x - 1 = 3 ⇒ 2x = 4 ⇒ x = 2.',
  },
  {
    id: 'math-2',
    examType: 'JAMB',
    subject: 'Mathematics',
    year: 2025,
    questionText:
      'A bag contains 4 red balls and 6 blue balls. If a ball is picked at random, what is the probability that it is red?',
    options: { A: '2/5', B: '3/5', C: '1/4', D: '2/3' },
    correctOption: 'A',
    explanation:
      'Total balls = 4 + 6 = 10. Probability of red = 4/10 = 2/5.',
  },
  {
    id: 'math-3',
    examType: 'JAMB',
    subject: 'Mathematics',
    year: 2024,
    questionText: 'Find the derivative of y = 3x⁴ - 2x² + 5x - 7 with respect to x.',
    options: {
      A: '12x³ - 4x + 5',
      B: '12x³ - 2x + 5',
      C: '3x³ - 4x + 5',
      D: '12x⁴ - 4x² + 5',
    },
    correctOption: 'A',
    explanation:
      'Using the power rule d/dx(xⁿ) = n·xⁿ⁻¹: dy/dx = 12x³ - 4x + 5.',
  },
  {
    id: 'math-4',
    examType: 'JAMB',
    subject: 'Mathematics',
    year: 2024,
    questionText:
      'The sum of the interior angles of a regular polygon is 1080°. How many sides does the polygon have?',
    options: { A: '6', B: '7', C: '8', D: '10' },
    correctOption: 'C',
    explanation:
      'Sum of interior angles = (n - 2) × 180° = 1080° ⇒ n - 2 = 6 ⇒ n = 8 (an octagon).',
  },

  // Biology
  {
    id: 'bio-1',
    examType: 'JAMB',
    subject: 'Biology',
    year: 2025,
    questionText:
      'Which of the following organelles is responsible for cellular respiration and ATP production?',
    options: {
      A: 'Ribosome',
      B: 'Mitochondrion',
      C: 'Golgi apparatus',
      D: 'Lysosome',
    },
    correctOption: 'B',
    explanation:
      'The mitochondrion is known as the powerhouse of the cell because it generates ATP through aerobic respiration.',
  },
  {
    id: 'bio-2',
    examType: 'JAMB',
    subject: 'Biology',
    year: 2025,
    questionText:
      'In plants, the transport of manufactured food from the leaves to other parts occurs through the:',
    options: { A: 'Xylem', B: 'Phloem', C: 'Cambium', D: 'Cortex' },
    correctOption: 'B',
    explanation:
      'Phloem tissue translocates manufactured organic food (sucrose) from leaves to storage organs and growing regions.',
  },
  {
    id: 'bio-3',
    examType: 'JAMB',
    subject: 'Biology',
    year: 2024,
    questionText: 'Which blood group is known as the universal recipient?',
    options: { A: 'Group O', B: 'Group A', C: 'Group B', D: 'Group AB' },
    correctOption: 'D',
    explanation:
      'Individuals with blood group AB have neither anti-A nor anti-B antibodies in their plasma, so they can receive red blood cells from any ABO group.',
  },

  // Chemistry
  {
    id: 'chem-1',
    examType: 'JAMB',
    subject: 'Chemistry',
    year: 2025,
    questionText: 'What is the oxidation number of Chromium in K₂Cr₂O₇?',
    options: { A: '+3', B: '+6', C: '+7', D: '+2' },
    correctOption: 'B',
    explanation:
      '2(+1) + 2x + 7(-2) = 0 ⇒ 2 + 2x - 14 = 0 ⇒ 2x = 12 ⇒ x = +6.',
  },
  {
    id: 'chem-2',
    examType: 'JAMB',
    subject: 'Chemistry',
    year: 2025,
    questionText:
      'Which gas is evolved when dilute hydrochloric acid reacts with calcium carbonate?',
    options: {
      A: 'Hydrogen',
      B: 'Oxygen',
      C: 'Carbon (IV) oxide',
      D: 'Chlorine',
    },
    correctOption: 'C',
    explanation:
      'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g). Carbon (IV) oxide (CO₂) is evolved.',
  },
  {
    id: 'chem-3',
    examType: 'JAMB',
    subject: 'Chemistry',
    year: 2024,
    questionText:
      'The separation of a mixture of crude oil into its various fractions is achieved by:',
    options: {
      A: 'Simple distillation',
      B: 'Fractional distillation',
      C: 'Chromatography',
      D: 'Filtration',
    },
    correctOption: 'B',
    explanation:
      'Crude oil fractions have different boiling point ranges, so fractional distillation is used to separate them.',
  },

  // Physics
  {
    id: 'phy-1',
    examType: 'JAMB',
    subject: 'Physics',
    year: 2025,
    questionText:
      'A car accelerates uniformly from rest at 4 m/s² for 5 seconds. Calculate the distance covered.',
    options: { A: '20 m', B: '40 m', C: '50 m', D: '100 m' },
    correctOption: 'C',
    explanation:
      'Using s = ut + ½at², with u = 0, a = 4 m/s², t = 5 s: s = 0 + ½(4)(5²) = 2 × 25 = 50 m.',
  },
  {
    id: 'phy-2',
    examType: 'JAMB',
    subject: 'Physics',
    year: 2025,
    questionText: 'Which of the following is a vector quantity?',
    options: { A: 'Speed', B: 'Mass', C: 'Work', D: 'Momentum' },
    correctOption: 'D',
    explanation:
      'Momentum (mass × velocity) has both magnitude and direction, making it a vector quantity.',
  },
  {
    id: 'phy-3',
    examType: 'JAMB',
    subject: 'Physics',
    year: 2024,
    questionText:
      'If a wave has a frequency of 50 Hz and a wavelength of 6 m, what is its velocity?',
    options: { A: '8.3 m/s', B: '56 m/s', C: '300 m/s', D: '150 m/s' },
    correctOption: 'C',
    explanation: 'Wave speed v = fλ = 50 Hz × 6 m = 300 m/s.',
  },

  // Economics
  {
    id: 'econ-1',
    examType: 'JAMB',
    subject: 'Economics',
    year: 2025,
    questionText:
      'The basic economic problem of every society arises because of:',
    options: {
      A: 'Unlimited resources and limited wants',
      B: 'Scarcity of resources relative to unlimited wants',
      C: 'High rate of inflation',
      D: 'Lack of money in circulation',
    },
    correctOption: 'B',
    explanation:
      'Scarcity—the fact that human wants are unlimited while productive resources are limited—is the fundamental economic problem.',
  },
  {
    id: 'econ-2',
    examType: 'JAMB',
    subject: 'Economics',
    year: 2024,
    questionText:
      'When the price of a commodity rises and total revenue increases, the demand for the commodity is:',
    options: {
      A: 'Elastic',
      B: 'Inelastic',
      C: 'Unitary elastic',
      D: 'Perfectly elastic',
    },
    correctOption: 'B',
    explanation:
      'For an inelastic demand, quantity demanded changes by a smaller percentage than price, so a price rise increases total revenue.',
  },

  // Government
  {
    id: 'gov-1',
    examType: 'JAMB',
    subject: 'Government',
    year: 2025,
    questionText:
      'The 1979 Constitution of Nigeria introduced which system of government?',
    options: {
      A: 'Parliamentary system',
      B: 'Presidential system',
      C: 'Confederal system',
      D: 'Unitary system',
    },
    correctOption: 'B',
    explanation:
      'Nigeria switched from the British-style Parliamentary system (1960/1963) to the Executive Presidential system under the 1979 Constitution.',
  },
  {
    id: 'gov-2',
    examType: 'JAMB',
    subject: 'Government',
    year: 2024,
    questionText:
      'Which organ of government is responsible for interpreting the laws?',
    options: {
      A: 'Executive',
      B: 'Legislature',
      C: 'Judiciary',
      D: 'Civil Service',
    },
    correctOption: 'C',
    explanation:
      'The Judiciary (courts and judges) interprets the law and settles disputes.',
  },
];
/**
 * Subjects are canonicalised to ALOC slugs on export.
 *
 * The seed used display names ("Use of English"), while every consumer keys on
 * the slug ("english-language"). That mismatch made each subject filter return
 * zero rows, so the CBT fell back to an empty exam even though seeds existed.
 */
export const QUESTIONS: Question[] = SEED_QUESTIONS.map((q) => ({
  ...q,
  subject: subjectToSlug(q.subject),
}));

// News is published only when it can be traced to an official source.
// Empty is the honest default: a wrong cut-off mark can cost a student a year.
export const NEWS_POSTS: NewsPost[] = [];

// Real leaderboard rows come from public.cbt_attempts where is_public = true.
// Never seed this with invented names and scores.
export const LEADERBOARD: LeaderboardEntry[] = [];
