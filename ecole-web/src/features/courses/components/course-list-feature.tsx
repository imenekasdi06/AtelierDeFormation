'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useState, useCallback } from 'react';
import { useGetCoursesQuery } from '@/store/api/courses-api';
import { useGetCategoriesQuery } from '@/store/api/categories-api';
import { CourseCard } from './course-card';
import { CourseListSkeleton } from './course-list-skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, X } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import type { CourseLevel } from '@/types';

interface CourseListFeatureProps {
  initialPage?: number;
  initialCategory?: string;
  initialLevel?: string;
  initialSearch?: string;
}

const LEVELS: { value: CourseLevel; labelKey: string }[] = [
  { value: 'BEGINNER', labelKey: 'levels.beginner' },
  { value: 'INTERMEDIATE', labelKey: 'levels.intermediate' },
  { value: 'ADVANCED', labelKey: 'levels.advanced' },
];

/**
 * Public course catalog with filtering, search, and pagination.
 */
export function CourseListFeature({
  initialPage = 1,
  initialCategory,
  initialLevel,
  initialSearch,
}: CourseListFeatureProps) {
  const t = useTranslations('courses');
  const locale = useLocale();

  const [page, setPage] = useState(initialPage);
  const [search, setSearch] = useState(initialSearch ?? '');
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [level, setLevel] = useState<CourseLevel | undefined>(initialLevel as CourseLevel);

  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isError } = useGetCoursesQuery({
    page,
    limit: 12,
    locale,
    isPublished: true,
    search: debouncedSearch || undefined,
    categoryId,
    level,
  });

  const { data: categoriesData } = useGetCategoriesQuery({ locale, limit: 100 });

  const resetFilters = useCallback(() => {
    setSearch('');
    setCategoryId(undefined);
    setLevel(undefined);
    setPage(1);
  }, []);

  const hasActiveFilters = search || categoryId || level;

  const courses = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  return (
    <section aria-labelledby="courses-heading">
      {/* Page header */}
      <div className="bg-grain relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background py-16">
        <div className="container relative z-10">
          <h1 id="courses-heading" className="text-balance font-display text-4xl font-semibold tracking-tight text-foreground">
            {t('list.title')}
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">{t('list.subtitle')}</p>
        </div>
      </div>

      <div className="container py-10">
        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder={t('list.search.placeholder')}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="ps-9"
              aria-label={t('list.search.ariaLabel')}
            />
          </div>

          {/* Category filter */}
          {categoriesData && categoriesData.data.items.length > 0 && (
            <Select
              value={categoryId ?? 'all'}
              onValueChange={(v) => { setCategoryId(v === 'all' ? undefined : v); setPage(1); }}
            >
              <SelectTrigger className="w-[200px]" aria-label={t('list.filters.category')}>
                <SelectValue placeholder={t('list.filters.category')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('list.filters.allCategories')}</SelectItem>
                {categoriesData.data.items.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.translations[0]?.name ?? cat.slug}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Level filter */}
          <Select
            value={level ?? 'all'}
            onValueChange={(v) => { setLevel(v === 'all' ? undefined : v as CourseLevel); setPage(1); }}
          >
            <SelectTrigger className="w-[180px]" aria-label={t('list.filters.level')}>
              <SelectValue placeholder={t('list.filters.level')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('list.filters.allLevels')}</SelectItem>
              {LEVELS.map(({ value, labelKey }) => (
                <SelectItem key={value} value={value}>
                  {t(labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Reset */}
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1.5">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {t('list.filters.reset')}
            </Button>
          )}
        </div>

        {/* Results count */}
        {data && (
          <p className="mb-6 text-sm text-muted-foreground">
            {t('list.results', { count: data.data.total })}
          </p>
        )}

        {/* Content */}
        {isLoading ? (
          <CourseListSkeleton count={12} />
        ) : isError ? (
          <ErrorState message={t('list.error')} />
        ) : courses.length === 0 ? (
          <EmptyState
            title={t('list.empty.title')}
            description={t('list.empty.description')}
            action={
              hasActiveFilters ? (
                <Button variant="outline" onClick={resetFilters}>
                  {t('list.filters.reset')}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
