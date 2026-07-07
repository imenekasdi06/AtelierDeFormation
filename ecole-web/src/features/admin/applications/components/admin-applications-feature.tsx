'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { toast } from 'sonner';
import { useGetApplicationsQuery, useUpdateApplicationStatusMutation } from '@/store/api/applications-api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { extractApiError } from '@/lib/api-error';
import { useDebounce } from '@/hooks/use-debounce';
import type { ApplicationStatus } from '@/types';

type EditableApplicationStatus = Exclude<ApplicationStatus, 'PENDING'>;

const STATUS_TRANSITIONS: Record<ApplicationStatus, readonly EditableApplicationStatus[]> = {
  PENDING: ['REVIEWED'],
  REVIEWED: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: [],
  REJECTED: [],
};

export function AdminApplicationsFeature() {
  const t = useTranslations('admin.applications');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'ALL'>('ALL');
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isError } = useGetApplicationsQuery({
    page,
    limit: 20,
    locale,
    search: debouncedSearch || undefined,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
  });

  const [updateStatus] = useUpdateApplicationStatusMutation();

  const applications = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleStatusChange = async (id: string, newStatus: EditableApplicationStatus) => {
    try {
      await updateStatus({ id, data: { status: newStatus } }).unwrap();
      toast.success(t('statusUpdated', { status: t(`status.${newStatus.toLowerCase()}`) }));
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  const STATUS_VARIANT: Record<ApplicationStatus, 'info' | 'warning' | 'success' | 'destructive'> = {
    PENDING: 'info',
    REVIEWED: 'warning',
    ACCEPTED: 'success',
    REJECTED: 'destructive',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Input
          type="search"
          placeholder={t('search.placeholder')}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="max-w-xs"
        />
        <Select
          value={statusFilter}
          onValueChange={(v) => { setStatusFilter(v as ApplicationStatus | 'ALL'); setPage(1); }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t('filters.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t('filters.allStatuses')}</SelectItem>
            {(['PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED'] as const).map((s) => (
              <SelectItem key={s} value={s}>{t(`status.${s.toLowerCase()}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : isError ? (
        <ErrorState message={t('error')} />
      ) : applications.length === 0 ? (
        <EmptyState title={t('empty.title')} description={t('empty.description')} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label={t('tableAriaLabel')}>
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.applicant')}</th>
                    <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.course')}</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.status')}</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.date')}</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {applications.map((app) => {
                    const transitions = STATUS_TRANSITIONS[app.status];
                    const courseTitle = app.course?.translations[0]?.title ?? app.course?.slug ?? '—';

                    return (
                      <tr key={app.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <p className="font-medium">{app.firstName} {app.lastName}</p>
                          <p className="text-xs text-muted-foreground">{app.email}</p>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{courseTitle}</td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant={STATUS_VARIANT[app.status]}>
                            {t(`status.${app.status.toLowerCase()}`)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center text-muted-foreground text-xs">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            {transitions.map((nextStatus) => (
                              <Button
                                key={nextStatus}
                                size="sm"
                                variant={nextStatus === 'ACCEPTED' ? 'default' : nextStatus === 'REJECTED' ? 'destructive' : 'outline'}
                                onClick={() => handleStatusChange(app.id, nextStatus)}
                              >
                                {t(`actions.${nextStatus.toLowerCase()}`)}
                              </Button>
                            ))}
                            {transitions.length === 0 && (
                              <span className="text-xs text-muted-foreground">{t('actions.final')}</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
