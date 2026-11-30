/**
 * JAMB syllabus map — the backbone every competitor has and we did not.
 *
 * TestDriller's headline feature is not its question count, it is "Practice By
 * Topics": every question carries a syllabus topic, so a student drills one weak
 * area and gets topic-level performance. You cannot build that without first
 * encoding the syllabus itself.
 *
 * Sections and topics below follow the published JAMB UTME syllabus for each
 * subject. `generated: true` marks the topics we can produce unlimited practice
 * questions for on demand (see src/lib/mathgen.ts) — no question bank, no API key.
 */

export interface SyllabusTopic {
  id: string;
  name: string;
  note?: string;
  /** True when we can generate questions for this topic on demand. */
  generated?: boolean;
}

export interface SyllabusSection {
  id: string;
  title: string;
  topics: SyllabusTopic[];
}

export interface SubjectSyllabus {
  slug: string;
  sections: SyllabusSection[];
}

export const MATHEMATICS_SYLLABUS: SubjectSyllabus = {
  slug: 'mathematics',
  sections: [
    {
      id: 'number',
      title: 'Number and Numeration',
      topics: [
        { id: 'number-bases', name: 'Number bases', note: 'Conversion between bases and operations', generated: true },
        {
          id: 'fractions-decimals',
          name: 'Fractions, decimals, approximations and percentages',
          note: 'Percentage errors, simple interest, profit and loss, ratio and VAT',
          generated: true,
        },
        { id: 'indices-logarithms', name: 'Indices, logarithms and surds', note: 'Laws of indices and logarithms, standard form', generated: true },
        { id: 'sets', name: 'Sets', note: 'Venn diagrams, union and intersection of sets' },
      ],
    },
    {
      id: 'algebra',
      title: 'Algebra',
      topics: [
        { id: 'polynomials', name: 'Polynomials', note: 'Simplification, factorisation, remainder and factor theorem' },
        { id: 'equations', name: 'Equations', note: 'Quadratic and simultaneous equations', generated: true },
        { id: 'variation', name: 'Variation', note: 'Direct, inverse, joint and partial variation' },
        { id: 'inequalities', name: 'Inequalities', note: 'Linear inequalities in one and two variables' },
        { id: 'progressions', name: 'Progressions', note: 'Arithmetic and geometric progression', generated: true },
        { id: 'binary-operations', name: 'Binary operations', note: 'Closure, commutativity, identity and inverse' },
      ],
    },
    {
      id: 'geometry',
      title: 'Geometry and Trigonometry',
      topics: [
        { id: 'euclidean-geometry', name: 'Euclidean geometry', note: 'Angles, circles, polygons and theorems' },
        { id: 'mensuration', name: 'Mensuration', note: 'Perimeter, area, surface area and volume', generated: true },
        { id: 'coordinate-geometry', name: 'Coordinate geometry', note: 'Gradient, distance, midpoint, straight lines' },
        { id: 'trigonometry', name: 'Trigonometry', note: 'Ratios, identities, graphs and triangles', generated: true },
        { id: 'loci', name: 'Loci', note: 'Loci in two dimensions' },
      ],
    },
    {
      id: 'calculus',
      title: 'Calculus',
      topics: [
        { id: 'differentiation', name: 'Differentiation', note: 'Rules of differentiation, maxima and minima', generated: true },
        { id: 'integration', name: 'Integration', note: 'Indefinite and definite integrals' },
      ],
    },
    {
      id: 'statistics',
      title: 'Statistics and Probability',
      topics: [
        { id: 'statistics', name: 'Statistics', note: 'Mean, median, mode, range, standard deviation', generated: true },
        { id: 'probability', name: 'Probability', note: 'Independent and complementary events', generated: true },
        { id: 'permutation', name: 'Permutation and combination', note: 'Arrangements and selections' },
      ],
    },
  ],
};

/**
 * Section-level syllabus for the other subjects. Accurate at section/topic
 * level; topic-level generation is Mathematics first because its answers can be
 * verified by computation rather than prose.
 */
export const OTHER_SYLLABUS: SubjectSyllabus[] = [
  {
    slug: 'english-language',
    sections: [
      {
        id: 'comprehension',
        title: 'Comprehension and Summary',
        topics: [
          { id: 'comprehension', name: 'Comprehension passages', note: 'Main idea, inference, tone and attitude' },
          { id: 'summary', name: 'Summary writing', note: 'Identifying main points and concise expression' },
        ],
      },
      {
        id: 'lexis',
        title: 'Lexis and Structure',
        topics: [
          { id: 'synonyms', name: 'Synonyms', note: 'Words nearest in meaning' },
          { id: 'antonyms', name: 'Antonyms', note: 'Words opposite in meaning' },
          { id: 'idioms', name: 'Idioms, phrasal verbs and figures of speech' },
          { id: 'sentence-interpretation', name: 'Sentence interpretation' },
          { id: 'grammar', name: 'Grammar and structure', note: 'Concord, tense, prepositions, concord traps' },
        ],
      },
      {
        id: 'oral',
        title: 'Oral Forms',
        topics: [
          { id: 'vowels', name: 'Vowel sounds' },
          { id: 'consonants', name: 'Consonant sounds' },
          { id: 'stress', name: 'Stress and intonation' },
        ],
      },
      {
        id: 'novel',
        title: 'Prescribed Novel',
        topics: [{ id: 'lekki-headmaster', name: 'The Lekki Headmaster (2026 set text)' }],
      },
    ],
  },
  {
    slug: 'physics',
    sections: [
      {
        id: 'mechanics',
        title: 'Mechanics',
        topics: [
          { id: 'measurement', name: 'Measurement and units' },
          { id: 'motion', name: 'Motion, force and friction' },
          { id: 'work-energy', name: 'Work, energy and power' },
          { id: 'machines', name: 'Simple machines and equilibrium' },
        ],
      },
      {
        id: 'waves',
        title: 'Waves and Optics',
        topics: [
          { id: 'wave-motion', name: 'Waves and sound' },
          { id: 'light', name: 'Light and optical instruments' },
        ],
      },
      {
        id: 'electricity',
        title: 'Electricity and Magnetism',
        topics: [
          { id: 'current', name: 'Current electricity and circuits' },
          { id: 'magnetism', name: 'Magnetism and electromagnetic induction' },
        ],
      },
      {
        id: 'modern',
        title: 'Modern Physics',
        topics: [
          { id: 'atomic', name: 'Atomic and nuclear physics' },
          { id: 'electronics', name: 'Electronics and semiconductors' },
        ],
      },
    ],
  },
  {
    slug: 'chemistry',
    sections: [
      {
        id: 'physical',
        title: 'Physical Chemistry',
        topics: [
          { id: 'atomic-structure', name: 'Atomic structure and bonding' },
          { id: 'stoichiometry', name: 'Stoichiometry and mole concept' },
          { id: 'states', name: 'States of matter, gas laws' },
          { id: 'acids-bases', name: 'Acids, bases and salts' },
          { id: 'energetics', name: 'Chemical energetics and equilibrium' },
        ],
      },
      {
        id: 'inorganic',
        title: 'Inorganic Chemistry',
        topics: [
          { id: 'periodic', name: 'Periodic table and periodicity' },
          { id: 'metals', name: 'Metals and their compounds' },
          { id: 'redox', name: 'Redox and electrolysis' },
        ],
      },
      {
        id: 'organic',
        title: 'Organic Chemistry',
        topics: [
          { id: 'hydrocarbons', name: 'Hydrocarbons and homologous series' },
          { id: 'functional-groups', name: 'Functional groups and reactions' },
          { id: 'polymers', name: 'Polymers and industrial chemistry' },
        ],
      },
    ],
  },
  {
    slug: 'biology',
    sections: [
      {
        id: 'cell',
        title: 'Cell and Cell Processes',
        topics: [
          { id: 'cell-biology', name: 'Cell structure and division' },
          { id: 'transport', name: 'Transport systems in plants and animals' },
          { id: 'respiration', name: 'Respiration, photosynthesis and growth' },
        ],
      },
      {
        id: 'organism',
        title: 'Organisms and their Environment',
        topics: [
          { id: 'ecology', name: 'Ecology and adaptation' },
          { id: 'nutrition', name: 'Nutrition and digestive systems' },
          { id: 'reproduction', name: 'Reproduction and development' },
        ],
      },
      {
        id: 'genetics',
        title: 'Genetics, Variation and Evolution',
        topics: [
          { id: 'inheritance', name: 'Heredity and inheritance' },
          { id: 'evolution', name: 'Evolution and variation' },
          { id: 'health', name: 'Diseases, health and biotechnology' },
        ],
      },
    ],
  },
  {
    slug: 'government',
    sections: [
      {
        id: 'concepts',
        title: 'Basic Concepts and Institutions',
        topics: [
          { id: 'constitution', name: 'Constitution, federalism and separation of powers' },
          { id: 'organs', name: 'Legislature, executive and judiciary' },
          { id: 'elections', name: 'Elections, parties and political behaviour' },
        ],
      },
      {
        id: 'nigerian',
        title: 'Nigerian Political History',
        topics: [
          { id: 'colonial', name: 'Colonial rule and constitutional development' },
          { id: 'military', name: 'Military rule and restoration of democracy' },
          { id: 'federalism', name: 'Nigerian federalism and local government' },
        ],
      },
      {
        id: 'international',
        title: 'International Relations',
        topics: [
          { id: 'foreign-policy', name: 'Foreign policy and organisations (AU, ECOWAS, UN)' },
        ],
      },
    ],
  },
  {
    slug: 'economics',
    sections: [
      {
        id: 'micro',
        title: 'Microeconomics',
        topics: [
          { id: 'demand-supply', name: 'Demand, supply and elasticity' },
          { id: 'market', name: 'Market structures and price determination' },
          { id: 'production', name: 'Production, costs and theory of the firm' },
        ],
      },
      {
        id: 'macro',
        title: 'Macroeconomics',
        topics: [
          { id: 'national-income', name: 'National income and its measurement' },
          { id: 'money', name: 'Money, banking and inflation' },
          { id: 'public-finance', name: 'Public finance and taxation' },
        ],
      },
      {
        id: 'development',
        title: 'Development and International Economics',
        topics: [
          { id: 'development-econ', name: 'Development economics and planning' },
          { id: 'trade', name: 'International trade and balance of payments' },
        ],
      },
    ],
  },
];

const ALL: SubjectSyllabus[] = [MATHEMATICS_SYLLABUS, ...OTHER_SYLLABUS];

export function getSyllabus(slug: string): SubjectSyllabus | undefined {
  return ALL.find((s) => s.slug === slug);
}

export function allTopics(slug: string): SyllabusTopic[] {
  return getSyllabus(slug)?.sections.flatMap((s) => s.topics) ?? [];
}

export function generatableTopics(slug: string): SyllabusTopic[] {
  return allTopics(slug).filter((t) => t.generated);
}

export const SUBJECTS_WITH_SYLLABUS = ALL.map((s) => s.slug);
