import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminDashboardFeature } from '@/features/dashboard';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin.dashboard' });
  return { title: t('meta.title') };
}

export default function AdminDashboardPage() {
  return <AdminDashboardFeature />;
}
