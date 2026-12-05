-- TEMPORARY: login-free upload testing. Access requires the private preview code,
-- sent in the x-client-info header. Only its SHA-256 hash is stored here.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('test-files','test-files', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']);

create policy "test files: add with code" on storage.objects for insert to anon, authenticated
with check (bucket_id = 'test-files' and encode(sha256(convert_to(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-client-info', ''), 'UTF8')), 'hex') = '276ee7f1fd2373c67256a26e42dae8cdeee1ba9982b485d3a84f7dc4fad05459');

create policy "test files: read with code" on storage.objects for select to anon, authenticated
using (bucket_id = 'test-files' and encode(sha256(convert_to(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-client-info', ''), 'UTF8')), 'hex') = '276ee7f1fd2373c67256a26e42dae8cdeee1ba9982b485d3a84f7dc4fad05459');

create policy "test files: delete with code" on storage.objects for delete to anon, authenticated
using (bucket_id = 'test-files' and encode(sha256(convert_to(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-client-info', ''), 'UTF8')), 'hex') = '276ee7f1fd2373c67256a26e42dae8cdeee1ba9982b485d3a84f7dc4fad05459');
