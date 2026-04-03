import { Navbar } from '@/components/ui/NavBar';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-body' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
    title: 'GoLedger TV',
    description: 'TV Shows catalogue on blockchain',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className={`${geist.variable} ${geistMono.variable} font-sans min-h-screen`}>
                <Navbar />
                <main className="max-w-6xl mx-auto px-6 py-10 relative z-10">{children}</main>
            </body>
        </html>
    );
}
