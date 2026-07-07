'use client';

import { useTranslations, useLocale } from 'next-intl';
import { FileText, BookOpen, Calendar, Users, Clock, CheckCircle } from 'lucide-react';
import { useGetApplicationsQuery } from '@/store/api/applications-api';
import { useGetCoursesQuery } from '@/store/api/courses-api';
import { useGetSessionsQuery } from '@/store/api/sessions-api';
import { useGetTrainersQuery } from '@/store/api/trainers-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/error-state';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/**
 * Admin dashboard — KPI cards, recent applications, quick stats.
 */
export function AdminDashboardFeature() {
  const t = useTranslations('admin.dashboard');
  const locale = useLocale();

  const { data: applicationsData, isLoading: appLoading, isError: appError } =
    useGetApplicationsQuery({ limit: 5, locale });

  const { data: coursesData } = useGetCoursesQuery({ limit: 1, locale });
  const { data: sessionsData } = useGetSessionsQuery({ upcoming: true, limit: 1 });
  const { data: trainersData } = useGetTrainersQuery({ isPublished: true, limit: 1, locale });

  const recentApplications = applicationsData?.data.items ?? [];
  const totalApplications = applicationsData?.data.total ?? 0;
  const totalCourses = coursesData?.data.total ?? 0;
  const upcomingSessions = sessionsData?.data.total ?? 0;
  const totalTrainers = trainersData?.data.total ?? 0;

  const kpis = [
    {
      title: t('kpi.applications'),
      value: totalApplications,
      icon: FileText,
      href: '/admin/applications',
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-950/20',
    },
    {
      title: t('kpi.courses'),
      value: totalCourses,
      icon: BookOpen,
      href: '/admin/courses',
      color: 'text-emerald-500',
      bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    },
    {
      title: t('kpi.upcomingSessions'),
      value: upcomingSessions,
      icon: Calendar,
      href: '/admin/sessions',
      color: 'text-violet-500',
      bg: 'bg-violet-50 dark:bg-violet-950/20',
    },
    {
      title: t('kpi.trainers'),
      value: totalTrainers,
      icon: Users,
      href: '/admin/trainers',
      color: 'text-amber-500',
      bg: 'bg-amber-50 dark:bg-amber-950/20',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      {/* KPI cards */}
      <section aria-label={t('kpi.ariaLabel')}>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpis.map(({ title, value, icon: Icon, href, color, bg }) => (
            <Link key={href} href={href}>
              <Card variant="interactive" className="cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{title}</p>
                      <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{value}</p>
                    </div>
                    <div className={cn('rounded-xl p-3', bg)}>
                      <Icon className={cn('h-6 w-6', color)} aria-hidden="true" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent applications */}
      <section aria-labelledby="recent-apps-heading">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle id="recent-apps-heading" className="text-base">
              {t('recentApplications.title')}
            </CardTitle>
            <Link
              href="/admin/applications"
              className="text-sm text-primary hover:underline"
            >
              {t('recentApplications.viewAll')}
            </Link>
          </CardHeader>
          <CardContent>
            {appLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : appError ? (
              <ErrorState message={t('recentApplications.error')} />
            ) : recentApplications.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                {t('recentApplications.empty')}
              </p>
            ) : (
              <ul className="divide-y" role="list">
                {recentApplications.map((app) => {
                  const courseTitle =
                    app.course?.translations[0]?.title ?? app.course?.slug ?? '—';

                  return (
                    <li key={app.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{courseTitle}</p>
                      </div>
                      <ApplicationStatusBadge status={app.status} t={t} />
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function ApplicationStatusBadge({
  status,
  t,
}: {
  status: string;
  t: ReturnType<typeof useTranslations>;
}) {
  const variantMap: Record<string, 'info' | 'warning' | 'success' | 'destructive'> = {
    PENDING: 'info',
    REVIEWED: 'warning',
    ACCEPTED: 'success',
    REJECTED: 'destructive',
  };

  return (
    <Badge variant={variantMap[status] ?? 'outline'}>
      {t(`status.${status.toLowerCase()}`)}
    </Badge>
  );
}
