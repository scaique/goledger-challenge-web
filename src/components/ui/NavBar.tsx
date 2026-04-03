'use client';
import { clsx } from 'clsx';
import { BookMarked, Tv } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navbar() {
    const path = usePathname();

    const links = [
        { href: '/', label: 'Shows', icon: Tv },
        { href: '/watchlist', label: 'Watchlist', icon: BookMarked },
    ];

    return (
        <header className="relative z-20 border-b border-white/5">
            {/* Subtle top accent line */}
            <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2.5 group">
                    <div className="w-7 h-7 rounded-md bg-indigo-500 flex items-center justify-center">
                        <Tv size={14} className="text-white" strokeWidth={2.5} />
                    </div>
                    <span className="text-white font-display text-lg font-700 tracking-tight" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                        GoLedger<span className="text-indigo-400">TV</span>
                    </span>
                </Link>

                {/* Nav links */}
                <nav className="flex items-center gap-1">
                    {links.map(({ href, label, icon: Icon }) => {
                        const active = path === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={clsx(
                                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all duration-200',
                                    active ? 'bg-white/8 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                                )}>
                                <Icon size={15} strokeWidth={active ? 2.5 : 2} />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
