import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'DadaCode', template: '%s · DadaCode' },
  description:
    'Open-source coding practice and multi-language learning platform by Pratham Dada Labs. Learn C++, Python, Java and JavaScript, then practice DSA problems.',
  icons: { icon: '/logo.svg' },
};

export const viewport = { themeColor: '#0A0A0A' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-dvh flex-col bg-bg text-ink">
        <Navbar />
        <main className="min-h-0 flex-1">{children}</main>
      </body>
    </html>
  );
}
