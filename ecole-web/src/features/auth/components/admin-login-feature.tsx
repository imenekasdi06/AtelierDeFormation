'use client';

import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { GraduationCap } from 'lucide-react';
import { useLoginMutation, useLazyGetMeQuery } from '@/store/api/auth-api';
import { useAuthStore } from '@/store/slices/auth-store';
import { loginSchema, type LoginFormValues } from '@/lib/schemas';
import { extractApiError } from '@/lib/api-error';
import { FormField } from '@/components/common/form-field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from '@/i18n/navigation';

export function AdminLoginFeature() {
  const t = useTranslations('auth');
  const tValidation = useTranslations('validation');
  const tCommon = useTranslations('common');
  const router = useRouter();

  const { setTokens, setUser } = useAuthStore();
  const [login, { isLoading }] = useLoginMutation();
  const [fetchMe] = useLazyGetMeQuery();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await login(values).unwrap();
      setTokens(result.data.accessToken, result.data.refreshToken);

      const me = await fetchMe().unwrap();
      setUser(me.data);

      toast.success(t('login.success'));
      router.push('/admin/dashboard');
    } catch (err) {
      const message = extractApiError(err as Parameters<typeof extractApiError>[0]);
      toast.error(tCommon(message));
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <GraduationCap className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
        <CardTitle>{t('login.title')}</CardTitle>
        <CardDescription>{t('login.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField
            id="email"
            label={t('login.email')}
            error={errors.email ? tValidation(errors.email.message as string) : undefined}
            required
          >
            <Input
              {...register('email')}
              type="email"
              autoComplete="email"
              autoFocus
            />
          </FormField>

          <FormField
            id="password"
            label={t('login.password')}
            error={errors.password ? tValidation(errors.password.message as string) : undefined}
            required
          >
            <Input
              {...register('password')}
              type="password"
              autoComplete="current-password"
            />
          </FormField>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? t('login.signingIn') : t('login.signIn')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
