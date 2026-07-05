import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { getTranslations } from 'next-intl/server';

interface NotFoundProps {
  params?: Promise<{ locale: string }>;
}

export default async function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 text-center p-8">
      <div className="space-y-2">
        <h1 className="text-8xl font-black text-primary/20">404</h1>
        <h2 className="text-2xl font-bold">Page introuvable</h2>
        <p className="text-muted-foreground max-w-md">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Retour à l'accueil</Link>
      </Button>
    </div>
  );
}
