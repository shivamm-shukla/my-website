-- Keeps the free Supabase project from pausing after a week of inactivity.
-- Once a day the database calls its own REST API (a real request), independent of Vercel.
-- Replace <PROJECT_REF> and <ANON_KEY> (Project Settings -> API; the anon key is public) before running.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid) from cron.job where jobname = 'keep-alive';

select cron.schedule(
  'keep-alive',
  '17 3 * * *',
  $job$
    select net.http_get(
      url := 'https://<PROJECT_REF>.supabase.co/rest/v1/posts?select=id&limit=1',
      headers := jsonb_build_object('apikey', '<ANON_KEY>', 'Authorization', 'Bearer <ANON_KEY>')
    );
  $job$
);
