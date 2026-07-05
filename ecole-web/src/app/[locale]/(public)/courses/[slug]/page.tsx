import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CourseDetailFeature } from '@/features/courses';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: 'courses' });

  // Fetch course metadata server-side
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';
    const res = await fetch(`${apiUrl}/courses/slug/${slug}?locale=${locale}`, {
      next: { revalidate: 300 },
    });

    if (res.ok) {
      const data = await res.json();
      const course = data.data;
      const translation = course.translations?.find((t: { locale: string }) => t.locale === locale)
        ?? course.translations?.[0];

      if (translation) {
        return {
          title: translation.title,
          description: translation.description.slice(0, 160),
          openGraph: {
            title: translation.title,
            description: translation.description.slice(0, 160),
          },
          alternates: {
            canonical: `/${locale}/courses/${slug}`,
            languages: {
              fr: `/fr/courses/${slug}`,
              ar: `/ar/courses/${slug}`,
              en: `/en/courses/${slug}`,
              kab: `/kab/courses/${slug}`,
            },
          },
        };
      }
    }
  } catch {
    // Fall back to generic metadata
  }

  return {
    title: t('detail.meta.title'),
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;

  return (
    <main id="main-content">
      <CourseDetailFeature slug={slug} locale={locale} />
    </main>
  );
}
