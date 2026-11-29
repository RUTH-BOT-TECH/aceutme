'use client';

import type { ReactNode } from 'react';

/**
 * One honest empty state for the whole app.
 * Shows what is missing and what the user can do — never fake content.
 */
export default function EmptyState({
  icon,
  title,
  body,
  action,
  tone = 'slate',
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
  tone?: 'slate' | 'emerald' | 'amber';
}) {
  const ring = {
    slate: 'border-slate-200 bg-slate-50/70',
    emerald: 'border-emerald-200 bg-emerald-50/60',
    amber: 'border-amber-200 bg-amber-50/60',
  }[tone];

  const iconColor = {
    slate: 'text-slate-400',
    emerald: 'text-emerald-600',
    amber: 'text-amber-600',
  }[tone];

  return (
    <div className={`rounded-2xl border ${ring} p-8 text-center`}>
      {icon ? <div className={`mx-auto mb-3 flex justify-center ${iconColor}`}>{icon}</div> : null}
      <p className="text-base font-extrabold text-slate-900">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">{body}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
