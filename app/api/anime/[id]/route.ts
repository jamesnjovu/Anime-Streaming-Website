import { getAnimeById, getAnimeCharacters, getAnimeRecommendations } from "@/lib/jikan";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const animeId = Number(id);

    if (isNaN(animeId)) {
      return Response.json({ error: "Invalid anime ID" }, { status: 400 });
    }

    const [detail, characters, recommendations] = await Promise.allSettled([
      getAnimeById(animeId),
      getAnimeCharacters(animeId),
      getAnimeRecommendations(animeId),
    ]);

    return Response.json({
      anime: detail.status === "fulfilled" ? detail.value.data : null,
      characters:
        characters.status === "fulfilled" ? characters.value.data.slice(0, 12) : [],
      recommendations:
        recommendations.status === "fulfilled"
          ? recommendations.value.data.slice(0, 12)
          : [],
    });
  } catch (err) {
    console.error("[api/anime/[id]]", err);
    return Response.json({ error: "Failed to fetch anime detail" }, { status: 500 });
  }
}
