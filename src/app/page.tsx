'use client';
import { ShowForm } from '@/components/shows/ShowForm';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { deleteAsset, searchAssets } from '@/lib/api';
import { Season, TvShow } from '@/types';
import { ChevronRight, Layers, Pencil, Plus, Trash2, Tv } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function HomePage() {
    const [shows, setShows] = useState<TvShow[]>([]);
    const [seasonCounts, setSeasonCounts] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<TvShow | null>(null);
    const [deleting, setDeleting] = useState<TvShow | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [showsData, seasonsData] = await Promise.all([searchAssets<TvShow>('tvShows'), searchAssets<Season>('seasons')]);
            setShows(showsData);

            const counts: Record<string, number> = {};
            seasonsData.forEach((s) => {
                const key = s.tvShow?.['@key'];
                if (key) counts[key] = (counts[key] ?? 0) + 1;
            });
            setSeasonCounts(counts);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    async function handleDelete() {
        if (!deleting) return;
        await deleteAsset({ '@assetType': 'tvShows', title: deleting.title });
        setDeleting(null);
        load();
    }

    return (
        <>
            {/* Header */}
            <div className="animate-fade-up animate-fade-up-1 mb-12">
                <p className="text-xs font-medium text-indigo-400 uppercase tracking-[0.2em] mb-3">Blockchain Catalogue</p>
                <div className="flex items-end justify-between gap-4">
                    <h1 className="text-5xl font-bold text-white leading-none tracking-tight">TV Shows</h1>
                    <Button
                        onClick={() => {
                            setEditing(null);
                            setModalOpen(true);
                        }}>
                        <Plus size={15} strokeWidth={2.5} />
                        Novo Show
                    </Button>
                </div>
                <div className="mt-4 h-px bg-gradient-to-r from-white/10 to-transparent" />
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white/3 rounded-2xl h-44 animate-pulse" />
                    ))}
                </div>
            ) : shows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center">
                        <Tv size={28} className="text-zinc-600" />
                    </div>
                    <div className="text-center">
                        <p className="text-zinc-300 font-medium">Nenhum show cadastrado</p>
                        <p className="text-zinc-600 text-sm mt-1">Comece adicionando seu primeiro show</p>
                    </div>
                    <Button onClick={() => setModalOpen(true)}>
                        <Plus size={15} /> Adicionar Show
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {shows.map((show, i) => {
                        const key = show['@key'] ?? show.title;
                        const count = seasonCounts[key] ?? 0;
                        return (
                            <div
                                key={key}
                                className={`group bg-white/3 hover:bg-white/5 border border-white/6 hover:border-white/12 rounded-2xl p-5 flex flex-col gap-4 transition-all duration-300 animate-fade-up animate-fade-up-${Math.min(i + 1, 6)}`}>
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="text-white font-semibold text-lg leading-snug">{show.title}</h2>
                                    {show.recommendedAge < 10 ? (
                                        <span className="shrink-0 text-xs bg-green-500/20 border border-green-500/40 text-green-400 px-2.5 py-1 rounded-full">Livre</span>
                                    ) : show.recommendedAge < 12 ? (
                                        <span className="shrink-0 text-xs bg-blue-500/20 border border-blue-500/40 text-blue-400 px-2.5 py-1 rounded-full">{show.recommendedAge}+</span>
                                    ) : show.recommendedAge < 14 ? (
                                        <span className="shrink-0 text-xs bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 px-2.5 py-1 rounded-full">{show.recommendedAge}+</span>
                                    ) : show.recommendedAge < 16 ? (
                                        <span className="shrink-0 text-xs bg-orange-500/20 border border-orange-500/40 text-orange-400 px-2.5 py-1 rounded-full">{show.recommendedAge}+</span>
                                    ) : show.recommendedAge < 18 ? (
                                        <span className="shrink-0 text-xs bg-red-500/20 border border-red-500/40 text-red-400 px-2.5 py-1 rounded-full">{show.recommendedAge}+</span>
                                    ) : (
                                        <span className="shrink-0 text-xs bg-black/20 border border-white/40 text-zinc-400 px-2.5 py-1 rounded-full">{show.recommendedAge}+</span>
                                        // <span className="shrink-0 text-xs bg-white/6 border border-white/8 text-zinc-400 px-2.5 py-1 rounded-full">{show.recommendedAge}+</span>
                                    )}
                                </div>

                                <p className="text-sm text-zinc-500 line-clamp-2 flex-1 leading-relaxed">{show.description}</p>

                                <div className="flex items-center justify-between pt-1 border-t border-white/5">
                                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                                        <Layers size={12} />
                                        <span>
                                            {count} {count === 1 ? 'temporada' : 'temporadas'}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => {
                                                setEditing(show);
                                                setModalOpen(true);
                                            }}
                                            className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-white/8 transition-all">
                                            <Pencil size={13} />
                                        </button>
                                        <button onClick={() => setDeleting(show)} className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all">
                                            <Trash2 size={13} />
                                        </button>
                                        <Link
                                            href={`/shows/${encodeURIComponent(key)}`}
                                            className="ml-1 flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors px-2 py-1.5 rounded-lg hover:bg-indigo-500/10">
                                            Ver <ChevronRight size={13} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {modalOpen && (
                <Modal
                    title={editing ? 'Editar Show' : 'Novo Show'}
                    onClose={() => {
                        setModalOpen(false);
                        setEditing(null);
                    }}>
                    <ShowForm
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
                    <p className="text-zinc-400 text-sm mb-6">
                        Tem certeza que deseja excluir <span className="text-white font-medium">{deleting.title}</span>?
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
