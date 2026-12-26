import { Brand } from '@/components/brand';

export default function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>

        {children}
      </div>
    </main>
  );
}