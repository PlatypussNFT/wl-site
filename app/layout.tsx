import './globals.css';
import type { Metadata } from 'next';
import { Special_Elite } from 'next/font/google';

export const metadata: Metadata = {
  title: 'Secure Your Whitelist',
  description: 'Follow + Like/RT, drop your wallet, enter password to secure your whitelist.',
};

const specialElite = Special_Elite({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-special',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={specialElite.className}>{children}</body>
    </html>
  );
}
