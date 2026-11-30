"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { VideoSource } from "@/lib/video";
import { Icon } from "@/components/ui/icon";

type YouTubePlayer = { mute(): void; unMute(): void; playVideo(): void; pauseVideo(): void; destroy(): void };
type YouTubeApi = { Player: new (element: HTMLElement, options: Record<string, unknown>) => YouTubePlayer };
declare global { interface Window { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void } }

let apiPromise: Promise<YouTubeApi> | null = null;
function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { previous?.(); if (window.YT) resolve(window.YT); };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => { apiPromise = null; reject(new Error("YouTube API failed to load")); };
    document.head.appendChild(script);
  });
  return apiPromise;
}

/**
 * Demo video. YouTube plays muted when it scrolls into view, pauses when it leaves,
 * and has a sound on/off button. Vimeo and Loom use their own player controls.
 */
export function VideoPlayer({ video, title }: { video: VideoSource; title: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const label = useId();

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "200px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (video.provider !== "youtube" || !near || player.current || !mount.current) return;
    let cancelled = false;
    loadYouTubeApi().then((YT) => {
      if (cancelled || !mount.current) return;
      const target = document.createElement("div");
      mount.current.appendChild(target);
      player.current = new YT.Player(target, {
        videoId: video.id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { mute: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: { onReady: () => setReady(true) },
      });
    }).catch(() => { /* The visitor can still use the link below. */ });
    return () => { cancelled = true; };
  }, [near, video]);

  useEffect(() => () => { player.current?.destroy(); player.current = null; }, []);

  useEffect(() => {
    const node = frame.current;
    if (!node || !ready) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) { if (!reduce) player.current?.playVideo(); } else player.current?.pauseVideo();
    }, { threshold: [0, 0.6, 1] });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);

  const toggleSound = () => {
    if (!player.current) return;
    if (muted) player.current.unMute(); else player.current.mute();
    setMuted(!muted);
  };

  return <div className="video-player">
    <div className="video-frame" ref={frame}>
      {video.provider === "youtube"
        ? <div ref={mount} role="presentation" />
        : near && <iframe src={video.embedUrl} title={`${title} demo video`} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen />}
    </div>
    {video.provider === "youtube" && <button type="button" className="video-sound" onClick={toggleSound} disabled={!ready} aria-pressed={!muted} aria-describedby={label}>
      <Icon name="volume" size={18} />{muted ? "Sound off" : "Sound on"}
    </button>}
    <span id={label} className="visually-hidden">{video.provider === "youtube" ? "Video plays automatically without sound when visible. Use this button to turn sound on or off." : ""}</span>
    <a className="video-fallback" href={video.watchUrl} target="_blank" rel="noopener noreferrer">Watch on {video.provider === "youtube" ? "YouTube" : video.provider === "vimeo" ? "Vimeo" : "Loom"}</a>
  </div>;
}
