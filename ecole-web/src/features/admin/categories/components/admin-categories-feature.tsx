'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';

import {
  useGetCategoriesQuery,
  useLazyGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '@/store/api/categories-api';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FormField } from '@/components/common/form-field';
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
import { useDebounce } from '@/hooks/use-debounce';
import { extractApiError } from '@/lib/api-error';
import { categoryFormSchema, type CategoryFormValues, type CategoryFormOutput } from '@/lib/schemas';
import type { Category, CategoryListItem, Locale } from '@/types';

const LOCALES: Locale[] = ['fr', 'ar', 'kab', 'en'];
const LOCALE_LABELS: Record<Locale, string> = { fr: 'Français', ar: 'العربية', kab: 'Taqbaylit', en: 'English' };

export function AdminCategoriesFeature() {
  const t = useTranslations('admin.categories');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [dialogState, setDialogState] = useState<{ open: boolean; category: Category | null }>({
    open: false,
    category: null,
  });

  const { data, isLoading, isError } = useGetCategoriesQuery({
    page,
    limit: 20,
    locale,
    search: debouncedSearch || undefined,
  });
  const [deleteCategory] = useDeleteCategoryMutation();
  const [fetchCategory] = useLazyGetCategoryByIdQuery();

  const categories = data?.data.items ?? [];
  const totalPages = data?.data.totalPages ?? 0;

  const handleEdit = async (categoryId: string) => {
    const result = await fetchCategory(categoryId).unwrap().catch((err) => {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
      return null;
    });
    if (result) setDialogState({ open: true, category: result.data });
  };

  const handleDelete = async (category: CategoryListItem) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await deleteCategory(category.id).unwrap();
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
        <Button onClick={() => setDialogState({ open: true, category: null })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('create')}
        </Button>
      </div>

      <Input
        type="search"
        placeholder={t('search.placeholder')}
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="max-w-sm"
      />

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
        </div>
      ) : isError ? (
        <ErrorState message={t('error')} />
      ) : categories.length === 0 ? (
        <EmptyState
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button variant="outline" onClick={() => setDialogState({ open: true, category: null })}>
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
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.name')}</th>
                  <th className="px-4 py-3 text-start text-xs font-medium uppercase text-muted-foreground">{t('columns.slug')}</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.courses')}</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-muted-foreground">{t('columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">
                      {category.translations.find((tr) => tr.locale === locale)?.name ?? category.translations[0]?.name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{category.slug}</td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{category._count.courses}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(category.id)}
                          aria-label={t('actions.edit')}
                          title={t('actions.edit')}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(category)}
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

      <CategoryFormDialog
        open={dialogState.open}
        category={dialogState.category}
        onOpenChange={(open) => setDialogState((s) => ({ ...s, open }))}
      />
    </div>
  );
}

// ─── Create/Edit Dialog ───────────────────────────────────────────

function CategoryFormDialog({
  open,
  category,
  onOpenChange,
}: {
  open: boolean;
  category: Category | null;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('admin.categories');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const isEdit = !!category;

  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const isSaving = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues, unknown, CategoryFormOutput>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      slug: '',
      sortOrder: 0,
      translations: LOCALES.map((loc) => ({ locale: loc, name: '' })),
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        slug: category?.slug ?? '',
        sortOrder: category?.sortOrder ?? 0,
        translations: LOCALES.map((loc) => ({
          locale: loc,
          name: category?.translations.find((tr) => tr.locale === loc)?.name ?? '',
        })),
      });
    }
  }, [open, category, reset]);

  const onSubmit = async (values: CategoryFormOutput) => {
    try {
      if (isEdit && category) {
        await updateCategory({ id: category.id, data: values }).unwrap();
        toast.success(t('updated'));
      } else {
        await createCategory(values).unwrap();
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
            id="slug"
            label={t('form.slug')}
            error={errors.slug ? tValidation(errors.slug.message as string) : undefined}
            required
          >
            <Input {...register('slug')} autoFocus />
          </FormField>

          <FormField
            id="sortOrder"
            label={t('form.sortOrder')}
            error={errors.sortOrder ? tValidation(errors.sortOrder.message as string) : undefined}
          >
            <Input {...register('sortOrder')} type="number" min={0} />
          </FormField>

          <div className="space-y-3">
            <p className="text-sm font-medium">{t('form.translations')}</p>
            {LOCALES.map((loc, index) => (
              <FormField
                key={loc}
                id={`translations.${index}.name`}
                label={LOCALE_LABELS[loc]}
                error={
                  errors.translations?.[index]?.name
                    ? tValidation(errors.translations[index]?.name?.message as string)
                    : undefined
                }
                required
              >
                <Input {...register(`translations.${index}.name` as const)} />
              </FormField>
            ))}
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
