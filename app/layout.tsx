import React from 'react';
import { AuthProvider } from '@/hooks/use-auth';
import './globals.css';

export const metadata = {
  title: 'eScire-Mm Dashboard',
  description: 'AI Studio Application',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-slate-50 min-h-screen font-sans text-slate-900 antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
