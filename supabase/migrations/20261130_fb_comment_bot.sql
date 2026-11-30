-- Facebook Page comment-to-DM bot (fb-run) tables and settings. See the migration applied as fb_comment_bot_schema.
create table if not exists public.fb_campaigns (
  id uuid primary key default gen_random_uuid(), campaign_name text not null, keyword text not null,
  post_id text not null unique, post_link text, dedupe_key text, dm_message text not null, link_to_send text not null,
  status text not null default 'Active', created_at timestamptz not null default now());
create table if not exists public.fb_handled (
  comment_id text primary key, campaign_name text, post_id text, dedupe_key text, user_id text, username text, comment_text text,
  result text not null check (result in ('Sent','Failed','Skipped','Pending','Retry')), attempts int not null default 0,
  public_reply_ok boolean, error text, handled_at timestamptz not null default now());
alter table public.fb_campaigns enable row level security;
alter table public.fb_handled enable row level security;
alter table public.ig_settings add column if not exists fb_page_token text;
alter table public.ig_settings add column if not exists fb_enabled boolean not null default true;
alter table public.ig_settings add column if not exists fb_last_run_at timestamptz;
alter table public.ig_settings add column if not exists fb_last_run_detail jsonb;
