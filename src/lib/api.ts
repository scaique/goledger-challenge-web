import axios from 'axios';

const user = process.env.NEXT_PUBLIC_API_USER!;
const pass = process.env.NEXT_PUBLIC_API_PASS!;
const token = Buffer.from(`${user}:${pass}`).toString('base64');

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${token}`,
    },
});

export async function searchAssets<T>(assetType: string): Promise<T[]> {
    const { data } = await api.post('/api/query/search', {
        query: { selector: { '@assetType': assetType } },
    });
    return data.result ?? [];
}

export async function createAsset<T>(payload: object): Promise<T> {
    const { data } = await api.post('/api/invoke/createAsset', {
        asset: [payload],
    });
    return data;
}

export async function updateAsset<T>(payload: object): Promise<T> {
    const { data } = await api.put('/api/invoke/updateAsset', {
        update: payload,
    });
    return data;
}

export async function deleteAsset(payload: object) {
    const { data } = await api.delete('/api/invoke/deleteAsset', {
        data: { key: payload },
    });
    return data;
}
