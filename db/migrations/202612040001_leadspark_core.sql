create extension if not exists pgcrypto;
create type lead_stage as enum ('new','enriched','drafted','approved','contacted','replied','suppressed','bounced');
create type draft_status as enum ('draft','approved','sending','sent','failed','unknown','rejected');

create table companies (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null, website text, normalized_domain text, description text, location text,
  created_at timestamptz not null default now(), unique(owner_id, normalized_domain)
);
create table contacts (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade, name text, role text, email text,
  normalized_email text generated always as (lower(trim(email))) stored, email_source_url text,
  email_kind text check (email_kind in ('named','shared','unknown')), linkedin_url text,
  stage lead_stage not null default 'new', follow_up_at timestamptz, last_activity_at timestamptz,
  created_at timestamptz not null default now(), unique(owner_id, normalized_email)
);
create table research_evidence (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade, contact_id uuid references contacts(id) on delete cascade,
  claim text not null, source_url text not null, researched_at date not null, is_guess boolean not null default false,
  created_at timestamptz not null default now()
);
create table lead_scores (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null references contacts(id) on delete cascade, score int not null check (score between 0 and 100),
  disqualified boolean not null default false, breakdown jsonb not null, unknown_criteria jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create table drafts (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null references contacts(id) on delete cascade, channel text not null check (channel in ('email','linkedin')),
  subject text, body text not null, status draft_status not null default 'draft', approved_at timestamptz,
  approved_text_hash text, claimed_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index one_open_draft_per_contact_channel on drafts(contact_id, channel) where status in ('draft','approved','sending');
create table messages (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid references contacts(id) on delete set null, draft_id uuid references drafts(id) on delete set null,
  external_message_id text, thread_id text, direction text not null check (direction in ('outbound','inbound')),
  subject text, body text, classification text, status text not null, created_at timestamptz not null default now(),
  unique(owner_id, external_message_id)
);
create table activities (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid references contacts(id) on delete cascade, type text not null, detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table suppression_list (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  normalized_value text not null, reason text, created_at timestamptz not null default now(), unique(owner_id, normalized_value)
);
create table sync_state (
  owner_id uuid primary key references auth.users(id) on delete cascade, mailbox_account_id text,
  last_synced_at timestamptz, cursor text, updated_at timestamptz not null default now()
);

alter table companies enable row level security;
alter table contacts enable row level security;
alter table research_evidence enable row level security;
alter table lead_scores enable row level security;
alter table drafts enable row level security;
alter table messages enable row level security;
alter table activities enable row level security;
alter table suppression_list enable row level security;
alter table sync_state enable row level security;

create policy owner_all on companies for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on contacts for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on research_evidence for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on lead_scores for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on drafts for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on messages for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on activities for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on suppression_list for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);
create policy owner_all on sync_state for all using (current_setting('app.owner_id', true)::uuid = owner_id) with check (current_setting('app.owner_id', true)::uuid = owner_id);

create or replace function claim_approved_draft(p_draft_id uuid)
returns boolean language plpgsql security invoker as $$
declare updated_count int;
begin
  update drafts set status = 'sending', claimed_at = now(), updated_at = now()
  where id = p_draft_id and owner_id = current_setting('app.owner_id', true)::uuid and status = 'approved';
  get diagnostics updated_count = row_count;
  return updated_count = 1;
end $$;
