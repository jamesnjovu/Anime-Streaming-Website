"use client";

import { useState, useEffect, useRef } from "react";

interface VideoPlayerProps {
  title: string;
  episode: number;
  animeId: number;
}

export default function VideoPlayer({ title, episode, animeId }: VideoPlayerProps) {
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setStreamUrl(null);

    const controller = new AbortController();

    fetch(
      `/api/stream?title=${encodeURIComponent(title)}&episode=${episode}`,
      { signal: controller.signal }
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.source?.url) {
          setStreamUrl(data.source.url);
        } else {
          setError(data.error || "Stream not available for this episode.");
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError("Failed to load stream. Please try again.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [title, episode]);

  return (
    <div className="watch-player">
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
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Loading stream for Episode {episode}…
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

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
          }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
          <p style={{ color: "var(--text-primary)", fontWeight: 600 }}>Stream Unavailable</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{error}</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
            The source website may have changed. Try a different episode or check back later.
          </p>
        </div>
      )}

      {!loading && streamUrl && (
        <iframe
          ref={iframeRef}
          src={streamUrl}
          title={`${title} Episode ${episode}`}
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
