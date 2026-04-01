import { searchAnimeWithFilters } from "@/lib/jikan";
import { type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q") ?? "";
    const type = sp.get("type") ?? undefined;
    const status = sp.get("status") ?? undefined;
    const genres = sp.get("genres") ?? undefined;
    const page = Number(sp.get("page") ?? 1);

    const result = await searchAnimeWithFilters({ q, type, status, genres, page });
    return Response.json(result);
  } catch (err) {
    console.error("[api/search]", err);
    return Response.json({ error: "Search failed" }, { status: 500 });
  }
}
