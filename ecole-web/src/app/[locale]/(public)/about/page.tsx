import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AboutFeature } from '@/features/about';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return { title: t('meta.title'), description: t('meta.description') };
}

export default function AboutPage() {
  return (
    <main id="main-content">
      <AboutFeature />
    </main>
  );
}
