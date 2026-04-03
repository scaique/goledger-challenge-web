import { clsx } from 'clsx';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
}

const styles: Record<Variant, string> = {
    primary: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    secondary: 'bg-white/8 hover:bg-white/12 text-zinc-200 border border-white/10',
    danger: 'bg-red-600/90 hover:bg-red-500 text-white',
    ghost: 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5',
};

export function Button({ variant = 'primary', className, children, ...props }: Props) {
    return (
        <button
            className={clsx('px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 cursor-pointer inline-flex items-center gap-2', styles[variant], className)}
            {...props}>
            {children}
        </button>
    );
}
