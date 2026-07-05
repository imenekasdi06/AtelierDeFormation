'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useGetSessionsQuery, useDeleteSessionMutation } from '@/store/api/sessions-api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import { Trash2, Pencil, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/api-error';
import { Link } from '@/i18n/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function AdminSessionsFeature() {
  const t = useTranslations('admin');
  const locale = useLocale();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useGetSessionsQuery({ page, limit: 20, locale });
  const [deleteSession] = useDeleteSessionMutation();

  const sessions = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleDelete = async (id: string) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      await deleteSession(id).unwrap();
      toast.success('Session supprimée.');
    } catch (err) {
      toast.error(extractApiError(err as Parameters<typeof extractApiError>[0]));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('nav.sessions')}</h1>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : isError ? (
        <ErrorState />
      ) : sessions.length === 0 ? (
        <EmptyState title="Aucune session" description="Les sessions apparaîtront ici." />
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">Formation</th>
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">Début</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">Capacité</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">Statut</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">
                      {session.course?.translations[0]?.title ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {format(new Date(session.startDate), 'dd MMM yyyy', { locale: fr })}
                    </td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{session.capacity}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={session.isPublished ? 'success' : 'secondary'}>
                        {session.isPublished ? 'Publiée' : 'Brouillon'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(session.id)}
                          className="text-destructive hover:text-destructive"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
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
    </div>
  );
}
