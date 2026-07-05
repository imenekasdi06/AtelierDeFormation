import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { HomeFeature } from '@/features/home';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });

  return {
    title: t('meta.title'),
    description: t('meta.description'),
  };
}

export default async function HomePage() {
  return (
    <main id="main-content">
      <HomeFeature />
    </main>
  );
}
