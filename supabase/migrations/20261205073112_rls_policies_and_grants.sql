create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and 'admin'::public.user_role = any(roles) and not coalesce(is_banned,false));
$$;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create function private.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), nullif(new.phone,''), new.email);
  return new;
end $$;
revoke execute on function private.handle_new_user() from public;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

revoke all on all sequences in schema public from anon, authenticated;

-- public catalog
do $$ declare t text; begin
  foreach t in array array['regions','zones','woredas','levels','subject_categories','subjects','subject_levels'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

-- profiles
grant select on public.profiles to authenticated;
grant update (full_name, avatar_url, gender, preferred_language, timezone, country_code, region_id, zone_id, woreda_id, kebele, home_location, home_location_public) on public.profiles to authenticated;
create policy "read own or admin" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_admin()));
create policy "update own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- children
grant select, delete on public.children to authenticated;
grant insert (parent_id,name,birth_year,grade_id,school,goals,special_needs_note), update (name,birth_year,grade_id,school,goals,special_needs_note) on public.children to authenticated;
create policy "parent read" on public.children for select to authenticated using (parent_id = (select auth.uid()) or (select private.is_admin()));
create policy "parent insert" on public.children for insert to authenticated with check (parent_id = (select auth.uid()));
create policy "parent update" on public.children for update to authenticated using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy "parent delete" on public.children for delete to authenticated using (parent_id = (select auth.uid()));

-- tutor profile
grant select on public.tutor_profiles to authenticated;
grant insert (user_id,tutor_type,headline,bio,intro_video_url,education,institution,years_experience,languages,modes,hourly_rate_online,hourly_rate_home,transport_fee,max_travel_km,served_woreda_ids,accepts_trial,is_paused) on public.tutor_profiles to authenticated;
grant update (headline,bio,intro_video_url,education,institution,years_experience,languages,modes,hourly_rate_online,hourly_rate_home,transport_fee,max_travel_km,served_woreda_ids,accepts_trial,is_paused) on public.tutor_profiles to authenticated;
create policy "read own or admin" on public.tutor_profiles for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "insert own" on public.tutor_profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy "update own" on public.tutor_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, update, delete on public.tutor_subjects to authenticated;
create policy "own" on public.tutor_subjects for all to authenticated using (tutor_id = (select auth.uid())) with check (tutor_id = (select auth.uid()));
create policy "admin read" on public.tutor_subjects for select to authenticated using ((select private.is_admin()));
grant select, insert, update, delete on public.tutor_availability to authenticated;
create policy "own" on public.tutor_availability for all to authenticated using (tutor_id = (select auth.uid())) with check (tutor_id = (select auth.uid()));
create policy "admin read" on public.tutor_availability for select to authenticated using ((select private.is_admin()));

grant select on public.tutor_documents to authenticated;
grant insert (tutor_id,doc_type,storage_path) on public.tutor_documents to authenticated;
create policy "read own or admin" on public.tutor_documents for select to authenticated using (tutor_id = (select auth.uid()) or (select private.is_admin()));
create policy "insert own" on public.tutor_documents for insert to authenticated with check (tutor_id = (select auth.uid()) and storage_path like (select auth.uid())::text || '/%');

-- requests and matches
grant select on public.tutor_requests to authenticated;
grant insert (requester_id,child_id,subject_ids,level_id,mode_pref,location,woreda_id,budget_min,budget_max,preferred_gender,preferred_languages,tutor_type_pref,verified_only,schedule,package_sessions,note,expires_at) on public.tutor_requests to authenticated;
grant update (note,budget_min,budget_max,schedule,expires_at,status) on public.tutor_requests to authenticated;
create policy "read own or admin" on public.tutor_requests for select to authenticated using (requester_id = (select auth.uid()) or (select private.is_admin()));
create policy "insert own" on public.tutor_requests for insert to authenticated with check (requester_id = (select auth.uid()) and (child_id is null or exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))));
create policy "update or cancel own open" on public.tutor_requests for update to authenticated using (requester_id = (select auth.uid()) and status = 'open') with check (requester_id = (select auth.uid()) and status in ('open','cancelled'));

grant select on public.request_matches to authenticated;
create policy "read involved" on public.request_matches for select to authenticated using (tutor_id = (select auth.uid()) or exists (select 1 from public.tutor_requests r where r.id = request_id and r.requester_id = (select auth.uid())) or (select private.is_admin()));

-- bookings, money: read only for clients; writes are server side
grant select (id,request_id,student_user_id,child_id,tutor_id,subject_id,level_id,mode,is_trial,package_id,starts_at,ends_at,price,transport_fee,commission_rate,currency,status,checkin_at,checkout_at,progress_note,cancelled_reason,created_at) on public.bookings to authenticated;
create policy "read parties" on public.bookings for select to authenticated using (student_user_id = (select auth.uid()) or tutor_id = (select auth.uid()) or (select private.is_admin()));
grant select on public.packages to authenticated;
create policy "read parties" on public.packages for select to authenticated using (student_user_id = (select auth.uid()) or tutor_id = (select auth.uid()) or (select private.is_admin()));
grant select (id,booking_id,payer_id,provider,amount,currency,status,held_at,released_at,created_at) on public.payments to authenticated;
create policy "read payer or admin" on public.payments for select to authenticated using (payer_id = (select auth.uid()) or (select private.is_admin()));
grant select on public.tutor_wallets, public.payouts, public.sponsorships, public.referrals to authenticated;
create policy "read own or admin" on public.tutor_wallets for select to authenticated using (tutor_id = (select auth.uid()) or (select private.is_admin()));
create policy "read own or admin" on public.payouts for select to authenticated using (tutor_id = (select auth.uid()) or (select private.is_admin()));
create policy "read involved" on public.sponsorships for select to authenticated using (donor_id = (select auth.uid()) or beneficiary_id = (select auth.uid()) or (select private.is_admin()));
create policy "read involved" on public.referrals for select to authenticated using (referrer_id = (select auth.uid()) or referred_id = (select auth.uid()) or (select private.is_admin()));

-- reviews
grant select (id,tutor_id,rating,tags,comment,is_public,is_flagged,tutor_reply,created_at) on public.reviews to anon, authenticated;
grant insert (booking_id,reviewer_id,tutor_id,rating,tags,comment) on public.reviews to authenticated;
create policy "read public" on public.reviews for select to anon, authenticated using (is_public and not is_flagged);
create policy "insert after completed booking" on public.reviews for insert to authenticated with check (reviewer_id = (select auth.uid()) and exists (select 1 from public.bookings b where b.id = booking_id and b.student_user_id = (select auth.uid()) and b.tutor_id = reviews.tutor_id and b.status = 'completed'));
grant select, insert on public.family_ratings to authenticated;
create policy "read own or admin" on public.family_ratings for select to authenticated using (tutor_id = (select auth.uid()) or (select private.is_admin()));
create policy "tutor insert" on public.family_ratings for insert to authenticated with check (tutor_id = (select auth.uid()) and exists (select 1 from public.bookings b where b.id = booking_id and b.tutor_id = (select auth.uid()) and b.status = 'completed'));

-- communication
grant select on public.conversations, public.messages, public.notifications to authenticated;
create policy "read participants" on public.conversations for select to authenticated using ((select auth.uid()) in (user_a, user_b));
create policy "read participants" on public.messages for select to authenticated using (exists (select 1 from public.conversations c where c.id = conversation_id and (select auth.uid()) in (c.user_a, c.user_b)));
grant insert (conversation_id,sender_id,body,attachment_url), update (read_at) on public.messages to authenticated;
create policy "send as self" on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and exists (select 1 from public.conversations c where c.id = conversation_id and (select auth.uid()) in (c.user_a, c.user_b)));
create policy "recipient marks read" on public.messages for update to authenticated using (sender_id <> (select auth.uid()) and exists (select 1 from public.conversations c where c.id = conversation_id and (select auth.uid()) in (c.user_a, c.user_b))) with check (sender_id <> (select auth.uid()));
grant update (read_at) on public.notifications to authenticated;
create policy "read own" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "update own" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- safety and admin
grant select on public.reports, public.audit_log, public.app_settings to authenticated;
grant insert (reporter_id,target_user_id,booking_id,reason,details) on public.reports to authenticated;
grant usage on sequence public.audit_log_id_seq to service_role;
create policy "read own or admin" on public.reports for select to authenticated using (reporter_id = (select auth.uid()) or (select private.is_admin()));
create policy "insert own" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "admin read" on public.audit_log for select to authenticated using ((select private.is_admin()));
create policy "admin read" on public.app_settings for select to authenticated using ((select private.is_admin()));

-- learning extras
grant select on public.resources to anon, authenticated;
create policy "public read" on public.resources for select to anon, authenticated using (true);
grant select on public.questions, public.answers to authenticated;
grant insert (asker_id,subject_id,level_id,body,image_url) on public.questions to authenticated;
grant insert (question_id,tutor_id,body) on public.answers to authenticated;
create policy "signed in read" on public.questions for select to authenticated using (true);
create policy "ask as self" on public.questions for insert to authenticated with check (asker_id = (select auth.uid()));
create policy "signed in read" on public.answers for select to authenticated using (true);
create policy "approved tutor answers" on public.answers for insert to authenticated with check (tutor_id = (select auth.uid()) and exists (select 1 from public.tutor_profiles t where t.user_id = (select auth.uid()) and t.status = 'approved'));
grant select (id,tutor_id,subject_id,level_id,title,starts_at,duration_min,capacity,price_per_student) on public.group_classes to authenticated;
create policy "signed in read" on public.group_classes for select to authenticated using (true);

-- private bucket for verification documents
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tutor-documents','tutor-documents', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']);
create policy "tutor uploads own docs" on storage.objects for insert to authenticated with check (bucket_id = 'tutor-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "tutor or admin reads docs" on storage.objects for select to authenticated using (bucket_id = 'tutor-documents' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin())));
