/**
 * Stream URL API Route
 * Scrapes GogoAnime server-side to return an embed URL for a given
 * anime title + episode number. FOR EDUCATIONAL PURPOSES ONLY.
 */

import { findGogoSlug, getEpisodeStreamUrl } from "@/lib/scraper";
import { type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const title = sp.get("title");
    const episode = Number(sp.get("episode") ?? 1);

    if (!title) {
      return Response.json({ error: "title parameter required" }, { status: 400 });
    }

    // Step 1: find the GogoAnime slug for this title
    const slug = await findGogoSlug(title, episode);

    if (!slug) {
      return Response.json(
        { error: "Anime not found on streaming source", title },
        { status: 404 }
      );
    }

    // Step 2: get the stream embed URL for the episode
    const source = await getEpisodeStreamUrl(slug, episode);

    if (!source) {
      return Response.json(
        { error: "Episode stream not available", slug, episode },
        { status: 404 }
      );
    }

    return Response.json({ slug, episode, source });
  } catch (err) {
    console.error("[api/stream]", err);
    return Response.json({ error: "Stream fetch failed" }, { status: 500 });
  }
}
