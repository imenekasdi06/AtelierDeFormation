'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, X, ArrowRight } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { BrandMark } from './brand-mark';
import { LocaleSwitcher } from './locale-switcher';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/courses', labelKey: 'courses' },
  { href: '/trainers', labelKey: 'trainers' },
  { href: '/about', labelKey: 'about' },
  { href: '/faq', labelKey: 'faq' },
  { href: '/contact', labelKey: 'contact' },
] as const;

/**
 * Public site header: rooted wordmark, quiet nav, prominent apply CTA.
 * Gains a hairline + shadow once the page scrolls off the top.
 */
export function PublicHeader() {
  const t = useTranslations('navigation');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-shadow duration-300',
        'bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70',
        scrolled ? 'border-b border-border shadow-elevation-sm' : 'border-b border-transparent',
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        {/* Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-3 text-primary transition-opacity hover:opacity-80"
          aria-label="Kasdi Imene — accueil"
        >
          <BrandMark className="h-12 w-12 rounded-full border border-border bg-white p-1" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-bold uppercase tracking-[0.14em] text-foreground sm:text-lg">
              Kasdi Imene
            </span>
            <span className="mt-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Atelier · Béjaïa
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label={t('mainLabel')} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map(({ href, labelKey }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      'relative rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    {t(labelKey)}
                    <span
                      className={cn(
                        'absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary transition-all duration-300',
                        active ? 'opacity-100' : 'opacity-0',
                      )}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <LocaleSwitcher />
          <Button asChild size="sm" className="hidden gap-1.5 sm:inline-flex">
            <Link href="/courses">
              {t('cta')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? t('closeMenu') : t('openMenu')}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label={t('mobileLabel')}
          className="border-t border-border bg-background lg:hidden"
        >
          <ul className="container flex flex-col gap-1 py-4">
            {NAV_LINKS.map(({ href, labelKey }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      'block rounded-md px-3 py-2.5 text-base font-medium transition-colors',
                      active
                        ? 'bg-accent text-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    {t(labelKey)}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Button asChild className="w-full gap-1.5">
                <Link href="/courses">
                  {t('cta')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
