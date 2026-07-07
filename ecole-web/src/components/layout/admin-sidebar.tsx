'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Tags,
  Calendar,
  Users,
  GraduationCap,
  FileText,
  Mail,
  Settings,
  GraduationCap as Logo,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/slices/ui-store';
import { useAuthStore } from '@/store/slices/auth-store';
import { useLogoutMutation } from '@/store/api/auth-api';
import { useRouter } from '@/i18n/navigation';

const NAV_ITEMS = [
  { href: '/admin/dashboard', icon: LayoutDashboard, labelKey: 'dashboard' },
  { href: '/admin/courses', icon: BookOpen, labelKey: 'courses' },
  { href: '/admin/categories', icon: Tags, labelKey: 'categories' },
  { href: '/admin/sessions', icon: Calendar, labelKey: 'sessions' },
  { href: '/admin/groups', icon: Users, labelKey: 'groups' },
  { href: '/admin/trainers', icon: GraduationCap, labelKey: 'trainers' },
  { href: '/admin/applications', icon: FileText, labelKey: 'applications' },
  { href: '/admin/contact', icon: Mail, labelKey: 'contact' },
  { href: '/admin/settings', icon: Settings, labelKey: 'settings' },
] as const;

/**
 * Admin sidebar navigation.
 * Responsive: slides in on mobile, fixed on desktop.
 */
export function AdminSidebar() {
  const t = useTranslations('admin.nav');
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        aria-label={t('ariaLabel')}
        className={cn(
          'fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e bg-card transition-transform duration-300 ease-in-out md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center border-b px-4">
          <Link href="/" className="flex items-center gap-2 font-display font-semibold text-primary">
            <Logo className="h-6 w-6" aria-hidden="true" />
            <span className="tracking-tight">École Admin</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="ms-auto md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label={t('closeSidebar')}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4" aria-label={t('mainNav')}>
          <ul className="space-y-0.5 px-2">
            {NAV_ITEMS.map(({ href, icon: Icon, labelKey }) => {
              const isActive = pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      'flex items-center gap-3 rounded-md border-s-2 px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'border-primary bg-primary/10 text-primary font-semibold'
                        : 'border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t(labelKey)}
                    {isActive && <ChevronRight className="ms-auto h-3 w-3" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="border-t p-4">
          <AdminLogout />
        </div>
      </aside>
    </>
  );
}

function AdminLogout() {
  const t = useTranslations('admin.nav');
  const router = useRouter();
  const { refreshToken, clearAuth } = useAuthStore();
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    if (refreshToken) {
      await logout({ refreshToken }).catch(() => {});
    }
    clearAuth();
    router.push('/admin/login');
  };

  return (
    <button
      onClick={handleLogout}
      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {t('logout')}
    </button>
  );
}
