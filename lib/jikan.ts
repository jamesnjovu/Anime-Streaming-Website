/**
 * Jikan v4 API Client
 * https://api.jikan.moe/v4
 * Free, no API key required. Wraps MyAnimeList data.
 */

const BASE = "https://api.jikan.moe/v4";

// Simple in-memory cache
const cache = new Map<string, { data: unknown; expires: number }>();

async function jikanFetch<T>(path: string, ttlMs = 10 * 60 * 1000): Promise<T> {
  const key = path;
  const now = Date.now();

  const cached = cache.get(key);
  if (cached && cached.expires > now) {
    return cached.data as T;
  }

  // Respect Jikan rate limit: 3 req/sec
  await new Promise((r) => setTimeout(r, 350));

  const res = await fetch(`${BASE}${path}`, {
    next: { revalidate: 600 },
    headers: { "Accept": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Jikan API error ${res.status}: ${path}`);
  }

  const json = await res.json();
  cache.set(key, { data: json, expires: now + ttlMs });
  return json as T;
}

/* ────────────────────────────── Types ─────────────────── */

export interface JikanAnime {
  mal_id: number;
  url: string;
  images: {
    jpg: { image_url: string; large_image_url: string };
    webp: { image_url: string; large_image_url: string };
  };
  trailer: { url: string; embed_url: string; images: { maximum_image_url: string } };
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string;
  source: string;
  episodes: number | null;
  status: string;
  airing: boolean;
  aired: { from: string; to: string; string: string };
  duration: string;
  rating: string;
  score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  synopsis: string | null;
  season: string | null;
  year: number | null;
  studios: { mal_id: number; name: string }[];
  genres: { mal_id: number; name: string }[];
  themes: { mal_id: number; name: string }[];
  relations: { relation: string; entry: { mal_id: number; name: string; type: string }[] }[];
}

export interface JikanEpisode {
  mal_id: number;
  title: string | null;
  title_japanese: string | null;
  aired: string | null;
  score: number | null;
  filler: boolean;
  recap: boolean;
}

export interface JikanCharacter {
  character: {
    mal_id: number;
    name: string;
    images: { jpg: { image_url: string } };
  };
  role: string;
  voice_actors: { person: { name: string; images: { jpg: { image_url: string } } }; language: string }[];
}

/* ─────────────────────────── API calls ─────────────────── */

export async function getTopAiring(page = 1) {
  return jikanFetch<{ data: JikanAnime[]; pagination: unknown }>(
    `/top/anime?filter=airing&page=${page}&limit=24`
  );
}

export async function getTopPopular(page = 1) {
  return jikanFetch<{ data: JikanAnime[]; pagination: unknown }>(
    `/top/anime?filter=bypopularity&page=${page}&limit=24`
  );
}

export async function getTopUpcoming() {
  return jikanFetch<{ data: JikanAnime[]; pagination: unknown }>(
    `/top/anime?filter=upcoming&limit=20`
  );
}

export async function getCurrentSeason() {
  return jikanFetch<{ data: JikanAnime[]; pagination: unknown }>(
    `/seasons/now?limit=24`
  );
}

export async function getAnimeById(id: number) {
  return jikanFetch<{ data: JikanAnime }>(`/anime/${id}/full`);
}

export async function getAnimeEpisodes(id: number, page = 1) {
  return jikanFetch<{ data: JikanEpisode[]; pagination: { last_visible_page: number } }>(
    `/anime/${id}/episodes?page=${page}`
  );
}

export async function getAnimeCharacters(id: number) {
  return jikanFetch<{ data: JikanCharacter[] }>(`/anime/${id}/characters`);
}

export async function getAnimeRecommendations(id: number) {
  return jikanFetch<{ data: { entry: JikanAnime; votes: number }[] }>(
    `/anime/${id}/recommendations`
  );
}

export async function searchAnime(query: string, page = 1) {
  return jikanFetch<{ data: JikanAnime[]; pagination: unknown }>(
    `/anime?q=${encodeURIComponent(query)}&page=${page}&limit=24&sfw=false`
  );
}

export async function searchAnimeWithFilters(params: {
  q?: string;
  type?: string;
  status?: string;
  genres?: string;
  page?: number;
}) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.type) search.set("type", params.type);
  if (params.status) search.set("status", params.status);
  if (params.genres) search.set("genres", params.genres);
  search.set("page", String(params.page ?? 1));
  search.set("limit", "24");
  search.set("order_by", "score");
  search.set("sort", "desc");

  return jikanFetch<{ data: JikanAnime[]; pagination: { last_visible_page: number } }>(
    `/anime?${search.toString()}`
  );
}
