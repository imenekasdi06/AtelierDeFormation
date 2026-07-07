import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/layout/brand-mark';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';

export default async function NotFound() {
  const t = await getTranslations('common.notFound');
  const tNav = await getTranslations('navigation');

  return (
    <div className="bg-motif relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden p-8 text-center">
      <div className="relative z-10 flex flex-col items-center gap-4">
        <BrandMark className="h-10 w-10 text-primary/40" />
        <p className="font-display text-[clamp(5rem,18vw,10rem)] font-semibold leading-none tracking-tight text-primary/15">
          404
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="max-w-md text-muted-foreground">{t('description')}</p>
      </div>
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
        <Button asChild className="gap-1.5">
          <Link href="/">{t('backHome')}</Link>
        </Button>
        <Button asChild variant="outline" className="gap-1.5">
          <Link href="/courses">
            {tNav('courses')}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
