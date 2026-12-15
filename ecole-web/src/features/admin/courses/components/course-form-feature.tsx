'use client';

import { useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
  useGetCourseByIdQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
} from '@/store/api/courses-api';
import { useGetCategoriesQuery } from '@/store/api/categories-api';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormField } from '@/components/common/form-field';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { extractApiError } from '@/lib/api-error';
import { courseFormSchema, type CourseFormValues, type CourseFormOutput } from '@/lib/schemas';
import { useRouter } from '@/i18n/navigation';
import type { Locale, CourseLevel } from '@/types';

const LOCALES: Locale[] = ['fr', 'ar', 'kab', 'en'];
const LOCALE_LABELS: Record<Locale, string> = { fr: 'Français', ar: 'العربية', kab: 'Taqbaylit', en: 'English' };
const LEVELS: CourseLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

interface CourseFormFeatureProps {
  courseId?: string;
}

export function CourseFormFeature({ courseId }: CourseFormFeatureProps) {
  const t = useTranslations('admin.courses');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const isEdit = !!courseId;

  const { data: courseData, isLoading: courseLoading, isError: courseError } = useGetCourseByIdQuery(
    { id: courseId ?? '', locale },
    { skip: !courseId },
  );
  const { data: categoriesData } = useGetCategoriesQuery({ page: 1, limit: 100, locale });
  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();
  const isSaving = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CourseFormValues, unknown, CourseFormOutput>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      slug: '',
      categoryId: '',
      price: undefined,
      isPublished: false,
      translations: LOCALES.map((loc) => ({ locale: loc, title: '', description: '', objectives: '', prerequisites: '' })),
    },
  });

  useEffect(() => {
    if (courseData) {
      const course = courseData.data;
      reset({
        slug: course.slug,
        categoryId: course.categoryId ?? '',
        durationHours: course.durationHours ?? undefined,
        price: course.price == null ? undefined : Number(course.price),
        level: course.level ?? undefined,
        isPublished: course.isPublished,
        translations: LOCALES.map((loc) => {
          const tr = course.translations.find((t) => t.locale === loc);
          return {
            locale: loc,
            title: tr?.title ?? '',
            description: tr?.description ?? '',
            objectives: tr?.objectives ?? '',
            prerequisites: tr?.prerequisites ?? '',
          };
        }),
      });
    }
  }, [courseData, reset]);

  const categories = categoriesData?.data.items ?? [];
  const isPublished = watch('isPublished');
  const categoryId = watch('categoryId');
  const level = watch('level') as CourseLevel | undefined;

  if (courseId && courseLoading) return <PageLoader />;
  if (courseId && (courseError || !courseData)) {
    return <ErrorState message={t('error')} className="m-8" />;
  }

  const onSubmit = async (values: CourseFormOutput) => {
    try {
      const payload = {
        ...values,
        categoryId: values.categoryId || null,
        durationHours: values.durationHours || null,
        price: values.price ?? null,
        level: values.level || null,
        translations: values.translations.map((tr) => ({
          ...tr,
          objectives: tr.objectives || null,
          prerequisites: tr.prerequisites || null,
        })),
      };

      if (isEdit && courseId) {
        await updateCourse({ id: courseId, data: payload }).unwrap();
        toast.success(t('updated'));
      } else {
        await createCourse(payload).unwrap();
        toast.success(t('created'));
      }
      router.push('/admin/courses');
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{isEdit ? t('editTitle') : t('create')}</h1>
        <p className="text-sm text-muted-foreground">{t('formSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('form.generalSection')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="slug"
                label={t('form.slug')}
                error={errors.slug ? tValidation(errors.slug.message as string) : undefined}
                required
              >
                <Input {...register('slug')} autoFocus />
              </FormField>

              <FormField id="durationHours" label={t('form.durationHours')}>
                <Input {...register('durationHours')} type="number" min={1} />
              </FormField>

              <FormField
                id="price"
                label={t('form.price')}
                error={errors.price ? tValidation(errors.price.message as string) : undefined}
              >
                <Input {...register('price')} type="number" min={0} step="0.01" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="categoryId" label={t('form.category')}>
                <Select value={categoryId || 'none'} onValueChange={(v) => setValue('categoryId', v === 'none' ? '' : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('form.categoryPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('form.noCategory')}</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.translations.find((tr) => tr.locale === locale)?.name ?? cat.slug}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField id="level" label={t('form.level')}>
                <Select value={level ?? 'none'} onValueChange={(v) => setValue('level', v === 'none' ? undefined : (v as CourseLevel))}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('form.levelPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('form.noLevel')}</SelectItem>
                    {LEVELS.map((lvl) => (
                      <SelectItem key={lvl} value={lvl}>{t(`levels.${lvl}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <div className="flex items-center gap-3">
              <Switch checked={isPublished} onCheckedChange={(checked) => setValue('isPublished', checked)} id="isPublished" />
              <label htmlFor="isPublished" className="text-sm font-medium">{t('form.isPublished')}</label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('form.translationsSection')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('form.translationsHint')}</p>
          </CardHeader>
          <CardContent>
            {(errors.translations?.message || errors.translations?.root?.message) && (
              <p role="alert" className="mb-4 text-sm font-medium text-destructive">
                {tValidation((errors.translations.message ?? errors.translations.root?.message) as string)}
              </p>
            )}
            <Tabs defaultValue="fr">
              <TabsList>
                {LOCALES.map((loc) => (
                  <TabsTrigger key={loc} value={loc}>{LOCALE_LABELS[loc]}</TabsTrigger>
                ))}
              </TabsList>
              {LOCALES.map((loc, index) => (
                <TabsContent key={loc} value={loc} className="space-y-4">
                  <FormField
                    id={`translations.${index}.title`}
                    label={t('form.fields.title')}
                    error={
                      errors.translations?.[index]?.title
                        ? tValidation(errors.translations[index]?.title?.message as string)
                        : undefined
                    }
                    required={loc === 'fr'}
                  >
                    <Input {...register(`translations.${index}.title` as const)} />
                  </FormField>

                  <FormField
                    id={`translations.${index}.description`}
                    label={t('form.fields.description')}
                    error={
                      errors.translations?.[index]?.description
                        ? tValidation(errors.translations[index]?.description?.message as string)
                        : undefined
                    }
                    required={loc === 'fr'}
                  >
                    <Textarea {...register(`translations.${index}.description` as const)} rows={4} />
                  </FormField>

                  <FormField id={`translations.${index}.objectives`} label={t('form.fields.objectives')}>
                    <Textarea {...register(`translations.${index}.objectives` as const)} rows={3} />
                  </FormField>

                  <FormField id={`translations.${index}.prerequisites`} label={t('form.fields.prerequisites')}>
                    <Textarea {...register(`translations.${index}.prerequisites` as const)} rows={3} />
                  </FormField>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.push('/admin/courses')}>
            {t('form.cancel')}
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? t('form.saving') : t('form.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
