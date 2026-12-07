import type { Metadata } from 'next';
import AdminDashboard from '@/components/AdminDashboard';
import {
  isAdminAuthenticated,
  isAdminConfigured,
} from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const configured = isAdminConfigured();
  const authenticated = configured ? await isAdminAuthenticated() : false;

  return (
    <AdminDashboard
      initialConfigured={configured}
      initialAuthenticated={authenticated}
    />
  );
}