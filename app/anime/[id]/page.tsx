import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import EpisodeList from "@/components/EpisodeList";
import AnimeCard from "@/components/AnimeCard";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/anime/${id}`);
    const data = await res.json();
    const anime = data.anime;
    if (!anime) return { title: "Anime Detail" };
    const title = anime.title_english || anime.title;
    return {
      title: title,
      description: anime.synopsis?.slice(0, 160) ?? `Watch ${title} on AniStream`,
      openGraph: {
        title,
        images: [anime.images?.jpg?.large_image_url],
      },
    };
  } catch {
    return { title: "Anime Detail" };
  }
}

export default async function AnimeDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { page: pageStr } = await searchParams;
  const epPage = Number(pageStr ?? 1);

  let anime = null;
  let characters: unknown[] = [];
  let recommendations: { entry: { mal_id: number; title: string; title_english: string | null; images: { jpg: { large_image_url: string } }; score: number | null; type: string; episodes: number | null; status: string; airing: boolean }; votes: number }[] = [];
  let episodes: { mal_id: number; title: string | null; aired: string | null; score: number | null; filler: boolean; recap: boolean }[] = [];
  let totalEpPages = 1;

  try {
    const [detailRes, epRes] = await Promise.allSettled([
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/anime/${id}`, { cache: "force-cache" }),
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/anime/${id}/episodes?page=${epPage}`, { cache: "force-cache" }),
    ]);

    if (detailRes.status === "fulfilled" && detailRes.value.ok) {
      const d = await detailRes.value.json();
      anime = d.anime;
      characters = d.characters;
      recommendations = d.recommendations;
    }

    if (epRes.status === "fulfilled" && epRes.value.ok) {
      const d = await epRes.value.json();
      episodes = d.data ?? [];
      totalEpPages = d.pagination?.last_visible_page ?? 1;
    }
  } catch {
    // handled below
  }

  if (!anime) {
    return (
      <div className="empty-state" style={{ paddingTop: 120 }}>
        <div className="empty-state__icon">😔</div>
        <h1 className="empty-state__title">Anime Not Found</h1>
        <p className="empty-state__text">We couldn&apos;t load this anime. Please try again.</p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 24 }}>Go Home</Link>
      </div>
    );
  }

  const title = anime.title_english || anime.title;
  const imageUrl = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url;
  const banner = anime.trailer?.images?.maximum_image_url || imageUrl;
  const score = anime.score ? anime.score.toFixed(1) : null;

  return (
    <div className="detail-page">
      {/* Banner */}
      <div className="detail-banner">
        {banner && (
          <div
            className="detail-banner__bg"
            style={{ backgroundImage: `url(${banner})` }}
            aria-hidden="true"
          />
        )}
        <div className="detail-banner__overlay" aria-hidden="true" />
      </div>

      {/* Content */}
      <div className="detail-content">
        <div className="detail-layout">
          {/* Poster */}
          <div>
            <div className="detail-poster">
              {imageUrl && (
                <Image src={imageUrl} alt={title} width={220} height={330} unoptimized />
              )}
            </div>
            {/* Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
              <Link
                href={`/watch/${anime.mal_id}/1`}
                className="btn btn-primary"
                id="detail-watch-btn"
                style={{ justifyContent: "center" }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
                Watch Now
              </Link>
              <a
                href={`https://myanimelist.net/anime/${anime.mal_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                id="detail-mal-btn"
                style={{ justifyContent: "center" }}
              >
                MAL Page ↗
              </a>
            </div>

            {/* Stats box */}
            <div className="glass-card" style={{ padding: 16, marginTop: 16 }}>
              <dl style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { label: "Score", value: score ? `⭐ ${score}` : "N/A" },
                  { label: "Ranked", value: anime.rank ? `#${anime.rank}` : "N/A" },
                  { label: "Episodes", value: anime.episodes ?? "?" },
                  { label: "Status", value: anime.status ?? "?" },
                  { label: "Season", value: anime.season && anime.year ? `${anime.season} ${anime.year}` : "N/A" },
                  { label: "Studios", value: anime.studios?.map((s: { name: string }) => s.name).join(", ") || "N/A" },
                  { label: "Rating", value: anime.rating ?? "N/A" },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <dt style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{label}</dt>
                    <dd style={{ color: "var(--text-primary)", fontSize: "0.82rem", fontWeight: 500, textAlign: "right", textTransform: "capitalize" }}>
                      {value as string}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Info */}
          <div>
            <h1 className="detail-info__title">{title}</h1>
            {anime.title_japanese && (
              <p className="detail-info__alt">{anime.title_japanese}</p>
            )}

            <div className="detail-info__meta">
              {score && (
                <span className="score-badge" aria-label={`Score ${score}`}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                  {score}
                </span>
              )}
              {anime.type && <span className="meta-pill">{anime.type}</span>}
              {anime.status && <span className="meta-pill">{anime.status}</span>}
              {anime.duration && <span className="meta-pill">{anime.duration}</span>}
            </div>

            {/* Genres */}
            {anime.genres?.length > 0 && (
              <div className="detail-info__genres">
                {anime.genres.map((g: { mal_id: number; name: string }) => (
                  <span key={g.mal_id} className="genre-tag">
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            {/* Synopsis */}
            {anime.synopsis && (
              <p className="detail-info__synopsis">
                {anime.synopsis.replace(/\[Written by MAL Rewrite\]/g, "").trim()}
              </p>
            )}

            {/* Episodes */}
            <div className="detail-tabs" role="tablist">
              <button className="detail-tab active" role="tab" id="tab-episodes">
                Episodes {anime.episodes ? `(${anime.episodes})` : ""}
              </button>
            </div>

            <EpisodeList
              animeId={anime.mal_id}
              episodes={episodes}
              totalPages={totalEpPages}
              currentPage={epPage}
            />

            {/* Characters */}
            {characters.length > 0 && (
              <div style={{ marginTop: 40 }}>
                <h2 className="section__title" style={{ marginBottom: 16 }}>Characters</h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                    gap: 12,
                  }}
                >
                  {(characters as { character: { mal_id: number; name: string; images: { jpg: { image_url: string } } }; role: string; voice_actors: { person: { name: string }; language: string }[] }[]).map(({ character, role, voice_actors }) => {
                    const va = voice_actors.find((v) => v.language === "Japanese");
                    return (
                      <div
                        key={character.mal_id}
                        className="glass-card"
                        style={{ padding: 12, display: "flex", gap: 10, alignItems: "center" }}
                      >
                        <Image
                          src={character.images?.jpg?.image_url || ""}
                          alt={character.name}
                          width={44}
                          height={44}
                          style={{ borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                          unoptimized
                        />
                        <div style={{ overflow: "hidden" }}>
                          <p
                            style={{
                              fontSize: "0.82rem",
                              fontWeight: 600,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {character.name}
                          </p>
                          <p style={{ fontSize: "0.75rem", color: "var(--accent-bright)" }}>{role}</p>
                          {va && (
                            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                              VA: {va.person.name}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div style={{ marginTop: 40 }}>
                <h2 className="section__title" style={{ marginBottom: 16 }}>You May Also Like</h2>
                <div className="anime-row">
                  {recommendations.map(({ entry }) => (
                    <AnimeCard
                      key={entry.mal_id}
                      anime={entry as Parameters<typeof AnimeCard>[0]["anime"]}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
