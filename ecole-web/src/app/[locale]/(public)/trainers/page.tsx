import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { TrainerListFeature } from '@/features/trainers';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'trainers' });
  return {
    title: t('list.meta.title'),
    description: t('list.meta.description'),
  };
}

export default function TrainersPage() {
  return (
    <main id="main-content">
      <TrainerListFeature />
    </main>
  );
}
