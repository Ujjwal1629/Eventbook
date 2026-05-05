import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EventBook – Discover & Book Events',
  description: 'Find events you love and secure your seats in seconds.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
