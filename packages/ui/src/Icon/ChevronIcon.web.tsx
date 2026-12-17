'use client';

import { useChevronDirection, type ChevronDirection } from './useChevronDirection';
const paths = { right: 'm9 6 6 6-6 6', down: 'm6 9 6 6 6-6', left: 'm15 6-6 6 6 6' };

/** A thin chevron in the text color: right (a row that opens something), down (a section that expands) or left (back) */
export function ChevronIcon({ direction: toward = 'end', className, color }: { color?: string; direction?: ChevronDirection; className?: string }) {
  const direction = useChevronDirection(toward);
  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[direction]} />
    </svg>
  );
}
