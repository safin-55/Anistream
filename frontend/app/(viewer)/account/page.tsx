import { currentUser } from '@/lib/server-api';
import { LogoutButton } from '@/components/client-actions';

export default async function AccountPage() {
  const user = await currentUser();

  return (
    <div className="max-w-2xl">
      <p className="eyebrow">Account</p>

      <h1 className="mt-2 text-4xl font-black">
        Profile settings
      </h1>

      <div className="surface mt-8 space-y-5 p-6">
        <div>
          <p className="muted text-sm">Username</p>
          <p className="mt-1 text-lg font-bold">
            {user?.username}
          </p>
        </div>

        <div>
          <p className="muted text-sm">Email</p>
          <p className="mt-1 text-lg font-bold">
            {user?.email}
          </p>
        </div>

        <div>
          <p className="muted text-sm">Role</p>
          <p className="mt-1 text-lg font-bold">
            {user?.role}
            {user?.isVerifiedUploader
              ? ' · verified creator'
              : ''}
          </p>
        </div>

        <div className="border-t border-[var(--line)] pt-5">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
