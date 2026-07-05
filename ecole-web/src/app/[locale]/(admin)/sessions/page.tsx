import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminSessionsFeature } from '@/features/admin/sessions';

interface PageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });
  return { title: t('nav.sessions') };
}

export default function AdminSessionsPage() {
  return <AdminSessionsFeature />;
}
