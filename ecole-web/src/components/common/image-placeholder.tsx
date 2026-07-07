import type { ComponentType } from 'react';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ImagePlaceholderProps {
  /** Short label for the image slot, e.g. "Course thumbnail". Not rendered — for the title/tooltip only. */
  title: string;
  /** Why this image exists on the page, e.g. "Gives each course card a distinct visual anchor in the catalog grid." */
  purpose: string;
  /** Production-ready prompt to hand to an image generator once real artwork is commissioned. */
  prompt: string;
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
}

/**
 * Stand-in for a real image that hasn't been commissioned/generated yet.
 * Renders a textured, on-brand placeholder and carries the full art-direction
 * brief in its `title` attribute so the prompt is preserved for whoever
 * generates the final asset — never render `prompt`/`purpose` visibly.
 */
export function ImagePlaceholder({
  title,
  purpose,
  prompt,
  style,
  colors,
  aspectRatio,
  brandingNotes,
  icon: Icon = ImageIcon,
  className,
}: ImagePlaceholderProps) {
  const brief = [
    `${title} — placeholder`,
    `Purpose: ${purpose}`,
    `Prompt: ${prompt}`,
    `Style: ${style}`,
    `Colors: ${colors}`,
    `Aspect ratio: ${aspectRatio}`,
    brandingNotes ? `Branding: ${brandingNotes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div
      role="img"
      aria-label={title}
      title={brief}
      style={{ aspectRatio }}
      className={cn(
        'bg-grain relative flex w-full items-center justify-center overflow-hidden',
        'bg-gradient-to-br from-primary/15 via-muted/40 to-primary/5',
        className,
      )}
    >
      <Icon className="relative z-10 h-1/4 w-1/4 min-h-6 min-w-6 text-primary/30" aria-hidden />
    </div>
  );
}
