'use client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { createAsset, updateAsset } from '@/lib/api';
import { TvShow } from '@/types';
import { useState } from 'react';

interface Props {
    initial?: TvShow;
    onSuccess: () => void;
    onCancel: () => void;
}

export function ShowForm({ initial, onSuccess, onCancel }: Props) {
    const [title, setTitle] = useState(initial?.title ?? '');
    const [description, setDescription] = useState(initial?.description ?? '');
    const [recommendedAge, setRecommendedAge] = useState(initial?.recommendedAge?.toString() ?? '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit() {
        if (!title || !description || !recommendedAge) {
            setError('Preencha todos os campos.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const payload = {
                '@assetType': 'tvShows',
                title,
                description,
                recommendedAge: Number(recommendedAge),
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
            <Input
                label="Título"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!!initial} // título é chave, não pode editar
                placeholder="Breaking Bad"
            />
            <Textarea label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Um professor de química..." />
            <Input label="Idade recomendada" type="number" value={recommendedAge} onChange={(e) => setRecommendedAge(e.target.value)} placeholder="16" />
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
