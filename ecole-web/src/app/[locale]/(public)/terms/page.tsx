import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalDocument } from '@/features/legal';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal' });
  return { title: t('meta.termsTitle'), description: t('meta.termsDescription') };
}

export default function TermsPage() {
  return (
    <main id="main-content">
      <LegalDocument doc="terms" />
    </main>
  );
}
