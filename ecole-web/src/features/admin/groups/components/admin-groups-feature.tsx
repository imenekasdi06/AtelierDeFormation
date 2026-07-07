'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import {
  useGetGroupsQuery,
  useCreateGroupMutation,
  useDeleteGroupMutation,
  useEnrollStudentMutation,
} from '@/store/api/groups-api';
import { useGetSessionsQuery } from '@/store/api/sessions-api';
import { useGetApplicationsQuery } from '@/store/api/applications-api';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/common/form-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import { extractApiError } from '@/lib/api-error';
import { groupFormSchema, type GroupFormValues, type GroupFormOutput } from '@/lib/schemas';
import type { Group } from '@/types';

export function AdminGroupsFeature() {
  const t = useTranslations('admin.groups');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [enrollGroup, setEnrollGroup] = useState<Group | null>(null);

  const { data, isLoading, isError } = useGetGroupsQuery({ page, limit: 20, locale });
  const [deleteGroup] = useDeleteGroupMutation();

  const groups = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await deleteGroup(id).unwrap();
      toast.success(t('deleted'));
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('create')}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={t('error')} />
      ) : groups.length === 0 ? (
        <EmptyState
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button variant="outline" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> {t('create')}
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label={t('tableAriaLabel')}>
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.name')}</th>
                    <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.course')}</th>
                    <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.session')}</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.capacity')}</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {groups.map((group) => {
                    const enrolledCount = group._count?.enrollments ?? 0;
                    const isFull = enrolledCount >= group.capacity;
                    const courseTitle = group.session?.course?.translations[0]?.title ?? '—';

                    return (
                      <tr key={group.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-medium">{group.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{courseTitle}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {group.session?.startDate
                            ? format(new Date(group.session.startDate), 'dd MMM yyyy', { locale: fr })
                            : '—'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant={isFull ? 'destructive' : 'secondary'}>
                            {enrolledCount}/{group.capacity}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setEnrollGroup(group)}
                              disabled={isFull}
                              aria-label={t('actions.enroll')}
                              title={t('actions.enroll')}
                            >
                              <UserPlus className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(group.id)}
                              className="text-destructive hover:text-destructive"
                              aria-label={t('actions.delete')}
                              title={t('actions.delete')}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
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

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}

      <CreateGroupDialog open={createOpen} onOpenChange={setCreateOpen} />
      <EnrollDialog group={enrollGroup} onOpenChange={(open) => !open && setEnrollGroup(null)} />
    </div>
  );
}

// ─── Create Group Dialog ─────────────────────────────────────────

function CreateGroupDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useTranslations('admin.groups');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const { data: sessionsData } = useGetSessionsQuery({ page: 1, limit: 100, locale }, { skip: !open });
  const [createGroup, { isLoading }] = useCreateGroupMutation();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<GroupFormValues, unknown, GroupFormOutput>({
    resolver: zodResolver(groupFormSchema),
  });

  const sessions = sessionsData?.data.items ?? [];

  const onSubmit = async (values: GroupFormOutput) => {
    try {
      await createGroup(values).unwrap();
      toast.success(t('created'));
      reset();
      onOpenChange(false);
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('create')}</DialogTitle>
          <DialogDescription>{t('createDescription')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField
            id="sessionId"
            label={t('form.session')}
            error={errors.sessionId ? tValidation(errors.sessionId.message as string) : undefined}
            required
          >
            <Select onValueChange={(value) => setValue('sessionId', value, { shouldValidate: true })}>
              <SelectTrigger>
                <SelectValue placeholder={t('form.sessionPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {sessions.map((session) => (
                  <SelectItem key={session.id} value={session.id}>
                    {session.course?.translations[0]?.title ?? session.course?.slug ?? session.id}
                    {' — '}
                    {format(new Date(session.startDate), 'dd MMM yyyy', { locale: fr })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            id="name"
            label={t('form.name')}
            error={errors.name ? tValidation(errors.name.message as string) : undefined}
            required
          >
            <Input {...register('name')} autoFocus />
          </FormField>

          <FormField
            id="capacity"
            label={t('form.capacity')}
            error={errors.capacity ? tValidation(errors.capacity.message as string) : undefined}
            required
          >
            <Input {...register('capacity')} type="number" min={1} />
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              {t('form.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? t('form.saving') : t('form.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Enroll Dialog ────────────────────────────────────────────────

function EnrollDialog({ group, onOpenChange }: { group: Group | null; onOpenChange: (open: boolean) => void }) {
  const t = useTranslations('admin.groups');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);

  const courseId = group?.session?.course?.id;

  const { data, isLoading, isError } = useGetApplicationsQuery(
    { page: 1, limit: 100, locale, courseId, status: 'ACCEPTED' },
    { skip: !group || !courseId },
  );
  const [enrollStudent, { isLoading: isEnrolling }] = useEnrollStudentMutation();

  const eligibleApplications = (data?.data.items ?? []).filter((app) => !app.enrollment);

  const handleEnroll = async () => {
    if (!group || !selectedApplicationId) return;
    try {
      await enrollStudent({ groupId: group.id, data: { applicationId: selectedApplicationId } }).unwrap();
      toast.success(t('enrolled'));
      setSelectedApplicationId(null);
      onOpenChange(false);
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <Dialog open={!!group} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('enrollTitle', { name: group?.name ?? '' })}</DialogTitle>
          <DialogDescription>{t('enrollDescription')}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={t('error')} />
        ) : eligibleApplications.length === 0 ? (
          <EmptyState title={t('noEligible.title')} description={t('noEligible.description')} />
        ) : (
          <div className="max-h-64 space-y-1 overflow-y-auto" role="radiogroup" aria-label={t('enrollTitle', { name: group?.name ?? '' })}>
            {eligibleApplications.map((app) => (
              <label
                key={app.id}
                className="flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm hover:bg-muted/40 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input
                  type="radio"
                  name="applicationId"
                  value={app.id}
                  checked={selectedApplicationId === app.id}
                  onChange={() => setSelectedApplicationId(app.id)}
                  className="h-4 w-4"
                />
                <span className="flex-1">
                  <span className="block font-medium">{app.firstName} {app.lastName}</span>
                  <span className="block text-xs text-muted-foreground">{app.email}</span>
                </span>
              </label>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('form.cancel')}
          </Button>
          <Button
            type="button"
            onClick={handleEnroll}
            disabled={!selectedApplicationId || isEnrolling}
          >
            {isEnrolling ? t('form.saving') : t('actions.enroll')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
