'use client';

import { useEffect, useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RevealProps {
  children: ReactNode;
  /** Render element. Defaults to `div`. */
  as?: ElementType;
  /** Entrance delay in ms — use to stagger siblings. */
  delay?: number;
  className?: string;
}

// Runs before paint on the client; falls back to useEffect during SSR (no warning).
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Scroll-triggered entrance that is safe by construction:
 * the server-rendered markup is fully visible (no-JS / headless / SEO all fine).
 * On the client, `.reveal-init` is added before paint (no flash), then `.is-in`
 * on intersection — with a failsafe timer and reduced-motion guard, so the
 * content is guaranteed to end up visible even if the observer never fires.
 */
export function Reveal({ children, as, delay = 0, className }: RevealProps) {
  const Comp = (as ?? 'div') as ElementType;
  const ref = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return; // leave it visible; no entrance

    el.classList.add('reveal-init');
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      window.setTimeout(() => el.classList.add('is-in'), delay);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            observer.disconnect();
            return;
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );
    observer.observe(el);

    // Failsafe: never let content stay hidden if the observer doesn't fire.
    const failsafe = window.setTimeout(() => {
      reveal();
      observer.disconnect();
    }, 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [delay]);

  return (
    <Comp ref={ref} data-reveal className={cn(className)}>
      {children}
    </Comp>
  );
}
