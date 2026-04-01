/**
 * GogoAnime Web Scraper
 * Uses Cheerio (server-side only) to search for anime and extract stream embed URLs.
 * FOR EDUCATIONAL PURPOSES ONLY.
 */

import axios from "axios";
import * as cheerio from "cheerio";

const GOGO_BASE = "https://gogoanime3.cc";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const httpClient = axios.create({
  timeout: 15000,
  headers: {
    "User-Agent": USER_AGENT,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Referer": GOGO_BASE,
  },
});

/* ──────────────────────────── Types ────────────────────── */
export interface StreamSource {
  url: string;
  quality: string;
  type: "embed" | "m3u8" | "mp4";
}

export interface ScrapedAnime {
  id: string; // slug like "naruto-dub"
  title: string;
  image: string;
  url: string;
}

/* ─────────────────────── Search on GogoAnime ───────────── */
export async function searchOnGogo(query: string): Promise<ScrapedAnime[]> {
  try {
    const res = await httpClient.get(`${GOGO_BASE}/search.html`, {
      params: { keyword: query },
    });

    const $ = cheerio.load(res.data);
    const results: ScrapedAnime[] = [];

    $(".last_episodes .items li").each((_, el) => {
      const a = $(el).find("p.name a");
      const img = $(el).find("img").attr("src") || "";
      const href = a.attr("href") || "";
      const title = a.text().trim();

      if (href && title) {
        const slug = href.replace("/category/", "").replace(/\/$/, "");
        results.push({
          id: slug,
          title,
          image: img,
          url: `${GOGO_BASE}/category/${slug}`,
        });
      }
    });

    return results;
  } catch (err) {
    console.error("[scraper] searchOnGogo error:", err);
    return [];
  }
}

/* ────────────────── Get episode stream URL ─────────────── */
export async function getEpisodeStreamUrl(
  animeSlug: string,
  episodeNumber: number
): Promise<StreamSource | null> {
  try {
    const episodeSlug = `${animeSlug}-episode-${episodeNumber}`;
    const episodeUrl = `${GOGO_BASE}/${episodeSlug}`;

    const res = await httpClient.get(episodeUrl);
    const $ = cheerio.load(res.data);

    // GogoAnime embed is inside a div.play-video iframe
    const iframeSrc =
      $(".play-video iframe").attr("src") ||
      $("div.anime_muti_link a.active").attr("data-video") ||
      $("li.vidcdn a").attr("data-video") ||
      $("iframe#player_iframe").attr("src") ||
      null;

    if (!iframeSrc) {
      console.warn(`[scraper] No embed found for ${episodeSlug}`);
      return null;
    }

    // Ensure absolute URL
    const embedUrl = iframeSrc.startsWith("//")
      ? `https:${iframeSrc}`
      : iframeSrc.startsWith("http")
      ? iframeSrc
      : `https:${iframeSrc}`;

    return {
      url: embedUrl,
      quality: "auto",
      type: "embed",
    };
  } catch (err) {
    console.error(`[scraper] getEpisodeStreamUrl error for ${animeSlug} ep${episodeNumber}:`, err);
    return null;
  }
}

/* ─────────────── Match anime title → GogoAnime slug ────── */
export async function findGogoSlug(
  title: string,
  episodeNumber: number = 1
): Promise<string | null> {
  const results = await searchOnGogo(title);

  if (results.length === 0) return null;

  // Try to find the best match (simple contains check, prefer sub version)
  const titleLower = title.toLowerCase();

  const exact = results.find(
    (r) => r.title.toLowerCase() === titleLower
  );
  if (exact) return exact.id;

  const sub = results.find(
    (r) =>
      r.title.toLowerCase().includes(titleLower) &&
      !r.title.toLowerCase().includes("dub")
  );
  if (sub) return sub.id;

  // Fallback: return first result
  return results[0]?.id ?? null;
}
