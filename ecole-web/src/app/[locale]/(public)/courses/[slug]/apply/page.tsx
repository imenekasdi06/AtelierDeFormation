import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ApplicationFormFeature } from '@/features/applications';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'applications' });
  return { title: t('form.meta.title') };
}

export default async function ApplyPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <main id="main-content">
      <ApplicationFormFeature courseSlug={slug} />
    </main>
  );
}
