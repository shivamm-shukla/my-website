import { Marked } from "marked";
import sanitizeHtml from "sanitize-html";
import hljs from "highlight.js";
import { isImageUrl, parseVideoUrl } from "./video";

function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

export type TocItem = { id: string; text: string; level: number };

function slugify(value: string) {
  return value.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 72) || "section";
}

export function renderMarkdown(source: string) {
  const headings: TocItem[] = [];
  const used = new Map<string, number>();
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({ renderer: {
    heading({ tokens, depth, text }) {
      const label = text || this.parser.parseInline(tokens).replace(/<[^>]+>/g, "");
      const base = slugify(label);
      const seen = used.get(base) || 0;
      used.set(base, seen + 1);
      const id = seen ? `${base}-${seen + 1}` : base;
      if (depth <= 3) headings.push({ id, text: label.replace(/<[^>]+>/g, ""), level: depth });
      return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`;
    },
    paragraph({ tokens, text }) {
      if (tokens.length === 1 && tokens[0].type === "image") return `${this.parser.parseInline(tokens)}\n`;
      const only = tokens.length === 1 && tokens[0].type === "link" ? tokens[0] : null;
      const href = only ? only.href : /^https?:\/\/\S+$/.test(text.trim()) ? text.trim() : "";
      if (href) {
        const video = parseVideoUrl(href);
        if (video) return `<div class="embed embed-video"><iframe src="${video.embedUrl}" title="${video.provider} video" loading="lazy" allowfullscreen></iframe></div>`;
        if (isImageUrl(href)) return `<figure><img src="${escapeHtml(href)}" alt=""></figure>`;
        if (/^https?:\/\/(www\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/.test(href)) return `<p class="embed-link"><a href="${escapeHtml(href)}">View this post on X</a></p>`;
      }
      return `<p>${this.parser.parseInline(tokens)}</p>\n`;
    },
    image({ href, title, text }) {
      const img = `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}">`;
      return title ? `<figure>${img}<figcaption>${escapeHtml(title)}</figcaption></figure>` : img;
    },
    code({ text, lang }) {
      const language = lang && hljs.getLanguage(lang) ? lang : "plaintext";
      const highlighted = hljs.highlight(text, { language }).value;
      return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
    },
  } });
  const raw = String(marked.parse(source || ""));
  const html = sanitizeHtml(raw, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "figure", "figcaption", "iframe", "div"]),
    allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, "*": ["id"], code: ["class"], span: ["class"], div: ["class"], p: ["class"], iframe: ["src", "title", "loading", "allowfullscreen"], a: ["href", "title", "target", "rel"], img: ["src", "alt", "width", "height", "loading"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedIframeHostnames: ["www.youtube-nocookie.com", "player.vimeo.com", "www.loom.com"],
    allowedClasses: { code: ["hljs", /^language-/], span: [/^hljs-/], div: ["embed", "embed-video"], p: ["embed-link"] },
    exclusiveFilter: (frame) => frame.tag === "iframe" && !frame.attribs.src,
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true), img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }, true) },
  });
  return { html, headings };
}

export function sanitizePostEmbed(value: string) {
  return sanitizeHtml(value, { allowedTags: ["iframe"], allowedAttributes: { iframe: ["src", "width", "height", "frameborder", "allowfullscreen", "title", "loading"] }, allowedSchemes: ["https"], allowedIframeHostnames: ["www.linkedin.com", "platform.twitter.com", "twitter.com"] });
}
