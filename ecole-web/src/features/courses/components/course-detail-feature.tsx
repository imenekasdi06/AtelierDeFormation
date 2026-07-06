'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Clock, BarChart3, MapPin, Calendar, Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useGetCourseBySlugQuery } from '@/store/api/courses-api';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { CourseLevel } from '@/types';
import { format } from 'date-fns';
import { fr, ar, type Locale } from 'date-fns/locale';

interface CourseDetailFeatureProps {
  slug: string;
  locale: string;
}

const DATE_LOCALES: Record<string, Locale> = { fr, ar };

const LEVEL_LABEL: Record<CourseLevel, string> = {
  BEGINNER: 'Débutant',
  INTERMEDIATE: 'Intermédiaire',
  ADVANCED: 'Avancé',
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

  const dateLocale = DATE_LOCALES[locale] ?? fr;

  return (
    <article>
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/15 via-background to-background py-16">
        <div className="container">
          <div className="max-w-3xl space-y-4">
            {course.level && (
              <Badge variant="info">{t(`levels.${course.level.toLowerCase()}`)}</Badge>
            )}
            <h1 className="text-4xl font-bold tracking-tight">{translation.title}</h1>
            <p className="text-lg text-muted-foreground">{translation.description}</p>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {course.durationHours && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  {t('detail.duration', { hours: course.durationHours })}
                </span>
              )}
              {course.level && (
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  {t(`levels.${course.level.toLowerCase()}`)}
                </span>
              )}
            </div>

            {/* CTA */}
            {course.sessions && course.sessions.length > 0 && (
              <Button asChild size="lg" className="mt-2">
                <Link href={`/courses/${slug}/apply`}>{t('detail.apply')}</Link>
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
                <h2 id="objectives-heading" className="mb-4 text-2xl font-semibold">
                  {t('detail.objectives')}
                </h2>
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  {translation.objectives.split('\n').map((line, i) => (
                    <p key={i}>{line.replace(/^-\s*/, '')}</p>
                  ))}
                </div>
              </section>
            )}

            {translation.prerequisites && (
              <section aria-labelledby="prerequisites-heading">
                <h2 id="prerequisites-heading" className="mb-4 text-2xl font-semibold">
                  {t('detail.prerequisites')}
                </h2>
                <p className="text-muted-foreground">{translation.prerequisites}</p>
              </section>
            )}
          </div>

          {/* Sidebar: sessions */}
          <aside>
            <div className="sticky top-24 space-y-4">
              <h2 className="text-xl font-semibold">{t('detail.upcomingSessions')}</h2>

              {!course.sessions || course.sessions.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('detail.noSessions')}</p>
              ) : (
                <div className="space-y-3">
                  {course.sessions.map((session) => (
                    <Card key={session.id} className="overflow-hidden">
                      <CardContent className="p-4 space-y-2">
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <Button asChild className="w-full">
                <Link href={`/courses/${slug}/apply`}>{t('detail.apply')}</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
