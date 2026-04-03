import { clsx } from 'clsx';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export function Input({ label, error, className, ...props }: Props) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{label}</label>
            <input
                className={clsx(
                    'bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white',
                    'placeholder:text-zinc-600',
                    'focus:outline-none focus:border-indigo-500/70 focus:bg-white/8 transition-all duration-200',
                    error && 'border-red-500/60',
                    className
                )}
                {...props}
            />
            {error && <span className="text-xs text-red-400">{error}</span>}
        </div>
    );
}
