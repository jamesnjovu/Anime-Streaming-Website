import type { Metadata } from "next";
import Link from "next/link";
import VideoPlayer from "@/components/VideoPlayer";

interface PageProps {
  params: Promise<{ id: string; ep: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id, ep } = await params;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/anime/${id}`, { cache: "force-cache" });
    const data = await res.json();
    const anime = data.anime;
    if (!anime) return { title: `Episode ${ep}` };
    const title = anime.title_english || anime.title;
    return {
      title: `${title} — Episode ${ep}`,
      description: `Watch ${title} Episode ${ep} on AniStream`,
    };
  } catch {
    return { title: `Episode ${ep}` };
  }
}

export default async function WatchPage({ params }: PageProps) {
  const { id, ep } = await params;
  const epNumber = Number(ep);

  let anime = null;
  let episodes: { mal_id: number; title: string | null }[] = [];

  try {
    const [detailRes, epRes] = await Promise.allSettled([
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/anime/${id}`, { cache: "force-cache" }),
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/anime/${id}/episodes`, { cache: "force-cache" }),
    ]);

    if (detailRes.status === "fulfilled" && detailRes.value.ok) {
      const d = await detailRes.value.json();
      anime = d.anime;
    }
    if (epRes.status === "fulfilled" && epRes.value.ok) {
      const d = await epRes.value.json();
      episodes = d.data ?? [];
    }
  } catch {
    // handled below
  }

  const title = anime ? (anime.title_english || anime.title) : "Unknown Anime";
  const currentEpIdx = episodes.findIndex((e) => e.mal_id === epNumber);
  const prevEp = currentEpIdx > 0 ? episodes[currentEpIdx - 1]?.mal_id : null;
  const nextEp = currentEpIdx >= 0 && currentEpIdx < episodes.length - 1
    ? episodes[currentEpIdx + 1]?.mal_id
    : null;

  return (
    <div className="watch-page">
      {/* Player area */}
      <div className="watch-player-wrap" style={{ position: "relative" }}>
        <VideoPlayer title={title} episode={epNumber} animeId={Number(id)} />
      </div>

      {/* Info below player */}
      <div className="watch-info">
        {anime && (
          <Link
            href={`/anime/${id}`}
            id="watch-back-to-detail"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--text-muted)",
              fontSize: "0.82rem",
              marginBottom: 12,
              transition: "var(--transition)",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to {title}
          </Link>
        )}
        <h1 className="watch-info__title">{title}</h1>
        <p className="watch-info__ep">Episode {epNumber}</p>

        {/* Prev / Next controls */}
        <div style={{ display: "flex", gap: 12 }}>
          {prevEp && (
            <Link
              href={`/watch/${id}/${prevEp}`}
              className="btn btn-ghost"
              id="watch-prev-ep"
              style={{ padding: "10px 20px" }}
            >
              ← Episode {prevEp}
            </Link>
          )}
          {nextEp && (
            <Link
              href={`/watch/${id}/${nextEp}`}
              className="btn btn-primary"
              id="watch-next-ep"
              style={{ padding: "10px 20px" }}
            >
              Episode {nextEp} →
            </Link>
          )}
        </div>
      </div>

      {/* Sidebar episode list */}
      <aside className="watch-sidebar" aria-label="Episode list">
        <div className="watch-sidebar__header">
          Episodes
          {anime?.episodes && (
            <span style={{ color: "var(--text-muted)", fontSize: "0.8rem", fontWeight: 400 }}>
              {" "}({anime.episodes} total)
            </span>
          )}
        </div>
        <div className="watch-sidebar__episodes">
          {episodes.length === 0 && (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", padding: "12px 0" }}>
              No episodes found.
            </p>
          )}
          {episodes.map((ep) => (
            <Link
              key={ep.mal_id}
              href={`/watch/${id}/${ep.mal_id}`}
              id={`sidebar-ep-${ep.mal_id}`}
              className={`watch-ep-item ${ep.mal_id === epNumber ? "active" : ""}`}
            >
              <span className="watch-ep-num">{ep.mal_id}</span>
              <span className="watch-ep-title">{ep.title || `Episode ${ep.mal_id}`}</span>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
