'use client';

import { useTranslations } from 'next-intl';
import { AlertTriangle } from 'lucide-react';
import { PageHero } from '@/components/common/page-hero';

const SECTIONS = {
  terms: ['acceptance', 'eligibility', 'enrolment', 'conduct', 'content', 'liability', 'changes', 'contact'],
  privacy: ['collect', 'use', 'share', 'retention', 'rights', 'cookies', 'contact'],
} as const;

export function LegalDocument({ doc }: { doc: keyof typeof SECTIONS }) {
  const t = useTranslations('legal');
  const sections = SECTIONS[doc];

  return (
    <>
      <PageHero eyebrow={t(`${doc}.eyebrow`)} title={t(`${doc}.title`)} subtitle={t(`${doc}.intro`)} />

      <div className="container py-14 md:py-20">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Table of contents */}
          <aside className="hidden lg:block">
            <nav aria-label={t(`${doc}.title`)} className="sticky top-24">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t('common.updated')}: {t('common.updatedDate')}
              </p>
              <ul className="space-y-2 border-s border-border ps-4">
                {sections.map((key) => (
                  <li key={key}>
                    <a
                      href={`#${key}`}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {t(`${doc}.sections.${key}.heading`)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Body */}
          <div className="max-w-[68ch]">
            {/* Disclaimer */}
            <div className="mb-10 flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/8 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[hsl(30_70%_38%)]" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-foreground/80">{t('common.disclaimer')}</p>
            </div>

            <p className="mb-10 text-sm text-muted-foreground lg:hidden">
              {t('common.updated')}: {t('common.updatedDate')}
            </p>

            <div className="space-y-10">
              {sections.map((key) => (
                <section key={key} id={key} className="scroll-mt-24">
                  <h2 className="font-display text-xl font-semibold tracking-tight">
                    {t(`${doc}.sections.${key}.heading`)}
                  </h2>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {t(`${doc}.sections.${key}.body`)}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
