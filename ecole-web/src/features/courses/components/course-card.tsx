import { useLocale, useTranslations } from 'next-intl';
import { Clock, BookOpen, Users, ArrowRight, Wallet } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { cn } from '@/lib/utils';
import type { CourseListItem, CourseLevel } from '@/types';
import { REAL_PHOTOS, type RealPhoto } from '@/lib/photos';

interface CourseCardProps {
  course: CourseListItem;
  className?: string;
}

const LEVEL_VARIANT: Record<CourseLevel, 'sage' | 'gold' | 'clay'> = {
  BEGINNER: 'sage',
  INTERMEDIATE: 'gold',
  ADVANCED: 'clay',
};

const COURSE_IMAGES: Record<string, RealPhoto> = {
  'developpement-web-fullstack': REAL_PHOTOS.web,
  'design-ux-ui': REAL_PHOTOS.design,
};

/**
 * Displays a course card with title, category, level, duration, and session count.
 * Links to the course detail page.
 */
export function CourseCard({ course, className }: CourseCardProps) {
  const t = useTranslations('courses');
  const locale = useLocale();

  const translation = course.translations.find((t) => t.locale === locale)
    ?? course.translations[0];

  const categoryName =
    course.category?.translations.find((t) => t.locale === locale)?.name
    ?? course.category?.translations[0]?.name;

  if (!translation) return null;

  const courseKeywords = `${course.slug} ${translation.title}`.toLowerCase();
  const categoryKeywords = (categoryName ?? '').toLowerCase();
  const courseImage = COURSE_IMAGES[course.slug]
    ?? (/(coiff|hair|barber)/.test(courseKeywords) ? REAL_PHOTOS.hair : undefined)
    ?? (/(esth|beaut|maquill|makeup)/.test(courseKeywords) ? REAL_PHOTOS.beauty : undefined)
    ?? (/(coutur|sewing|textile|mode)/.test(courseKeywords) ? REAL_PHOTOS.sewing : undefined)
    ?? (/(pâtiss|patiss|baking|cake|cuisine)/.test(courseKeywords) || /(pâtiss|patiss|pastry|cake)/.test(categoryKeywords) ? REAL_PHOTOS.pastry : undefined)
    ?? (/(digital|marketing|web|design)/.test(courseKeywords) || /(digital|marketing)/.test(categoryKeywords) ? REAL_PHOTOS.web : undefined);
  const formattedPrice = course.price == null
    ? t('detail.priceOnRequest')
    : t('detail.price', { amount: Number(course.price).toLocaleString(locale, { maximumFractionDigits: 0 }) });

  return (
    <Card
      variant="interactive"
      className={cn('relative group flex h-full flex-col overflow-hidden', className)}
    >
      {/* Real course photography, with a neutral fallback for unrepresented subjects. */}
      <div className="relative overflow-hidden">
        <div className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]">
          <ImagePlaceholder
            title={courseImage?.alt ?? `Photo d'illustration : ${translation.title}`}
            purpose="Gives each course card a distinct visual anchor in the catalog grid and on the course detail hero."
            sceneDescription={`Real photo relevant to "${categoryName ?? translation.title}" training.`}
            style="Warm documentary photography, soft natural light, shallow depth of field"
            colors="Quiet Library palette: warm cream, espresso brown, taupe, and muted sage accent. NOT cool blue, NOT generic stock."
            aspectRatio="16/9"
            icon={BookOpen}
            src={courseImage?.src}
            photoCredit={courseImage?.credit}
            photoCreditHref={courseImage?.creditHref}
          />
        </div>
        {course.level && (
          <div className="absolute start-3 top-3">
            <Badge variant={LEVEL_VARIANT[course.level]} className="backdrop-blur-sm">
              {t(`levels.${course.level.toLowerCase()}`)}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-2.5 p-5">
        {/* Category */}
        {categoryName && (
          <p className="text-xs font-semibold uppercase tracking-wide text-sage">
            {categoryName}
          </p>
        )}

        {/* Title */}
        <h2 className="line-clamp-2 font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
          <Link
            href={`/courses/${course.slug}`}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring after:absolute after:inset-0"
          >
            {translation.title}
          </Link>
        </h2>

        {/* Description */}
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {translation.description}
        </p>

        {/* Meta */}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-xs text-muted-foreground">
          {course.durationHours && (
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
              {t('detail.duration', { hours: course.durationHours })}
            </span>
          )}
          <span className="flex items-center gap-1.5 font-medium text-primary">
            <Wallet className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
            {formattedPrice}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
            {t('detail.sessions', { count: course._count.sessions })}
          </span>
        </div>
      </CardContent>

      <CardFooter className="border-t p-5">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
          {t('list.viewDetails')}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
          <span className="sr-only"> — {translation.title}</span>
        </span>
      </CardFooter>
    </Card>
  );
}
