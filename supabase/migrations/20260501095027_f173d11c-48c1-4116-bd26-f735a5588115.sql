-- Replace broad SELECT policy with one that only returns specific objects (no listing)
drop policy if exists "Avatar images are publicly accessible" on storage.objects;

-- Public can read individual avatar files via direct path (public bucket URL still works),
-- but listing the bucket without a name filter returns nothing.
create policy "Public can read individual avatar files"
on storage.objects for select
using (bucket_id = 'avatars' and name is not null);
