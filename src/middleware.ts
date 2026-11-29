import { NextRequest, NextResponse } from 'next/server';
import { SUBJECTS, subjectToSlug } from '@/lib/questions';
import { INSTITUTIONS } from '@/data/institutions';

/**
 * Reject unknown /schools/* and /practice/* slugs with a genuine 404.
 *
 * Next 16 with `cacheComponents: true` does not allow `dynamicParams = false`,
 * and prerenders unknown dynamic segments as a 200 "soft 404" — bad for SEO
 * because Google indexes the empty page. Middleware fixes it before render.
 */
const SCHOOL_SLUGS = new Set(INSTITUTIONS.map((i) => i.slug));
const SUBJECT_SLUGS = new Set(SUBJECTS.map((s) => subjectToSlug(s)));

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const schoolMatch = pathname.match(/^\/schools\/([^/]+)\/?$/);
  if (schoolMatch && !SCHOOL_SLUGS.has(schoolMatch[1])) {
    return NextResponse.rewrite(new URL('/not-found', req.url), { status: 404 });
  }

  const subjectMatch = pathname.match(/^\/practice\/([^/]+)\/?$/);
  if (subjectMatch && !SUBJECT_SLUGS.has(subjectMatch[1])) {
    return NextResponse.rewrite(new URL('/not-found', req.url), { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/schools/:path*', '/practice/:path*'],
};
