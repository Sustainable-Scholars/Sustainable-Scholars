alter table public.ig_settings add column if not exists bonus_line text;
update public.ig_settings set bonus_line = 'P.S. Follow @sustainable__scholars so you never miss a new scholarship! 💛' where id = 1 and bonus_line is null;
