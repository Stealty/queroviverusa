import type { Metadata } from 'next';
import '@/styles/globals.scss';
import { MuiProvider } from '@/lib/providers/MuiProvider';
import { AuthProvider } from '@/lib/providers/AuthProvider';

export const metadata: Metadata = {
  title: 'Quero Viver USA — Dashboard',
  description: 'CRM e painel de leads para imóveis nos EUA',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <MuiProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </MuiProvider>
      </body>
    </html>
  );
}
