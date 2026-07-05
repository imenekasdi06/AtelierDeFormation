import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CourseListFeature } from '@/features/courses';

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; category?: string; level?: string; search?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'courses' });
  return {
    title: t('list.meta.title'),
    description: t('list.meta.description'),
  };
}

export default async function CoursesPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <main id="main-content">
      <CourseListFeature
        initialPage={Number(params.page ?? 1)}
        initialCategory={params.category}
        initialLevel={params.level}
        initialSearch={params.search}
      />
    </main>
  );
}
