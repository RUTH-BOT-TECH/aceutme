/**
 * Deterministic question generation from the JAMB Mathematics syllabus.
 *
 * Why this exists: a question bank is finite and someone else's. The JAMB
 * syllabus is public, so a topic like "mean of ungrouped data" can be turned into
 * unlimited questions where the answer is *computed*, not recalled. That means
 * the answer can never be wrong and the explanation is always correct.
 *
 * Every generator is seeded, so the same seed always produces the same question.
 * That keeps server and client in agreement and makes questions testable.
 */

export interface GenQuestion {
  id: string;
  topicId: string;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  answer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

// ── seeded RNG (mulberry32) ───────────────────────────────────────────────────
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rand = () => number;
const int = (r: Rand, lo: number, hi: number) => Math.floor(r() * (hi - lo + 1)) + lo;
const pickOne = <T>(r: Rand, arr: T[]): T => arr[int(r, 0, arr.length - 1)];

/** Build options from the right answer plus distractors, shuffled deterministically. */
function buildOptions(
  r: Rand,
  answer: string,
  wrong: string[],
): { options: { A: string; B: string; C: string; D: string }; answer: 'A' | 'B' | 'C' | 'D' } {
  const seen = new Set([answer]);
  const distractors: string[] = [];
  for (const w of wrong) {
    if (distractors.length >= 3) break;
    if (!seen.has(w)) {
      seen.add(w);
      distractors.push(w);
    }
  }
  // Pad if a distractor collided, so we always have four distinct options.
  let pad = 1;
  while (distractors.length < 3) {
    const extra = String(pad++);
    if (!seen.has(extra)) {
      seen.add(extra);
      distractors.push(extra);
    }
  }

  const all = [answer, ...distractors];
  for (let i = all.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [all[i], all[j]] = [all[j], all[i]];
  }
  const keys: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const options = { A: all[0], B: all[1], C: all[2], D: all[3] };
  const answerKey = keys[all.indexOf(answer)];
  return { options, answer: answerKey };
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const simplify = (n: number, d: number) => {
  const g = gcd(n, d) || 1;
  return `${n / g}/${d / g}`;
};

// ── generators ───────────────────────────────────────────────────────────────

function meanOfNumbers(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const n = int(r, 4, 6);
  const nums: number[] = [];
  // Choose numbers so the mean is a whole number — no messy answers.
  const mean = int(r, 8, 40);
  let running = 0;
  for (let i = 0; i < n - 1; i++) {
    const v = int(r, mean - 12, mean + 12);
    nums.push(v);
    running += v;
  }
  nums.push(mean * n - running);
  const sum = nums.reduce((a, b) => a + b, 0);
  const answer = String(mean);
  const wrong = [
    String(sum),
    String(mean + int(r, 1, 4)),
    String(mean - int(r, 1, 4)),
  ];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `Find the mean of the numbers ${nums.join(', ')}.`,
    options,
    answer: key,
    explanation: `Add the numbers: ${nums.join(' + ')} = ${sum}. There are ${n} numbers, so the mean is ${sum} ÷ ${n} = ${mean}.`,
  };
}

function simpleInterest(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const P = int(r, 2, 40) * 5000;
  const R = pickOne(r, [2, 4, 5, 8, 10, 12, 15]);
  const T = int(r, 2, 5);
  const interest = (P * R * T) / 100;
  const answer = `₦${interest.toLocaleString('en-NG')}`;
  const wrong = [
    `₦${((P * R) / 100).toLocaleString('en-NG')}`,
    `₦${(P + interest).toLocaleString('en-NG')}`,
    `₦${(interest / T).toLocaleString('en-NG')}`,
  ];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `Find the simple interest on ₦${P.toLocaleString('en-NG')} for ${T} years at ${R}% per annum.`,
    options,
    answer: key,
    explanation: `Simple interest = (P × R × T) ÷ 100 = (${P.toLocaleString('en-NG')} × ${R} × ${T}) ÷ 100 = ₦${interest.toLocaleString('en-NG')}.`,
  };
}

function percentageError(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  // trueVal must divide cleanly by every error percentage offered, otherwise the
  // measured value prints as a decimal ("514.5 g") and the question looks broken.
  const trueVal = int(r, 2, 9) * 100;
  const errPct = pickOne(r, [2, 4, 5, 10]);
  const error = (trueVal * errPct) / 100;
  const answer = `${errPct}%`;
  const wrong = [`${errPct * 2}%`, `${errPct / 2}%`, `${errPct + 5}%`];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `A student measured the mass of a body as ${trueVal + error} g instead of ${trueVal} g. What is the percentage error?`,
    options,
    answer: key,
    explanation: `Error = ${trueVal + error} − ${trueVal} = ${error} g. Percentage error = (${error} ÷ ${trueVal}) × 100% = ${errPct}%.`,
  };
}

function baseConversion(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const base = pickOne(r, [2, 3, 5, 6, 8]);
  const value = int(r, 20, 120);
  // Render value in the given base
  const digits: string[] = [];
  let v = value;
  while (v > 0) {
    digits.unshift(String(v % base));
    v = Math.floor(v / base);
  }
  const inBase = digits.join('');
  const answer = String(value);
  const wrong = [String(value + 1), String(value - 1), String(value + base)];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  const expansion = digits
    .map((d, i) => `${d}×${base}^${digits.length - 1 - i}`)
    .reverse()
    .join(' + ');
  return {
    question: `Convert ${inBase} (base ${base}) to base 10.`,
    options,
    answer: key,
    explanation: `${inBase} in base ${base} = ${expansion} = ${value}.`,
  };
}

function probabilityTwoEvents(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const red = int(r, 2, 8);
  const blue = int(r, 2, 8);
  const total = red + blue;
  const answer = simplify(red, total);
  const wrong = [simplify(blue, total), simplify(red, total - 1), simplify(total, red)];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `A bag contains ${red} red balls and ${blue} blue balls. One ball is picked at random. What is the probability that it is red?`,
    options,
    answer: key,
    explanation: `Total balls = ${red} + ${blue} = ${total}. Probability of red = ${red}/${total} = ${answer}.`,
  };
}

function areaOfCircle(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const radius = int(r, 2, 14);
  const pi = pickOne(r, [22, 3.14]);
  const exact = pi === 22 ? (22 * radius * radius) / 7 : Number((3.14 * radius * radius).toFixed(2));
  const unit = exact === Math.floor(exact);
  const answer = unit ? `${exact}` : `${exact}`;
  const wrong = [
    `${Number(((pi === 22 ? (22 / 7) : 3.14) * 2 * radius).toFixed(2))}`,
    `${Number((exact * 2).toFixed(2))}`,
    `${Number((exact / 2).toFixed(2))}`,
  ];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `Find the area of a circle of radius ${radius} cm. (Take π = ${pi === 22 ? '22/7' : '3.14'})`,
    options,
    answer: key,
    explanation: `Area = πr² = ${pi === 22 ? '22/7' : '3.14'} × ${radius}² = ${answer} cm².`,
  };
}

function quadraticRoots(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const p = int(r, 1, 7);
  const q = int(r, 1, 7);
  // (x - p)(x - q) = x² - (p+q)x + pq
  const b = -(p + q);
  const c = p * q;
  const sign = (n: number) => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`);
  const answer = `x = ${p} or x = ${q}`;
  const wrong = [
    `x = ${-p} or x = ${-q}`,
    `x = ${p} or x = ${-q}`,
    `x = ${p + q} or x = ${p * q}`,
  ];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `Solve the equation x² ${sign(b)}x ${sign(c)} = 0.`,
    options,
    answer: key,
    explanation: `Factorise: (x − ${p})(x − ${q}) = 0, so x = ${p} or x = ${q}.`,
  };
}

function arithmeticProgression(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const a = int(r, 2, 15);
  const d = int(r, 2, 9);
  const n = int(r, 6, 15);
  const last = a + (n - 1) * d;
  const answer = String(last);
  const wrong = [String(last + d), String(last - d), String(a + n * d)];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `The first term of an AP is ${a} and the common difference is ${d}. Find the ${n}th term.`,
    options,
    answer: key,
    explanation: `Tₙ = a + (n − 1)d = ${a} + (${n} − 1)${d} = ${a} + ${(n - 1) * d} = ${last}.`,
  };
}

function differentiation(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const a = int(r, 2, 9);
  const n = int(r, 2, 5);
  const c = int(r, 1, 9);
  const answer = `${a * n}x^${n - 1} + ${c}`;
  const wrong = [
    `${a}x^${n - 1} + ${c}`,
    `${a * n}x^${n} + ${c}`,
    `${a * n}x^${n - 1}`,
  ];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `Differentiate y = ${a}x^${n} + ${c}x with respect to x.`,
    options,
    answer: key,
    explanation: `Using d/dx(axⁿ) = n·a·xⁿ⁻¹: dy/dx = ${a * n}x^${n - 1} + ${c}.`,
  };
}

function trigonometry(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const angle = pickOne(r, [30, 45, 60]);
  const table: Record<number, { sin: string; cos: string; tan: string }> = {
    30: { sin: '1/2', cos: '√3/2', tan: '1/√3' },
    45: { sin: '1/√2', cos: '1/√2', tan: '1' },
    60: { sin: '√3/2', cos: '1/2', tan: '√3' },
  };
  const which = pickOne(r, ['sin', 'cos', 'tan'] as const);
  const answer = table[angle][which];
  const others = (['sin', 'cos', 'tan'] as const)
    .filter((k) => k !== which)
    .map((k) => table[angle][k]);
  const { options, answer: key } = buildOptions(r, answer, [...others, table[angle === 30 ? 60 : 30][which]]);
  return {
    question: `Without using tables, find the value of ${which} ${angle}°.`,
    options,
    answer: key,
    explanation: `From the standard angles: sin 30° = 1/2, cos 30° = √3/2, sin 45° = cos 45° = 1/√2, sin 60° = √3/2, cos 60° = 1/2. Therefore ${which} ${angle}° = ${answer}.`,
  };
}

function statisticsRange(r: Rand): Omit<GenQuestion, 'id' | 'topicId'> {
  const n = int(r, 5, 7);
  const set: number[] = [];
  for (let i = 0; i < n; i++) set.push(int(r, 2, 60));
  const sorted = [...set].sort((a, b) => a - b);
  const median = sorted[Math.floor(n / 2)];
  const answer = String(median);
  const wrong = [String(sorted[0]), String(sorted[n - 1]), String(Math.round(sorted.reduce((a, b) => a + b, 0) / n))];
  const { options, answer: key } = buildOptions(r, answer, wrong);
  return {
    question: `Find the median of: ${set.join(', ')}.`,
    options,
    answer: key,
    explanation: `Arrange in order: ${sorted.join(', ')}. With ${n} values the middle one is ${median}.`,
  };
}

type Gen = (r: Rand) => Omit<GenQuestion, 'id' | 'topicId'>;

const GENERATORS: Record<string, Gen> = {
  statistics: statisticsRange,
  probability: probabilityTwoEvents,
  'fractions-decimals': (r) => (r() < 0.5 ? simpleInterest(r) : percentageError(r)),
  'number-bases': baseConversion,
  equations: quadraticRoots,
  progressions: arithmeticProgression,
  differentiation,
  trigonometry,
  mensuration: areaOfCircle,
};

export function canGenerate(topicId: string): boolean {
  return topicId in GENERATORS;
}

export function generateQuestions(topicId: string, count: number, seed = 1): GenQuestion[] {
  const gen = GENERATORS[topicId];
  if (!gen) return [];
  const base = typeof seed === 'number' ? seed : 1;
  const out: GenQuestion[] = [];
  const seen = new Set<string>();

  // Deterministic distinct questions: march the seed until we have enough.
  let attempt = 0;
  while (out.length < count && attempt < count * 40) {
    const r = rng(base * 7919 + attempt * 104729 + topicId.length * 31);
    const q = gen(r);
    attempt++;
    if (seen.has(q.question)) continue;
    seen.add(q.question);
    out.push({ ...q, id: `${topicId}-${base}-${out.length}`, topicId });
  }
  return out;
}

/** Mean of the generator set — used by the topic page to show how many drills exist. */
export const GENERATABLE_TOPIC_IDS = Object.keys(GENERATORS);
