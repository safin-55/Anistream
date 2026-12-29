import type { Metadata } from 'next';
import './globals.css';

import { PendingUpdates } from '@/components/pending-updates';
import { Toaster } from '@/components/toast';

export const metadata: Metadata = {
  title: 'AniStream',
  description: 'Anime streaming and discovery platform'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
        <PendingUpdates />
      </body>
    </html>
  );
}
