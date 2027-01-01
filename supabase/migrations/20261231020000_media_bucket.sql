-- Uploaded pictures live in Supabase Storage. Plain Postgres (local development)
-- has no storage schema, so there this does nothing and the media table is used.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp'])
    on conflict (id) do nothing;
  end if;
end $$;
