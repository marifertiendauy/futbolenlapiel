import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/main.css';
import { StoreProvider } from '../lib/store';

export const metadata: Metadata = {
  title: 'Fútbol en la Piel | Camiseta Edición Oficial 2026',
  description:
    'Vestí la Camiseta Edición Oficial 2026. Tela dry-fit respirable, escudo bordado HD y envíos a todo el Uruguay. Sentí el fútbol en la piel.',
  icons: {
    icon: '/assets/aistudio/futbol_logo_mejorado_v2_adc79d8f.png',
    apple: '/assets/aistudio/futbol_logo_mejorado_v2_adc79d8f.png',
  },
  openGraph: {
    title: 'Fútbol en la Piel | Camiseta Edición Oficial 2026',
    description:
      'Vestí la Camiseta Edición Oficial 2026. Tela dry-fit respirable, escudo bordado HD y envíos a todo el Uruguay. Sentí el fútbol en la piel.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" data-theme="light" suppressHydrationWarning>
      <body>
        <div id="root">
          <StoreProvider>{children}</StoreProvider>
        </div>
      </body>
    </html>
  );
}
