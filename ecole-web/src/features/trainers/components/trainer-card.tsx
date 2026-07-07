import Image from 'next/image';
import { useLocale } from 'next-intl';
import { User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ImagePlaceholder } from '@/components/common/image-placeholder';
import type { Trainer } from '@/types';
import { cn } from '@/lib/utils';

interface TrainerCardProps {
  trainer: Trainer;
  className?: string;
}

export function TrainerCard({ trainer, className }: TrainerCardProps) {
  const locale = useLocale();
  const translation =
    trainer.translations.find((t) => t.locale === locale) ?? trainer.translations[0];

  const displayName = translation?.displayName ?? `${trainer.user.firstName} ${trainer.user.lastName}`;
  const title = translation?.title ?? '';

  const photoToUse = trainer.photoUrl || (trainer.user.email === 'formateur@ecole.dz' ? '/images/trainers/mohamed-benali.png' : null);

  return (
    <Card variant="default" className={cn('group overflow-hidden', className)}>
      <CardContent className="flex items-start gap-4 p-6">
        {/* Avatar */}
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted ring-2 ring-primary/10">
          {photoToUse ? (
            <Image
              src={photoToUse}
              alt={displayName}
              width={64}
              height={64}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlaceholder
              title="Trainer headshot"
              purpose="Professional headshot shown on trainer cards when no photo has been uploaded yet."
              prompt={`Warm, natural professional portrait of a trainer${title ? ` who works in ${title}` : ''} — approachable, mid-career, soft daylight, shoulders-up, plain warm background. Real and human, not a stock silhouette.`}
              style="Warm natural portrait photography, soft daylight"
              colors="Warm ivory/clay background with gentle earth tones; NOT cool studio blue"
              aspectRatio="1/1"
              icon={User}
              className="rounded-full"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold leading-tight">{displayName}</h2>
          {title && <p className="mt-0.5 text-sm font-medium text-teal">{title}</p>}
          {translation?.bio && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {translation.bio}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
