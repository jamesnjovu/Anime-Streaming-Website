import { getTopAiring, getCurrentSeason, getTopUpcoming } from "@/lib/jikan";
import { type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const type = request.nextUrl.searchParams.get("type") ?? "airing";

    let result;
    if (type === "season") {
      result = await getCurrentSeason();
    } else if (type === "upcoming") {
      result = await getTopUpcoming();
    } else {
      result = await getTopAiring();
    }

    return Response.json(result);
  } catch (err) {
    console.error("[api/anime/top]", err);
    return Response.json({ error: "Failed to fetch top anime" }, { status: 500 });
  }
}
