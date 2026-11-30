-- 𖹭 Step 7: book covers for swaps. Authors upload a cover on /swap and it shows on the swap board, your desk and your letter.
-- Run once: Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again.

-- a public bucket (covers are meant to be seen), images only, up to 3 MB each
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('swap-covers', 'swap-covers', true, 3000000, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- anyone filling in the swap form can add a cover (new files only, no overwriting or deleting someone else's)
drop policy if exists "authors upload swap covers" on storage.objects;
create policy "authors upload swap covers" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'swap-covers' and name ~ '^covers/[A-Za-z0-9_-]{8,64}\.(jpg|png|webp)$');

-- only you can tidy covers up
drop policy if exists "admin deletes swap covers" on storage.objects;
create policy "admin deletes swap covers" on storage.objects for delete to authenticated
  using (bucket_id = 'swap-covers' and public.is_admin());
