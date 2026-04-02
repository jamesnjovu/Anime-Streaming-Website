"use client";

import { useState, useEffect, useRef } from "react";

interface VideoPlayerProps {
  title: string;
  episode: number;
  animeId: number;
  defaultAudio?: "sub" | "dub";
}

type AudioType = "sub" | "dub";

export default function VideoPlayer({
  title,
  episode,
  animeId,
  defaultAudio = "sub",
}: VideoPlayerProps) {
  const [audio, setAudio] = useState<AudioType>(defaultAudio);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [streamSource, setStreamSource] = useState<string | null>(null);
  const [actualAudio, setActualAudio] = useState<AudioType>(defaultAudio);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setStreamUrl(null);
    setSuggestion(null);

    const controller = new AbortController();

    fetch(
      `/api/stream?title=${encodeURIComponent(title)}&episode=${episode}&audio=${audio}`,
      { signal: controller.signal }
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.source?.url) {
          setStreamUrl(data.source.url);
          setStreamSource(data.source.source ?? null);
          setActualAudio(data.audio ?? audio);
        } else {
          setError(data.error || "Stream not available.");
          setSuggestion(data.suggestion ?? null);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError("Failed to load stream. Please try again.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [title, episode, audio]);

  const SOURCE_LABELS: Record<string, string> = {
    gogoanime: "GogoAnime",
    wcostream: "WCOstream",
    anikai: "AnimeKai",
  };

  return (
    <div className="watch-player" style={{ position: "relative" }}>

      {/* ── SUB / DUB Toggle ─────────────────────────── */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 16px",
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      >
        {/* Source badge (shown when loaded) */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {streamSource && !loading && (
            <span
              style={{
                background: "var(--accent-muted)",
                border: "1px solid var(--border-accent)",
                borderRadius: 4,
                padding: "2px 8px",
                fontSize: "0.7rem",
                color: "var(--accent-bright)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {SOURCE_LABELS[streamSource] ?? streamSource}
            </span>
          )}
          {/* Fallback notice */}
          {!loading && actualAudio !== audio && (
            <span
              style={{
                background: "rgba(245,158,11,0.15)",
                border: "1px solid rgba(245,158,11,0.35)",
                borderRadius: 4,
                padding: "2px 8px",
                fontSize: "0.7rem",
                color: "var(--gold)",
                fontWeight: 600,
              }}
            >
              Sub (Dub unavailable)
            </span>
          )}
        </div>

        {/* SUB / DUB buttons */}
        <div
          style={{
            display: "flex",
            gap: 3,
            background: "rgba(0,0,0,0.65)",
            borderRadius: 100,
            padding: "3px",
            border: "1px solid var(--border)",
            pointerEvents: "auto",
          }}
        >
          {(["sub", "dub"] as AudioType[]).map((type) => (
            <button
              key={type}
              id={`audio-${type}-btn`}
              onClick={() => setAudio(type)}
              aria-pressed={audio === type}
              style={{
                padding: "5px 18px",
                borderRadius: 100,
                fontSize: "0.78rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                background:
                  audio === type ? "var(--accent)" : "transparent",
                color: audio === type ? "white" : "var(--text-muted)",
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s ease",
                boxShadow:
                  audio === type ? "0 2px 12px var(--accent-glow)" : "none",
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* ── Loading ──────────────────────────────────── */}
      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-primary)",
            gap: 16,
            zIndex: 5,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              border: "3px solid var(--border)",
              borderTop: "3px solid var(--accent-bright)",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Finding {audio.toUpperCase()} stream — Episode {episode}…
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>
            Checking GogoAnime · WCOstream · AnimeKai
          </p>
        </div>
      )}

      {/* ── Error ────────────────────────────────────── */}
      {!loading && error && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-primary)",
            gap: 12,
            padding: 24,
            textAlign: "center",
            zIndex: 5,
          }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
          <p style={{ color: "var(--text-primary)", fontWeight: 600 }}>
            Stream Unavailable
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{error}</p>
          {suggestion && (
            <p
              style={{
                color: "var(--accent-bright)",
                fontSize: "0.82rem",
                background: "var(--accent-muted)",
                borderRadius: 8,
                padding: "8px 16px",
                border: "1px solid var(--border-accent)",
              }}
            >
              💡 {suggestion}
            </p>
          )}
          {audio === "dub" && (
            <button
              className="btn btn-ghost"
              onClick={() => setAudio("sub")}
              id="switch-to-sub-btn"
              style={{ marginTop: 8 }}
            >
              Switch to SUB instead
            </button>
          )}
        </div>
      )}

      {/* ── Player iframe ────────────────────────────── */}
      {!loading && streamUrl && (
        <iframe
          ref={iframeRef}
          src={streamUrl}
          title={`${title} Episode ${episode} (${actualAudio.toUpperCase()})`}
          allowFullScreen
          allow="fullscreen; autoplay"
          scrolling="no"
          style={{ width: "100%", height: "100%", border: "none" }}
          id="video-player-iframe"
        />
      )}
    </div>
  );
}
