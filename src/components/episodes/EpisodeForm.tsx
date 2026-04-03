'use client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { createAsset, updateAsset } from '@/lib/api';
import { Episode } from '@/types';
import { useState } from 'react';

interface Props {
    seasonKey: string;
    initial?: Episode;
    onSuccess: () => void;
    onCancel: () => void;
}

export function EpisodeForm({ seasonKey, initial, onSuccess, onCancel }: Props) {
    const [episodeNumber, setEpisodeNumber] = useState(initial?.episodeNumber?.toString() ?? '');
    const [title, setTitle] = useState(initial?.title ?? '');
    const [description, setDescription] = useState(initial?.description ?? '');
    const [releaseDate, setReleaseDate] = useState(initial?.releaseDate ? initial.releaseDate.split('T')[0] : '');
    const [rating, setRating] = useState(initial?.rating?.toString() ?? '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit() {
        if (!episodeNumber || !title || !description || !releaseDate) {
            setError('Preencha todos os campos obrigatórios.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const payload: any = {
                '@assetType': 'episodes',
                season: { '@assetType': 'seasons', '@key': seasonKey },
                episodeNumber: Number(episodeNumber),
                title,
                description,
                releaseDate: new Date(releaseDate).toISOString(),
            };
            if (rating) payload.rating = Number(rating);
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
            <Input label="Número do episódio" type="number" value={episodeNumber} onChange={(e) => setEpisodeNumber(e.target.value)} disabled={!!initial} placeholder="1" />
            <Input label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Pilot" />
            <Textarea label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Neste episódio..." />
            <Input label="Data de lançamento" type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} />
            <Input label="Rating (opcional, 0–10)" type="number" value={rating} onChange={(e) => setRating(e.target.value)} placeholder="8.5" min={0} max={10} step={0.1} />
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
