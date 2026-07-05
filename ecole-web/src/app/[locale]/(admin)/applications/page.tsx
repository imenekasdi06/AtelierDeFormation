import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminApplicationsFeature } from '@/features/admin/applications';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin.applications' });
  return { title: t('meta.title') };
}

export default function AdminApplicationsPage() {
  return <AdminApplicationsFeature />;
}
