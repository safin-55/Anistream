import type { Metadata } from 'next';
import './globals.css';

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
      <body>{children}</body>
    </html>
  );
}
