'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useGetCoursesQuery } from '@/store/api/courses-api';
import { CourseCard } from '@/features/courses';
import { CourseListSkeleton } from '@/features/courses';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { GraduationCap, Users, BookOpen, Star } from 'lucide-react';

export function HomeFeature() {
  const t = useTranslations('home');
  const locale = useLocale();

  const { data, isLoading } = useGetCoursesQuery({
    isPublished: true,
    locale,
    limit: 6,
    sort: 'createdAt',
    order: 'desc',
  });

  const featuredCourses = data?.data.items ?? [];

  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-background to-background py-24 md:py-32"
      >
        <div className="container relative z-10">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-4 py-1.5 text-sm font-medium backdrop-blur">
              <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
              {t('hero.badge')}
            </div>
            <h1 id="hero-heading" className="text-5xl font-bold leading-tight tracking-tight">
              {t('hero.title')}
            </h1>
            <p className="text-xl text-muted-foreground">{t('hero.subtitle')}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/courses">{t('hero.cta.courses')}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">{t('hero.cta.contact')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label={t('stats.ariaLabel')} className="border-y bg-muted/30 py-12">
        <div className="container">
          <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { icon: BookOpen, value: t('stats.courses.value'), label: t('stats.courses.label') },
              { icon: Users, value: t('stats.students.value'), label: t('stats.students.label') },
              { icon: GraduationCap, value: t('stats.trainers.value'), label: t('stats.trainers.label') },
              { icon: Star, value: t('stats.satisfaction.value'), label: t('stats.satisfaction.label') },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="space-y-2 text-center">
                <Icon className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
                <dt className="text-3xl font-bold">{value}</dt>
                <dd className="text-sm text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Featured courses */}
      <section aria-labelledby="featured-heading" className="py-20">
        <div className="container">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 id="featured-heading" className="text-3xl font-bold">
                {t('featured.title')}
              </h2>
              <p className="mt-2 text-muted-foreground">{t('featured.subtitle')}</p>
            </div>
            <Button asChild variant="outline">
              <Link href="/courses">{t('featured.viewAll')}</Link>
            </Button>
          </div>

          {isLoading ? (
            <CourseListSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section
        aria-labelledby="cta-heading"
        className="bg-primary py-20 text-primary-foreground"
      >
        <div className="container text-center">
          <h2 id="cta-heading" className="text-3xl font-bold">{t('cta.title')}</h2>
          <p className="mt-4 text-primary-foreground/80">{t('cta.subtitle')}</p>
          <Button asChild size="lg" variant="secondary" className="mt-8">
            <Link href="/courses">{t('cta.button')}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
