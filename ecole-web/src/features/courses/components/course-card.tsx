import { useLocale, useTranslations } from 'next-intl';
import { Clock, BookOpen, Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { cn } from '@/lib/utils';
import type { CourseListItem, CourseLevel } from '@/types';

interface CourseCardProps {
  course: CourseListItem;
  className?: string;
}

const LEVEL_VARIANT: Record<CourseLevel, 'info' | 'warning' | 'destructive'> = {
  BEGINNER: 'info',
  INTERMEDIATE: 'warning',
  ADVANCED: 'destructive',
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

  return (
    <Card
      variant="interactive"
      className={cn('group flex h-full flex-col overflow-hidden', className)}
    >
      {/* Thumbnail placeholder — swap for a generated image using the brief below */}
      <div className="relative">
        <ImagePlaceholder
          title="Course thumbnail"
          purpose="Gives each course card a distinct visual anchor in the catalog grid and on the course detail hero."
          prompt={`Abstract editorial illustration representing the "${categoryName ?? translation.title}" training subject — symbolic objects only (tools, devices, open books, charts), no text, no faces, generous negative space, subtle isometric or flat-lay composition.`}
          style="Flat modern editorial illustration, soft duotone shading, subtle paper grain"
          colors="Deep indigo-blue primary tones over a warm off-white neutral background"
          aspectRatio="16/9"
          icon={BookOpen}
        />
        {course.level && (
          <div className="absolute start-3 top-3">
            <Badge variant={LEVEL_VARIANT[course.level]}>
              {t(`levels.${course.level.toLowerCase()}`)}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        {/* Category */}
        {categoryName && (
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            {categoryName}
          </p>
        )}

        {/* Title */}
        <h2 className="line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary transition-colors">
          <Link
            href={`/courses/${course.slug}`}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {translation.title}
          </Link>
        </h2>

        {/* Description */}
        <p className="line-clamp-3 text-xs text-muted-foreground">
          {translation.description}
        </p>

        {/* Meta */}
        <div className="mt-auto flex flex-wrap gap-3 text-xs text-muted-foreground">
          {course.durationHours && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {t('detail.duration', { hours: course.durationHours })}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {t('detail.sessions', { count: course._count.sessions })}
          </span>
        </div>
      </CardContent>

      <CardFooter className="border-t p-4">
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={`/courses/${course.slug}`}>
            {t('list.viewDetails')}
            <span className="sr-only"> — {translation.title}</span>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
