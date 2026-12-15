'use client';

import { useTranslations } from 'next-intl';
import { Clock, BarChart3, MapPin, Calendar, Users, ArrowLeft, Check, ArrowRight, Wallet } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useGetCourseBySlugQuery } from '@/store/api/courses-api';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { fr, ar, enUS, type Locale } from 'date-fns/locale';
import type { CourseLevel } from '@/types';

interface CourseDetailFeatureProps {
  slug: string;
  locale: string;
}

const DATE_LOCALES: Record<string, Locale> = { fr, ar, en: enUS };
const LEVEL_VARIANT: Record<CourseLevel, 'sage' | 'gold' | 'clay'> = {
  BEGINNER: 'sage',
  INTERMEDIATE: 'gold',
  ADVANCED: 'clay',
};

export function CourseDetailFeature({ slug, locale }: CourseDetailFeatureProps) {
  const t = useTranslations('courses');
  const { data, isLoading, isError } = useGetCourseBySlugQuery({ slug, locale });

  if (isLoading) return <PageLoader />;
  if (isError || !data) return <ErrorState message={t('detail.error')} className="m-8" />;

  const course = data.data;
  const translation =
    course.translations.find((tr) => tr.locale === locale) ?? course.translations[0];

  if (!translation) return <ErrorState message={t('detail.notFound')} className="m-8" />;

  const categoryName =
    course.category?.translations.find((tr) => tr.locale === locale)?.name
    ?? course.category?.translations[0]?.name;
  const dateLocale = DATE_LOCALES[locale] ?? fr;
  const formattedPrice = course.price == null
    ? t('detail.priceOnRequest')
    : t('detail.price', { amount: Number(course.price).toLocaleString(locale, { maximumFractionDigits: 0 }) });

  return (
    <article>
      {/* Hero */}
      <div className="bg-motif relative overflow-hidden border-b border-border py-14 md:py-16">
        <div className="container relative z-10">
          <Link
            href="/courses"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {t('list.title')}
          </Link>
          <div className="max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {categoryName && (
                <span className="text-sm font-semibold uppercase tracking-wide text-sage">
                  {categoryName}
                </span>
              )}
              {course.level && (
                <Badge variant={LEVEL_VARIANT[course.level]}>
                  {t(`levels.${course.level.toLowerCase()}`)}
                </Badge>
              )}
            </div>
            <h1 className="text-balance font-display text-[clamp(2.1rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
              {translation.title}
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground">{translation.description}</p>

            {/* Meta */}
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {course.durationHours && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary/70" aria-hidden="true" />
                  {t('detail.duration', { hours: course.durationHours })}
                </span>
              )}
              {course.level && (
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="h-4 w-4 text-primary/70" aria-hidden="true" />
                  {t(`levels.${course.level.toLowerCase()}`)}
                </span>
              )}
              <span className="flex items-center gap-1.5 font-medium text-primary">
                <Wallet className="h-4 w-4 text-primary/70" aria-hidden="true" />
                {formattedPrice}
              </span>
            </div>

            {/* CTA */}
            {course.sessions && course.sessions.length > 0 && (
              <Button asChild size="lg" className="mt-2 gap-1.5">
                <Link href={`/courses/${slug}/apply`}>
                  {t('detail.apply')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-10">
            {translation.objectives && (
              <section aria-labelledby="objectives-heading">
                <h2 id="objectives-heading" className="mb-5 font-display text-2xl font-semibold tracking-tight">
                  {t('detail.objectives')}
                </h2>
                <ul className="space-y-3">
                  {translation.objectives
                    .split('\n')
                    .map((line) => line.replace(/^-\s*/, '').trim())
                    .filter(Boolean)
                    .map((line, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage/12 text-sage">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span className="leading-relaxed text-muted-foreground">{line}</span>
                      </li>
                    ))}
                </ul>
              </section>
            )}

            {translation.prerequisites && (
              <section aria-labelledby="prerequisites-heading">
                <h2 id="prerequisites-heading" className="mb-4 font-display text-2xl font-semibold tracking-tight">
                  {t('detail.prerequisites')}
                </h2>
                <p className="leading-relaxed text-muted-foreground">{translation.prerequisites}</p>
              </section>
            )}
          </div>

          {/* Sidebar: sessions */}
          <aside>
            <div className="sticky top-24 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-elevation-sm">
              <h2 className="font-display text-xl font-semibold tracking-tight">{t('detail.upcomingSessions')}</h2>

              {!course.sessions || course.sessions.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('detail.noSessions')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {course.sessions.map((session) => (
                    <li key={session.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-2 text-sm">
                        <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <div>
                          <p className="font-medium">
                            {format(new Date(session.startDate), 'dd MMM yyyy', { locale: dateLocale })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t('detail.sessionEnd', {
                              date: format(new Date(session.endDate), 'dd MMM yyyy', { locale: dateLocale }),
                            })}
                          </p>
                        </div>
                      </div>

                      {session.location && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{session.location}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t('detail.capacity', { count: session.capacity })}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <Button asChild className="w-full gap-1.5">
                <Link href={`/courses/${slug}/apply`}>
                  {t('detail.apply')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
