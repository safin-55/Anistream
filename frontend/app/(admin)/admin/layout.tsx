import { redirect } from 'next/navigation';

import { Navigation } from '@/components/navigation';
import { currentUser } from '@/lib/server-api';

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();

  if (!user) {
    redirect('/login?next=/admin');
  }

  if (user.role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="page-shell">
      <Navigation user={user} />

      <main className="container-wide py-10">
        {children}
      </main>
    </div>
  );
}