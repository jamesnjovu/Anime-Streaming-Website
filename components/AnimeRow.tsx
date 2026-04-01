import AnimeCard from "@/components/AnimeCard";
import type { JikanAnime } from "@/lib/jikan";
import Link from "next/link";

interface AnimeRowProps {
  title: string;
  animes: JikanAnime[];
  viewAllHref?: string;
}

export default function AnimeRow({ title, animes, viewAllHref }: AnimeRowProps) {
  return (
    <section className="section">
      <div className="container">
        <div className="section__header">
          <h2 className="section__title">{title}</h2>
          {viewAllHref && (
            <Link href={viewAllHref} className="section__link" id={`view-all-${title.toLowerCase().replace(/\s+/g, "-")}`}>
              View All
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          )}
        </div>
        <div className="anime-row stagger" role="list">
          {animes.map((anime) => (
            <AnimeCard key={anime.mal_id} anime={anime} />
          ))}
        </div>
      </div>
    </section>
  );
}
