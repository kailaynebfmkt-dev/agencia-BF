-- =====================================================================
--  Agência BF — rode este arquivo INTEIRO uma vez no Supabase
--  (SQL Editor > New query > cole > Run).
--  Depois siga a PARTE FINAL para criar o primeiro Admin.
-- =====================================================================

-- Quem tem acesso ao painel. Ter login NÃO basta: precisa estar aqui.
create table public.profiles (
  id        uuid primary key references auth.users (id) on delete cascade,
  nome      text not null,
  email     text not null,
  papel     text not null default 'equipe' check (papel in ('admin', 'equipe')),
  criado_em timestamptz not null default now()
);

create table public.leads (
  id            uuid primary key default gen_random_uuid(),
  criado_em     timestamptz not null default now(),
  nome          text not null,
  whatsapp      text not null,
  email         text,
  empresa       text not null,
  ramo          text,
  instagram     text,
  cidade        text not null,
  tem_site      text,
  tipo_previa   text not null,
  fotos_videos  text,
  investimento  text,
  mensagem      text,
  consentimento boolean not null default true,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  utm_content   text,
  url_origem    text,
  referrer      text,
  ip_hash       text,
  status        text not null default 'novo' check (status in
    ('novo', 'contato', 'conversando', 'reuniao', 'previa', 'proposta', 'fechado', 'perdido'))
);
create index leads_criado_em on public.leads (criado_em desc);
create index leads_ip on public.leads (ip_hash, criado_em);

create table public.lead_notes (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete cascade,
  texto      text not null check (length(trim(texto)) between 1 and 4000),
  autor_id   uuid,
  autor_nome text,
  criado_em  timestamptz not null default now()
);
create index lead_notes_lead on public.lead_notes (lead_id, criado_em);

create table public.lead_status_history (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid not null references public.leads (id) on delete cascade,
  de           text not null,
  para         text not null,
  usuario_id   uuid,
  usuario_nome text,
  criado_em    timestamptz not null default now()
);
create index lead_status_history_lead on public.lead_status_history (lead_id, criado_em);

-- ---------- Funções ----------
create function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid())
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.papel = 'admin')
$$;

-- autor e data da anotação são definidos pelo banco, não pelo navegador
create function public.assinar_nota() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.autor_id := auth.uid();
  new.autor_nome := (select p.nome from public.profiles p where p.id = auth.uid());
  new.criado_em := now();
  return new;
end $$;
create trigger lead_notes_autor before insert on public.lead_notes
  for each row execute function public.assinar_nota();

-- registra quem mudou o status e quando
create function public.registrar_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.lead_status_history (lead_id, de, para, usuario_id, usuario_nome)
  values (new.id, old.status, new.status, auth.uid(),
          (select p.nome from public.profiles p where p.id = auth.uid()));
  return new;
end $$;
create trigger leads_status after update of status on public.leads
  for each row when (old.status is distinct from new.status)
  execute function public.registrar_status();

-- Gravação do formulário (só o servidor chama). Limite: 5 envios por hora por IP.
create function public.registrar_lead(dados jsonb, ip text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(ip));
  if (select count(*) from public.leads l
      where l.ip_hash = ip and l.criado_em > now() - interval '1 hour') >= 5 then
    return 'limite';
  end if;
  insert into public.leads (nome, whatsapp, email, empresa, ramo, instagram, cidade, tem_site,
    tipo_previa, fotos_videos, investimento, mensagem, utm_source, utm_medium, utm_campaign,
    utm_content, url_origem, referrer, ip_hash)
  values (dados->>'nome', dados->>'whatsapp', nullif(dados->>'email', ''), dados->>'empresa',
    nullif(dados->>'ramo', ''), nullif(dados->>'instagram', ''), dados->>'cidade',
    nullif(dados->>'tem_site', ''), dados->>'tipo_previa', nullif(dados->>'fotos_videos', ''),
    nullif(dados->>'investimento', ''), nullif(dados->>'mensagem', ''),
    nullif(dados->>'utm_source', ''), nullif(dados->>'utm_medium', ''),
    nullif(dados->>'utm_campaign', ''), nullif(dados->>'utm_content', ''),
    nullif(dados->>'url_origem', ''), nullif(dados->>'referrer', ''), ip);
  return 'ok';
end $$;

revoke execute on function public.registrar_lead(jsonb, text) from public, anon, authenticated;
grant execute on function public.registrar_lead(jsonb, text) to service_role;

-- ---------- Segurança (Row Level Security) ----------
-- Anônimo não lê nem grava nada direto: o formulário passa pelo servidor (/api/lead),
-- que aplica o honeypot e o limite por IP antes de inserir.
alter table public.profiles            enable row level security;
alter table public.leads               enable row level security;
alter table public.lead_notes          enable row level security;
alter table public.lead_status_history enable row level security;

revoke all on public.profiles, public.leads, public.lead_notes, public.lead_status_history
  from anon, authenticated;
grant select on public.profiles, public.leads, public.lead_notes, public.lead_status_history to authenticated;
grant update (status) on public.leads to authenticated;
grant insert (lead_id, texto) on public.lead_notes to authenticated;
grant all on public.profiles, public.leads, public.lead_notes, public.lead_status_history to service_role;

-- Gerenciar usuários só é possível pelo servidor (/api/users), que exige papel Admin.
create policy perfis_ler on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy leads_ler on public.leads for select to authenticated using (public.is_member());
create policy leads_status on public.leads for update to authenticated
  using (public.is_member()) with check (public.is_member());
create policy notas_ler on public.lead_notes for select to authenticated using (public.is_member());
create policy notas_escrever on public.lead_notes for insert to authenticated with check (public.is_member());
create policy historico_ler on public.lead_status_history for select to authenticated using (public.is_member());

-- =====================================================================
--  PARTE FINAL — PRIMEIRO ADMIN
--  1) Em Authentication > Users > Add user > Create new user,
--     informe o e-mail e a senha e marque "Auto Confirm User".
--  2) Troque o nome e o e-mail abaixo, selecione só estas 3 linhas
--     (sem os "--") e clique em Run:
--
-- insert into public.profiles (id, nome, email, papel)
-- select id, 'Seu Nome', email, 'admin' from auth.users
-- where email = 'seu-email@exemplo.com';
-- =====================================================================
