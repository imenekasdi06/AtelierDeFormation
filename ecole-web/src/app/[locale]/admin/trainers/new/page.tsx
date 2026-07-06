import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { TrainerFormFeature } from '@/features/admin/trainers';

interface PageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin.trainers' });
  return { title: t('create') };
}

export default function NewTrainerPage() {
  return <TrainerFormFeature />;
}
