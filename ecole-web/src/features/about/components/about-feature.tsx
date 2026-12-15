'use client';

import { useTranslations } from 'next-intl';
import { MapPin, Hammer, Users, Target, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { PageHero } from '@/components/common/page-hero';
import { Reveal } from '@/components/common/reveal';
import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { REAL_PHOTOS } from '@/lib/photos';

const VALUES = [
  { key: 'rooted', icon: MapPin },
  { key: 'practical', icon: Hammer },
  { key: 'inclusive', icon: Users },
  { key: 'accountable', icon: Target },
] as const;

const STATS = ['founded', 'graduates', 'trainers', 'fields'] as const;

export function AboutFeature() {
  const t = useTranslations('about');

  return (
    <>
      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} subtitle={t('hero.subtitle')} />

      {/* Story */}
      <section aria-labelledby="story-heading" className="py-20 md:py-28">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 id="story-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
              {t('story.title')}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{t('story.body1')}</p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t('story.body2')}</p>
          </Reveal>
          <Reveal delay={100}>
            <ImagePlaceholder
              title={REAL_PHOTOS.studio.alt}
              purpose="Shows the hands-on, collaborative atmosphere of Kasdi Imene's creative training studio."
              sceneDescription={REAL_PHOTOS.studio.alt}
              style="Editorial documentary photography, soft natural light, candid workshop energy"
              colors="Ivory, deep ink, clay terracotta, and zellige teal accents; avoid pink and generic stock-photo styling."
              aspectRatio="4/3"
              icon={Users}
              className="rounded-2xl shadow-elevation-lg"
              src={REAL_PHOTOS.studio.src}
              photoCredit={REAL_PHOTOS.studio.credit}
              photoCreditHref={REAL_PHOTOS.studio.creditHref}
            />
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-heading" className="bg-secondary/50 py-20 md:py-28">
        <div className="container">
          <Reveal className="max-w-2xl">
            <h2 id="values-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
              {t('values.title')}
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">{t('values.subtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            {VALUES.map(({ key, icon: Icon }, i) => (
              <Reveal key={key} delay={i * 80} className="flex flex-col gap-4 bg-card p-8">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-semibold">{t(`values.items.${key}.title`)}</h3>
                <p className="leading-relaxed text-muted-foreground">{t(`values.items.${key}.description`)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label={t('stats.ariaLabel')} className="bg-foreground text-background">
        <div className="container">
          <dl className="grid grid-cols-2 divide-x divide-background/15 md:grid-cols-4 rtl:divide-x-reverse">
            {STATS.map((key) => (
              <div key={key} className="px-4 py-10 text-center">
                <dt className="font-display text-3xl font-semibold tabular-nums text-sage md:text-4xl">
                  {t(`stats.${key}.value`)}
                </dt>
                <dd className="mt-1.5 text-sm text-background/70">{t(`stats.${key}.label`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* CTA */}
      <section
        aria-labelledby="about-cta-heading"
        className="bg-motif relative overflow-hidden bg-primary py-20 text-primary-foreground md:py-24"
      >
        <div className="container relative z-10 flex flex-col items-center text-center">
          <h2 id="about-cta-heading" className="max-w-3xl font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.02em]">
            {t('cta.title')}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-primary-foreground/85">{t('cta.subtitle')}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="gap-1.5">
              <Link href="/courses">
                {t('cta.primary')}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Link href="/contact">{t('cta.secondary')}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
