import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalDocument } from '@/features/legal';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal' });
  return { title: t('meta.privacyTitle'), description: t('meta.privacyDescription') };
}

export default function PrivacyPage() {
  return (
    <main id="main-content">
      <LegalDocument doc="privacy" />
    </main>
  );
}
