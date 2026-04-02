/**
 * Multi-source Anime Web Scraper
 *
 * Sources (tried in order):
 *   1. GogoAnime (gogoanime3.cc)  — primary, static HTML
 *   2. WCOstream (wcostream.tv)   — secondary, known URL patterns
 *   3. AnimeKai.to                — tertiary fallback
 *
 * FOR EDUCATIONAL PURPOSES ONLY.
 */

import axios from "axios";
import * as cheerio from "cheerio";

const GOGO_BASE = "https://gogoanimes.fi";
const WCO_BASE = "https://www.wcostream.tv";
const ANIKAI_BASE = "https://anikai.to";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const httpClient = axios.create({
  timeout: 12000,
  headers: {
    "User-Agent": USER_AGENT,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
  },
});

/* ──────────────────────────── Types ────────────────────── */
export type AudioType = "sub" | "dub";

export interface StreamSource {
  url: string;
  quality: string;
  type: "embed" | "m3u8" | "mp4";
  source: "gogoanime" | "wcostream" | "anikai";
}

/* ─────────────────────────── Helpers ───────────────────── */
function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeIframe(src: string): string {
  if (src.startsWith("//")) return `https:${src}`;
  if (src.startsWith("http")) return src;
  return `https:${src}`;
}

/* ═══════════════════ 1. GOGOANIME ═══════════════════════ */

export async function searchOnGogo(
  query: string
): Promise<{ id: string; title: string; hasDub: boolean }[]> {
  try {
    const [subRes, dubRes] = await Promise.allSettled([
      httpClient.get(`${GOGO_BASE}/search.html`, { params: { keyword: query } }),
      httpClient.get(`${GOGO_BASE}/search.html`, { params: { keyword: `${query} dub` } }),
    ]);

    const results = new Map<string, { id: string; title: string; hasDub: boolean }>();

    const parse = (html: string) => {
      const $ = cheerio.load(html);
      $(".last_episodes .items li").each((_, el) => {
        const a = $(el).find("p.name a");
        const href = a.attr("href") || "";
        const rawTitle = a.text().trim();
        if (!href || !rawTitle) return;

        const slug = href.replace("/category/", "").replace(/\/$/, "");
        const isDub = slug.endsWith("-dub");
        const baseSlug = isDub ? slug.slice(0, -4) : slug;
        const cleanTitle = rawTitle.replace(/\s*\(Dub\)/i, "").trim();

        if (results.has(baseSlug)) {
          if (isDub) results.get(baseSlug)!.hasDub = true;
        } else {
          results.set(baseSlug, { id: baseSlug, title: cleanTitle, hasDub: isDub });
        }
      });
    };

    if (subRes.status === "fulfilled") parse(subRes.value.data);
    if (dubRes.status === "fulfilled") parse(dubRes.value.data);

    return Array.from(results.values());
  } catch {
    return [];
  }
}

export async function getGogoStream(
  baseSlug: string,
  episode: number,
  audio: AudioType
): Promise<StreamSource | null> {
  const slug = audio === "dub" ? `${baseSlug}-dub` : baseSlug;
  const url = `${GOGO_BASE}/${slug}-episode-${episode}`;

  try {
    const res = await httpClient.get(url, { headers: { Referer: GOGO_BASE } });
    const $ = cheerio.load(res.data);

    const src =
      $(".play-video iframe").attr("src") ||
      $("div.anime_muti_link a.active").attr("data-video") ||
      $("li.vidcdn a").attr("data-video") ||
      $("iframe#player_iframe").attr("src") ||
      null;

    if (!src) return null;
    return { url: normalizeIframe(src), quality: "HD", type: "embed", source: "gogoanime" };
  } catch {
    return null;
  }
}

/* ════════════════════ 2. WCOSTREAM ══════════════════════ */

export async function getWcoStream(
  title: string,
  episode: number,
  audio: AudioType
): Promise<StreamSource | null> {
  const slug = titleToSlug(title);

  // WCOstream URL patterns:
  //   DUB:  /{slug}-episode-{n}
  //   SUB:  /{slug}-english-subbed-episode-{n}
  const epSlug =
    audio === "sub"
      ? `${slug}-english-subbed-episode-${episode}`
      : `${slug}-episode-${episode}`;

  const episodeUrl = `${WCO_BASE}/${epSlug}`;

  try {
    const res = await httpClient.get(episodeUrl, {
      headers: {
        Referer: WCO_BASE,
        Cookie: "wcostream_cf=1",
      },
      validateStatus: (s) => s < 500,
    });

    if (res.status === 404 || res.status === 403) return null;

    const $ = cheerio.load(res.data);

    const src =
      $("iframe#frameNewVideo, iframe.video-player, div#video-content iframe").attr("src") ||
      $("iframe[src*='embed']").first().attr("src") ||
      null;

    if (!src) return null;
    return { url: normalizeIframe(src), quality: "HD", type: "embed", source: "wcostream" };
  } catch {
    return null;
  }
}

/* ═══════════════════ 3. ANIKAI.TO ═══════════════════════ */

export async function getAnikaiStream(
  title: string,
  episode: number,
  audio: AudioType
): Promise<StreamSource | null> {
  const slug = titleToSlug(title);
  const watchUrl = `${ANIKAI_BASE}/watch/${slug}?ep=${episode}`;

  try {
    const res = await httpClient.get(watchUrl, {
      headers: { Referer: `${ANIKAI_BASE}/anime/${slug}` },
      validateStatus: (s) => s < 500,
    });

    if (res.status === 404 || res.status === 403) return null;

    const $ = cheerio.load(res.data);
    const src =
      $("iframe#player, iframe.player, div#player iframe").attr("src") ||
      $("iframe[src*='betaplayer'], iframe[src*='embed']").first().attr("src") ||
      null;

    if (!src) return null;
    return { url: normalizeIframe(src), quality: "HD", type: "embed", source: "anikai" };
  } catch {
    return null;
  }
}

/* ════════════════ UNIFIED RESOLVER ═════════════════════ */

async function findGogoSlug(title: string): Promise<string | null> {
  const results = await searchOnGogo(title);
  if (!results.length) return null;

  const titleLower = title.toLowerCase();
  const exact = results.find((r) => r.title.toLowerCase() === titleLower);
  if (exact) return exact.id;

  const partial = results.find(
    (r) =>
      r.title.toLowerCase().includes(titleLower) ||
      titleLower.includes(r.title.toLowerCase().split(" ")[0])
  );
  return partial?.id ?? results[0]?.id ?? null;
}

/**
 * Main resolver — tries all 3 sources in priority order.
 * Returns the first successful stream for the requested audio type.
 */
export async function resolveStream(
  title: string,
  episode: number,
  audio: AudioType
): Promise<{ source: StreamSource; slug: string; actualAudio: AudioType } | null> {

  // ── 1. GogoAnime ──────────────────────────────────────
  const gogoSlug = await findGogoSlug(title);
  if (gogoSlug) {
    const stream = await getGogoStream(gogoSlug, episode, audio);
    if (stream) return { source: stream, slug: gogoSlug, actualAudio: audio };

    // If dub not found on gogo, try sub as fallback
    if (audio === "dub") {
      const subStream = await getGogoStream(gogoSlug, episode, "sub");
      if (subStream) {
        console.warn(`[scraper] Dub unavailable on GogoAnime for "${title}", using sub`);
        return { source: subStream, slug: gogoSlug, actualAudio: "sub" };
      }
    }
  }

  // ── 2. WCOstream ──────────────────────────────────────
  const wcoStream = await getWcoStream(title, episode, audio);
  if (wcoStream) return { source: wcoStream, slug: titleToSlug(title), actualAudio: audio };

  // If dub not on WCO, try sub
  if (audio === "dub") {
    const wcoSub = await getWcoStream(title, episode, "sub");
    if (wcoSub) return { source: wcoSub, slug: titleToSlug(title), actualAudio: "sub" };
  }

  // ── 3. AnimeKai ───────────────────────────────────────
  const anikaiStream = await getAnikaiStream(title, episode, audio);
  if (anikaiStream) return { source: anikaiStream, slug: titleToSlug(title), actualAudio: audio };

  return null;
}
