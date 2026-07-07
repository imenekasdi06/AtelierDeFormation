import { cn } from '@/lib/utils';

/**
 * École brand mark — a geometric lozenge drawn from Kabyle carpet/pottery
 * motifs (nested diamond + chevron ticks), not a stock graduation cap.
 * `currentColor` so it inherits clay/ink/paper from context.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-hidden="true"
      className={cn('h-6 w-6', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M16 1.5 30.5 16 16 30.5 1.5 16Z" />
      <path d="M16 8.5 23.5 16 16 23.5 8.5 16Z" fill="currentColor" fillOpacity="0.14" stroke="none" />
      <path d="M16 8.5 23.5 16 16 23.5 8.5 16Z" />
      <path d="M16 12.5 19.5 16 16 19.5 12.5 16Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
