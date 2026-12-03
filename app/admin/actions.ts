"use server";

import { parseVideoUrl } from "@/lib/video";
import { sanitizePostEmbed } from "@/lib/markdown";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient, requireOwner } from "@/lib/supabase/server";
import type { HomeSection, NavigationItem, SiteContent, SocialLink, SocialPlatform, TimelineEntry } from "@/lib/content/types";
import { siteContent } from "@/content/seed";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, formatBytes } from "@/lib/upload-limits";
import { formatIstDateTime, fromIstDateTimeInput } from "@/lib/india-time";

export type AdminActionState = { error: string; success: string };

// Search engines and feed readers read these files, so refresh them whenever public content changes.
function revalidateSearchFiles() {
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
}

async function reportAdminAction(action: () => Promise<string | void>): Promise<AdminActionState> {
  try {
    const message = await action();
    return { error: "", success: message || "Saved. Changes are live." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error.";
    return { error: `Could not save: ${message}`, success: "" };
  }
}

function value(form: FormData, key: string) { return String(form.get(key) || "").trim(); }
function checked(form: FormData, key: string) { return form.get(key) === "on"; }
function slug(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80); }
function admin() { const client = createSupabaseAdminClient(); if (!client) throw new Error("Supabase admin configuration is missing."); return client; }
function safeExternalUrl(raw: string) { if (!raw) return ""; try { const url = new URL(raw); return ["http:", "https:"].includes(url.protocol) ? url.toString() : ""; } catch { return ""; } }
function safeSocialUrl(raw: string, platform: SocialPlatform) {
  const input = raw.trim(); if (!input) return null;
  if (platform === "email") return input.startsWith("mailto:") && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.slice(7)) ? input.slice(0, 170) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) ? `mailto:${input}` : null;
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`;
  return safeExternalUrl(candidate) || null;
}
function parseExtraLinks(raw: string) { return raw.split("\n").map((line) => { const [label, url] = line.split("|").map((part) => part.trim()); return label && safeExternalUrl(url || "") ? { label: label.slice(0, 60), url: safeExternalUrl(url || "") } : null; }).filter((item): item is { label: string; url: string } => Boolean(item)); }
function parseNavigation(raw: string, allowed: string[]): NavigationItem[] {
  return raw.split("\n").map((line) => { const [label, href] = line.split("|").map((part) => part.trim()); return label && allowed.includes(href || "") ? { label: label.slice(0, 30), href: href || "" } : null; }).filter((item): item is NavigationItem => Boolean(item));
}
function parsePairs(raw: string, max = 12) {
  return raw.split("\n").slice(0, max).map((line) => {
    const [title, description] = line.split("::").map((part) => part.trim());
    return { title: (title || "").slice(0, 100), description: (description || "").slice(0, 300) };
  }).filter((item) => item.title && item.description);
}

async function uploadCover(form: FormData, fallback?: string, field = "cover_file") {
  const file = form.get(field);
  if (!(file instanceof File) || !file.size) return fallback || null;
  if (file.size > MAX_IMAGE_BYTES || !IMAGE_TYPES.includes(file.type)) throw new Error(`Image must be PNG, JPG, WebP or AVIF under ${formatBytes(MAX_IMAGE_BYTES)}.`);
  const extension = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "webp";
  const path = `covers/${crypto.randomUUID()}.${extension}`;
  const client = admin();
  const { error } = await client.storage.from("site-media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return client.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}

export async function uploadBlogImage(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireOwner();
  const file = form.get("content_image_file");
  if (!(file instanceof File) || !file.size) return { error: "Choose an image file first." };
  if (file.size > MAX_IMAGE_BYTES || !IMAGE_TYPES.includes(file.type)) return { error: `Choose a PNG, JPG, WebP or AVIF image under ${formatBytes(MAX_IMAGE_BYTES)}.` };
  const extension = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "webp";
  const client = admin(); const path = `articles/${crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from("site-media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error: "Could not upload that image. Check the site-media storage bucket." };
  return { url: client.storage.from("site-media").getPublicUrl(path).data.publicUrl };
}

const postHosts: Record<string, string[]> = { linkedin: ["linkedin.com"], twitter: ["x.com", "twitter.com"] };

async function savePostRecord(form: FormData) {
  await requireOwner();
  const id = value(form, "id");
  const platform = value(form, "platform");
  if (!(platform in postHosts)) throw new Error("Choose LinkedIn or X.");
  const url = safeExternalUrl(value(form, "url"));
  if (!url) throw new Error("Paste the full link to the post, starting with https://");
  const host = new URL(url).hostname.replace(/^www\./, "");
  if (!postHosts[platform].some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) throw new Error(`That link is not a ${platform === "twitter" ? "X" : "LinkedIn"} link.`);
  const embedRaw = value(form, "embed_html");
  const embedHtml = embedRaw ? sanitizePostEmbed(embedRaw) : "";
  if (embedRaw && !embedHtml.includes("<iframe")) throw new Error("The embed code was not recognised. Paste the full iframe code from LinkedIn's “Embed this post”.");
  const record = { platform, url, embed_html: embedHtml || null, caption: value(form, "caption").slice(0, 600) || null, pinned: checked(form, "pinned"), published: checked(form, "published") };
  const query = id ? admin().from("posts").update(record).eq("id", id) : admin().from("posts").insert(record);
  const { error } = await query; if (error) throw error;
  revalidatePath("/posts"); revalidatePath("/"); revalidatePath("/admin"); revalidateSearchFiles();
}

export async function savePost(_previous: AdminActionState, form: FormData): Promise<AdminActionState> {
  return reportAdminAction(() => savePostRecord(form));
}

async function saveBlogRecord(form: FormData): Promise<string> {
  await requireOwner();
  const id = value(form, "id");
  const title = value(form, "title");
  const coverUrl = await uploadCover(form, value(form, "cover_url"));
  const publishedAtInput = value(form, "published_at");
  const publishedAtDate = publishedAtInput ? fromIstDateTimeInput(publishedAtInput) : null;
  if (publishedAtInput && !publishedAtDate) throw new Error("That publish date is not valid. Pick the date and time again.");
  const published = checked(form, "published");
  const contentMd = value(form, "content_md");
  const words = contentMd.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  const publishedAt = publishedAtDate ? publishedAtDate.toISOString() : published ? new Date().toISOString() : null;
  const record = { slug: slug(value(form, "slug") || title), title, excerpt: value(form, "excerpt"), cover_url: coverUrl, tags: value(form, "tags").split(",").map((item) => item.trim()).filter(Boolean), content_md: contentMd, links: parseExtraLinks(value(form, "links")), published, published_at: publishedAt, reading_time: Math.max(1, Math.round(words / 220)), updated_at: new Date().toISOString() };
  const query = id ? admin().from("blogs").update(record).eq("id", id) : admin().from("blogs").insert(record);
  const { error } = await query; if (error) throw error;
  revalidatePath("/blog"); revalidatePath(`/blog/${record.slug}`); revalidatePath("/"); revalidatePath("/admin"); revalidateSearchFiles();
  if (!published) return "Draft saved. Tick Published and save again to show it on the site.";
  if (publishedAtDate && publishedAtDate.getTime() > Date.now()) return `Scheduled for ${formatIstDateTime(publishedAtDate.toISOString())} IST. It will appear on the site after that time.`;
  return "Article published. It is live on the site now.";
}

export async function saveBlog(_previous: AdminActionState, form: FormData): Promise<AdminActionState> {
  return reportAdminAction(() => saveBlogRecord(form));
}

async function saveProjectRecord(form: FormData) {
  await requireOwner();
  const id = value(form, "id");
  const title = value(form, "title");
  const coverUrl = await uploadCover(form, value(form, "cover_url"));
  const list = (key: string) => value(form, key).split("\n").map((item) => item.trim()).filter(Boolean);
  const sourceUrl = safeExternalUrl(value(form, "source_url"));
  const bannerUrl = await uploadCover(form, value(form, "banner_url"), "banner_file");
  const videoRaw = value(form, "video_url");
  if (videoRaw && !parseVideoUrl(videoRaw)) throw new Error("Demo video must be a YouTube, Vimeo or Loom link.");
  const gallery = value(form, "gallery").split("\n").map((line) => line.trim()).filter(Boolean).map((line) => { const [url, ...alt] = line.split("|"); return { url: safeExternalUrl(url.trim()), alt: alt.join("|").trim().slice(0, 140) }; }).filter((item) => item.url);
  const record = { slug: slug(value(form, "slug") || title), title, summary: value(form, "summary"), category: value(form, "category"), cover_url: coverUrl, headline: value(form, "headline"), status: value(form, "status"), treatment: value(form, "treatment") || "care", problem: value(form, "problem"), built: value(form, "built"), tech: value(form, "tech").split(",").map((item) => item.trim()).filter(Boolean), features: list("features"), features_heading: value(form, "features_heading").slice(0, 100), process_steps: list("process_steps"), result: value(form, "result"), links: { primary: safeExternalUrl(value(form, "external_url")), label: value(form, "external_label"), source: sourceUrl, extra: parseExtraLinks(value(form, "extra_links")), video: videoRaw, tutorial: safeExternalUrl(value(form, "tutorial_url")), banner: bannerUrl || "", gallery }, order: Number(value(form, "order")) || 0, published: checked(form, "published"), updated_at: new Date().toISOString() };
  const query = id ? admin().from("projects").update(record).eq("id", id) : admin().from("projects").insert(record);
  const { error } = await query; if (error) throw error;
  revalidatePath("/work"); revalidatePath(`/work/${record.slug}`); revalidatePath("/"); revalidatePath("/admin"); revalidateSearchFiles();
}

export async function saveProject(_previous: AdminActionState, form: FormData): Promise<AdminActionState> {
  return reportAdminAction(() => saveProjectRecord(form));
}

export async function saveEditorialSettings(form: FormData) {
  await requireOwner();
  const clean = (key: string, max: number) => value(form, key).slice(0, max);
  const newsletter = {
    enabled: checked(form, "newsletter_enabled"), label: clean("newsletter_label", 80),
    title: clean("newsletter_title", 120), body: clean("newsletter_body", 400),
    consent: clean("newsletter_consent", 180), cta: clean("newsletter_cta", 48),
  };
  const sponsor = {
    enabled: checked(form, "sponsor_enabled"),
    label: clean("sponsor_label", 60), title: clean("sponsor_title", 120),
    body: clean("sponsor_body", 400), cta: clean("sponsor_cta", 48),
    url: clean("sponsor_url", 500).startsWith("/") ? clean("sponsor_url", 500) : safeExternalUrl(clean("sponsor_url", 500)),
  };
  const focus = {
    enabled: checked(form, "focus_enabled"), label: clean("focus_label", 60),
    title: clean("focus_title", 90), description: clean("focus_description", 240),
    projectSlug: slug(clean("focus_project_slug", 80)),
  };
  const thought = {
    enabled: checked(form, "thought_enabled"), label: clean("thought_label", 60),
    body: clean("thought_body", 280), byline: clean("thought_byline", 80),
  };
  if (sponsor.enabled && (!sponsor.label || !sponsor.title || !sponsor.body || !sponsor.cta || !sponsor.url)) throw new Error("Complete every sponsor placement field and its destination URL before enabling it.");
  if (newsletter.enabled && (!newsletter.label || !newsletter.title || !newsletter.body || !newsletter.consent || !newsletter.cta)) throw new Error("Complete every newsletter card field before enabling it.");
  if (thought.enabled && (!thought.label || !thought.body || !thought.byline)) throw new Error("Complete every thought card field before enabling it.");
  if (focus.enabled && (!focus.label || !focus.title || !focus.description || !focus.projectSlug)) throw new Error("Complete every current focus field before enabling it.");
  if (focus.enabled) {
    const { data, error } = await admin().from("projects").select("slug").eq("slug", focus.projectSlug).maybeSingle();
    if (error || !data) throw new Error("Choose an existing project for the current focus card.");
  }
  const client = admin();
  const { data: current } = await client.from("site_settings").select("content").eq("id", "default").maybeSingle();
  const oldContent = current?.content && typeof current.content === "object" ? current.content as Record<string, unknown> : {};
  const content = { ...oldContent, promotions: { newsletter, sponsor, focus, thought } };
  const { error } = await client.from("site_settings").upsert({ id: "default", content, public_read: true, updated_at: new Date().toISOString() }, { onConflict: "id" });
  if (error) throw error;
  for (const path of ["/", "/blog", "/posts", "/work", "/admin"]) revalidatePath(path);
  revalidateSearchFiles();
}

async function saveSettingsRecord(form: FormData) {
  await requireOwner();
  const clean = (key: string, max: number) => value(form, key).slice(0, max);
  const client = admin();
  const { data: current } = await client.from("site_settings").select("content").eq("id", "default").maybeSingle();
  const oldContent = current?.content && typeof current.content === "object" ? current.content as Record<string, unknown> : {};
  const oldProfile = oldContent.profile && typeof oldContent.profile === "object" ? oldContent.profile as Record<string, unknown> : {};
  const oldHome = oldContent.home && typeof oldContent.home === "object" ? oldContent.home as Record<string, unknown> : {};
  const oldHero = oldHome.hero && typeof oldHome.hero === "object" ? oldHome.hero as Record<string, unknown> : {};
  let photoUrl = clean("profile_photo_url", 500) || String(oldProfile.photoUrl || "");
  const photo = form.get("profile_photo");
  if (photo instanceof File && photo.size) {
    if (photo.size > MAX_IMAGE_BYTES || !IMAGE_TYPES.includes(photo.type)) throw new Error(`Profile photo must be PNG, JPG, WebP or AVIF under ${formatBytes(MAX_IMAGE_BYTES)}.`);
    const extension = photo.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "webp";
    const path = `profile/${crypto.randomUUID()}.${extension}`;
    const { error } = await client.storage.from("site-media").upload(path, photo, { contentType: photo.type, upsert: false });
    if (error) throw error;
    photoUrl = client.storage.from("site-media").getPublicUrl(path).data.publicUrl;
  }
  const profile = { ...oldProfile, name: clean("profile_name", 80), shortName: clean("profile_short_name", 40), description: clean("profile_description", 240), photoUrl: safeExternalUrl(photoUrl) || "" };
  if (!profile.name || !profile.shortName) throw new Error("Name and short name are required.");
  const hero = { ...oldHero, title: clean("hero_title", 100), emphasis: clean("hero_emphasis", 100), description: clean("hero_description", 280) };
  const platforms: SocialPlatform[] = ["linkedin", "twitter", "instagram", "whatsapp", "email", "youtube", "github", "website"];
  let socials: SocialLink[];
  try {
    const parsed = JSON.parse(clean("social_links_json", 8000)) as Array<Record<string, unknown>>;
    socials = parsed.filter((item) => platforms.includes(item.platform as SocialPlatform)).map((item) => {
      const platform = item.platform as SocialPlatform;
      return { platform, label: String(item.label || "").trim().slice(0, 40), url: safeSocialUrl(String(item.url || ""), platform) };
    }).filter((item) => item.label);
    if (new Set(socials.map((item) => item.platform)).size !== socials.length) throw new Error("Each social platform can appear once.");
  } catch { throw new Error("Check the social links before saving. Each link needs a unique platform and a valid URL."); }
  const content = { ...oldContent, profile, home: { ...oldHome, hero }, socials, assistantEnabled: checked(form, "assistant_enabled") };
  const { error } = await client.from("site_settings").upsert({ id: "default", content, public_read: true, updated_at: new Date().toISOString() }, { onConflict: "id" });
  if (error) throw error;
  for (const path of ["/", "/about", "/blog", "/posts", "/work", "/contact", "/admin"]) revalidatePath(path);
  revalidateSearchFiles();
}

export async function saveSettings(_previous: AdminActionState, form: FormData): Promise<AdminActionState> {
  return reportAdminAction(() => saveSettingsRecord(form));
}

export async function updateAudienceRecord(form: FormData) {
  await requireOwner();
  const kind = value(form, "kind"); const id = value(form, "id"); const status = value(form, "status");
  const client = admin();
  if (!id) throw new Error("Missing audience record.");
  if (kind === "comment" && ["approved", "rejected", "delete"].includes(status)) {
    const result = status === "delete" ? await client.from("comments").delete().eq("id", id) : await client.from("comments").update({ status }).eq("id", id);
    if (result.error) throw result.error;
  } else if (kind === "subscriber" && status === "unsubscribed") {
    const { error } = await client.from("subscribers").update({ status }).eq("id", id); if (error) throw error;
  } else throw new Error("Invalid audience action.");
  revalidatePath("/admin");
}

export async function deleteRecord(form: FormData) {
  await requireOwner();
  const table = value(form, "table"); const id = value(form, "id");
  if (!(["posts", "blogs", "projects", "messages"] as string[]).includes(table) || !id) throw new Error("Invalid delete request.");
  const { error } = await admin().from(table).delete().eq("id", id); if (error) throw error;
  revalidatePath("/admin"); revalidatePath("/"); revalidatePath(`/${table === "blogs" ? "blog" : table === "projects" ? "work" : table}`); revalidateSearchFiles();
}
