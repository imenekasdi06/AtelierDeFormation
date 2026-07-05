'use client';

import { Bell, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/slices/ui-store';
import { useAuthStore } from '@/store/slices/auth-store';
import { useTranslations } from 'next-intl';

export function AdminHeader() {
  const t = useTranslations('admin');
  const { toggleSidebar } = useUIStore();
  const { user } = useAuthStore();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b bg-background/95 px-4 backdrop-blur gap-3">
      {/* Mobile sidebar toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={toggleSidebar}
        aria-controls="admin-sidebar"
        aria-label={t('nav.openSidebar')}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </Button>

      <div className="flex-1" />

      {/* User info */}
      {user && (
        <span className="hidden text-sm text-muted-foreground md:block">
          {user.firstName} {user.lastName}
        </span>
      )}
    </header>
  );
}
