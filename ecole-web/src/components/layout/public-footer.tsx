import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Mail, MapPin, Phone } from 'lucide-react';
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
    <footer className="bg-motif relative mt-auto bg-[hsl(24_24%_10%)] text-[hsl(36_28%_88%)]">
      <div className="container relative z-10 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand + newsletter */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 text-[hsl(16_74%_60%)]">
              <BrandMark className="h-7 w-7" />
              <span className="font-display text-lg font-semibold tracking-tight text-[hsl(36_30%_94%)]">
                École
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[hsl(36_16%_72%)]">
              {t('tagline')}
            </p>
            <div>
              <h2 className="text-sm font-semibold text-[hsl(36_30%_92%)]">
                {t('newsletter.title')}
              </h2>
              <p className="mt-1 text-xs text-[hsl(36_14%_66%)]">
                {t('newsletter.description')}
              </p>
              <FooterNewsletter />
            </div>
          </div>

          {/* Explore */}
          <nav aria-label={t('explore.title')}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[hsl(36_16%_62%)]">
              {t('explore.title')}
            </h2>
            <ul className="space-y-2.5">
              {explore.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-[hsl(36_18%_80%)] transition-colors hover:text-[hsl(16_74%_62%)]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal */}
          <nav aria-label={t('legal.title')}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[hsl(36_16%_62%)]">
              {t('legal.title')}
            </h2>
            <ul className="space-y-2.5">
              {legal.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-[hsl(36_18%_80%)] transition-colors hover:text-[hsl(16_74%_62%)]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[hsl(36_16%_62%)]">
              {t('contact.title')}
            </h2>
            <address className="space-y-3 text-sm not-italic text-[hsl(36_18%_80%)]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(16_74%_60%)]" aria-hidden="true" />
                {t('contact.address')}
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[hsl(16_74%_60%)]" aria-hidden="true" />
                <a href={`mailto:${t('contact.email')}`} className="transition-colors hover:text-[hsl(16_74%_62%)]">
                  {t('contact.email')}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[hsl(16_74%_60%)] rtl:scale-x-[-1]" aria-hidden="true" />
                <a href={`tel:${t('contact.phone').replace(/\s/g, '')}`} className="transition-colors hover:text-[hsl(16_74%_62%)]" dir="ltr">
                  {t('contact.phone')}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[hsl(36_20%_92%/0.12)] pt-6 text-xs text-[hsl(36_14%_64%)] sm:flex-row">
          <p>© {currentYear} École. {t('rights')}</p>
          <p className="flex items-center gap-1.5">
            <BrandMark className="h-3.5 w-3.5 text-[hsl(16_74%_58%)]" />
            {t('builtIn')}
          </p>
        </div>
      </div>
    </footer>
  );
}
