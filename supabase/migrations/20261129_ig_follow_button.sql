alter table public.ig_settings add column if not exists follow_button_url text;
alter table public.ig_settings add column if not exists follow_button_title text;
update public.ig_settings set follow_button_url = 'https://www.instagram.com/sustainable__scholars/', follow_button_title = 'Follow us' where id = 1 and follow_button_url is null;
