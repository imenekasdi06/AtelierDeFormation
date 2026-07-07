'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import {
  useGetSessionsQuery,
  useLazyGetSessionByIdQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useDeleteSessionMutation,
} from '@/store/api/sessions-api';
import { useGetCoursesQuery } from '@/store/api/courses-api';
import { useGetTrainersQuery } from '@/store/api/trainers-api';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
import { sessionFormSchema, type SessionFormValues, type SessionFormOutput } from '@/lib/schemas';
import type { Session } from '@/types';

function toDatetimeLocal(iso: string): string {
  return format(new Date(iso), "yyyy-MM-dd'T'HH:mm");
}

export function AdminSessionsFeature() {
  const t = useTranslations('admin.sessions');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [page, setPage] = useState(1);
  const [dialogState, setDialogState] = useState<{ open: boolean; session: Session | null }>({
    open: false,
    session: null,
  });

  const { data, isLoading, isError } = useGetSessionsQuery({ page, limit: 20, locale });
  const [deleteSession] = useDeleteSessionMutation();
  const [fetchSession] = useLazyGetSessionByIdQuery();

  const sessions = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleEdit = async (sessionId: string) => {
    const result = await fetchSession(sessionId).unwrap().catch((err) => {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
      return null;
    });
    if (result) setDialogState({ open: true, session: result.data });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await deleteSession(id).unwrap();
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
        <Button onClick={() => setDialogState({ open: true, session: null })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('create')}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : isError ? (
        <ErrorState message={t('error')} />
      ) : sessions.length === 0 ? (
        <EmptyState
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button variant="outline" onClick={() => setDialogState({ open: true, session: null })}>
              <Plus className="h-4 w-4" /> {t('create')}
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm" aria-label={t('tableAriaLabel')}>
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.course')}</th>
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.trainer')}</th>
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.startDate')}</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.capacity')}</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.status')}</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">
                      {session.course?.translations[0]?.title ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {session.trainer?.translations.find((tr) => tr.locale === locale)?.displayName
                        ?? session.trainer?.translations[0]?.displayName
                        ?? t('noTrainer')}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {format(new Date(session.startDate), 'dd MMM yyyy', { locale: fr })}
                    </td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{session.capacity}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={session.isPublished ? 'success' : 'secondary'}>
                        {session.isPublished ? t('status.published') : t('status.draft')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(session.id)}
                          aria-label={t('actions.edit')}
                          title={t('actions.edit')}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(session.id)}
                          className="text-destructive hover:text-destructive"
                          aria-label={t('actions.delete')}
                          title={t('actions.delete')}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}

      <SessionFormDialog
        open={dialogState.open}
        session={dialogState.session}
        onOpenChange={(open) => setDialogState((s) => ({ ...s, open }))}
      />
    </div>
  );
}

// ─── Create/Edit Dialog ───────────────────────────────────────────

function SessionFormDialog({
  open,
  session,
  onOpenChange,
}: {
  open: boolean;
  session: Session | null;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('admin.sessions');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const isEdit = !!session;

  const { data: coursesData } = useGetCoursesQuery({ page: 1, limit: 100, locale }, { skip: !open });
  const { data: trainersData } = useGetTrainersQuery({ page: 1, limit: 100, locale }, { skip: !open });
  const [createSession, { isLoading: isCreating }] = useCreateSessionMutation();
  const [updateSession, { isLoading: isUpdating }] = useUpdateSessionMutation();
  const isSaving = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SessionFormValues, unknown, SessionFormOutput>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      courseId: '',
      trainerId: '',
      startDate: '',
      endDate: '',
      capacity: 20,
      location: '',
      isPublished: false,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        courseId: session?.courseId ?? '',
        trainerId: session?.trainerId ?? '',
        startDate: session ? toDatetimeLocal(session.startDate) : '',
        endDate: session ? toDatetimeLocal(session.endDate) : '',
        capacity: session?.capacity ?? 20,
        location: session?.location ?? '',
        isPublished: session?.isPublished ?? false,
      });
    }
  }, [open, session, reset]);

  const courses = coursesData?.data.items ?? [];
  const trainers = trainersData?.data.items ?? [];
  const courseId = watch('courseId');
  const trainerId = watch('trainerId');
  const isPublished = watch('isPublished');

  const onSubmit = async (values: SessionFormOutput) => {
    try {
      const payload = {
        trainerId: values.trainerId || null,
        startDate: new Date(values.startDate).toISOString(),
        endDate: new Date(values.endDate).toISOString(),
        capacity: values.capacity,
        location: values.location || null,
        isPublished: values.isPublished,
      };

      if (isEdit && session) {
        await updateSession({ id: session.id, data: payload }).unwrap();
        toast.success(t('updated'));
      } else {
        await createSession({ ...payload, courseId: values.courseId }).unwrap();
        toast.success(t('created'));
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? t('edit') : t('create')}</DialogTitle>
          <DialogDescription>{t('createDescription')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField
            id="courseId"
            label={t('form.course')}
            error={errors.courseId ? tValidation(errors.courseId.message as string) : undefined}
            required
          >
            <Select
              value={courseId || undefined}
              onValueChange={(v) => setValue('courseId', v)}
              disabled={isEdit}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('form.coursePlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.translations[0]?.title ?? course.slug}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="trainerId" label={t('form.trainer')}>
            <Select value={trainerId || 'none'} onValueChange={(v) => setValue('trainerId', v === 'none' ? '' : v)}>
              <SelectTrigger>
                <SelectValue placeholder={t('form.trainerPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t('form.noTrainer')}</SelectItem>
                {trainers.map((trainer) => (
                  <SelectItem key={trainer.id} value={trainer.id}>
                    {trainer.translations.find((tr) => tr.locale === locale)?.displayName ?? trainer.translations[0]?.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="startDate"
              label={t('form.startDate')}
              error={errors.startDate ? tValidation(errors.startDate.message as string) : undefined}
              required
            >
              <Input {...register('startDate')} type="datetime-local" />
            </FormField>

            <FormField
              id="endDate"
              label={t('form.endDate')}
              error={errors.endDate ? tValidation(errors.endDate.message as string) : undefined}
              required
            >
              <Input {...register('endDate')} type="datetime-local" />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="capacity"
              label={t('form.capacity')}
              error={errors.capacity ? tValidation(errors.capacity.message as string) : undefined}
              required
            >
              <Input {...register('capacity')} type="number" min={1} />
            </FormField>

            <FormField id="location" label={t('form.location')}>
              <Input {...register('location')} />
            </FormField>
          </div>

          <div className="flex items-center gap-3">
            <Switch checked={isPublished} onCheckedChange={(checked) => setValue('isPublished', checked)} id="isPublished" />
            <label htmlFor="isPublished" className="text-sm font-medium">{t('form.isPublished')}</label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('form.cancel')}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? t('form.saving') : t('form.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
