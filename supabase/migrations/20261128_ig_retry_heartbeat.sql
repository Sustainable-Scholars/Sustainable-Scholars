-- Instagram bot hardening (retry classes, stuck-send recovery, heartbeat).
alter table public.ig_handled add column if not exists attempts int not null default 0;
alter table public.ig_settings add column if not exists last_run_at timestamptz;
alter table public.ig_settings add column if not exists last_run_detail jsonb;
alter table public.ig_handled drop constraint if exists ig_handled_result_check;
alter table public.ig_handled add constraint ig_handled_result_check check (result in ('Sent','Failed','Skipped','Pending','Retry'));
