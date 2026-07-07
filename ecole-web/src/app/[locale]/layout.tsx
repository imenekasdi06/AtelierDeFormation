import type { Metadata } from 'next';
import { Inter, Outfit, Noto_Sans_Arabic } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Toaster } from 'sonner';
import { ReduxProvider } from '@/components/providers/redux-provider';
import { routing } from '@/i18n/routing';
import { RTL_LOCALES } from '@/types';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    template: '%s | École',
    default: 'École — Plateforme de Formation',
  },
  description: 'Découvrez nos formations professionnelles et inscrivez-vous en ligne.',
  robots: { index: true, follow: true },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const messages = await getMessages();
  const isRtl = RTL_LOCALES.includes(locale as 'ar');

  return (
    <html lang={locale} dir={isRtl ? 'rtl' : 'ltr'}>
      <body className={`${inter.variable} ${outfit.variable} ${notoSansArabic.variable}`}>
        {/* Skip to main content for accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <ReduxProvider>
          <NextIntlClientProvider messages={messages}>
            {children}
            <Toaster
              position={isRtl ? 'top-left' : 'top-right'}
              richColors
              closeButton
            />
          </NextIntlClientProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
