import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminContactFeature } from '@/features/admin/contact';

interface PageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });
  return { title: t('nav.contact') };
}

export default function AdminContactPage() {
  return <AdminContactFeature />;
}
