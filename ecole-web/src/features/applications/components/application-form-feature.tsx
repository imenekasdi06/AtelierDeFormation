'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, ArrowLeft, CalendarClock, CalendarX } from 'lucide-react';
import { format } from 'date-fns';
import { fr, ar, enUS, type Locale } from 'date-fns/locale';
import { useGetCourseBySlugQuery } from '@/store/api/courses-api';
import { useSubmitApplicationMutation } from '@/store/api/applications-api';
import { submitApplicationSchema, type SubmitApplicationFormValues } from '@/lib/schemas';
import { extractApiError } from '@/lib/api-error';
import { FormField } from '@/components/common/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { Link } from '@/i18n/navigation';
import type { Session } from '@/types';

interface ApplicationFormFeatureProps {
  courseSlug: string;
}

const DATE_LOCALES: Record<string, Locale> = { fr, ar, en: enUS };

type AvailableSession = Session & { seatsLeft: number };

/**
 * Student enrollment application form.
 * The applicant must pick one of the course's open sessions — only sessions that
 * are published, still in the future, and not yet full (by non-rejected
 * applications) are offered. The backend re-validates the same rules on submit.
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
    control,
    setValue,
    formState: { errors },
  } = useForm<SubmitApplicationFormValues>({
    resolver: zodResolver(submitApplicationSchema),
    defaultValues: { courseId: '', sessionId: '' },
  });

  // Open sessions: published+future+not-full. (Course detail only returns
  // published, non-deleted sessions; we further filter by date and seats.)
  const availableSessions = useMemo<AvailableSession[]>(() => {
    const now = Date.now();
    return (courseData?.data.sessions ?? [])
      .map((s) => ({ ...s, seatsLeft: s.capacity - (s._count?.applications ?? 0) }))
      .filter((s) => new Date(s.startDate).getTime() > now && s.seatsLeft > 0);
  }, [courseData]);

  // Populate courseId once the course loads (it's not user-editable), and
  // pre-select the session when there's exactly one option.
  useEffect(() => {
    if (courseData) {
      setValue('courseId', courseData.data.id, { shouldValidate: false });
    }
    if (availableSessions.length === 1) {
      setValue('sessionId', availableSessions[0]!.id, { shouldValidate: false });
    }
  }, [courseData, availableSessions, setValue]);

  if (courseLoading) return <PageLoader />;
  if (courseError || !courseData) {
    return <ErrorState message={t('form.courseNotFound')} className="m-8" />;
  }

  const course = courseData.data;
  const translation = course.translations.find((tr) => tr.locale === locale) ?? course.translations[0];
  const dateLocale = DATE_LOCALES[locale] ?? fr;

  const sessionLabel = (s: AvailableSession) => {
    const dates = `${format(new Date(s.startDate), 'dd MMM yyyy', { locale: dateLocale })} – ${format(
      new Date(s.endDate),
      'dd MMM yyyy',
      { locale: dateLocale },
    )}`;
    return s.location ? `${dates} · ${s.location}` : dates;
  };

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

  const hasSessions = availableSessions.length > 0;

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
          {!hasSessions ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-secondary/40 p-8 text-center">
              <CalendarX className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="font-medium">{t('form.noSessions.title')}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t('form.noSessions.description')}</p>
              </div>
              <Button asChild variant="outline">
                <Link href="/courses">{t('form.success.back')}</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <input type="hidden" {...register('courseId')} />

              {/* Session picker */}
              <FormField
                id="sessionId"
                label={t('form.fields.session')}
                error={errors.sessionId ? tValidation(errors.sessionId.message as string) : undefined}
                hint={t('form.fields.sessionHint')}
                required
              >
                <Controller
                  control={control}
                  name="sessionId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="sessionId" className="w-full">
                        <SelectValue placeholder={t('form.fields.sessionPlaceholder')} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableSessions.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <CalendarClock className="h-3.5 w-3.5 shrink-0 text-primary/70" aria-hidden="true" />
                              <span>{sessionLabel(s)}</span>
                              <span className="text-xs text-muted-foreground">
                                · {t('form.seatsLeft', { count: s.seatsLeft })}
                              </span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="firstName"
                  label={t('form.fields.firstName')}
                  error={errors.firstName ? tValidation(errors.firstName.message as string) : undefined}
                  required
                >
                  <Input {...register('firstName')} autoComplete="given-name" />
                </FormField>

                <FormField
                  id="lastName"
                  label={t('form.fields.lastName')}
                  error={errors.lastName ? tValidation(errors.lastName.message as string) : undefined}
                  required
                >
                  <Input {...register('lastName')} autoComplete="family-name" />
                </FormField>
              </div>

              <FormField
                id="email"
                label={t('form.fields.email')}
                error={errors.email ? tValidation(errors.email.message as string) : undefined}
                required
              >
                <Input {...register('email')} type="email" autoComplete="email" />
              </FormField>

              <FormField
                id="phone"
                label={t('form.fields.phone')}
                error={errors.phone ? tValidation(errors.phone.message as string) : undefined}
                hint={t('form.fields.phoneHint')}
              >
                <Input {...register('phone')} type="tel" autoComplete="tel" />
              </FormField>

              <FormField
                id="message"
                label={t('form.fields.message')}
                error={errors.message ? tValidation(errors.message.message as string) : undefined}
                hint={t('form.fields.messageHint')}
              >
                <Textarea {...register('message')} rows={4} />
              </FormField>

              <p className="text-xs text-muted-foreground">
                <span aria-hidden="true" className="text-destructive">*</span>{' '}
                {t('form.requiredFields')}
              </p>

              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? t('form.submitting') : t('form.submit')}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
