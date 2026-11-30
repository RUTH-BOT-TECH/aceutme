'use client';

import React from 'react';

/**
 * Renders question text the way it was written, not the way it was typed.
 *
 * Two real problems this fixes:
 *  1. Seed/API text contains markdown emphasis ("**candid**"). React escapes it,
 *     so students literally saw the asterisks instead of bold.
 *  2. Maths arrived as raw unicode (K₂Cr₂O₇, 3³, 2/5). Sub/superscript glyphs are
 *     missing or sub-pixel in many mobile fonts, and "2/5" reads as loose digits
 *     rather than a fraction.
 *
 * Deliberately no dangerouslySetInnerHTML and no markdown library: everything is
 * built as real React nodes, so a question cannot inject markup.
 */

// ── unicode super/subscript handling ─────────────────────────────────────────
const SUB_CHARS = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎';
const SUP_CHARS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿ';
const SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '₊': '+', '₋': '−', '₌': '=', '₍': '(', '₎': ')',
};
const SUP_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '−', '⁼': '=', '⁽': '(', '⁾': ')', 'ⁿ': 'n',
};

/** A stacked fraction: proper numerator over denominator with a rule between. */
function Fraction({ top, bottom }: { top: string; bottom: string }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.85em] leading-none">
      <span className="px-0.5 pb-[1px]">{top}</span>
      <span className="w-full border-t border-current" />
      <span className="px-0.5 pt-[1px]">{bottom}</span>
    </span>
  );
}

/**
 * Convert raw maths in a plain text run into React nodes:
 * fractions (a/b), caret powers (x^2) and exponent runs (-1, n-1).
 */
function renderMath(text: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let rest = text;
  let i = 0;

  // Ordered so longer/more specific patterns win.
  const pattern = new RegExp(
    [
      // simple fraction: 2/5, 4/10, 12/25  (digits only keeps it unambiguous)
      String.raw`(?<frac>\b\d{1,3}\s*\/\s*\d{1,3}\b)`,
      // caret power: x^2, 3^(2x - 1), m^3
      String.raw`(?<caret>\^\{?\(?(?:-?[\dA-Za-z]+(?:\s*[-+*/]\s*[\dA-Za-z]+)*)\)?\}?)`,
      // exponent blob: ⁻¹, ², ³ etc already handled below; caret above covers ASCII
    ].join('|'),
    'g',
  );

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(rest)) !== null) {
    if (match.index > 0) out.push(rest.slice(0, match.index));

    const key = `${keyPrefix}-m${i++}`;
    const groups = match.groups ?? {};

    if (groups.frac) {
      const [top, bottom] = groups.frac.split('/').map((s) => s.trim());
      out.push(<Fraction key={key} top={top} bottom={bottom} />);
    } else if (groups.caret) {
      const power = groups.caret.replace(/^\^/, '').replace(/^\{/, '').replace(/\}$/, '');
      out.push(
        <sup key={key} className="text-[0.75em]">
          {power}
        </sup>,
      );
    }

    rest = rest.slice(match.index + match[0].length);
  }

  if (rest) out.push(rest);
  return out;
}

/** Turn unicode sub/superscript runs into real <sub>/<sup> so they size consistently. */
function renderScripts(node: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = new RegExp(`([${SUB_CHARS}]+)|([${SUP_CHARS}]+)`, 'g');
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;

  while ((m = re.exec(node)) !== null) {
    if (m.index > last) out.push(node.slice(last, m.index));
    const key = `${keyPrefix}-s${i++}`;
    if (m[1]) {
      const plain = [...m[1]].map((c) => SUB_MAP[c] ?? c).join('');
      out.push(
        <sub key={key} className="text-[0.72em]">
          {plain}
        </sub>,
      );
    } else if (m[2]) {
      const plain = [...m[2]].map((c) => SUP_MAP[c] ?? c).join('');
      out.push(
        <sup key={key} className="text-[0.72em]">
          {plain}
        </sup>,
      );
    }
    last = m.index + m[0].length;
  }

  if (last < node.length) out.push(node.slice(last));
  return out;
}

/** Plain run → maths → scripts. */
function renderRun(text: string, keyPrefix: string): React.ReactNode[] {
  const withMath = renderMath(text, keyPrefix);
  return withMath.flatMap((node, i) =>
    typeof node === 'string' ? renderScripts(node, `${keyPrefix}-r${i}`) : [node],
  );
}

export default function RichText({
  text,
  className,
}: {
  text: string | null | undefined;
  className?: string;
}) {
  if (!text) return null;

  // Split on **bold** — the only emphasis the question banks actually use.
  const segments = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);

  const rendered = segments.map((seg, i) => {
    const bold = /^\*\*[^*]+\*\*$/.test(seg);
    const inner = bold ? seg.slice(2, -2) : seg;
    const children = renderRun(inner, `b${i}`);

    return bold ? (
      <strong key={`b${i}`} className="font-bold text-slate-900">
        {children}
      </strong>
    ) : (
      <React.Fragment key={`b${i}`}>{children}</React.Fragment>
    );
  });

  return <span className={className}>{rendered}</span>;
}
