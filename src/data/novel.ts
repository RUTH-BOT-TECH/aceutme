/**
 * JAMB 2026 set novel: The Lekki Headmaster by Kabir Alabi Garba.
 *
 * Study content is written in our own words from the published novel. The
 * practice questions are ours — written against verified plot facts, not copied
 * from any competitor — which is why they are marked as practice rather than
 * official JAMB questions. Examiners set on detail, so every fact below is one
 * a candidate can check in their own copy.
 */

export interface NovelChapter {
  number: number;
  title: string;
  summary: string;
  keyFacts: string[];
}

export interface NovelQuestion {
  id: string;
  chapter: number;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  answer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface GlossaryEntry {
  word: string;
  chapter: number;
  meaning: string;
}

export const NOVEL = {
  title: 'The Lekki Headmaster',
  author: 'Kabir Alabi Garba',
  year: 2026,
  chapters: 12,
  subject: 'Use of English',
  replaces: 'The Life Changer',
} as const;

export const NOVEL_CHAPTERS: NovelChapter[] = [
  {
    number: 1,
    title: 'Dusk — the assembly',
    summary:
      'At Stardom Schools in Lekki, the principal Mr. Bepo Adewale breaks down at morning assembly. A man known for energy and wit mounts the podium and cannot speak; he sobs and shields his face. The vice-principal, Mrs. Grace Apeh, dismisses the students. Moments earlier, a student named Ikenna Egbu had held the hall with an account of an excursion to Jos, and everyone was waiting for the principal’s usual response. It never comes.',
    keyFacts: [
      'Bepo’s full name is Mr. Adewale Adebepo, known as “The Lekki Headmaster”.',
      'Mrs. Grace Apeh is the vice-principal; Mrs. Ibidun Gloss is the Managing Director.',
      'Pastor Ope Wande teaches Physics and is asked to counsel the principal.',
      'Bepo’s wife, Seri, lives in London — Pastor Wande suspects this is the cause.',
      'The MD sends him home under supervision, worried about the school’s reputation.',
    ],
  },
  {
    number: 2,
    title: 'The decision to japa',
    summary:
      'The novel steps back to explain the breakdown: Bepo has decided to relocate to the United Kingdom. He loves Stardom and his students, but his wife Seri and their two children press him relentlessly, and a British salary dwarfs what he earns at home. Colleagues find his reluctance funny rather than noble. He had planned to retire at 55 and start a business; he even learns painting because the skill travels well.',
    keyFacts: [
      'The nickname comes from the old TV drama The Village Headmaster — for his empathy and conflict resolution.',
      'He had planned to retire at 55 and go into business, possibly a school or transport.',
      'His greatest fear about founding a school in Nigeria was parents’ inability to pay fees.',
      'He earned ₦400,000 as principal at Stardom Schools.',
      'Seri won the argument partly by using the children to pressure him.',
    ],
  },
  {
    number: 3,
    title: 'Others who travelled',
    summary:
      'The book widens out to the Nigerian migration question. Friends and acquaintances who left tell mixed stories — money in some cases, struggle and loneliness in others. Akindele in the United States delays bringing his family over until he is stable. Some families sell property to fund the journey. The point is that japa is neither the paradise nor the disaster people claim.',
    keyFacts: [
      'Akindele is reluctant to invite his family to the US until he is financially settled.',
      'Chief Waliem’s story is used to show the need for financial planning.',
      'Bepo learns painting because it was seen as a marketable skill abroad.',
      'Some parents at Stardom struggle with fees; migration is framed as having mixed outcomes.',
    ],
  },
  {
    number: 4,
    title: 'The Ignatius affair',
    summary:
      'A personal crisis runs alongside the school story: the Ignatius household is torn by a paternity dispute that ends in a DNA test. Bepo is drawn into it and finds himself handling other people’s private wreckage while his own life is being dismantled. The chapter is about how a school leader ends up carrying burdens that were never in the job description.',
    keyFacts: [
      'Mrs. Ignatius keeps calling Bepo, which strains the boundary of his role.',
      'A DNA test is used to settle the paternity crisis.',
      'The chapter reinforces the novel’s treatment of private life colliding with duty.',
    ],
  },
  {
    number: 5,
    title: 'Long break — the cooperative',
    summary:
      'During a long break, the MD, Mrs. Ibidun Gloss, retreats to her office because of a painful condition affecting how she sits. She decides to inspect a school property and finds a car park full of vehicles — many belonging to staff she never knew owned cars. She suspects the school’s money is leaking. The accountant and principal explain the truth: the staff cooperative has ₦95 million, over ₦50 million of it already lent out.',
    keyFacts: [
      'The cooperative holds ₦95 million, with more than ₦50 million in loans.',
      'The MD fears embezzlement before being shown the cooperative’s books.',
      'Her mother, Chief Mrs. Solape Bayo, sits on the board and fears the cooperative could fund a rival school.',
      'New rules follow: larger loans need the MD’s approval.',
      'The cars included ordinary brands such as Toyota and Hyundai, not only luxury vehicles.',
    ],
  },
  {
    number: 6,
    title: 'Open Day — Mr. Fafore is sacked',
    summary:
      'At Open Day a powerful parent, Mr. Guta, complains that the English teacher Mr. Fafore has taught his daughter bad grammar, quoting “Ade as well as Jide comes early.” The MD sacks Fafore on the spot. Staff research the construction and discover it is correct: with “as well as”, the verb agrees with the first subject. The MD is embarrassed and deflated, and the school is left looking at how easily a teacher’s livelihood was nearly destroyed.',
    keyFacts: [
      'Mr. Fafore taught English, had won Most Punctual Teacher twice, and lived in Ifo.',
      'He woke around 4:00 a.m. to reach school on time and was building an unfinished house.',
      '“Ade as well as Jide comes early” is grammatically correct — agreement follows the first subject.',
      'The MD’s rush to sack him is the novel’s example of impulsive leadership.',
    ],
  },
  {
    number: 7,
    title: 'Words and the wider world',
    summary:
      'A shorter, reflective stretch of the novel where conversation and vocabulary carry the weight — the register of the educated Nigerian professional, arguments won by wit, and the small humiliations of institutional life. It is one of the chapters most useful for the vocabulary questions JAMB sets on the set text.',
    keyFacts: [
      'Much of the usable exam material here is lexis rather than plot.',
      'Words such as bevy, retorts, feigned, tumultuous and unprecedented come from this stretch.',
    ],
  },
  {
    number: 8,
    title: 'Banky, Tosh and the Breath Project',
    summary:
      'A prefect election turns vicious. Banky, in his campaign speech, calls Tosh’s father an ex-convict. Chief Didi Ogba had in fact been detained over corruption allegations and later cleared, but the insult detonates a long family feud: the boys were dance rivals in JSS 3, their mothers fought over a PTA treasurer post, and their fathers belong to opposing parties. The dispute heads for the courts. Meanwhile Bepo frets about the Invention Club’s “Breath Project”, which builds phones from recycled materials and has drawn media and government attention.',
    keyFacts: [
      'Banky insults Tosh’s father; Chief Didi Ogba was cleared, not convicted.',
      'The rivalry began at a JSS 3 dance competition that Banky won.',
      'The boys’ mothers clashed over the PTA treasurer position.',
      'The Breath Project makes phones from recycled materials.',
      'Bepo wants an out-of-court settlement and hopes to return for the project’s launch.',
    ],
  },
  {
    number: 9,
    title: 'The passport run to Ibadan',
    summary:
      'Bepo needs a passport. Lagos offices are overcrowded with no slots, so he travels to Ibadan, and the journey itself becomes a portrait of the country — the rebuilt Lagos–Ibadan Expressway, new churches and private universities lining the road, and the brown roofs of Ibadan that remind him of a poem by J.P. Clark. In Ibadan an agent named Tai fills the forms and verifies his NIN, at a cost of ₦200,000 to ₦250,000.',
    keyFacts: [
      'He could not renew in Lagos because of overcrowding and lack of slots.',
      'Tai is a passport agent, not an immigration official.',
      'The agent quoted ₦200,000–₦250,000 to expedite the process.',
      'He also had to visit the NIMC office, where network glitches caused long delays.',
      'The brown roofs of Ibadan remind him of a J.P. Clark poem.',
    ],
  },
  {
    number: 10,
    title: 'Pandemic and pundits',
    summary:
      'The departure is set against a wider world — a pandemic, commentators with opinions, and the language of a country talking about itself. This chapter supplies more vocabulary than plot, and rewards a candidate who has noted the words as they appear rather than memorising a summary.',
    keyFacts: [
      'Words such as pandemic, pundits, phenomenal and arbitrarily come from here.',
    ],
  },
  {
    number: 11,
    title: 'The farewell',
    summary:
      'Stardom holds a farewell for a man who served 24 years. The drama club imitates his speech and his catchphrases — “other things being equal” and “try ignorance” — and students perform Bata, Atilogwu and Koroso. Bepo drifts off mid-performance and covers it with a joke. The MD recalls that her late father, Chief David Aje, hired Bepo after a single meeting, and presents a cheque for $10,000, the largest the school has ever given a departing staff member. When he rises to speak, Bepo breaks down again — the same tears as the opening chapter.',
    keyFacts: [
      'Bepo served 24 years at Stardom Schools.',
      'Chief David Aje, the MD’s late father, hired him after one meeting.',
      'His catchphrases include “other things being equal” and “try ignorance”.',
      'The dances were Yoruba Bata, Igbo Atilogwu and Hausa Koroso.',
      'The farewell gift was $10,000 — dollars, not naira, and the school’s largest ever.',
    ],
  },
  {
    number: 12,
    title: 'Dawn',
    summary:
      'The close. The tears of the first chapter are explained by the last: the man was not breaking down over a school, but over a life he had already decided to leave. Read the final chapter against chapter one — JAMB sets questions on structure as often as on plot.',
    keyFacts: [
      'The novel runs from “Dusk” to “Dawn”, opening and closing on the same grief.',
      'The circular structure is a likely source of questions on narrative technique.',
    ],
  },
];

export const NOVEL_QUESTIONS: NovelQuestion[] = [
  {
    id: 'n1',
    chapter: 1,
    question: 'What was unusual about Mr. Bepo’s behaviour at the assembly?',
    options: {
      A: 'He arrived late and apologised',
      B: 'He sobbed and could not deliver his address',
      C: 'He announced his resignation',
      D: 'He sang the school anthem',
    },
    answer: 'B',
    explanation:
      'The novel opens with Bepo mounting the podium, failing to speak and breaking into tears in front of staff and students.',
  },
  {
    id: 'n2',
    chapter: 1,
    question: 'Who is the Managing Director of Stardom Schools?',
    options: { A: 'Mrs. Grace Apeh', B: 'Mrs. Ibidun Gloss', C: 'Chief Mrs. Solape Bayo', D: 'Mrs. Seri Adebepo' },
    answer: 'B',
    explanation:
      'Mrs. Ibidun Gloss is the MD. Mrs. Grace Apeh is the vice-principal, and Chief Mrs. Solape Bayo is the MD’s mother on the board.',
  },
  {
    id: 'n3',
    chapter: 1,
    question: 'Which student had just given an account of an excursion to Jos?',
    options: { A: 'Banky', B: 'Tosh', C: 'Ikenna Egbu', D: 'Akindele' },
    answer: 'C',
    explanation: 'Ikenna Egbu spoke about the Jos excursion, and the hall was waiting for the principal’s response.',
  },
  {
    id: 'n4',
    chapter: 1,
    question: 'Why did Pastor Ope Wande suspect the cause of Bepo’s distress?',
    options: {
      A: 'His wife lived abroad and was unreachable',
      B: 'He had been denied promotion',
      C: 'His students had failed an examination',
      D: 'He had quarrelled with the MD',
    },
    answer: 'A',
    explanation:
      'Pastor Wande, the Physics teacher, suggested that Seri’s absence in London might be behind it. The MD could not reach her.',
  },
  {
    id: 'n5',
    chapter: 2,
    question: 'How did Bepo earn the nickname “The Lekki Headmaster”?',
    options: {
      A: 'From his resemblance to a television character’s role and personality',
      B: 'Because he was born in Lekki',
      C: 'Because he founded the school',
      D: 'From a newspaper headline',
    },
    answer: 'A',
    explanation:
      'The nickname echoes The Village Headmaster, an old television drama, and reflects his empathy and skill at resolving conflict.',
  },
  {
    id: 'n6',
    chapter: 2,
    question: 'What was Mr. Bepo’s salary as principal at Stardom Schools?',
    options: { A: '₦600,000', B: '₦400,000', C: '₦1,700,000', D: '£10,000' },
    answer: 'B',
    explanation: 'He earned ₦400,000, which made the British offer hard for his family to refuse.',
  },
  {
    id: 'n7',
    chapter: 2,
    question: 'At what age had Bepo planned to retire?',
    options: { A: '50', B: '55', C: '60', D: '65' },
    answer: 'B',
    explanation: 'He intended to retire at 55 and start a business, possibly a school or a transport venture.',
  },
  {
    id: 'n8',
    chapter: 2,
    question: 'What was Bepo’s greatest concern about starting his own school in Nigeria?',
    options: {
      A: 'Lack of government approval',
      B: 'Finding qualified teachers',
      C: 'Parents’ inability to pay fees',
      D: 'Competition from existing schools',
    },
    answer: 'C',
    explanation: 'He doubted parents could pay, having seen families at Stardom struggle with fees.',
  },
  {
    id: 'n9',
    chapter: 2,
    question: 'Why did Bepo learn painting?',
    options: {
      A: 'He had always loved art',
      B: 'It was a skill considered useful for earning abroad',
      C: 'He wanted to decorate the school',
      D: 'His wife taught him',
    },
    answer: 'B',
    explanation: 'Painting was one of the skills he believed would travel with him and help him earn in the UK.',
  },
  {
    id: 'n10',
    chapter: 3,
    question: 'Why was Akindele reluctant to invite his family to the United States?',
    options: {
      A: 'He had not yet achieved financial stability',
      B: 'His wife refused to travel',
      C: 'He had no visa',
      D: 'The children were in school',
    },
    answer: 'A',
    explanation: 'Akindele wanted to be settled before bringing them over, one of the novel’s examples of mixed migration outcomes.',
  },
  {
    id: 'n11',
    chapter: 3,
    question: 'The accounts of people who travelled abroad in the novel suggest that migration is:',
    options: {
      A: 'A guaranteed route to wealth',
      B: 'A mixture of gain and struggle',
      C: 'Neither beneficial nor harmful',
      D: 'Only possible for the wealthy',
    },
    answer: 'B',
    explanation: 'The novel deliberately gives both successes and disappointments rather than a single verdict.',
  },
  {
    id: 'n12',
    chapter: 4,
    question: 'What was used to settle the paternity crisis in the Ignatius household?',
    options: { A: 'A family tribunal', B: 'A DNA test', C: 'A pastor’s arbitration', D: 'A court order' },
    answer: 'B',
    explanation: 'A DNA test resolves the dispute, in a chapter about private life colliding with duty.',
  },
  {
    id: 'n13',
    chapter: 5,
    question: 'Why did Mrs. Ibidun Gloss retreat to her private office during the long break?',
    options: {
      A: 'To make confidential calls',
      B: 'To avoid the staff',
      C: 'To rest because of a health condition',
      D: 'To audit the accounts',
    },
    answer: 'C',
    explanation: 'She suffered a painful condition that affected how she sat, so she withdrew during the break.',
  },
  {
    id: 'n14',
    chapter: 5,
    question: 'What did the MD suspect when she found the school’s car park full of staff vehicles?',
    options: {
      A: 'That the cars were stolen',
      B: 'That the school’s money had been embezzled',
      C: 'That the staff were being paid too little',
      D: 'That outsiders were using the property',
    },
    answer: 'B',
    explanation: 'She feared the school’s purse was leaking until the cooperative’s accounts were produced.',
  },
  {
    id: 'n15',
    chapter: 5,
    question: 'What was the total fund held by the staff cooperative society?',
    options: { A: '₦50 million', B: '₦75 million', C: '₦95 million', D: '₦145 million' },
    answer: 'C',
    explanation: 'The cooperative held ₦95 million, with more than ₦50 million already lent out to staff.',
  },
  {
    id: 'n16',
    chapter: 5,
    question: 'What did the board fear the cooperative society could do?',
    options: {
      A: 'Bankrupt the school immediately',
      B: 'Fund staff to establish a rival school',
      C: 'Collapse under bad loans',
      D: 'Attract government scrutiny',
    },
    answer: 'B',
    explanation:
      'Chief Mrs. Solape Bayo, the MD’s mother, warned that the cooperative’s wealth could let staff set up a competing school.',
  },
  {
    id: 'n17',
    chapter: 5,
    question: 'What rule followed the board’s concern about cooperative loans?',
    options: {
      A: 'Loans were capped at ₦250,000',
      B: 'All loan requests required the MD’s approval',
      C: 'Loans were suspended entirely',
      D: 'The cooperative was dissolved',
    },
    answer: 'B',
    explanation: 'The board tightened oversight, requiring the MD to approve larger loans.',
  },
  {
    id: 'n18',
    chapter: 6,
    question: 'Why did the MD sack Mr. Fafore at Open Day?',
    options: {
      A: 'He arrived late for the event',
      B: 'A parent complained that he had taught incorrect grammar',
      C: 'He assaulted a parent',
      D: 'He failed to submit results',
    },
    answer: 'B',
    explanation: 'Mr. Guta accused Fafore of teaching his daughter bad grammar, quoting “Ade as well as Jide comes early.”',
  },
  {
    id: 'n19',
    chapter: 6,
    question: 'What did the school discover about the sentence “Ade as well as Jide comes early”?',
    options: {
      A: 'It is always wrong',
      B: 'It is correct usage',
      C: 'It is slang',
      D: 'It is archaic English',
    },
    answer: 'B',
    explanation:
      'With “as well as”, the verb agrees with the first subject — Ade — so “comes” is right. The MD was embarrassed by her rush to judgement.',
  },
  {
    id: 'n20',
    chapter: 6,
    question: 'Which teacher lived in Ifo and woke around 4:00 a.m. to reach school?',
    options: { A: 'Pastor Ope Wande', B: 'Mr. Fafore', C: 'Mr. Guta', D: 'Mr. Audu' },
    answer: 'B',
    explanation: 'Fafore was building an unfinished house in Ifo, far from school, and rose very early to keep his punctuality record.',
  },
  {
    id: 'n21',
    chapter: 8,
    question: 'What insult did Banky use against Tosh during the prefect election?',
    options: {
      A: 'He called Tosh’s father an ex-convict',
      B: 'He mocked Tosh’s mother',
      C: 'He accused Tosh of cheating',
      D: 'He insulted the principal',
    },
    answer: 'A',
    explanation:
      'Chief Didi Ogba had been detained over corruption allegations and later cleared, so the insult was both inflammatory and false.',
  },
  {
    id: 'n22',
    chapter: 8,
    question: 'What is the root of the rivalry between Banky and Tosh?',
    options: {
      A: 'A JSS 3 dance competition that Banky won',
      B: 'A football match',
      C: 'A dispute over fees',
      D: 'A quarrel at the boarding house',
    },
    answer: 'A',
    explanation: 'It began at a dance competition in JSS 3, and worsened when their mothers contested a PTA post.',
  },
  {
    id: 'n23',
    chapter: 8,
    question: 'What was the Invention Club’s “Breath Project” about?',
    options: {
      A: 'A weather station',
      B: 'Phones made from recycled materials',
      C: 'A water purification plant',
      D: 'A solar-powered bus',
    },
    answer: 'B',
    explanation: 'The project produced telephones from recycled materials and drew media and government attention.',
  },
  {
    id: 'n24',
    chapter: 9,
    question: 'Why did Bepo travel to Ibadan to renew his passport?',
    options: {
      A: 'The Ibadan office was cheaper',
      B: 'The Lagos offices were overcrowded with no available slots',
      C: 'He was posting to an Ibadan school',
      D: 'He had family there',
    },
    answer: 'B',
    explanation: 'Overcrowding and a lack of slots in Lagos pushed him to Ibadan.',
  },
  {
    id: 'n25',
    chapter: 9,
    question: 'Who was Tai?',
    options: {
      A: 'An immigration official',
      B: 'A passport agent who assisted Bepo',
      C: 'Bepo’s brother-in-law',
      D: 'A bus driver',
    },
    answer: 'B',
    explanation: 'Tai was an agent who filled out the forms and verified Bepo’s NIN — not an official.',
  },
  {
    id: 'n26',
    chapter: 9,
    question: 'How much was quoted to expedite the passport renewal?',
    options: { A: '₦100,000', B: '₦150,000', C: '₦200,000 to ₦250,000', D: '₦300,000' },
    answer: 'C',
    explanation: 'The agent quoted between ₦200,000 and ₦250,000.',
  },
  {
    id: 'n27',
    chapter: 9,
    question: 'What did the brown roofs of Ibadan make Bepo remember?',
    options: {
      A: 'A poem by J.P. Clark',
      B: 'His own childhood',
      C: 'A novel by Chinua Achebe',
      D: 'A song by Fela',
    },
    answer: 'A',
    explanation: 'The brown roofs called up a poem by J.P. Clark, one of the novel’s literary touches.',
  },
  {
    id: 'n28',
    chapter: 9,
    question: 'What other office did Bepo have to visit for his renewal?',
    options: { A: 'The police station', B: 'The NIMC office', C: 'A health clinic', D: 'The ministry of education' },
    answer: 'B',
    explanation: 'He needed NIN verification at the NIMC office, where network problems caused long waits.',
  },
  {
    id: 'n29',
    chapter: 11,
    question: 'How long did Mr. Bepo serve at Stardom Schools?',
    options: { A: '12 years', B: '18 years', C: '24 years', D: '30 years' },
    answer: 'C',
    explanation: 'His farewell marked the end of 24 years of service.',
  },
  {
    id: 'n30',
    chapter: 11,
    question: 'Who hired Bepo at Stardom Schools, according to the MD’s speech?',
    options: {
      A: 'Chief Mrs. Solape Bayo',
      B: 'Chief David Aje, her late father',
      C: 'Mrs. Grace Apeh',
      D: 'Pastor Ope Wande',
    },
    answer: 'B',
    explanation: 'The MD recalled that her late father, Chief David Aje, hired Bepo after a single meeting.',
  },
  {
    id: 'n31',
    chapter: 11,
    question: 'Which saying was among Bepo’s catchphrases?',
    options: {
      A: 'Other things being equal and “try ignorance”',
      B: 'All fingers are not equal',
      C: 'Every day is for the thief',
      D: 'No condition is permanent',
    },
    answer: 'A',
    explanation: 'The drama club imitated him with these two sayings in particular.',
  },
  {
    id: 'n32',
    chapter: 11,
    question: 'What were the three traditional dances performed at the farewell?',
    options: {
      A: 'Bata, Atilogwu and Koroso',
      B: 'Bata, Sharo and Swange',
      C: 'Atilogwu, Ekombi and Bata',
      D: 'Koroso, Agbara and Atilogwu',
    },
    answer: 'A',
    explanation: 'The students performed Yoruba Bata, Igbo Atilogwu and Hausa Koroso.',
  },
  {
    id: 'n33',
    chapter: 11,
    question: 'What was the value and currency of Bepo’s farewell gift?',
    options: { A: '₦10,000', B: '$10,000', C: '£1,700,000', D: '₦1,700,000' },
    answer: 'B',
    explanation: 'The MD presented $10,000, clarifying that it was in dollars — the largest farewell gift the school had given.',
  },
  {
    id: 'n34',
    chapter: 12,
    question: 'The novel’s structure, from “Dusk” to “Dawn”, suggests that the opening breakdown was:',
    options: {
      A: 'A coincidence unrelated to the plot',
      B: 'The grief of a man already leaving',
      C: 'Caused by a student’s poor result',
      D: 'A publicity stunt',
    },
    answer: 'B',
    explanation: 'The last chapter explains the first: the tears were about a life he had already decided to leave, which is why the structure is circular.',
  },
  {
    id: 'n35',
    chapter: 6,
    question: 'Which award had Mr. Fafore won twice at Stardom Schools?',
    options: {
      A: 'Teacher of the Year',
      B: 'Best-Dressed Teacher',
      C: 'Most Punctual Teacher',
      D: 'Best English Teacher',
    },
    answer: 'C',
    explanation: 'His twice-won Most Punctual Teacher awards made his hasty dismissal stab harder.',
  },
  {
    id: 'n36',
    chapter: 2,
    question: 'Who is Bepo’s wife?',
    options: { A: 'Grace', B: 'Ibidun', C: 'Seri', D: 'Solape' },
    answer: 'C',
    explanation: 'Seri lives in London and pressed hardest for the relocation.',
  },
  {
    id: 'n37',
    chapter: 5,
    question: 'The MD felt relieved to learn that staff bought cars using:',
    options: {
      A: 'School funds',
      B: 'Savings, loans and the cooperative society',
      C: 'Gifts from parents',
      D: 'Government grants',
    },
    answer: 'B',
    explanation: 'Many had used personal savings, loans and chiefly the staff cooperative, which calmed her embezzlement fears.',
  },
  {
    id: 'n38',
    chapter: 8,
    question: 'What did Bepo hope for as the case between the two families neared its end?',
    options: {
      A: 'A court verdict in his favour',
      B: 'An out-of-court settlement',
      C: 'Expulsion of both students',
      D: 'A nullified election',
    },
    answer: 'B',
    explanation: 'He tried mediation and wanted an out-of-court settlement before he left the country.',
  },
  {
    id: 'n39',
    chapter: 1,
    question: 'What is Mr. Bepo’s full name?',
    options: { A: 'Adewale Adebepo', B: 'Bepo Ogba', C: 'Adewale Guta', D: 'Bepo Aje' },
    answer: 'A',
    explanation: 'He is Mr. Adewale Adebepo — “Bepo” for short.',
  },
  {
    id: 'n40',
    chapter: 9,
    question: 'What struck Bepo about the rebuilt Lagos–Ibadan Expressway?',
    options: {
      A: 'It was narrower and slower',
      B: 'It was wider and the journey was shorter',
      C: 'It was full of potholes',
      D: 'It had been closed to traffic',
    },
    answer: 'B',
    explanation: 'He noticed the road was wider and travel time had fallen, with new churches and private universities along it.',
  },
];

export const NOVEL_GLOSSARY: GlossaryEntry[] = [
  { word: 'Ponderously', chapter: 1, meaning: 'Slowly and heavily, as if weighed down' },
  { word: 'Vexatious', chapter: 1, meaning: 'Causing annoyance or distress' },
  { word: 'Spontaneous', chapter: 1, meaning: 'Done naturally, without planning' },
  { word: 'Acrobatic', chapter: 1, meaning: 'Agile and athletic in movement' },
  { word: 'Envisaged', chapter: 1, meaning: 'Imagined as a future possibility' },
  { word: 'Distraught', chapter: 1, meaning: 'Deeply upset and unable to think clearly' },
  { word: 'Embodiment', chapter: 1, meaning: 'A visible representation of an idea or quality' },
  { word: 'Remuneration', chapter: 3, meaning: 'Payment for work done' },
  { word: 'Pragmatic', chapter: 3, meaning: 'Practical and realistic rather than theoretical' },
  { word: 'Diaspora', chapter: 3, meaning: 'People scattered from their original homeland' },
  { word: 'Straitjacket', chapter: 3, meaning: 'Something that severely restricts freedom' },
  { word: 'Freight', chapter: 3, meaning: 'Goods carried in bulk by ship, road or air' },
  { word: 'Crooked', chapter: 3, meaning: 'Bent or twisted; also, dishonest' },
  { word: 'Momentarily', chapter: 4, meaning: 'For a very short time' },
  { word: 'Prominent', chapter: 4, meaning: 'Important or well known' },
  { word: 'Reminisced', chapter: 4, meaning: 'Recalled past experiences with pleasure' },
  { word: 'Derogatory', chapter: 4, meaning: 'Showing a disrespectful attitude' },
  { word: 'Enthralled', chapter: 4, meaning: 'Completely captivated' },
  { word: 'Ubiquitous', chapter: 5, meaning: 'Found everywhere' },
  { word: 'Manning', chapter: 5, meaning: 'Operating or staffing a service or post' },
  { word: 'Unanimously', chapter: 5, meaning: 'With everyone in agreement' },
  { word: 'Perennial', chapter: 6, meaning: 'Lasting a long time; recurring continually' },
  { word: 'Incompetence', chapter: 6, meaning: 'Lack of ability to do a task properly' },
  { word: 'Bevy', chapter: 7, meaning: 'A large group of people or things' },
  { word: 'Linguist', chapter: 7, meaning: 'A person skilled in languages' },
  { word: 'Retorts', chapter: 7, meaning: 'Sharp or witty replies' },
  { word: 'Feigned', chapter: 7, meaning: 'Pretended; not genuine' },
  { word: 'Tumultuous', chapter: 7, meaning: 'Full of noise, disorder or excitement' },
  { word: 'Sedatives', chapter: 7, meaning: 'Drugs that calm or induce sleep' },
  { word: 'Lingered', chapter: 7, meaning: 'Stayed longer than necessary' },
  { word: 'Menacingly', chapter: 7, meaning: 'In a threatening manner' },
  { word: 'Unprecedented', chapter: 7, meaning: 'Never known or done before' },
  { word: 'Enrolment', chapter: 7, meaning: 'The act of registering for an institution' },
  { word: 'Ruptured', chapter: 7, meaning: 'Burst or broken suddenly' },
  { word: 'Anchorman', chapter: 7, meaning: 'The main presenter of a news programme' },
  { word: 'Pandemic', chapter: 10, meaning: 'A disease spreading across many countries' },
  { word: 'Aforementioned', chapter: 10, meaning: 'Mentioned earlier' },
  { word: 'Pundits', chapter: 10, meaning: 'Experts who give opinions in a field' },
  { word: 'Phenomenal', chapter: 10, meaning: 'Extraordinary and remarkable' },
  { word: 'Arbitrarily', chapter: 10, meaning: 'By random choice, without reason or system' },
  { word: 'Pioneering', chapter: 10, meaning: 'Leading the way with new methods' },
];
