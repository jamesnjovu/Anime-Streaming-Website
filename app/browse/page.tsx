import type { Metadata } from "next";
import { getTopAiring, getTopPopular, getTopUpcoming } from "@/lib/jikan";
import AnimeCard from "@/components/AnimeCard";
import Link from "next/link";
import { Suspense } from "react";

interface PageProps {
  searchParams: Promise<{ type?: string; page?: string }>;
}

const TYPE_LABELS: Record<string, string> = {
  airing: "Currently Airing",
  popular: "All-Time Popular",
  upcoming: "Coming Soon",
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { type = "airing" } = await searchParams;
  const label = TYPE_LABELS[type] ?? "Browse";
  return { title: `${label} Anime` };
}

async function BrowseContent({ type, page }: { type: string; page: number }) {
  let animes = [];
  try {
    let res;
    if (type === "popular") res = await getTopPopular(page);
    else if (type === "upcoming") res = await getTopUpcoming();
    else res = await getTopAiring(page);
    animes = res.data;
  } catch {
    // handled below
  }

  if (!animes.length) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">😅</div>
        <p className="empty-state__text">Could not load anime. Try again later.</p>
      </div>
    );
  }

  return (
    <div className="anime-grid stagger">
      {animes.map((anime) => (
        <AnimeCard key={anime.mal_id} anime={anime} />
      ))}
    </div>
  );
}

export default async function BrowsePage({ searchParams }: PageProps) {
  const { type = "airing", page: pageStr = "1" } = await searchParams;
  const page = Number(pageStr);
  const label = TYPE_LABELS[type] ?? "Browse";

  return (
    <div style={{ paddingTop: 100, minHeight: "100vh" }}>
      <div className="container">
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24, color: "var(--text-muted)", fontSize: "0.85rem" }}>
          <Link href="/" style={{ color: "var(--text-muted)", transition: "var(--transition)" }}>Home</Link>
          <span>/</span>
          <span style={{ color: "var(--text-primary)" }}>{label}</span>
        </div>

        {/* Category tabs */}
        <div className="detail-tabs" style={{ marginBottom: 32 }} role="tablist">
          {Object.entries(TYPE_LABELS).map(([key, lbl]) => (
            <Link
              key={key}
              href={`/browse?type=${key}`}
              id={`browse-tab-${key}`}
              className={`detail-tab ${type === key ? "active" : ""}`}
              role="tab"
              aria-selected={type === key}
            >
              {lbl}
            </Link>
          ))}
        </div>

        <h1 className="search-hero__title" style={{ marginBottom: 24 }}>{label}</h1>

        <Suspense fallback={
          <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>Loading…</div>
        }>
          <BrowseContent type={type} page={page} />
        </Suspense>

        {/* Pagination */}
        <div style={{ display: "flex", gap: 10, marginTop: 40, justifyContent: "center" }}>
          {page > 1 && (
            <Link href={`/browse?type=${type}&page=${page - 1}`} className="btn btn-ghost" id="browse-prev" style={{ padding: "10px 24px" }}>
              ← Previous
            </Link>
          )}
          <Link href={`/browse?type=${type}&page=${page + 1}`} className="btn btn-ghost" id="browse-next" style={{ padding: "10px 24px" }}>
            Next →
          </Link>
        </div>
      </div>
    </div>
  );
}
