'use client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { createAsset, searchAssets, updateAsset } from '@/lib/api';
import { TvShow, Watchlist } from '@/types';
import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
    initial?: Watchlist;
    onSuccess: () => void;
    onCancel: () => void;
}

export function WatchlistForm({ initial, onSuccess, onCancel }: Props) {
    const [title, setTitle] = useState(initial?.title ?? '');
    const [description, setDescription] = useState(initial?.description ?? '');
    const [allShows, setAllShows] = useState<TvShow[]>([]);
    const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set(initial?.tvShows?.map((s) => s['@key']) ?? []));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        searchAssets<TvShow>('tvShows').then(setAllShows);
    }, []);

    function toggleShow(key: string) {
        setSelectedKeys((prev) => {
            const next = new Set(prev);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    }

    async function handleSubmit() {
        if (!title) {
            setError('Título é obrigatório.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const payload: any = {
                '@assetType': 'watchlist',
                title,
                ...(description && { description }),
                tvShows: Array.from(selectedKeys).map((key) => ({
                    '@assetType': 'tvShows',
                    '@key': key,
                })),
            };
            if (initial) {
                await updateAsset(payload);
            } else {
                await createAsset(payload);
            }
            onSuccess();
        } catch (e: any) {
            setError(e?.response?.data?.error ?? 'Erro ao salvar.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <Input label="Título" value={title} onChange={(e) => setTitle(e.target.value)} disabled={!!initial} placeholder="Minha lista" />
            <Textarea label="Descrição (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Shows que quero assistir..." />

            <div className="flex flex-col gap-2">
                <span className="text-sm text-zinc-400">TV Shows</span>
                {allShows.length === 0 ? (
                    <p className="text-xs text-zinc-600 py-2">Nenhum show cadastrado.</p>
                ) : (
                    <div className="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1">
                        {allShows.map((show) => {
                            const key = show['@key'] ?? show.title;
                            const selected = selectedKeys.has(key);
                            return (
                                <button
                                    key={key}
                                    onClick={() => toggleShow(key)}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                                        selected ? 'bg-indigo-600/20 border border-indigo-600/40 text-indigo-300' : 'bg-zinc-800 border border-transparent text-zinc-300 hover:border-zinc-600'
                                    }`}>
                                    <span>{show.title}</span>
                                    {selected && <Check size={14} className="text-indigo-400 shrink-0" />}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            <div className="flex gap-2 justify-end mt-2">
                <Button variant="ghost" onClick={onCancel}>
                    Cancelar
                </Button>
                <Button onClick={handleSubmit} disabled={loading}>
                    {loading ? 'Salvando...' : initial ? 'Salvar' : 'Criar'}
                </Button>
            </div>
        </div>
    );
}
