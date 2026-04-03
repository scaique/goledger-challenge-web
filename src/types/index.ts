// TV Show — chave: title
export interface TvShow {
    '@assetType': 'tvShows';
    '@key'?: string;
    title: string;
    description: string;
    recommendedAge: number;
}

// Season — chave composta: number + tvShow
export interface Season {
    '@assetType': 'seasons';
    '@key'?: string;
    number: number;
    tvShow: { '@assetType': 'tvShows'; '@key': string };
    year: number;
}

// Episode — chave composta: season + episodeNumber
export interface Episode {
    '@assetType': 'episodes';
    '@key'?: string;
    season: { '@assetType': 'seasons'; '@key': string };
    episodeNumber: number;
    title: string;
    releaseDate: string; // ISO datetime
    description: string;
    rating?: number;
}

// Watchlist — chave: title
export interface Watchlist {
    '@assetType': 'watchlist';
    '@key'?: string;
    title: string;
    description?: string;
    tvShows?: { '@assetType': 'tvShows'; '@key': string }[];
}
