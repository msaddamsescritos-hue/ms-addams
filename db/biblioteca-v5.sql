-- MS. ADDAMS | Biblioteca 5.0 — Gabinete Secreto, Cofre e notas marginais
-- Execute no SQL Editor do projeto que hospeda msaddams.com, após os arquivos 3.0 e agendamento.
-- Seguro para repetição. Não altera, apaga ou publica capítulos e cartas existentes.
begin;

-- As peças guardadas no Cofre ficam em rascunho por padrão; o público nunca vê rascunhos.
create table if not exists public.addams_vault_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null check(char_length(title) between 2 and 140),
  teaser text not null default '' check(char_length(teaser) <= 220),
  body text not null check(char_length(body) between 2 and 4000),
  symbol text not null default 'selo' check(symbol in ('selo','rosa','chave','lua','pena')),
  published boolean not null default false,
  available_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists addams_vault_public_idx
  on public.addams_vault_entries (published,available_at,created_at desc);
alter table public.addams_vault_entries enable row level security;
revoke all on public.addams_vault_entries from public,anon,authenticated;
grant select on public.addams_vault_entries to anon;
grant select,insert,update,delete on public.addams_vault_entries to authenticated;
drop policy if exists "Cofre publico somente cartas liberadas" on public.addams_vault_entries;
create policy "Cofre publico somente cartas liberadas"
  on public.addams_vault_entries for select to anon
  using(published=true and (available_at is null or available_at<=now()));
drop policy if exists "Cofre autora consulta" on public.addams_vault_entries;
create policy "Cofre autora consulta" on public.addams_vault_entries for select to authenticated
  using(public.is_site_admin() or (published=true and (available_at is null or available_at<=now())));
drop policy if exists "Cofre autora cria" on public.addams_vault_entries;
create policy "Cofre autora cria" on public.addams_vault_entries for insert to authenticated
  with check(public.is_site_admin());
drop policy if exists "Cofre autora atualiza" on public.addams_vault_entries;
create policy "Cofre autora atualiza" on public.addams_vault_entries for update to authenticated
  using(public.is_site_admin()) with check(public.is_site_admin());
drop policy if exists "Cofre autora exclui" on public.addams_vault_entries;
create policy "Cofre autora exclui" on public.addams_vault_entries for delete to authenticated
  using(public.is_site_admin());

-- Segredos das margens: notas da autora associadas a um ponto proporcional do manuscrito.
-- "after_percent" representa uma posição aproximada, adaptada à paginação de cada tela.
create table if not exists public.addams_margin_secrets (
  id uuid primary key default gen_random_uuid(),
  chapter_slug text not null references public.chapters(slug)
    on update cascade on delete cascade,
  after_percent integer not null default 50 check(after_percent between 10 and 90),
  title text not null check(char_length(title) between 2 and 140),
  body text not null check(char_length(body) between 2 and 1200),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists addams_margin_public_idx
  on public.addams_margin_secrets (chapter_slug,published,after_percent);
alter table public.addams_margin_secrets enable row level security;
revoke all on public.addams_margin_secrets from public,anon,authenticated;
grant select on public.addams_margin_secrets to anon;
grant select,insert,update,delete on public.addams_margin_secrets to authenticated;
drop policy if exists "Segredos publicos somente capitulos liberados" on public.addams_margin_secrets;
create policy "Segredos publicos somente capitulos liberados"
  on public.addams_margin_secrets for select to anon
  using (
    published=true and exists(
      select 1 from public.chapters c
      where c.slug=chapter_slug and
      ((c.published=true and c.scheduled_at is null)
        or (c.scheduled_at is not null and c.scheduled_at<=now()))
    )
  );
drop policy if exists "Segredos autora consulta" on public.addams_margin_secrets;
create policy "Segredos autora consulta"
  on public.addams_margin_secrets for select to authenticated
  using(
    public.is_site_admin()
    or (published=true and exists (
      select 1 from public.chapters c where c.slug=chapter_slug
      and ((c.published=true and c.scheduled_at is null)
        or (c.scheduled_at is not null and c.scheduled_at<=now()))
    ))
  );
drop policy if exists "Segredos autora cria" on public.addams_margin_secrets;
create policy "Segredos autora cria" on public.addams_margin_secrets for insert to authenticated
  with check(public.is_site_admin());
drop policy if exists "Segredos autora atualiza" on public.addams_margin_secrets;
create policy "Segredos autora atualiza" on public.addams_margin_secrets for update to authenticated
  using(public.is_site_admin()) with check(public.is_site_admin());
drop policy if exists "Segredos autora exclui" on public.addams_margin_secrets;
create policy "Segredos autora exclui" on public.addams_margin_secrets for delete to authenticated
  using(public.is_site_admin());

-- Carimbo de atualização apenas para as tabelas novas.
create or replace function public.addams_v5_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at=now();return new;end $$;
drop trigger if exists addams_vault_touch_updated_at on public.addams_vault_entries;
create trigger addams_vault_touch_updated_at before update on public.addams_vault_entries
  for each row execute function public.addams_v5_touch_updated_at();
drop trigger if exists addams_margin_touch_updated_at on public.addams_margin_secrets;
create trigger addams_margin_touch_updated_at before update on public.addams_margin_secrets
  for each row execute function public.addams_v5_touch_updated_at();

commit;
