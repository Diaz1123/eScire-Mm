import React from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/hooks/use-auth';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'eScire-Mm Dashboard',
  description: 'AI Studio Application',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${jakarta.className} bg-gradient-to-br from-slate-50 via-white to-emerald-50/20 min-h-screen text-slate-900 antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
