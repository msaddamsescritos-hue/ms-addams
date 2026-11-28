-- MS. ADDAMS | Universo Literário 6.0
-- Executar após o schema base e agendamento-capitulos.sql (pode executar novamente).
-- Não altera nem remove capítulos, cartas, estatísticas ou qualquer tabela anterior.
begin;

create table if not exists public.addams_experiences_v6 (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('mirror','drawer','aside','doors','mural','welcome')),
  chapter_slug text references public.chapters(slug) on update cascade on delete cascade,
  title text not null check(char_length(title) between 2 and 140),
  prompt text not null default '' check(char_length(prompt) <= 650),
  entries jsonb not null default '[]'::jsonb
    check (jsonb_typeof(entries) = 'array'
      and jsonb_array_length(entries) between 0 and 8
      and char_length(entries::text) <= 9000),
  position_pct smallint not null default 55 check(position_pct between 10 and 90),
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint addams_experience_scopes check
    ((kind in ('drawer','welcome') and chapter_slug is null)
      or (kind in ('mirror','aside','mural') and chapter_slug is not null)
      or kind='doors')
);
create index if not exists addams_experience_v6_visible_idx
  on public.addams_experiences_v6 (kind,published,chapter_slug,sort_order);
alter table public.addams_experiences_v6 enable row level security;
revoke all on public.addams_experiences_v6 from public,anon,authenticated;
grant select on public.addams_experiences_v6 to anon,authenticated;
grant insert,update,delete on public.addams_experiences_v6 to authenticated;

drop policy if exists "Experiencias V6 publicas" on public.addams_experiences_v6;
create policy "Experiencias V6 publicas"
  on public.addams_experiences_v6 for select to anon
  using (
    published and
    (chapter_slug is null or exists (
      select 1 from public.chapters c where c.slug=chapter_slug and
      ((c.published=true and c.scheduled_at is null)
        or (c.scheduled_at is not null and c.scheduled_at<=now()))
    ))
  );
drop policy if exists "Experiencias V6 autora consulta" on public.addams_experiences_v6;
create policy "Experiencias V6 autora consulta"
  on public.addams_experiences_v6 for select to authenticated
  using (
    public.is_site_admin()
    or (published and
    (chapter_slug is null or exists (
      select 1 from public.chapters c where c.slug=chapter_slug and
      ((c.published=true and c.scheduled_at is null)
        or (c.scheduled_at is not null and c.scheduled_at<=now()))
    )))
  );
drop policy if exists "Experiencias V6 autora cria" on public.addams_experiences_v6;
create policy "Experiencias V6 autora cria"
  on public.addams_experiences_v6 for insert to authenticated
  with check (public.is_site_admin());
drop policy if exists "Experiencias V6 autora altera" on public.addams_experiences_v6;
create policy "Experiencias V6 autora altera"
  on public.addams_experiences_v6 for update to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Experiencias V6 autora exclui" on public.addams_experiences_v6;
create policy "Experiencias V6 autora exclui"
  on public.addams_experiences_v6 for delete to authenticated
  using (public.is_site_admin());

-- Cada navegador vota com token aleatório independente, nunca com nome ou email.
-- A tabela de votos não possui grants diretos ao público; só RPCs verificadas.
create table if not exists public.addams_mural_ballots_v6 (
  experience_id uuid not null references public.addams_experiences_v6(id) on delete cascade,
  vote_token uuid not null,
  choice_index smallint not null check (choice_index between 0 and 7),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (experience_id,vote_token)
);
create index if not exists addams_mural_ballots_v6_count
  on public.addams_mural_ballots_v6 (experience_id,choice_index);
alter table public.addams_mural_ballots_v6 enable row level security;
revoke all on public.addams_mural_ballots_v6 from public,anon,authenticated;

-- Retorna dados de contagem, não tokens, comentários nem identificadores pessoais.
create or replace function public.addams_mural_totals_v6(p_experience uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_count int;
  v_active boolean;
  v_result jsonb;
begin
  select jsonb_array_length(e.entries),
    e.published and e.kind='mural' and e.chapter_slug is not null
    and exists(select 1 from public.chapters c where c.slug=e.chapter_slug
      and ((c.published=true and c.scheduled_at is null)
        or (c.scheduled_at is not null and c.scheduled_at<=now())))
  into v_count,v_active
  from public.addams_experiences_v6 e where e.id=p_experience;
  if not coalesce(v_active,false) then return null; end if;
  select jsonb_build_object(
    'total',count(*)::int,
    'counts',coalesce((
      select jsonb_agg(coalesce(x.total,0) order by i.pos)
      from generate_series(0,v_count-1) i(pos)
      left join (
        select choice_index,count(*)::int as total
        from public.addams_mural_ballots_v6
        where experience_id=p_experience group by choice_index
      ) x on x.choice_index=i.pos
    ),'[]'::jsonb)
  ) into v_result
  from public.addams_mural_ballots_v6 where experience_id=p_experience;
  return v_result;
end $$;

create or replace function public.addams_mural_vote_v6(
  p_experience uuid,p_token uuid,p_choice smallint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_options int;
  v_allowed boolean;
begin
  if p_experience is null or p_token is null or p_choice is null then
    raise exception 'Voto inválido';
  end if;
  select jsonb_array_length(e.entries),
    e.published and e.kind='mural' and e.chapter_slug is not null
    and exists(select 1 from public.chapters c where c.slug=e.chapter_slug
      and ((c.published=true and c.scheduled_at is null)
        or (c.scheduled_at is not null and c.scheduled_at<=now())))
  into v_options,v_allowed
  from public.addams_experiences_v6 e where e.id=p_experience;
  if not coalesce(v_allowed,false)
    or p_choice < 0 or p_choice >= coalesce(v_options,0) then
    raise exception 'Esta escolha não está disponível';
  end if;
  insert into public.addams_mural_ballots_v6(experience_id,vote_token,choice_index)
  values(p_experience,p_token,p_choice)
  on conflict (experience_id,vote_token) do update
    set choice_index=excluded.choice_index,updated_at=now();
  return public.addams_mural_totals_v6(p_experience);
end $$;
revoke all on function public.addams_mural_totals_v6(uuid) from public,anon,authenticated;
revoke all on function public.addams_mural_vote_v6(uuid,uuid,smallint) from public,anon,authenticated;
grant execute on function public.addams_mural_totals_v6(uuid) to anon,authenticated;
grant execute on function public.addams_mural_vote_v6(uuid,uuid,smallint) to anon,authenticated;

create or replace function public.addams_v6_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $
begin new.updated_at=now();return new;end $;

drop trigger if exists addams_experiences_v6_touch on public.addams_experiences_v6;
create trigger addams_experiences_v6_touch
before update on public.addams_experiences_v6
for each row execute function public.addams_v6_touch_updated_at();

commit;
