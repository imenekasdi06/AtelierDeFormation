import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { TrainerFormFeature } from '@/features/admin/trainers';

interface PageProps { params: Promise<{ locale: string; id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin.trainers' });
  return { title: t('editTitle') };
}

export default async function EditTrainerPage({ params }: PageProps) {
  const { id } = await params;
  return <TrainerFormFeature trainerId={id} />;
}
