"use client";

import { useState } from "react";
import Link from "next/link";
import type { JikanEpisode } from "@/lib/jikan";

interface EpisodeListProps {
  animeId: number;
  episodes: JikanEpisode[];
  totalPages: number;
  currentPage: number;
  activeEpisode?: number;
}

export default function EpisodeList({
  animeId,
  episodes,
  totalPages,
  currentPage,
  activeEpisode,
}: EpisodeListProps) {
  const [view, setView] = useState<"grid" | "list">("grid");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
          {episodes.length} episodes on this page
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          <button
            className={`btn btn-ghost ${view === "grid" ? "active" : ""}`}
            onClick={() => setView("grid")}
            id="ep-view-grid"
            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
          >
            Grid
          </button>
          <button
            className={`btn btn-ghost ${view === "list" ? "active" : ""}`}
            onClick={() => setView("list")}
            id="ep-view-list"
            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
          >
            List
          </button>
        </div>
      </div>

      {view === "grid" ? (
        <div className="episode-grid">
          {episodes.map((ep) => {
            const epNum = ep.mal_id;
            return (
              <Link
                key={ep.mal_id}
                href={`/watch/${animeId}/${epNum}`}
                id={`ep-btn-${epNum}`}
                className={`episode-btn ${activeEpisode === epNum ? "active" : ""}`}
                title={ep.title || `Episode ${epNum}`}
              >
                {epNum}
              </Link>
            );
          })}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {episodes.map((ep) => {
            const epNum = ep.mal_id;
            return (
              <Link
                key={ep.mal_id}
                href={`/watch/${animeId}/${epNum}`}
                id={`ep-list-${epNum}`}
                className={`watch-ep-item ${activeEpisode === epNum ? "active" : ""}`}
              >
                <span className="watch-ep-num">Ep {epNum}</span>
                <span className="watch-ep-title">
                  {ep.title || `Episode ${epNum}`}
                  {ep.filler && (
                    <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}> (Filler)</span>
                  )}
                </span>
                {ep.score && (
                  <span style={{ color: "var(--gold)", fontSize: "0.78rem", fontWeight: 700 }}>
                    ★ {ep.score.toFixed(1)}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", gap: 8, marginTop: 24, flexWrap: "wrap" }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Link
              key={page}
              href={`/anime/${animeId}?page=${page}`}
              id={`ep-page-${page}`}
              className={`episode-btn ${page === currentPage ? "active" : ""}`}
              style={{ width: "auto", padding: "8px 16px" }}
            >
              {(page - 1) * 100 + 1}–{page * 100}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
