import { resolveStream, type AudioType } from "@/lib/scraper";
import { type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const title = sp.get("title");
    const episode = Number(sp.get("episode") ?? 1);
    const audioParam = sp.get("audio") ?? "sub";
    const audio: AudioType = audioParam === "dub" ? "dub" : "sub";

    if (!title) {
      return Response.json({ error: "title parameter required" }, { status: 400 });
    }

    const result = await resolveStream(title, episode, audio);

    if (!result) {
      return Response.json(
        {
          error: "Episode not available on any source",
          title,
          episode,
          audio,
          suggestion:
            audio === "dub"
              ? "Dub may not be available for this anime. Try switching to Sub."
              : "This episode may not be available yet.",
        },
        { status: 404 }
      );
    }

    return Response.json({
      slug: result.slug,
      episode,
      audio: result.actualAudio,
      requestedAudio: audio,
      source: result.source,
    });
  } catch (err) {
    console.error("[api/stream]", err);
    return Response.json({ error: "Stream fetch failed" }, { status: 500 });
  }
}
