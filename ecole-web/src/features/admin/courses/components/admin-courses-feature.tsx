'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { useGetCoursesQuery, useDeleteCourseMutation, useUpdateCourseMutation } from '@/store/api/courses-api';
import { useGetCategoriesQuery } from '@/store/api/categories-api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Pagination } from '@/components/common/pagination';
import { useDebounce } from '@/hooks/use-debounce';
import { extractApiError } from '@/lib/api-error';
import { Link } from '@/i18n/navigation';
import type { CourseListItem } from '@/types';

export function AdminCoursesFeature() {
  const t = useTranslations('admin.courses');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isError } = useGetCoursesQuery({
    page,
    limit: 20,
    locale,
    search: debouncedSearch || undefined,
  });

  const [deleteCourse] = useDeleteCourseMutation();
  const [updateCourse] = useUpdateCourseMutation();

  const courses = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleTogglePublish = async (course: CourseListItem) => {
    try {
      await updateCourse({
        id: course.id,
        data: { isPublished: !course.isPublished },
      }).unwrap();
      toast.success(
        course.isPublished ? t('unpublished', { title: course.translations[0]?.title ?? '' }) : t('published', { title: course.translations[0]?.title ?? '' }),
      );
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await deleteCourse(id).unwrap();
      toast.success(t('deleted'));
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>
        <Button asChild>
          <Link href="/admin/courses/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('create')}
          </Link>
        </Button>
      </div>

      {/* Search */}
      <Input
        type="search"
        placeholder={t('search.placeholder')}
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="max-w-sm"
        aria-label={t('search.ariaLabel')}
      />

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : isError ? (
        <ErrorState message={t('error')} />
      ) : courses.length === 0 ? (
        <EmptyState
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button asChild variant="outline">
              <Link href="/admin/courses/new">
                <Plus className="h-4 w-4" /> {t('create')}
              </Link>
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div
              role="table"
              aria-label={t('tableAriaLabel')}
              className="w-full overflow-x-auto"
            >
              <div role="rowgroup">
                <div role="row" className="grid grid-cols-[1fr_auto_auto_auto] border-b bg-muted/50 px-4 py-3 text-xs font-medium uppercase text-muted-foreground">
                  <span role="columnheader">{t('columns.title')}</span>
                  <span role="columnheader" className="text-center">{t('columns.sessions')}</span>
                  <span role="columnheader" className="text-center">{t('columns.status')}</span>
                  <span role="columnheader" className="text-center">{t('columns.actions')}</span>
                </div>
              </div>

              <div role="rowgroup">
                {courses.map((course) => {
                  const title = course.translations[0]?.title ?? course.slug;
                  return (
                    <div
                      key={course.id}
                      role="row"
                      className="grid grid-cols-[1fr_auto_auto_auto] items-center border-b px-4 py-3 last:border-0 hover:bg-muted/20"
                    >
                      <div role="cell">
                        <p className="font-medium text-sm">{title}</p>
                        <p className="text-xs text-muted-foreground">{course.slug}</p>
                      </div>
                      <div role="cell" className="px-4 text-center text-sm text-muted-foreground">
                        {course._count.sessions}
                      </div>
                      <div role="cell" className="px-4 text-center">
                        <Badge variant={course.isPublished ? 'success' : 'secondary'}>
                          {course.isPublished ? t('status.published') : t('status.draft')}
                        </Badge>
                      </div>
                      <div role="cell" className="flex items-center gap-1 px-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleTogglePublish(course)}
                          aria-label={course.isPublished ? t('actions.unpublish') : t('actions.publish')}
                          title={course.isPublished ? t('actions.unpublish') : t('actions.publish')}
                        >
                          {course.isPublished ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </Button>
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/courses/${course.id}/edit`} aria-label={t('actions.edit')}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(course.id)}
                          aria-label={t('actions.delete')}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
