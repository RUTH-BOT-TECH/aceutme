/**
 * Nigerian institutions — used to build SEO landing pages and Post-UTME links.
 *
 * Only well-known, long-standing institutions are listed. Any figure here
 * (cut-off mark, fee) is intentionally left out: publishing a wrong cut-off
 * mark is exactly the harm this project exists to avoid. Each page links
 * students to the official portal instead.
 */

export interface Institution {
  slug: string;
  name: string;
  shortName: string;
  type: 'university' | 'polytechnic' | 'college';
  state: string;
  /** Official admission / post-UTME portal. Verified where known, else homepage. */
  portal: string;
  /** Subjects typically written for this school's screening. */
  popularSubjects: string[];
  /** Historic cut-off range, phrased as a range and dated. Never a promise. */
  cutOffNote?: string;
}

export const INSTITUTIONS: Institution[] = [
  {
    slug: 'unilag',
    name: 'University of Lagos',
    shortName: 'UNILAG',
    type: 'university',
    state: 'Lagos',
    portal: 'https://unilag.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
    cutOffNote:
      'UNILAG publishes departmental cut-off marks each session. Competitive courses (Medicine, Law, Pharmacy) sit far above the JAMB national minimum.',
  },
  {
    slug: 'oau',
    name: 'Obafemi Awolowo University',
    shortName: 'OAU',
    type: 'university',
    state: 'Osun',
    portal: 'https://oauife.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
    cutOffNote:
      'OAU publishes departmental cut-offs alongside its Post-UTME screening notice each year.',
  },
  {
    slug: 'ui',
    name: 'University of Ibadan',
    shortName: 'UI',
    type: 'university',
    state: 'Oyo',
    portal: 'https://www.ui.edu.ng',
    popularSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics', 'Mathematics', 'Economics', 'Government'],
    cutOffNote:
      'UI screens with a computer-based test and publishes its own cut-off marks per department.',
  },
  {
    slug: 'unn',
    name: 'University of Nigeria, Nsukka',
    shortName: 'UNN',
    type: 'university',
    state: 'Enugu',
    portal: 'https://www.unn.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
    cutOffNote: 'UNN runs a Post-UTME screening CBT and publishes departmental cut-offs each session.',
  },
  {
    slug: 'abu',
    name: 'Ahmadu Bello University',
    shortName: 'ABU',
    type: 'university',
    state: 'Kaduna',
    portal: 'https://abu.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
    cutOffNote: 'ABU Zaria publishes its screening and cut-off notice on the university portal.',
  },
  {
    slug: 'uniben',
    name: 'University of Benin',
    shortName: 'UNIBEN',
    type: 'university',
    state: 'Edo',
    portal: 'https://uniben.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
  },
  {
    slug: 'unilorin',
    name: 'University of Ilorin',
    shortName: 'UNILORIN',
    type: 'university',
    state: 'Kwara',
    portal: 'https://www.unilorin.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
  },
  {
    slug: 'futa',
    name: 'Federal University of Technology, Akure',
    shortName: 'FUTA',
    type: 'university',
    state: 'Ondo',
    portal: 'https://futa.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry', 'Biology'],
  },
  {
    slug: 'lasu',
    name: 'Lagos State University',
    shortName: 'LASU',
    type: 'university',
    state: 'Lagos',
    portal: 'https://www.lasu.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government'],
  },
  {
    slug: 'yabatech',
    name: 'Yaba College of Technology',
    shortName: 'YABATECH',
    type: 'polytechnic',
    state: 'Lagos',
    portal: 'https://yabatech.edu.ng',
    popularSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry', 'Economics'],
  },
];

export function getInstitution(slug: string): Institution | undefined {
  return INSTITUTIONS.find((i) => i.slug === slug);
}
