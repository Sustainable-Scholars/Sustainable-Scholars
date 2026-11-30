create table if not exists public.ig_dm_replies (
  message_id text primary key,
  igsid text,
  keyword text,
  result text,
  error text,
  handled_at timestamptz not null default now()
);
alter table public.ig_dm_replies enable row level security;
alter table public.ig_settings add column if not exists link_button_title text;
update public.ig_settings set link_button_title = 'View scholarship',
  bonus_line = 'P.S. Want new scholarships sent to you? Reply FOLLOW and I''ll send you our Instagram page 💛' where id = 1;
