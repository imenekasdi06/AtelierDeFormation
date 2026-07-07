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
    <section aria-labelledby="contact-heading">
      {/* Header */}
      <div className="bg-grain relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background py-16">
        <div className="container relative z-10">
          <h1 id="contact-heading" className="text-balance font-display text-4xl font-semibold tracking-tight">
            {t('title')}
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">{t('subtitle')}</p>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {/* Info */}
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-primary/10 p-3">
                <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold">{t('info.address.title')}</h2>
                <address className="not-italic mt-1 text-sm text-muted-foreground">
                  {t('info.address.value')}
                </address>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-primary/10 p-3">
                <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold">{t('info.email.title')}</h2>
                <a
                  href={`mailto:${t('info.email.value')}`}
                  className="mt-1 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('info.email.value')}
                </a>
              </div>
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
