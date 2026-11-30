-- Table privileges for the Supabase Data API. Row Level Security still decides which rows are visible.
-- Without these, public reads return "42501 permission denied" and owner saves from /admin fail.
grant usage on schema public to anon, authenticated, service_role;

-- Public site reads: RLS policies only expose published rows.
grant select on public.projects, public.posts, public.blogs, public.site_settings to anon, authenticated;

-- Owner studio, contact form, rate limiting and the keep-alive run through the server-side service role.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
