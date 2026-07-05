import type { Metadata } from 'next';
import { AdminLoginFeature } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Connexion — Administration École',
};

export default function AdminLoginPage() {
  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <AdminLoginFeature />
    </main>
  );
}
