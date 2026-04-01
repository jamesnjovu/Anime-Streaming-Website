"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import AnimeCard from "@/components/AnimeCard";
import type { JikanAnime } from "@/lib/jikan";
import { Suspense } from "react";

const TYPES = ["", "tv", "movie", "ova", "special", "ona", "music"];
const STATUSES = ["", "airing", "complete", "upcoming"];
const TYPE_LABELS: Record<string, string> = {
  "": "All Types", tv: "TV", movie: "Movie", ova: "OVA",
  special: "Special", ona: "ONA", music: "Music",
};
const STATUS_LABELS: Record<string, string> = {
  "": "All Status", airing: "Airing", complete: "Complete", upcoming: "Upcoming",
};

function SearchContent() {
  const sp = useSearchParams();
  const router = useRouter();

  const [query, setQuery] = useState(sp.get("q") ?? "");
  const [type, setType] = useState(sp.get("type") ?? "");
  const [status, setStatus] = useState(sp.get("status") ?? "");
  const [results, setResults] = useState<JikanAnime[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(
    async (q: string, t: string, s: string, p: number) => {
      setLoading(true);
      setSearched(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (t) params.set("type", t);
        if (s) params.set("status", s);
        params.set("page", String(p));

        const res = await fetch(`/api/search?${params.toString()}`);
        const data = await res.json();
        setResults(data.data ?? []);
        setTotalPages((data.pagination as { last_visible_page: number })?.last_visible_page ?? 1);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Initial search from URL param
  useEffect(() => {
    const q = sp.get("q") ?? "";
    if (q) {
      setQuery(q);
      doSearch(q, type, status, 1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce
  useEffect(() => {
    if (!query && !type && !status) return;
    const t = setTimeout(() => {
      setPage(1);
      doSearch(query, type, status, 1);
      // Update URL
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (type) params.set("type", type);
      if (status) params.set("status", status);
      router.replace(`/search?${params.toString()}`, { scroll: false });
    }, 500);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, type, status]);

  const handlePageChange = (p: number) => {
    setPage(p);
    doSearch(query, type, status, p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="search-page">
      <div className="container">
        <div className="search-hero">
          <h1 className="search-hero__title">Search Anime</h1>

          {/* Search input */}
          <div className="search-input-wrap" style={{ marginBottom: 20 }}>
            <span className="search-input-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>
            <input
              id="search-page-input"
              className="search-input-large"
              type="search"
              placeholder="Search for any anime…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              autoComplete="off"
              aria-label="Search anime"
            />
          </div>

          {/* Filters */}
          <div className="filter-bar" role="group" aria-label="Filters">
            {TYPES.map((t) => (
              <button
                key={t || "all-type"}
                id={`filter-type-${t || "all"}`}
                className={`genre-tag ${type === t ? "active" : ""}`}
                onClick={() => setType(t)}
                aria-pressed={type === t}
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
            <div style={{ width: 1, background: "var(--border)", margin: "0 4px" }} />
            {STATUSES.map((s) => (
              <button
                key={s || "all-status"}
                id={`filter-status-${s || "all"}`}
                className={`genre-tag ${status === s ? "active" : ""}`}
                onClick={() => setStatus(s)}
                aria-pressed={status === s}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
            <div style={{ display: "inline-flex", gap: 8 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: "var(--accent-bright)",
                  animation: `bounce 0.8s ease ${i * 0.15}s infinite alternate`,
                }} />
              ))}
            </div>
            <style>{`@keyframes bounce { to { transform: translateY(-8px); opacity: 0.4; } }`}</style>
            <p style={{ marginTop: 16 }}>Searching…</p>
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="empty-state">
            <div className="empty-state__icon">🔍</div>
            <h2 className="empty-state__title">No results found</h2>
            <p className="empty-state__text">Try different keywords or adjust the filters.</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              Showing {results.length} results {query && `for "${query}"`}
            </p>
            <div className="anime-grid stagger">
              {results.map((anime) => (
                <AnimeCard key={anime.mal_id} anime={anime} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: "flex", gap: 8, marginTop: 40, justifyContent: "center" }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  id="search-prev-page"
                  style={{ padding: "8px 20px" }}
                >
                  ← Prev
                </button>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "0 16px",
                    color: "var(--text-secondary)",
                    fontSize: "0.9rem",
                  }}
                >
                  Page {page} of {totalPages}
                </span>
                <button
                  className="btn btn-ghost"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  id="search-next-page"
                  style={{ padding: "8px 20px" }}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}

        {!searched && !loading && (
          <div className="empty-state" style={{ paddingTop: 40 }}>
            <div className="empty-state__icon">✨</div>
            <h2 className="empty-state__title">Discover Anime</h2>
            <p className="empty-state__text">Type above to search through thousands of anime.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div style={{ paddingTop: 100, textAlign: "center", color: "var(--text-muted)" }}>Loading…</div>}>
      <SearchContent />
    </Suspense>
  );
}
