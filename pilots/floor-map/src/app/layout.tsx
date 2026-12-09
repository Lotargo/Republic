import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Metadata } from 'next';
import '../../../../site/theme.css';
import './globals.css';

const themeScript = readFileSync(resolve(process.cwd(), '../../site/theme.js'), 'utf8');

export const metadata: Metadata = {
  title: 'Схема залов и бронирование - Империя / Republic',
  description: 'Интерактивный чертёж 1-го и 2-го этажей с цветовой индикацией бронирования'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
