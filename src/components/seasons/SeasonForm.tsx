'use client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createAsset, updateAsset } from '@/lib/api';
import { Season } from '@/types';
import { useState } from 'react';

interface Props {
    showKey: string;
    initial?: Season;
    onSuccess: () => void;
    onCancel: () => void;
}

export function SeasonForm({ showKey, initial, onSuccess, onCancel }: Props) {
    const [number, setNumber] = useState(initial?.number?.toString() ?? '');
    const [year, setYear] = useState(initial?.year?.toString() ?? '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit() {
        if (!number || !year) {
            setError('Preencha todos os campos.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const payload = {
                '@assetType': 'seasons',
                number: Number(number),
                tvShow: { '@assetType': 'tvShows', '@key': showKey },
                year: Number(year),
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
            <Input label="Número da temporada" type="number" value={number} onChange={(e) => setNumber(e.target.value)} disabled={!!initial} placeholder="1" />
            <Input label="Ano de lançamento" type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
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
