import { Navigation } from '@/components/navigation';
import { currentUser } from '@/lib/server-api';
export default async function PublicLayout({ children }: { children: React.ReactNode }) { return <div className="page-shell"><Navigation user={await currentUser()} />{children}</div>; }

