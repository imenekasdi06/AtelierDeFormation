import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ContactFormFeature } from '@/features/contact';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  return {
    title: t('meta.title'),
    description: t('meta.description'),
  };
}

export default function ContactPage() {
  return (
    <main id="main-content">
      <ContactFormFeature />
    </main>
  );
}
