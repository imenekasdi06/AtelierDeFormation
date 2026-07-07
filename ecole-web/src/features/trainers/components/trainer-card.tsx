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

  return (
    <Card variant="interactive" className={cn('overflow-hidden text-center', className)}>
      <CardContent className="p-6 space-y-3">
        {/* Avatar */}
        <div className="mx-auto h-20 w-20 overflow-hidden rounded-full bg-muted">
          {trainer.photoUrl ? (
            <Image
              src={trainer.photoUrl}
              alt={displayName}
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlaceholder
              title="Trainer headshot"
              purpose="Professional headshot shown on trainer cards and the trainer detail page when no photo has been uploaded yet."
              prompt={`Professional studio headshot placeholder silhouette for a trainer${title ? ` specializing in ${title}` : ''} — neutral, warm, approachable, soft studio lighting, shoulders-up crop.`}
              style="Soft-lit professional portrait photography"
              colors="Warm neutral background with indigo-blue accent lighting"
              aspectRatio="1/1"
              icon={User}
              className="rounded-full"
            />
          )}
        </div>

        <div>
          <h2 className="font-semibold">{displayName}</h2>
          {title && <p className="text-sm text-primary">{title}</p>}
        </div>

        {translation?.bio && (
          <p className="line-clamp-3 text-xs text-muted-foreground">{translation.bio}</p>
        )}
      </CardContent>
    </Card>
  );
}
