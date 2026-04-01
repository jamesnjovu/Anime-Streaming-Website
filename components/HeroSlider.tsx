"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type { JikanAnime } from "@/lib/jikan";

interface HeroSliderProps {
  animes: JikanAnime[];
}

export default function HeroSlider({ animes }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % animes.length);
  }, [animes.length]);

  // Auto-advance every 7 seconds
  useEffect(() => {
    setLoaded(true);
    const timer = setInterval(next, 7000);
    return () => clearInterval(timer);
  }, [next]);

  if (!animes.length) return null;

  const anime = animes[current];
  const backdrop =
    anime.trailer?.images?.maximum_image_url ||
    anime.images?.jpg?.large_image_url ||
    "";
  const title = anime.title_english || anime.title;
  const synopsis = anime.synopsis?.replace(/\[Written by MAL Rewrite\]/g, "").trim() ?? "";
  const score = anime.score ? anime.score.toFixed(1) : null;

  return (
    <section className="hero" aria-label="Featured anime">
      {/* Backdrop */}
      <div
        className={`hero__backdrop ${loaded ? "active" : ""}`}
        style={{ backgroundImage: backdrop ? `url(${backdrop})` : undefined }}
        aria-hidden="true"
      />
      <div className="hero__overlay" aria-hidden="true" />
      <div className="hero__overlay-side" aria-hidden="true" />

      {/* Content */}
      <div className="hero__content animate-fadeUp">
        <div className="hero__badge" aria-label="Currently airing">
          <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
            <circle cx="4" cy="4" r="4" />
          </svg>
          Now Airing
        </div>

        <h1 className="hero__title">{title}</h1>

        <div className="hero__meta">
          {score && (
            <span className="score-badge" aria-label={`Score ${score}`}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
              </svg>
              {score}
            </span>
          )}
          {anime.type && <span className="meta-pill">{anime.type}</span>}
          {anime.episodes && (
            <span className="meta-pill">{anime.episodes} Episodes</span>
          )}
          {anime.season && anime.year && (
            <span className="meta-pill" style={{ textTransform: "capitalize" }}>
              {anime.season} {anime.year}
            </span>
          )}
        </div>

        <p className="hero__synopsis">{synopsis}</p>

        <div className="hero__actions">
          <Link
            href={`/watch/${anime.mal_id}/1`}
            className="btn btn-primary"
            id={`hero-watch-${anime.mal_id}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <polygon points="5,3 19,12 5,21" />
            </svg>
            Watch Now
          </Link>
          <Link
            href={`/anime/${anime.mal_id}`}
            className="btn btn-ghost"
            id={`hero-detail-${anime.mal_id}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            More Info
          </Link>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="hero__indicators" role="tablist" aria-label="Hero slides">
        {animes.slice(0, 8).map((a, i) => (
          <button
            key={a.mal_id}
            className={`hero__dot ${i === current ? "active" : ""}`}
            onClick={() => setCurrent(i)}
            role="tab"
            aria-selected={i === current}
            aria-label={`Slide ${i + 1}: ${a.title_english || a.title}`}
            id={`hero-dot-${i}`}
          />
        ))}
      </div>
    </section>
  );
}
