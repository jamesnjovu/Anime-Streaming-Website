import Link from "next/link";
import Image from "next/image";
import type { JikanAnime } from "@/lib/jikan";

interface AnimeCardProps {
  anime: JikanAnime;
  className?: string;
}

export default function AnimeCard({ anime, className = "" }: AnimeCardProps) {
  const imageUrl =
    anime.images?.webp?.large_image_url ||
    anime.images?.jpg?.large_image_url ||
    anime.images?.jpg?.image_url ||
    "/placeholder.svg";

  const score = anime.score ? anime.score.toFixed(1) : null;
  const eps = anime.episodes ? `${anime.episodes} eps` : "? eps";
  const type = anime.type ?? "TV";
  const title = anime.title_english || anime.title;

  return (
    <Link
      href={`/anime/${anime.mal_id}`}
      className={`anime-card ${className}`}
      id={`anime-card-${anime.mal_id}`}
      aria-label={`View ${title}`}
      title={title}
    >
      <div className="anime-card__image-wrap">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="anime-card__image"
          sizes="(max-width: 768px) 155px, 180px"
          unoptimized
        />
        <div className="anime-card__overlay" />
        <div className="anime-card__play" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <polygon points="5,3 19,12 5,21" />
          </svg>
        </div>
        {score && (
          <div className="anime-card__score" aria-label={`Score: ${score}`}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
            </svg>
            {score}
          </div>
        )}
        <div className="anime-card__type">{type}</div>
      </div>
      <div className="anime-card__body">
        <p className="anime-card__title">{title}</p>
        <div className="anime-card__sub">
          <span>{eps}</span>
          {anime.status === "Currently Airing" && (
            <span style={{ color: "var(--accent-bright)", fontWeight: 600 }}>• Airing</span>
          )}
        </div>
      </div>
    </Link>
  );
}
