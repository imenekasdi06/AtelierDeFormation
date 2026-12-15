import Image from 'next/image';
import type { ComponentType } from 'react';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ImagePlaceholderProps {
  /** Short label for the image slot, e.g. "Course thumbnail". Not rendered — for the title/tooltip only. */
  title: string;
  /** Why this image exists on the page, e.g. "Gives each course card a distinct visual anchor in the catalog grid." */
  purpose: string;
  /** Scene description for selecting a relevant real photograph. */
  sceneDescription: string;
  /** Visual style direction, e.g. "Flat editorial illustration, muted duotone". */
  style: string;
  /** Palette guidance, e.g. "Indigo/blue primary with warm neutral background". */
  colors: string;
  /** CSS aspect-ratio value, e.g. "16/9", "1/1", "4/5". */
  aspectRatio: string;
  /** Optional notes on logo/brand placement or composition constraints. */
  brandingNotes?: string;
  /** Glyph shown in the placeholder in lieu of the real image. Defaults to a generic image icon. */
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  className?: string;
  /** Optional local or remote photograph URL. If provided, renders it instead of the neutral fallback. */
  src?: string;
  /** Photographer or source label for a real photograph. */
  photoCredit?: string;
  /** Link to the photograph's source page. */
  photoCreditHref?: string;
  /** Prioritize a prominent above-the-fold photograph. */
  priority?: boolean;
}

/**
 * Photo frame with a neutral fallback for subjects that have no real photo yet.
 * The art-direction brief remains metadata only and is never shown as page copy.
 *
 * If a `src` is provided, it renders the actual image instead of the placeholder.
 */
export function ImagePlaceholder({
  title,
  purpose,
  sceneDescription,
  style,
  colors,
  aspectRatio,
  brandingNotes,
  icon: Icon = ImageIcon,
  className,
  src,
  photoCredit,
  photoCreditHref,
  priority = false,
}: ImagePlaceholderProps) {
  const brief = [
    title,
    `Purpose: ${purpose}`,
    `Scene: ${sceneDescription}`,
    `Style: ${style}`,
    `Colors: ${colors}`,
    `Aspect ratio: ${aspectRatio}`,
    brandingNotes ? `Branding: ${brandingNotes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  if (src) {
    return (
      <div
        style={{ aspectRatio }}
        className={cn('relative w-full overflow-hidden', className)}
      >
        <Image
          src={src}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
          priority={priority}
        />
        {photoCredit && photoCreditHref && (
          <a
            href={photoCreditHref}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-2 end-2 z-10 rounded-full bg-foreground/75 px-2.5 py-1 text-[0.65rem] font-medium text-background backdrop-blur transition-colors hover:bg-foreground"
          >
            {photoCredit}
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={title}
      title={`${title} — placeholder\n${brief}`}
      style={{ aspectRatio }}
      className={cn(
        'bg-motif relative flex w-full items-center justify-center overflow-hidden',
        'bg-linear-to-br from-primary/12 via-secondary/50 to-sage/10',
        className,
      )}
    >
      <Icon className="relative z-10 h-1/4 w-1/4 min-h-6 min-w-6 text-primary/30" aria-hidden />
    </div>
  );
}
