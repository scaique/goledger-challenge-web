'use client';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { WatchlistForm } from '@/components/watchlist/WatchlistForm';
import { api, deleteAsset, searchAssets } from '@/lib/api';
import { TvShow, Watchlist } from '@/types';
import { BookMarked, Pencil, Plus, Trash2, Tv } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function WatchlistPage() {
    const [lists, setLists] = useState<Watchlist[]>([]);
    const [showsMap, setShowsMap] = useState<Record<string, TvShow>>({});
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Watchlist | null>(null);
    const [deleting, setDeleting] = useState<Watchlist | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [watchlists, shows] = await Promise.all([searchAssets<Watchlist>('watchlist'), searchAssets<TvShow>('tvShows')]);
            setLists(watchlists);
            const map: Record<string, TvShow> = {};
            shows.forEach((s) => {
                if (s['@key']) map[s['@key']] = s;
            });
            setShowsMap(map);
        } finally {
            setLoading(false);
        }
    }, []);

    // Precisamos buscar os dados completos de cada watchlist para ter o array tvShows populado
    async function loadFull(wl: Watchlist): Promise<Watchlist> {
        const { data } = await api.post('/api/query/readAsset', {
            key: { '@assetType': 'watchlist', '@key': wl['@key'] },
        });
        return data;
    }

    async function handleEdit(wl: Watchlist) {
        const full = await loadFull(wl);
        setEditing(full);
        setModalOpen(true);
    }

    async function handleDelete() {
        if (!deleting) return;
        await deleteAsset({ '@assetType': 'watchlist', '@key': deleting['@key'] });
        setDeleting(null);
        load();
    }

    useEffect(() => {
        load();
    }, [load]);

    return (
        <>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Watchlist</h1>
                    <p className="text-zinc-400 mt-1 text-sm">Suas listas de shows para assistir</p>
                </div>
                <Button
                    onClick={() => {
                        setEditing(null);
                        setModalOpen(true);
                    }}>
                    <span className="flex items-center gap-2">
                        <Plus size={16} /> Nova Lista
                    </span>
                </Button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-zinc-800 rounded-xl h-48 animate-pulse" />
                    ))}
                </div>
            ) : lists.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-zinc-500 gap-3">
                    <BookMarked size={48} />
                    <p>Nenhuma watchlist criada ainda.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {lists.map((wl) => {
                        const shows = wl.tvShows ?? [];
                        return (
                            <div key={wl['@key']} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3 hover:border-zinc-600 transition-colors">
                                <div className="flex items-start justify-between gap-2">
                                    <h2 className="font-semibold text-white text-lg leading-tight">{wl.title}</h2>
                                    <div className="flex gap-1 shrink-0">
                                        <button onClick={() => handleEdit(wl)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                                            <Pencil size={14} />
                                        </button>
                                        <button onClick={() => setDeleting(wl)} className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {wl.description && <p className="text-sm text-zinc-400 line-clamp-2">{wl.description}</p>}

                                <div className="flex flex-col gap-1 flex-1">
                                    {shows.length === 0 ? (
                                        <p className="text-xs text-zinc-600 py-1">Nenhum show adicionado.</p>
                                    ) : (
                                        shows.slice(0, 4).map((ref) => {
                                            const show = showsMap[ref['@key']];
                                            return (
                                                <Link
                                                    key={ref['@key']}
                                                    href={`/shows/${encodeURIComponent(ref['@key'])}`}
                                                    className="flex items-center gap-2 text-sm text-zinc-300 hover:text-indigo-300 transition-colors group">
                                                    <Tv size={13} className="text-zinc-600 group-hover:text-indigo-400 shrink-0" />
                                                    <span className="truncate">{show?.title ?? ref['@key']}</span>
                                                </Link>
                                            );
                                        })
                                    )}
                                    {shows.length > 4 && (
                                        <span className="text-xs text-zinc-600 mt-1">
                                            +{shows.length - 4} show{shows.length - 4 !== 1 ? 's' : ''}
                                        </span>
                                    )}
                                </div>

                                <div className="pt-1 border-t border-zinc-800 mt-auto">
                                    <span className="text-xs text-zinc-600">
                                        {shows.length} show{shows.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {modalOpen && (
                <Modal
                    title={editing ? 'Editar Watchlist' : 'Nova Watchlist'}
                    onClose={() => {
                        setModalOpen(false);
                        setEditing(null);
                    }}>
                    <WatchlistForm
                        initial={editing ?? undefined}
                        onSuccess={() => {
                            setModalOpen(false);
                            setEditing(null);
                            load();
                        }}
                        onCancel={() => {
                            setModalOpen(false);
                            setEditing(null);
                        }}
                    />
                </Modal>
            )}

            {deleting && (
                <Modal title="Confirmar exclusão" onClose={() => setDeleting(null)}>
                    <p className="text-zinc-300 text-sm mb-6">
                        Excluir a lista <strong className="text-white">{deleting.title}</strong>?
                    </p>
                    <div className="flex gap-2 justify-end">
                        <Button variant="ghost" onClick={() => setDeleting(null)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Excluir
                        </Button>
                    </div>
                </Modal>
            )}
        </>
    );
}
