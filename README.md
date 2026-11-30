# Shivam Shukla's personal website

Projects, blog articles and social posts, with a friendly robot guide. Next.js App Router, TypeScript, Supabase, deployed on Vercel.

- `/admin` is the owner studio: write articles (images and YouTube/Vimeo/Loom links embed from a pasted link), add LinkedIn and X posts, and edit projects with banner, demo video and tutorial link. No code changes needed.
- Articles have a Reading mode (Paper, Mist, Night) for comfortable reading.

## Run

```sh
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Copy `.env.example` to `.env.local` to connect Supabase and the chat provider. Without Supabase variables the site shows built-in sample content.

## Check

```sh
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:e2e
```

Playwright needs Chromium (`pnpm exec playwright install chromium`).

## Docs

- [AGENTS.md](AGENTS.md): how the site is built and the rules for changing it
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/DEPLOY.md](docs/DEPLOY.md): Supabase, Vercel, domain, keep-alive
- [docs/TODO-OWNER.md](docs/TODO-OWNER.md): what only the owner can provide
