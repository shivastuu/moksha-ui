/** A check mark in the current text color */
export function CheckIcon({ className, color, size }: { className?: string; color?: string; size?: number }) {
  return (
    <svg className={className} width={size ?? '1em'} height={size ?? '1em'} viewBox="0 0 24 24" fill="none" stroke={color ?? 'currentColor'} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
