-- Create public avatars bucket
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

-- Public read access
create policy "Avatar images are publicly accessible"
on storage.objects for select
using (bucket_id = 'avatars');

-- Open upload/update/delete (app uses local mock auth; tighten later when real auth is added)
create policy "Anyone can upload an avatar"
on storage.objects for insert
with check (bucket_id = 'avatars');

create policy "Anyone can update an avatar"
on storage.objects for update
using (bucket_id = 'avatars');

create policy "Anyone can delete an avatar"
on storage.objects for delete
using (bucket_id = 'avatars');
