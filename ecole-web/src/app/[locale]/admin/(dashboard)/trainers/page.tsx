import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminTrainersFeature } from '@/features/admin/trainers';

interface PageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin.trainers' });
  return { title: t('title') };
}

export default function AdminTrainersPage() {
  return <AdminTrainersFeature />;
}