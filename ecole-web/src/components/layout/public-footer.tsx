import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { BrandMark } from './brand-mark';
import { FooterNewsletter } from './footer-newsletter';

/**
 * Public site footer — brand + newsletter, explore, legal, and contact columns
 * over a deep espresso band with a subtle woven motif.
 */
export function PublicFooter() {
  const t = useTranslations('footer');
  const currentYear = new Date().getFullYear();

  const explore = [
    { href: '/courses', label: t('explore.courses') },
    { href: '/trainers', label: t('explore.trainers') },
    { href: '/about', label: t('explore.about') },
    { href: '/faq', label: t('explore.faq') },
  ] as const;

  const legal = [
    { href: '/terms', label: t('legal.terms') },
    { href: '/privacy', label: t('legal.privacy') },
  ] as const;

  return (
    <footer className="bg-motif relative mt-auto bg-background text-foreground">
      <div className="container relative z-10 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand + newsletter */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3 text-sage">
              <BrandMark className="h-12 w-12 rounded-full border border-border bg-background p-1" />
              <span className="font-display text-lg font-bold uppercase tracking-[0.14em] text-foreground">
                Kasdi Imene
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t('tagline')}
            </p>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {t('newsletter.title')}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('newsletter.description')}
              </p>
              <FooterNewsletter />
            </div>
          </div>

          {/* Explore */}
          <nav aria-label={t('explore.title')}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('explore.title')}
            </h2>
            <ul className="space-y-2.5">
              {explore.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal */}
          <nav aria-label={t('legal.title')}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('legal.title')}
            </h2>
            <ul className="space-y-2.5">
              {legal.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('contact.title')}
            </h2>
            <address className="space-y-3 text-sm not-italic text-muted-foreground">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <a href={t('contact.mapsUrl')} target="_blank" rel="noreferrer" className="transition-colors hover:text-primary">
                  {t('contact.address')}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <a href={`mailto:${t('contact.email')}`} className="transition-colors hover:text-primary">
                  {t('contact.email')}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sage rtl:scale-x-[-1]" aria-hidden="true" />
                <a href={`tel:${t('contact.phone').replace(/\s/g, '')}`} className="transition-colors hover:text-primary" dir="ltr">
                  {t('contact.phone')}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <a href={t('contact.instagramUrl')} target="_blank" rel="noreferrer" className="transition-colors hover:text-primary">
                  {t('contact.instagram')}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {currentYear} Kasdi Imene. {t('rights')}</p>
          <p className="flex items-center gap-1.5">
            <BrandMark className="h-5 w-5 rounded-full bg-white p-0.5" />
            {t('builtIn')}
          </p>
        </div>
      </div>
    </footer>
  );
}
