import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { AuthProvider } from '@/contexts/AuthContext';
import { QueryProvider } from '@/providers/QueryProvider'; // ✅ AJOUT
import { Toaster } from '@/components/ui/Toaster'; // ✅ AJOUT

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.className}>
      <body className="bg-brand-bg antialiased">
        <Providers>
          <AuthProvider>
            <QueryProvider> {/* ✅ AJOUT */}
              {children}
              <Toaster /> {/* ✅ AJOUT */}
            </QueryProvider>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}