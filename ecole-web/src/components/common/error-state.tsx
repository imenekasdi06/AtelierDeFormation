import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  message?: string;
  className?: string;
}

/**
 * Generic error state component.
 * Shown when a data-fetching operation fails.
 */
export function ErrorState({ message, className }: ErrorStateProps) {
  const t = useTranslations('common');

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-8 text-center',
        className,
      )}
      role="alert"
      aria-live="assertive"
    >
      <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
      <p className="text-sm font-medium text-destructive">
        {message ?? t('errors.unexpected')}
      </p>
    </div>
  );
}
