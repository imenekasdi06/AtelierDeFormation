'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useGetContactMessagesQuery, useMarkContactReadMutation, useDeleteContactMutation } from '@/store/api/contact-api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import { Trash2, Mail, MailOpen } from 'lucide-react';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/api-error';

export function AdminContactFeature() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const [page, setPage] = useState(1);
  const [isReadFilter, setIsReadFilter] = useState<boolean | undefined>(undefined);

  const { data, isLoading, isError } = useGetContactMessagesQuery({ page, limit: 20, isRead: isReadFilter });
  const [markRead] = useMarkContactReadMutation();
  const [deleteMessage] = useDeleteContactMutation();

  const messages = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleMarkRead = async (id: string, isRead: boolean) => {
    try {
      await markRead({ id, isRead: !isRead }).unwrap();
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Supprimer ce message ?')) return;
    try {
      await deleteMessage(id).unwrap();
      toast.success('Message supprimé.');
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('nav.contact')}</h1>
        <div className="flex gap-2">
          <Button
            variant={isReadFilter === undefined ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsReadFilter(undefined)}
          >Tous</Button>
          <Button
            variant={isReadFilter === false ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsReadFilter(false)}
          >Non lus</Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : isError ? (
        <ErrorState />
      ) : messages.length === 0 ? (
        <EmptyState title="Aucun message" description="Les messages de contact apparaîtront ici." />
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <Card key={msg.id} className={!msg.isRead ? 'border-primary/30 bg-primary/5' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{msg.name}</p>
                      {!msg.isRead && <Badge variant="info" className="text-xs">Non lu</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">{msg.email}</p>
                    <p className="mt-1 text-sm font-medium">{msg.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{msg.message}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(msg.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleMarkRead(msg.id, msg.isRead)}
                      title={msg.isRead ? 'Marquer non lu' : 'Marquer lu'}
                    >
                      {msg.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(msg.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </div>
  );
}
