export type VideoSource = { provider: "youtube" | "vimeo" | "loom"; id: string; embedUrl: string; watchUrl: string };

function safeUrl(value: string) {
  try { const url = new URL(value.trim()); return url.protocol === "https:" || url.protocol === "http:" ? url : null; } catch { return null; }
}

/** Turns a YouTube, Vimeo or Loom link into an embeddable source. Returns null for anything else. */
export function parseVideoUrl(value: string | null | undefined): VideoSource | null {
  if (!value) return null;
  const url = safeUrl(value);
  if (!url) return null;
  const host = url.hostname.replace(/^www\.|^m\./, "");
  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = host === "youtu.be" ? parts[0] : parts[0] === "watch" ? url.searchParams.get("v") : ["embed", "shorts", "live", "v"].includes(parts[0]) ? parts[1] : null;
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
    return { provider: "youtube", id, embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, watchUrl: `https://www.youtube.com/watch?v=${id}` };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.split("/").filter(Boolean).find((part) => /^\d+$/.test(part));
    if (!id) return null;
    return { provider: "vimeo", id, embedUrl: `https://player.vimeo.com/video/${id}`, watchUrl: `https://vimeo.com/${id}` };
  }
  if (host === "loom.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = ["share", "embed"].includes(parts[0]) ? parts[1] : null;
    if (!id || !/^[\w]{10,64}$/.test(id)) return null;
    return { provider: "loom", id, embedUrl: `https://www.loom.com/embed/${id}`, watchUrl: `https://www.loom.com/share/${id}` };
  }
  return null;
}

export function isImageUrl(value: string) {
  const url = safeUrl(value);
  return !!url && /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(url.pathname);
}
