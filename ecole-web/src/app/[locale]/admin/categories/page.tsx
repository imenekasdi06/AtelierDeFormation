import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminCategoriesFeature } from '@/features/admin/categories';

interface PageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });
  return { title: t('nav.categories') };
}

export default function AdminCategoriesPage() {
  return <AdminCategoriesFeature />;
}
