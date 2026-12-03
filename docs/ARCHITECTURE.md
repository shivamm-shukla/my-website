# Architecture

Next.js App Router on Vercel. Supabase provides Auth, Postgres (Row Level Security) and a public `site-media` storage bucket. Public pages are statically generated; saving in `/admin` calls `revalidatePath` so changes appear straight away.

## Content flow

- `lib/content/repository.ts` is the public content boundary. When Supabase env vars are set it reads published `projects`, `posts`, `blogs` and `site_settings` in every environment. Without them (local work) it falls back to `content/seed.ts`.
- `/admin` is server-rendered. `getOwner()` compares the signed-in email with `OWNER_EMAIL`; every server action starts with `requireOwner()`. Writes use the service-role client, which never reaches the browser.
- Admin tabs: Overview, Blog, Posts, Projects, Inbox, Settings (`components/admin/admin-studio.tsx`). Forms use `AdminActionForm` for visible save feedback.
- Blog Markdown is rendered on the server (`lib/markdown.ts`): embeds for YouTube, Vimeo and Loom links, captioned figures, highlight.js code, then HTML sanitising with an iframe host allowlist.
- Project media (video, tutorial, banner, screenshots) lives in `projects.links` jsonb. `lib/video.ts` turns links into embeds; `components/ui/video-player.tsx` plays YouTube muted in view with a sound button.
- Posts: X posts render through X's widget script; LinkedIn posts render the pasted embed iframe, or a card with the caption and an "Open on LinkedIn" button. LinkedIn offers no public feed API.
- Contact submissions are validated on the server, use a honeypot and an IP-hash rate limit, and are stored in the private `messages` table.

## Theme and reading mode

Tokens live in `app/tokens.css`; the page background is the flat `--bg`. `lib/theme.ts` sets the theme before first paint. Reading mode sets `data-reading` on `<html>` and overrides the tokens (Paper, Mist, Night) while an article is open.

## Assistant

- `/api/chat` caps input, rate-limits by hashed IP, and grounds replies in `content/knowledge.md` plus published project and blog titles. It sends the last few messages so follow-ups work.
- `lib/chat/provider.ts` is the provider boundary (OpenAI, Anthropic, Gemini via env). Chat messages are not stored. If the provider is missing, the UI shows canned answers and a link to Contact.
- The robot (`lib/robot/motion.mjs`) roams only in a small bottom-right zone on wide screens and is fixed on phones.

## Operations

- `vercel.json` runs `/api/keep-alive` daily at 03:17 UTC; it needs `Authorization: Bearer $CRON_SECRET` and runs a real database query so the free Supabase project does not pause.
- Public reads are protected by RLS. Private tables have no public policies.

## Known leftovers

- Migrations `004` and `005` share a name (`..._project_story_fields.sql`); both are idempotent. Comments and subscribers tables still exist but have no UI.
- No ESLint config. Some old CSS rules (project art, v4 layers) remain and could be pruned.

## SEO

`lib/seo.ts` (`pageMetadata`) builds each page's title, description, canonical, Open Graph and Twitter tags so they always agree; do not rely on inheriting the root layout's values. Articles add Article and BreadcrumbList JSON-LD, projects add CreativeWork and BreadcrumbList, the root layout adds WebSite and Person (with `sameAs` from the social links). `app/sitemap.xml/route.ts` lists pages, projects and published articles with real last-modified dates. It is a dynamic route handler (like `/rss.xml`), not the `app/sitemap.ts` metadata route: that one was cached at deploy time and `revalidatePath` could not refresh it, so new posts were missing for hours. The handler is rendered per request and cached at the edge for 60 seconds, and admin saves also call `revalidateSearchFiles()` in `app/admin/actions.ts`; `robots.ts` blocks `/admin`, `/auth`, `/api/chat`, `/api/keep-alive` and keeps `/api/og` crawlable. Non-production deployments are `noindex`.
