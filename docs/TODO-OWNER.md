# Owner checklist

Things only the owner can provide or do. Everything else is built.

## Content
- [ ] Add your portrait: upload it in `/admin` → Settings (or place `public/images/shivam.jpg`).
- [ ] Add your WhatsApp link in `/admin` → Settings (format `https://wa.me/91XXXXXXXXXX`). LinkedIn, X, Instagram, GitHub and email are already set in `content/seed.ts`.
- [ ] For Thravia, brg-cli and Jeetlo: add real banners, screenshots, tech list, results, and a demo video (YouTube recommended) in `/admin` → Projects. `public/images/jeetlo.png` is missing.
- [ ] Add your LinkedIn and X posts in `/admin` → Posts. For a full LinkedIn preview, paste its "Embed this post" code.
- [ ] Write your first real articles in `/admin` → Blog. Sample articles show only when no database is connected.
- [ ] Approve details before DoodhKhata, TalentScope, PharmaPay or any client project goes public.
- [ ] Review About copy and the chatbot facts in `content/knowledge.md`.
- [ ] If an old copy of the About/Home text was saved earlier in the studio, it is now ignored (page copy lives in code, except profile, hero headline and socials).

## Services
- [ ] Create the Supabase project, run migrations in order (see `docs/DEPLOY.md`), and create the owner user.
- [ ] Connect the Vercel project and add the variables from `.env.example`.
- [ ] Choose the chat provider and add its server-only key. Canned answers work without it.
- [ ] Point the domain with the DNS records in `docs/DEPLOY.md`.
- [ ] Check the daily keep-alive run and export blog Markdown occasionally as a backup.
- [ ] Add the site to Google Search Console and Bing Webmaster Tools, paste the verification codes into the `NEXT_PUBLIC_*_SITE_VERIFICATION` variables, submit `https://shivamshukla.site/sitemap.xml`, and request indexing for each new article.
- [ ] Revoke the Supabase access token that was shared in chat (Supabase → Account → Access Tokens).
- [ ] Optional: choose an email provider if you want contact-form notifications (the studio Inbox works without it).
