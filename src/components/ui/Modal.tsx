'use client';
import { X } from 'lucide-react';
import { useEffect } from 'react';

interface Props {
    title: string;
    onClose: () => void;
    children: React.ReactNode;
}

export function Modal({ title, onClose, children }: Props) {
    useEffect(() => {
        const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
            <div className="relative z-10 w-full max-w-md bg-[#0f1318] border border-white/10 rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-base font-semibold text-white">{title}</h2>
                    <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/8 transition-all">
                        <X size={15} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
