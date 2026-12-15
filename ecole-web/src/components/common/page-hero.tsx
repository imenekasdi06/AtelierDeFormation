import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  /** Optional short label above the title (breadcrumb, category). Used sparingly. */
  eyebrow?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Shared header band for public inner pages. Warm ivory ground with the
 * geometric motif and a clay hairline — consistent with the home hero, distinct
 * from the flat gradient it replaces.
 */
export function PageHero({ title, subtitle, eyebrow, children, className }: PageHeroProps) {
  return (
    <section className={cn('bg-motif relative overflow-hidden border-b border-border', className)}>
      <div className="container relative z-10 py-14 md:py-20">
        {eyebrow && (
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-sage">{eyebrow}</p>
        )}
        <h1 className="max-w-3xl font-display text-[clamp(2.1rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{subtitle}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
