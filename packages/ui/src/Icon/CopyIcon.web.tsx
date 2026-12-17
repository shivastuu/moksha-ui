/** Two overlapping sheets: copy */
export function CopyIcon({ className, color, size }: { className?: string; color?: string; size?: number; background?: string }) {
  return (
    <svg className={className} width={size ?? '1em'} height={size ?? '1em'} viewBox="0 0 24 24" fill="none" stroke={color ?? 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
    </svg>
  );
}
