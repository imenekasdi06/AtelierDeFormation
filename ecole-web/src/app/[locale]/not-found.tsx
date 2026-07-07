import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { getTranslations } from 'next-intl/server';

export default async function NotFound() {
  const t = await getTranslations('common.notFound');

  return (
    <div className="bg-grain relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background p-8 text-center">
      <div className="relative z-10 space-y-2">
        <p className="font-display text-8xl font-semibold text-primary/20">404</p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="max-w-md text-muted-foreground">{t('description')}</p>
      </div>
      <Button asChild className="relative z-10">
        <Link href="/">{t('backHome')}</Link>
      </Button>
    </div>
  );
}
