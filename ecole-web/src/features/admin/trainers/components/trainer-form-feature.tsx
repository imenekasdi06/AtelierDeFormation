'use client';

import { useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
  useGetTrainerByIdQuery,
  useCreateTrainerMutation,
  useUpdateTrainerMutation,
  useUploadTrainerPhotoMutation,
} from '@/store/api/trainers-api';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FormField } from '@/components/common/form-field';
import { PageLoader } from '@/components/common/loading-spinner';
import { ErrorState } from '@/components/common/error-state';
import { extractApiError } from '@/lib/api-error';
import { buildTrainerFormSchema, type TrainerFormValues, type TrainerFormOutput } from '@/lib/schemas';
import { useRouter } from '@/i18n/navigation';
import type { Locale, Trainer } from '@/types';
import { User } from 'lucide-react';
import Image from 'next/image';

const LOCALES: Locale[] = ['fr', 'ar', 'kab', 'en'];
const LOCALE_LABELS: Record<Locale, string> = { fr: 'Français', ar: 'العربية', kab: 'Taqbaylit', en: 'English' };

const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_SIZE_BYTES = 2 * 1024 * 1024;

interface TrainerFormFeatureProps {
  trainerId?: string;
}

export function TrainerFormFeature({ trainerId }: TrainerFormFeatureProps) {
  const t = useTranslations('admin.trainers');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const isEdit = !!trainerId;

  const { data: trainerData, isLoading: trainerLoading, isError: trainerError } = useGetTrainerByIdQuery(
    trainerId ?? '',
    { skip: !trainerId },
  );
  const [createTrainer, { isLoading: isCreating }] = useCreateTrainerMutation();
  const [updateTrainer, { isLoading: isUpdating }] = useUpdateTrainerMutation();
  const isSaving = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TrainerFormValues, unknown, TrainerFormOutput>({
    resolver: zodResolver(buildTrainerFormSchema(isEdit)),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      isPublished: false,
      translations: LOCALES.map((loc) => ({ locale: loc, displayName: '', title: '', bio: '' })),
    },
  });

  useEffect(() => {
    if (trainerData) {
      const trainer = trainerData.data;
      reset({
        email: trainer.user.email,
        firstName: trainer.user.firstName,
        lastName: trainer.user.lastName,
        password: '',
        isPublished: trainer.isPublished,
        translations: LOCALES.map((loc) => {
          const tr = trainer.translations.find((t) => t.locale === loc);
          return {
            locale: loc,
            displayName: tr?.displayName ?? '',
            title: tr?.title ?? '',
            bio: tr?.bio ?? '',
          };
        }),
      });
    }
  }, [trainerData, reset]);

  const isPublished = watch('isPublished');

  if (trainerId && trainerLoading) return <PageLoader />;
  if (trainerId && (trainerError || !trainerData)) {
    return <ErrorState message={t('error')} className="m-8" />;
  }

  const onSubmit = async (values: TrainerFormOutput) => {
    try {
      if (isEdit && trainerId) {
        await updateTrainer({
          id: trainerId,
          data: { isPublished: values.isPublished, translations: values.translations },
        }).unwrap();
        toast.success(t('updated'));
      } else {
        await createTrainer({
          email: values.email!,
          firstName: values.firstName!,
          lastName: values.lastName!,
          password: values.password!,
          isPublished: values.isPublished,
          translations: values.translations,
        }).unwrap();
        toast.success(t('created'));
      }
      router.push('/admin/trainers');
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
        {!isEdit && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('form.accountSection')}</CardTitle>
              <p className="text-sm text-muted-foreground">{t('form.accountHint')}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="firstName"
                  label={t('form.firstName')}
                  error={errors.firstName ? tValidation(errors.firstName.message as string) : undefined}
                  required
                >
                  <Input {...register('firstName')} autoFocus />
                </FormField>
                <FormField
                  id="lastName"
                  label={t('form.lastName')}
                  error={errors.lastName ? tValidation(errors.lastName.message as string) : undefined}
                  required
                >
                  <Input {...register('lastName')} />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="email"
                  label={t('form.email')}
                  error={errors.email ? tValidation(errors.email.message as string) : undefined}
                  required
                >
                  <Input {...register('email')} type="email" autoComplete="off" />
                </FormField>
                <FormField
                  id="password"
                  label={t('form.password')}
                  error={errors.password ? tValidation(errors.password.message as string) : undefined}
                  hint={t('form.passwordHint')}
                  required
                >
                  <Input {...register('password')} type="password" autoComplete="new-password" />
                </FormField>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('form.profileSection')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch checked={isPublished} onCheckedChange={(checked) => setValue('isPublished', checked)} id="isPublished" />
              <label htmlFor="isPublished" className="text-sm font-medium">{t('form.isPublished')}</label>
            </div>

            {isEdit && trainerData && <TrainerPhotoUpload trainer={trainerData.data} />}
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
                    id={`translations.${index}.displayName`}
                    label={t('form.fields.displayName')}
                    error={
                      errors.translations?.[index]?.displayName
                        ? tValidation(errors.translations[index]?.displayName?.message as string)
                        : undefined
                    }
                    required={loc === 'fr'}
                  >
                    <Input {...register(`translations.${index}.displayName` as const)} />
                  </FormField>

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

                  <FormField id={`translations.${index}.bio`} label={t('form.fields.bio')}>
                    <Textarea {...register(`translations.${index}.bio` as const)} rows={4} />
                  </FormField>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.push('/admin/trainers')}>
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

// ─── Photo Upload ─────────────────────────────────────────────────

function TrainerPhotoUpload({ trainer }: { trainer: Trainer }) {
  const t = useTranslations('admin.trainers');
  const tCommon = useTranslations('common');
  const [uploadPhoto, { isLoading }] = useUploadTrainerPhotoMutation();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      toast.error(t('photo.invalidType'));
      return;
    }
    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      toast.error(t('photo.tooLarge'));
      return;
    }

    try {
      await uploadPhoto({ id: trainer.id, file }).unwrap();
      toast.success(t('photo.uploaded'));
    } catch (err) {
      toast.error(tCommon(extractApiError(err as Parameters<typeof extractApiError>[0])));
    }
  };

  return (
    <div className="flex items-center gap-4 border-t pt-4">
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted">
        {trainer.photoUrl ? (
          <Image src={trainer.photoUrl} alt="" width={64} height={64} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <User className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="space-y-1">
        <label className="inline-block">
          <span className="sr-only">{t('photo.upload')}</span>
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={isLoading}
            className="max-w-xs"
          />
        </label>
        <p className="text-xs text-muted-foreground">{t('photo.hint')}</p>
      </div>
    </div>
  );
}
