'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Globe } from 'lucide-react';

const LOCALE_LABELS: Record<string, string> = {
  fr: 'Français',
  ar: 'العربية',
  kab: 'Taqbaylit',
  en: 'English',
};

/**
 * Locale switcher — changes the UI language.
 * Preserves the current pathname when switching locales.
 */
export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <Select value={locale} onValueChange={handleChange}>
      <SelectTrigger
        className="h-9 w-auto gap-2 border-none bg-transparent shadow-none hover:bg-accent"
        aria-label="Select language"
      >
        <Globe className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <SelectValue>{LOCALE_LABELS[locale]}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end">
        {routing.locales.map((loc) => (
          <SelectItem key={loc} value={loc}>
            {LOCALE_LABELS[loc]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
