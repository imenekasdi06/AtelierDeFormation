'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useGetTrainersQuery } from '@/store/api/trainers-api';
import { TrainerCard } from './trainer-card';
import { PageHero } from '@/components/common/page-hero';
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
    <section aria-label={t('list.title')}>
      <PageHero title={t('list.title')} subtitle={t('list.subtitle')} />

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
