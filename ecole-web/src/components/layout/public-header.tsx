'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, X, GraduationCap } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { LocaleSwitcher } from './locale-switcher';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', labelKey: 'home' },
  { href: '/courses', labelKey: 'courses' },
  { href: '/trainers', labelKey: 'trainers' },
  { href: '/contact', labelKey: 'contact' },
] as const;

/**
 * Public site header with responsive navigation.
 * Includes locale switcher and mobile menu.
 */
export function PublicHeader() {
  const t = useTranslations('navigation');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-display font-semibold text-primary">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
          <span className="text-lg tracking-tight">École</span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label={t('mainLabel')} className="hidden md:flex">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map(({ href, labelKey }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                    pathname === href
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground',
                  )}
                  aria-current={pathname === href ? 'page' : undefined}
                >
                  {t(labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <LocaleSwitcher />

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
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
          className="border-t bg-background md:hidden"
        >
          <ul className="container flex flex-col gap-1 py-4">
            {NAV_LINKS.map(({ href, labelKey }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    'block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent',
                    pathname === href ? 'bg-accent text-accent-foreground' : 'text-foreground',
                  )}
                  aria-current={pathname === href ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  {t(labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
