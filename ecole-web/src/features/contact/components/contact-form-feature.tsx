'use client';

import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useState } from 'react';
import { CheckCircle2, Mail, MapPin } from 'lucide-react';
import { useSubmitContactMutation } from '@/store/api/contact-api';
import { contactFormSchema, type ContactFormValues } from '@/lib/schemas';
import { extractApiError } from '@/lib/api-error';
import { FormField } from '@/components/common/form-field';
import { PageHero } from '@/components/common/page-hero';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function ContactFormFeature() {
  const t = useTranslations('contact');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const [submitted, setSubmitted] = useState(false);

  const [submitContact, { isLoading }] = useSubmitContactMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await submitContact(values).unwrap();
      setSubmitted(true);
      reset();
    } catch (err) {
      const message = extractApiError(err as Parameters<typeof extractApiError>[0]);
      toast.error(tCommon(message));
    }
  };

  return (
    <section aria-label={t('title')}>
      <PageHero title={t('title')} subtitle={t('subtitle')} />

      <div className="container py-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Info */}
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-semibold">{t('info.address.title')}</h2>
                <address className="not-italic mt-1 text-sm text-muted-foreground">
                  {t('info.address.value')}
                </address>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-teal/12 p-3 text-teal">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-semibold">{t('info.email.title')}</h2>
                <a
                  href={`mailto:${t('info.email.value')}`}
                  className="mt-1 inline-block text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {t('info.email.value')}
                </a>
              </div>
            </div>

            {/* Decorative motif panel to fill the column on wide screens */}
            <div className="bg-motif hidden overflow-hidden rounded-2xl border border-border bg-secondary/40 p-8 lg:block">
              <p className="font-display text-lg font-semibold">{t('title')}</p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {t('subtitle')}
              </p>
            </div>
          </div>

          {/* Form */}
          <Card>
            <CardContent className="p-6">
              {submitted ? (
                <div className="flex flex-col items-center gap-4 py-8 text-center">
                  <CheckCircle2 className="h-12 w-12 text-emerald-500" aria-hidden="true" />
                  <h2 className="text-xl font-semibold">{t('form.success.title')}</h2>
                  <p className="text-sm text-muted-foreground">{t('form.success.description')}</p>
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    {t('form.success.again')}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                  <FormField
                    id="name"
                    label={t('form.name')}
                    error={errors.name ? tValidation(errors.name.message as string) : undefined}
                    required
                  >
                    <Input {...register('name')} autoComplete="name" />
                  </FormField>

                  <FormField
                    id="email"
                    label={t('form.email')}
                    error={errors.email ? tValidation(errors.email.message as string) : undefined}
                    required
                  >
                    <Input {...register('email')} type="email" autoComplete="email" />
                  </FormField>

                  <FormField
                    id="subject"
                    label={t('form.subject')}
                    error={errors.subject ? tValidation(errors.subject.message as string) : undefined}
                    required
                  >
                    <Input {...register('subject')} />
                  </FormField>

                  <FormField
                    id="message"
                    label={t('form.message')}
                    error={errors.message ? tValidation(errors.message.message as string) : undefined}
                    required
                  >
                    <Textarea {...register('message')} rows={5} />
                  </FormField>

                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? t('form.sending') : t('form.send')}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
