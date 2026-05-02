import type {Metadata} from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const jetBrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Nano-Explorer | Capitán Neutrón',
  description: 'Chatbot educativo de Ciencias Naturales blindado con gemma-4.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="es" className={`${inter.variable} ${jetBrainsMono.variable}`}>
      <body className="antialiased font-sans bg-slate-950" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
