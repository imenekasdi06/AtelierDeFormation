import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { AdminHeader } from '@/components/layout/admin-header';
import { AuthBootstrap } from '@/components/providers/auth-bootstrap';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthBootstrap>
      <div className="flex min-h-screen">
        <AdminSidebar />

        {/* Main content — offset by sidebar width on desktop */}
        <div className="flex flex-1 flex-col md:ms-64">
          <AdminHeader />
          <main id="main-content" className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthBootstrap>
  );
}
