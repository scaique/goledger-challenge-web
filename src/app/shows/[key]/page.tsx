'use client';
import { EpisodeForm } from '@/components/episodes/EpisodeForm';
import { SeasonForm } from '@/components/seasons/SeasonForm';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { api, deleteAsset, searchAssets } from '@/lib/api';
import { Episode, Season, TvShow } from '@/types';
import { ArrowLeft, Calendar, ChevronDown, ChevronUp, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

export default function ShowDetailPage() {
    const params = useParams();
    const router = useRouter();
    const showKey = decodeURIComponent(params.key as string);

    const [show, setShow] = useState<TvShow | null>(null);
    const [seasons, setSeasons] = useState<Season[]>([]);
    const [episodesBySeason, setEpisodesBySeason] = useState<Record<string, Episode[]>>({});
    const [expandedSeason, setExpandedSeason] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // modais
    const [seasonModal, setSeasonModal] = useState(false);
    const [editingSeason, setEditingSeason] = useState<Season | null>(null);
    const [deletingSeason, setDeletingSeason] = useState<Season | null>(null);
    const [episodeModal, setEpisodeModal] = useState<string | null>(null); // seasonKey
    const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
    const [deletingEpisode, setDeletingEpisode] = useState<Episode | null>(null);

    const loadShow = useCallback(async () => {
        const { data } = await api.post('/api/query/readAsset', {
            key: { '@assetType': 'tvShows', '@key': showKey },
        });
        setShow(data);
    }, [showKey]);

    const loadSeasons = useCallback(async () => {
        const all = await searchAssets<Season>('seasons');
        const filtered = all.filter((s) => s.tvShow?.['@key'] === showKey);
        filtered.sort((a, b) => a.number - b.number);
        setSeasons(filtered);
    }, [showKey]);

    const loadEpisodes = useCallback(async (seasonKey: string) => {
        const all = await searchAssets<Episode>('episodes');
        const filtered = all.filter((e) => e.season?.['@key'] === seasonKey);
        filtered.sort((a, b) => a.episodeNumber - b.episodeNumber);
        setEpisodesBySeason((prev) => ({ ...prev, [seasonKey]: filtered }));
    }, []);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            await Promise.all([loadShow(), loadSeasons()]);
        } finally {
            setLoading(false);
        }
    }, [loadShow, loadSeasons]);

    useEffect(() => {
        load();
    }, [load]);

    async function toggleSeason(seasonKey: string) {
        if (expandedSeason === seasonKey) {
            setExpandedSeason(null);
            return;
        }
        setExpandedSeason(seasonKey);
        if (!episodesBySeason[seasonKey]) {
            await loadEpisodes(seasonKey);
        }
    }

    async function handleDeleteSeason() {
        if (!deletingSeason) return;
        await deleteAsset({ '@assetType': 'seasons', '@key': deletingSeason['@key'] });
        setDeletingSeason(null);
        loadSeasons();
    }

    async function handleDeleteEpisode() {
        if (!deletingEpisode) return;
        await deleteAsset({ '@assetType': 'episodes', '@key': deletingEpisode['@key'] });
        setDeletingEpisode(null);
        if (deletingEpisode.season?.['@key']) {
            loadEpisodes(deletingEpisode.season['@key']);
        }
    }

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="h-8 w-48 bg-zinc-800 rounded animate-pulse" />
                <div className="h-24 bg-zinc-800 rounded-xl animate-pulse" />
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-zinc-800 rounded-xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (!show) return <p className="text-zinc-400">Show não encontrado.</p>;

    return (
        <>
            {/* Breadcrumb */}
            <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-6 transition-colors">
                <ArrowLeft size={16} /> Voltar
            </button>

            {/* Show header */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white">{show.title}</h1>
                        <p className="text-zinc-400 mt-2 max-w-2xl">{show.description}</p>
                    </div>
                    <span className="text-sm bg-indigo-600/20 text-indigo-300 border border-indigo-600/30 px-3 py-1 rounded-full">{show.recommendedAge}+</span>
                </div>
            </div>

            {/* Seasons */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">
                    Temporadas <span className="text-zinc-500 font-normal text-base">({seasons.length})</span>
                </h2>
                <Button
                    onClick={() => {
                        setEditingSeason(null);
                        setSeasonModal(true);
                    }}>
                    <span className="flex items-center gap-2">
                        <Plus size={15} /> Nova Temporada
                    </span>
                </Button>
            </div>

            {seasons.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center">Nenhuma temporada cadastrada.</p>
            ) : (
                <div className="flex flex-col gap-3">
                    {seasons.map((season) => {
                        const sKey = season['@key']!;
                        const isOpen = expandedSeason === sKey;
                        const episodes = episodesBySeason[sKey] ?? [];

                        return (
                            <div key={sKey} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                                {/* Season header */}
                                <div className="flex items-center justify-between px-5 py-4">
                                    <button onClick={() => toggleSeason(sKey)} className="flex items-center gap-3 flex-1 text-left">
                                        <span className="text-white font-medium">Temporada {season.number}</span>
                                        <span className="text-xs text-zinc-500">{season.year}</span>
                                        {isOpen ? <ChevronUp size={16} className="text-zinc-400 ml-auto" /> : <ChevronDown size={16} className="text-zinc-400 ml-auto" />}
                                    </button>
                                    <div className="flex gap-1 ml-4">
                                        <button
                                            onClick={() => {
                                                setEditingSeason(season);
                                                setSeasonModal(true);
                                            }}
                                            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
                                            <Pencil size={14} />
                                        </button>
                                        <button onClick={() => setDeletingSeason(season)} className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Episodes */}
                                {isOpen && (
                                    <div className="border-t border-zinc-800 px-5 py-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-sm text-zinc-400">
                                                {episodes.length} episódio{episodes.length !== 1 ? 's' : ''}
                                            </span>
                                            <Button
                                                variant="secondary"
                                                onClick={() => {
                                                    setEditingEpisode(null);
                                                    setEpisodeModal(sKey);
                                                }}>
                                                <span className="flex items-center gap-1">
                                                    <Plus size={13} /> Episódio
                                                </span>
                                            </Button>
                                        </div>

                                        {episodes.length === 0 ? (
                                            <p className="text-zinc-600 text-sm text-center py-4">Nenhum episódio cadastrado.</p>
                                        ) : (
                                            <div className="flex flex-col gap-2">
                                                {episodes.map((ep) => (
                                                    <div key={ep['@key']} className="flex items-center justify-between bg-zinc-800/50 rounded-lg px-4 py-3 group">
                                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                                            <span className="text-xs text-zinc-500 w-6 shrink-0">E{ep.episodeNumber}</span>
                                                            <div className="min-w-0">
                                                                <p className="text-sm text-white font-medium truncate">{ep.title}</p>
                                                                <div className="flex items-center gap-3 mt-0.5">
                                                                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                                                                        <Calendar size={11} />
                                                                        {new Date(ep.releaseDate).toLocaleDateString('pt-BR')}
                                                                    </span>
                                                                    {ep.rating != null && (
                                                                        <span className="flex items-center gap-1 text-xs text-yellow-400">
                                                                            <Star size={11} fill="currentColor" />
                                                                            {ep.rating}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => {
                                                                    setEditingEpisode(ep);
                                                                    setEpisodeModal(sKey);
                                                                }}
                                                                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors">
                                                                <Pencil size={13} />
                                                            </button>
                                                            <button
                                                                onClick={() => setDeletingEpisode(ep)}
                                                                className="p-1.5 rounded text-zinc-400 hover:text-red-400 hover:bg-zinc-700 transition-colors">
                                                                <Trash2 size={13} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modais de Season */}
            {seasonModal && (
                <Modal title={editingSeason ? 'Editar Temporada' : 'Nova Temporada'} onClose={() => setSeasonModal(false)}>
                    <SeasonForm
                        showKey={showKey}
                        initial={editingSeason ?? undefined}
                        onSuccess={() => {
                            setSeasonModal(false);
                            loadSeasons();
                        }}
                        onCancel={() => setSeasonModal(false)}
                    />
                </Modal>
            )}

            {deletingSeason && (
                <Modal title="Confirmar exclusão" onClose={() => setDeletingSeason(null)}>
                    <p className="text-zinc-300 text-sm mb-6">
                        Excluir <strong className="text-white">Temporada {deletingSeason.number}</strong>? Todos os episódios serão removidos.
                    </p>
                    <div className="flex gap-2 justify-end">
                        <Button variant="ghost" onClick={() => setDeletingSeason(null)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" onClick={handleDeleteSeason}>
                            Excluir
                        </Button>
                    </div>
                </Modal>
            )}

            {/* Modais de Episode */}
            {episodeModal && (
                <Modal
                    title={editingEpisode ? 'Editar Episódio' : 'Novo Episódio'}
                    onClose={() => {
                        setEpisodeModal(null);
                        setEditingEpisode(null);
                    }}>
                    <EpisodeForm
                        seasonKey={episodeModal}
                        initial={editingEpisode ?? undefined}
                        onSuccess={() => {
                            loadEpisodes(episodeModal);
                            setEpisodeModal(null);
                            setEditingEpisode(null);
                        }}
                        onCancel={() => {
                            setEpisodeModal(null);
                            setEditingEpisode(null);
                        }}
                    />
                </Modal>
            )}

            {deletingEpisode && (
                <Modal title="Confirmar exclusão" onClose={() => setDeletingEpisode(null)}>
                    <p className="text-zinc-300 text-sm mb-6">
                        Excluir o episódio <strong className="text-white">{deletingEpisode.title}</strong>?
                    </p>
                    <div className="flex gap-2 justify-end">
                        <Button variant="ghost" onClick={() => setDeletingEpisode(null)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" onClick={handleDeleteEpisode}>
                            Excluir
                        </Button>
                    </div>
                </Modal>
            )}
        </>
    );
}
