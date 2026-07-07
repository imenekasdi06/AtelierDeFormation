'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useState } from 'react';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { useGetCourseBySlugQuery } from '@/store/api/courses-api';
import { useSubmitApplicationMutation } from '@/store/api/applications-api';
import { submitApplicationSchema, type SubmitApplicationFormValues } from '@/lib/schemas';
import { extractApiError } from '@/lib/api-error';
import { FormField } from '@/components/common/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { Link } from '@/i18n/navigation';

interface ApplicationFormFeatureProps {
  courseSlug: string;
}

/**
 * Student enrollment application form.
 * Fetches the course, shows the form, handles submission and success state.
 */
export function ApplicationFormFeature({ courseSlug }: ApplicationFormFeatureProps) {
  const t = useTranslations('applications');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [submitted, setSubmitted] = useState(false);

  const { data: courseData, isLoading: courseLoading, isError: courseError } =
    useGetCourseBySlugQuery({ slug: courseSlug, locale });

  const [submitApplication, { isLoading: isSubmitting }] = useSubmitApplicationMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubmitApplicationFormValues>({
    resolver: zodResolver(submitApplicationSchema),
    defaultValues: {
      courseId: '',
    },
  });

  if (courseLoading) return <PageLoader />;
  if (courseError || !courseData) {
    return <ErrorState message={t('form.courseNotFound')} className="m-8" />;
  }

  const course = courseData.data;
  const translation = course.translations.find((tr) => tr.locale === locale) ?? course.translations[0];

  const onSubmit = async (values: SubmitApplicationFormValues) => {
    try {
      await submitApplication({
        ...values,
        courseId: course.id,
        phone: values.phone || undefined,
        message: values.message || undefined,
      }).unwrap();

      setSubmitted(true);
    } catch (err) {
      const message = extractApiError(err as Parameters<typeof extractApiError>[0]);
      toast.error(tCommon(message));
    }
  };

  // Success state
  if (submitted) {
    return (
      <div className="container max-w-lg py-20">
        <Card className="text-center">
          <CardContent className="p-10 space-y-4">
            <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" aria-hidden="true" />
            <h1 className="font-display text-2xl font-semibold tracking-tight">{t('form.success.title')}</h1>
            <p className="text-muted-foreground">{t('form.success.description')}</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/courses">{t('form.success.back')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-12">
      <Link
        href={`/courses/${courseSlug}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        {translation?.title ?? courseSlug}
      </Link>
      <Card>
        <CardHeader>
          <CardTitle className="font-display">{t('form.title')}</CardTitle>
          <CardDescription>
            {t('form.subtitle', { course: translation?.title ?? courseSlug })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Hidden courseId — set in onSubmit */}
            <input type="hidden" {...register('courseId')} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="firstName"
                label={t('form.fields.firstName')}
                error={errors.firstName ? tValidation(errors.firstName.message as string) : undefined}
                required
              >
                <Input
                  {...register('firstName')}
                  autoComplete="given-name"
                />
              </FormField>

              <FormField
                id="lastName"
                label={t('form.fields.lastName')}
                error={errors.lastName ? tValidation(errors.lastName.message as string) : undefined}
                required
              >
                <Input
                  {...register('lastName')}
                  autoComplete="family-name"
                />
              </FormField>
            </div>

            <FormField
              id="email"
              label={t('form.fields.email')}
              error={errors.email ? tValidation(errors.email.message as string) : undefined}
              required
            >
              <Input
                {...register('email')}
                type="email"
                autoComplete="email"
              />
            </FormField>

            <FormField
              id="phone"
              label={t('form.fields.phone')}
              error={errors.phone ? tValidation(errors.phone.message as string) : undefined}
              hint={t('form.fields.phoneHint')}
            >
              <Input
                {...register('phone')}
                type="tel"
                autoComplete="tel"
              />
            </FormField>

            <FormField
              id="message"
              label={t('form.fields.message')}
              error={errors.message ? tValidation(errors.message.message as string) : undefined}
              hint={t('form.fields.messageHint')}
            >
              <Textarea
                {...register('message')}
                rows={4}
              />
            </FormField>

            <p className="text-xs text-muted-foreground">
              <span aria-hidden="true" className="text-destructive">*</span>{' '}
              {t('form.requiredFields')}
            </p>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? t('form.submitting') : t('form.submit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
