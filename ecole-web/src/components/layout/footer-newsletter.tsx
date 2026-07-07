'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ArrowRight, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';

/**
 * Footer newsletter opt-in. No backend endpoint exists yet, so this validates
 * and acknowledges locally; wire to a real list endpoint when available.
 */
export function FooterNewsletter() {
  const t = useTranslations('footer.newsletter');
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    setDone(true);
    setEmail('');
    toast.success(t('success'));
  };

  return (
    <form onSubmit={onSubmit} className="mt-4">
      <div className="flex gap-2">
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('placeholder')}
          aria-label={t('placeholder')}
          className="h-10 bg-background/60"
        />
        <button
          type="submit"
          aria-label={t('button')}
          className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {done ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4 rtl:rotate-180" />}
        </button>
      </div>
    </form>
  );
}
