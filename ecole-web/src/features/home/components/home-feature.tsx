'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useGetCoursesQuery } from '@/store/api/courses-api';
import { useGetTrainersQuery } from '@/store/api/trainers-api';
import { CourseCard, CourseListSkeleton } from '@/features/courses';
import { TrainerCard } from '@/features/trainers';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/common/reveal';
import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { Link } from '@/i18n/navigation';
import {
  Wrench,
  PenTool,
  BadgeCheck,
  Languages,
  Search,
  FileText,
  GraduationCap,
  ArrowRight,
  Quote,
  Star,
} from 'lucide-react';

const WHY_ITEMS = [
  { key: 'practitioners', icon: Wrench },
  { key: 'handsOn', icon: PenTool },
  { key: 'recognized', icon: BadgeCheck },
  { key: 'multilingual', icon: Languages },
] as const;

const HOW_STEPS = [
  { key: 'browse', icon: Search },
  { key: 'apply', icon: FileText },
  { key: 'start', icon: GraduationCap },
] as const;

const TESTIMONIALS = ['one', 'two', 'three'] as const;

export function HomeFeature() {
  const t = useTranslations('home');
  const locale = useLocale();

  const { data: coursesData, isLoading } = useGetCoursesQuery({
    isPublished: true,
    locale,
    limit: 6,
    sort: 'createdAt',
    order: 'desc',
  });
  const { data: trainersData } = useGetTrainersQuery({ isPublished: true, locale, limit: 3 });

  const featuredCourses = coursesData?.data.items ?? [];
  const trainers = trainersData?.data.items ?? [];

  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────── */}
      <section
        aria-labelledby="hero-heading"
        className="bg-motif relative overflow-hidden border-b border-border"
      >
        <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="max-w-2xl">
            <span className="animate-rise-in inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/8 px-3.5 py-1.5 text-sm font-medium text-primary">
              <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />
              {t('hero.badge')}
            </span>
            <h1
              id="hero-heading"
              className="animate-rise-in mt-6 font-display text-[clamp(2.6rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.03em]"
              style={{ animationDelay: '60ms' }}
            >
              {t('hero.title')}
            </h1>
            <p
              className="animate-rise-in mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: '120ms' }}
            >
              {t('hero.subtitle')}
            </p>
            <div
              className="animate-rise-in mt-8 flex flex-wrap items-center gap-3"
              style={{ animationDelay: '180ms' }}
            >
              <Button asChild size="lg" className="gap-1.5">
                <Link href="/courses">
                  {t('hero.cta.courses')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">{t('hero.cta.contact')}</Link>
              </Button>
            </div>
            <div
              className="animate-rise-in mt-8 flex items-center gap-3"
              style={{ animationDelay: '240ms' }}
            >
              <div className="flex -space-x-2 rtl:space-x-reverse">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="h-8 w-8 rounded-full border-2 border-background bg-gradient-to-br from-primary/30 to-teal/30"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">{t('hero.trust')}</p>
            </div>
          </div>

          {/* Hero visual */}
          <div className="animate-rise-in relative" style={{ animationDelay: '150ms' }}>
            <ImagePlaceholder
              title="Hero — learners at work"
              purpose="Anchors the homepage with a warm, concrete image of real training instead of empty space beside the headline."
              prompt="Candid wide shot of adult learners in a bright Algerian vocational training workshop — a small group around a workbench and laptops, a trainer leaning in to help, hands engaged with real tools and screens, warm afternoon light through large windows. Natural, unposed, dignified. No visible text or logos."
              style="Warm documentary photography, soft natural light, shallow depth of field"
              colors="Terracotta clay and espresso earth tones, warm ivory light, occasional deep-teal accents; NOT cool blue, NOT desert/tourist clichés"
              aspectRatio="4/5"
              icon={GraduationCap}
              className="rounded-2xl shadow-elevation-lg"
              src="/images/home/hero-learners.png"
            />
            {/* Floating stat chip */}
            <div className="absolute -bottom-5 start-6 rounded-xl border border-border bg-card px-4 py-3 shadow-elevation-md">
              <p className="font-display text-2xl font-semibold text-primary">97%</p>
              <p className="text-xs text-muted-foreground">{t('stats.satisfaction.label')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats band ───────────────────────────────────── */}
      <section aria-label={t('stats.ariaLabel')} className="bg-[hsl(24_24%_11%)] text-[hsl(36_28%_90%)]">
        <div className="container">
          <dl className="grid grid-cols-2 divide-x divide-[hsl(36_20%_92%/0.1)] md:grid-cols-4 rtl:divide-x-reverse">
            {[
              { value: t('stats.courses.value'), label: t('stats.courses.label') },
              { value: t('stats.students.value'), label: t('stats.students.label') },
              { value: t('stats.trainers.value'), label: t('stats.trainers.label') },
              { value: t('stats.satisfaction.value'), label: t('stats.satisfaction.label') },
            ].map(({ value, label }) => (
              <div key={label} className="px-4 py-9 text-center">
                <dt className="font-display text-3xl font-semibold tabular-nums text-[hsl(16_74%_62%)] md:text-4xl">
                  {value}
                </dt>
                <dd className="mt-1.5 text-sm text-[hsl(36_16%_70%)]">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ─── Why École ────────────────────────────────────── */}
      <section aria-labelledby="why-heading" className="py-20 md:py-28">
        <div className="container">
          <Reveal className="max-w-2xl">
            <h2 id="why-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
              {t('why.title')}
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">{t('why.subtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            {WHY_ITEMS.map(({ key, icon: Icon }, i) => (
              <Reveal
                key={key}
                delay={i * 80}
                className="flex flex-col gap-4 bg-card p-8"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-semibold">{t(`why.items.${key}.title`)}</h3>
                <p className="leading-relaxed text-muted-foreground">{t(`why.items.${key}.description`)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it works ─────────────────────────────────── */}
      <section aria-labelledby="how-heading" className="bg-secondary/50 py-20 md:py-28">
        <div className="container">
          <Reveal className="max-w-2xl">
            <h2 id="how-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
              {t('how.title')}
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">{t('how.subtitle')}</p>
          </Reveal>

          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {HOW_STEPS.map(({ key, icon: Icon }, i) => (
              <Reveal as="li" key={key} delay={i * 90} className="relative">
                <div className="flex items-center gap-4">
                  <span className="font-display text-5xl font-semibold text-primary/25">{i + 1}</span>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-card text-primary shadow-elevation-sm">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{t(`how.steps.${key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{t(`how.steps.${key}.description`)}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── Featured courses ─────────────────────────────── */}
      <section aria-labelledby="featured-heading" className="py-20 md:py-28">
        <div className="container">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 id="featured-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
                {t('featured.title')}
              </h2>
              <p className="mt-3 text-lg text-muted-foreground">{t('featured.subtitle')}</p>
            </div>
            <Button asChild variant="outline" className="gap-1.5">
              <Link href="/courses">
                {t('featured.viewAll')}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <CourseListSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── Trainers teaser ──────────────────────────────── */}
      {trainers.length > 0 && (
        <section aria-labelledby="trainers-heading" className="bg-secondary/50 py-20 md:py-28">
          <div className="container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 id="trainers-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
                  {t('trainers.title')}
                </h2>
                <p className="mt-3 text-lg text-muted-foreground">{t('trainers.subtitle')}</p>
              </div>
              <Button asChild variant="outline" className="gap-1.5">
                <Link href="/trainers">
                  {t('trainers.cta')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trainers.map((trainer) => (
                <TrainerCard key={trainer.id} trainer={trainer} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Testimonials ─────────────────────────────────── */}
      <section aria-labelledby="testimonials-heading" className="py-20 md:py-28">
        <div className="container">
          <Reveal className="max-w-2xl">
            <h2 id="testimonials-heading" className="font-display text-[clamp(1.9rem,3.5vw,2.75rem)] font-semibold tracking-[-0.02em]">
              {t('testimonials.title')}
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">{t('testimonials.subtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((key, i) => (
              <Reveal
                key={key}
                delay={i * 80}
                className="flex flex-col rounded-2xl border border-border bg-card p-7"
              >
                <Quote className="h-7 w-7 text-primary/30 rtl:scale-x-[-1]" aria-hidden="true" />
                <blockquote className="mt-4 flex-1 leading-relaxed text-foreground">
                  “{t(`testimonials.items.${key}.quote`)}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/30 to-teal/30" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold">{t(`testimonials.items.${key}.name`)}</span>
                    <span className="block text-xs text-muted-foreground">{t(`testimonials.items.${key}.role`)}</span>
                  </span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ────────────────────────────────────── */}
      <section
        aria-labelledby="cta-heading"
        className="bg-motif relative overflow-hidden bg-primary py-20 text-primary-foreground md:py-24"
      >
        <div className="container relative z-10 flex flex-col items-center text-center">
          <h2 id="cta-heading" className="max-w-3xl font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.02em]">
            {t('cta.title')}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-primary-foreground/85">{t('cta.subtitle')}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="gap-1.5">
              <Link href="/courses">
                {t('cta.button')}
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
