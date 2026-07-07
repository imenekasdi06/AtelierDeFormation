'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useGetTrainersQuery, useDeleteTrainerMutation } from '@/store/api/trainers-api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import { Trash2, Pencil, User, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/api-error';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';

export function AdminTrainersFeature() {
  const t = useTranslations('admin.trainers');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useGetTrainersQuery({ page, limit: 20, locale });
  const [deleteTrainer] = useDeleteTrainerMutation();

  const trainers = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await deleteTrainer(id).unwrap();
      toast.success(t('deleted'));
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <Button asChild>
          <Link href="/admin/trainers/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('create')}
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : isError ? (
        <ErrorState />
      ) : trainers.length === 0 ? (
        <EmptyState
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button asChild variant="outline">
              <Link href="/admin/trainers/new">
                <Plus className="h-4 w-4" /> {t('create')}
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((trainer) => {
            const translation = trainer.translations.find(tr => tr.locale === locale) ?? trainer.translations[0];
            return (
              <Card key={trainer.id}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
                    {trainer.photoUrl ? (
                      <Image src={trainer.photoUrl} alt="" width={48} height={48} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <User className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{translation?.displayName ?? `${trainer.user.firstName} ${trainer.user.lastName}`}</p>
                    <p className="text-xs text-muted-foreground truncate">{translation?.title ?? ''}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant={trainer.isPublished ? 'success' : 'secondary'} className="text-xs">
                      {trainer.isPublished ? t('status.published') : t('status.draft')}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <Link href={`/admin/trainers/${trainer.id}/edit`} aria-label={t('actions.edit')}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(trainer.id)}
                      className="text-destructive hover:text-destructive h-8 w-8"
                      aria-label={t('actions.delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </div>
  );
}
