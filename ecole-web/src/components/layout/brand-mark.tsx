import { cn } from '@/lib/utils';

/**
 * Personal monogram for Kasdi Imene's creative training studio.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold tracking-[-0.08em] text-primary-foreground ring-1 ring-primary/20 ring-offset-2 ring-offset-background', className)}
    >
      KI
    </span>
  );
}
