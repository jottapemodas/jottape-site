create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null, categoria text not null, subcategoria text not null,
  preco numeric(10,2) not null check (preco >= 0),
  descricao text default '', tamanhos text default '', cores text default '',
  estoque int not null default 0 check (estoque >= 0),
  imagem text default '', visivel boolean not null default true,
  criado_em timestamptz not null default now()
);
alter table public.produtos enable row level security;
create policy "vitrine" on public.produtos for select using (visivel);
create policy "admin" on public.produtos for all to authenticated
  using (auth.jwt()->>'email' = 'admin@jottape.app')
  with check (auth.jwt()->>'email' = 'admin@jottape.app');
insert into storage.buckets (id, name, public) values ('produtos','produtos',true);
create policy "admin fotos" on storage.objects for all to authenticated
  using (bucket_id = 'produtos' and auth.jwt()->>'email' = 'admin@jottape.app')
  with check (bucket_id = 'produtos' and auth.jwt()->>'email' = 'admin@jottape.app');
