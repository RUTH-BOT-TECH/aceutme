/**
 * Shared legal + honesty copy.
 *
 * Every serious CBT platform carries a non-affiliation disclaimer (CBT EXAMS,
 * Myschool, StudyBond all do). It costs nothing and keeps the project in the
 * same posture as the platforms that have survived.
 */

export const BRAND = 'AceUTME';

export const NON_AFFILIATION =
  `${BRAND} is an independent exam-preparation platform. It is not affiliated with, ` +
  `authorised by, endorsed by, or in any way officially connected to the Joint Admissions ` +
  `and Matriculation Board (JAMB), the West African Examinations Council (WAEC), the ` +
  `National Examinations Council (NECO), or any university, polytechnic or college of education.`;

export const TRADEMARK_NOTE =
  'All examination names and institutional names are the property of their respective owners ' +
  'and are used here only to describe the content being practised.';

export const CONTENT_NOTE =
  'Past questions are provided strictly for educational revision and practice. They are not ' +
  'advance notice of any examination, and they are not a prediction of what will be asked. ' +
  'Where a question has no supplied explanation, the app says so rather than inventing one.';

export const ACCURACY_NOTE =
  'Question content is sourced from third-party assessment providers and historical examination ' +
  'material. If you find an error, report it from the question screen and it will be reviewed.';

export const NEWS_NOTE =
  'Admission and examination news is published only when it can be attributed to an official ' +
  'source. If no verified news is available, this page stays empty on purpose.';

export const NOVEL_NOTE =
  'Set-text questions for The Lekki Headmaster are not published here yet. The summaries and ' +
  '“likely questions” circulating online are recollections written by third parties, not the ' +
  'prescribed text, and some of them contradict each other. Rather than publish unverified ' +
  'answers that could cost you marks, this page covers only facts we can confirm and points ' +
  'you at the official copy. Read the novel itself — that is what examiners set questions on.';

export const DISCLAIMER_SECTIONS = [
  { heading: 'Not affiliated with JAMB, WAEC or NECO', body: NON_AFFILIATION },
  { heading: 'Trademarks', body: TRADEMARK_NOTE },
  { heading: 'What past questions are', body: CONTENT_NOTE },
  { heading: 'Accuracy and corrections', body: ACCURACY_NOTE },
  { heading: 'News and admission information', body: NEWS_NOTE },
  {
    heading: 'Always confirm with the official source',
    body:
      'Cut-off marks, screening dates, registration windows and admission lists change every year. ' +
      'Anything you read here is practice material or commentary — confirm every decision against ' +
      'JAMB CAPS and your institution\'s official portal.',
  },
];
