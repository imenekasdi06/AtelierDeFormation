'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useGetTrainersQuery } from '@/store/api/trainers-api';
import { TrainerCard } from './trainer-card';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { EmptyState } from '@/components/common/empty-state';

export function TrainerListFeature() {
  const t = useTranslations('trainers');
  const locale = useLocale();

  const { data, isLoading, isError } = useGetTrainersQuery({
    isPublished: true,
    locale,
    limit: 50,
  });

  const trainers = data?.data.items ?? [];

  return (
    <section aria-labelledby="trainers-heading">
      <div className="bg-grain relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background py-16">
        <div className="container relative z-10">
          <h1 id="trainers-heading" className="text-balance font-display text-4xl font-semibold tracking-tight">
            {t('list.title')}
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">{t('list.subtitle')}</p>
        </div>
      </div>

      <div className="container py-12">
        {isLoading ? (
          <PageLoader />
        ) : isError ? (
          <ErrorState message={t('list.error')} />
        ) : trainers.length === 0 ? (
          <EmptyState title={t('list.empty.title')} description={t('list.empty.description')} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trainers.map((trainer) => (
              <TrainerCard key={trainer.id} trainer={trainer} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
