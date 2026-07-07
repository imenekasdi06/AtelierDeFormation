import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { GraduationCap } from 'lucide-react';

/**
 * Public site footer.
 */
export function PublicFooter() {
  const t = useTranslations('footer');
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-display font-semibold text-primary">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
              <span className="tracking-tight">École</span>
            </Link>
            <p className="text-sm text-muted-foreground">{t('tagline')}</p>
          </div>

          {/* Links */}
          <nav aria-label={t('linksLabel')}>
            <h2 className="mb-3 text-sm font-semibold">{t('links.title')}</h2>
            <ul className="space-y-2">
              {[
                { href: '/courses', label: t('links.courses') },
                { href: '/trainers', label: t('links.trainers') },
                { href: '/contact', label: t('links.contact') },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="mb-3 text-sm font-semibold">{t('contact.title')}</h2>
            <address className="not-italic space-y-1 text-sm text-muted-foreground">
              <p>{t('contact.address')}</p>
              <p>
                <a href={`mailto:${t('contact.email')}`} className="hover:text-foreground transition-colors">
                  {t('contact.email')}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          © {currentYear} École. {t('rights')}
        </div>
      </div>
    </footer>
  );
}
