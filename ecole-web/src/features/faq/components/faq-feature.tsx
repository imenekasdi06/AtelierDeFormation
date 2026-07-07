'use client';

import { useTranslations } from 'next-intl';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { PageHero } from '@/components/common/page-hero';

/** Group -> item keys, mirroring messages/<locale>/faq.json */
const GROUPS = {
  enrolment: ['how', 'account', 'who'],
  practical: ['format', 'language', 'certificate'],
  payment: ['cost', 'help'],
} as const;

export function FaqFeature() {
  const t = useTranslations('faq');

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} subtitle={t('hero.subtitle')} />

      <div className="container py-16 md:py-20">
        <div className="mx-auto max-w-3xl space-y-12">
          {(Object.keys(GROUPS) as Array<keyof typeof GROUPS>).map((group) => (
            <section key={group} aria-labelledby={`faq-${group}`}>
              <h2 id={`faq-${group}`} className="font-display text-xl font-semibold tracking-tight text-primary">
                {t(`groups.${group}.title`)}
              </h2>
              <div className="mt-4 divide-y divide-border border-y border-border">
                {GROUPS[group].map((item) => (
                  <details key={item} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium marker:content-['']">
                      <span>{t(`groups.${group}.items.${item}.q`)}</span>
                      <ChevronDown
                        className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="pb-5 pe-9 leading-relaxed text-muted-foreground">
                      {t(`groups.${group}.items.${item}.a`)}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}

          {/* CTA */}
          <div className="bg-motif relative overflow-hidden rounded-2xl border border-border bg-secondary/40 p-8 text-center sm:p-12">
            <div className="relative z-10">
              <h2 className="font-display text-2xl font-semibold tracking-tight">{t('cta.title')}</h2>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">{t('cta.subtitle')}</p>
              <Button asChild className="mt-6 gap-1.5">
                <Link href="/contact">
                  {t('cta.button')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
