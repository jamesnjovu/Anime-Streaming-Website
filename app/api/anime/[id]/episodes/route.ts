import { getAnimeEpisodes } from "@/lib/jikan";
import { type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const animeId = Number(id);
    const page = Number(request.nextUrl.searchParams.get("page") ?? 1);

    if (isNaN(animeId)) {
      return Response.json({ error: "Invalid anime ID" }, { status: 400 });
    }

    const result = await getAnimeEpisodes(animeId, page);
    return Response.json(result);
  } catch (err) {
    console.error("[api/anime/[id]/episodes]", err);
    return Response.json({ error: "Failed to fetch episodes" }, { status: 500 });
  }
}
