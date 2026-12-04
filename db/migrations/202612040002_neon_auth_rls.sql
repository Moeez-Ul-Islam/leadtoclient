drop policy if exists owner_all on companies;
drop policy if exists owner_all on contacts;
drop policy if exists owner_all on research_evidence;
drop policy if exists owner_all on lead_scores;
drop policy if exists owner_all on drafts;
drop policy if exists owner_all on messages;
drop policy if exists owner_all on activities;
drop policy if exists owner_all on suppression_list;
drop policy if exists owner_all on sync_state;
create policy owner_all on companies for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on contacts for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on research_evidence for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on lead_scores for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on drafts for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on messages for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on activities for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on suppression_list for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create policy owner_all on sync_state for all to authenticated using (auth.user_id() = owner_id::text) with check (auth.user_id() = owner_id::text);
create or replace function claim_approved_draft(p_draft_id uuid)
returns boolean language plpgsql security invoker as $$
declare updated_count int;
begin
  update drafts set status = 'sending', claimed_at = now(), updated_at = now()
  where id = p_draft_id and owner_id::text = auth.user_id() and status = 'approved';
  get diagnostics updated_count = row_count;
  return updated_count = 1;
end $$;
