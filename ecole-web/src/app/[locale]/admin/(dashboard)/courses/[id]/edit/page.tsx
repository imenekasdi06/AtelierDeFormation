import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CourseFormFeature } from '@/features/admin/courses';

interface PageProps { params: Promise<{ locale: string; id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin.courses' });
  return { title: t('editTitle') };
}

export default async function EditCoursePage({ params }: PageProps) {
  const { id } = await params;
  return <CourseFormFeature courseId={id} />;
}
