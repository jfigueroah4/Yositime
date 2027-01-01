-- =====================================================================
-- Yositime — Esquema de base de datos para Supabase
-- Seguridad: RLS activado SIN políticas públicas.
-- Todo el acceso se realiza desde el servidor usando SUPABASE_SERVICE_ROLE_KEY.
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Tabla de planes (pool de ideas para el sobre animado)
create table if not exists public.planes (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text not null default '',
  emoji text not null default '🎀',
  imagen_url text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Tabla de invitaciones (planes agendados, propuestas de ella y rechazos)
create table if not exists public.invitaciones (
  id uuid primary key default gen_random_uuid(),
  creada_por text not null check (creada_por in ('yo', 'ella')),
  plan_id uuid references public.planes(id) on delete set null,
  titulo text not null,
  mensaje text not null default '',
  fecha date,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada')),
  created_at timestamptz not null default now()
);

-- 3. Tabla de fotos (galería y fotos de planes)
create table if not exists public.fotos (
  id uuid primary key default gen_random_uuid(),
  invitacion_id uuid references public.invitaciones(id) on delete set null,
  ruta text not null,
  frase text not null default '',
  fecha date not null,
  created_at timestamptz not null default now()
);

-- Índices útiles para consultas por mes/fecha y estado
create index if not exists idx_planes_activo on public.planes(activo);
create index if not exists idx_invitaciones_fecha on public.invitaciones(fecha);
create index if not exists idx_invitaciones_estado on public.invitaciones(estado);
create index if not exists idx_fotos_fecha on public.fotos(fecha);
create index if not exists idx_fotos_invitacion on public.fotos(invitacion_id);

-- =====================================================================
-- RLS ACTIVADO SIN POLÍTICAS PÚBLICAS
-- Nadie con la anon key puede leer ni escribir directamente.
-- Solo el servidor (con service_role) puede acceder.
-- =====================================================================
alter table public.planes enable row level security;
alter table public.invitaciones enable row level security;
alter table public.fotos enable row level security;

revoke all on public.planes from anon, authenticated;
revoke all on public.invitaciones from anon, authenticated;
revoke all on public.fotos from anon, authenticated;

grant usage on schema public to service_role;
grant all privileges on table public.planes to service_role;
grant all privileges on table public.invitaciones to service_role;
grant all privileges on table public.fotos to service_role;

-- =====================================================================
-- Bucket privado de Storage: fotos
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'fotos',
  'fotos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic']
)
on conflict (id) do update
set public = false;

-- =====================================================================
-- Planes iniciales de ejemplo (opcional, puedes editarlos en /panel)
-- =====================================================================
insert into public.planes (titulo, descripcion, emoji, activo)
select * from (values
  ('Picnic rosado al atardecer', 'Manta blanca, fresas, limonada y nuestra playlist favorita.', '🧺', true),
  ('Noche de pelis y palomitas', 'Pijamas, cobija suavecita y maratón de películas románticas.', '🎬', true),
  ('Helado y paseo de la mano', 'Ir por nuestro sabor favorito y caminar viendo las luces.', '🍦', true),
  ('Tarde de café y postres', 'Elegir una cafetería bonita y compartir un pastelito.', '🍰', true),
  ('Pintar juntos con música', 'Lienzos chiquitos, acuarelas y dibujar algo para el otro.', '🎨', true),
  ('Cena casera especial', 'Cocinar juntos pasta o pizza en forma de corazón.', '🍝', true)
) as seed(titulo, descripcion, emoji, activo)
where not exists (select 1 from public.planes limit 1);

-- =====================================================================
-- Invitaciones sugeridas por mes (opcional, empezando con Enero)
-- =====================================================================
insert into public.invitaciones (creada_por, titulo, mensaje, fecha, estado)
select * from (values
  ('yo', 'Nuestro intercambio de regalos 🎁', 'Para empezar el año consintiéndonos bonito jeje.', '2027-01-15'::date, 'pendiente'),
  ('yo', 'Cita de San Valentín rosada 💌', 'Comidita rica, postres y musiquita bonita.', '2027-02-14'::date, 'pendiente'),
  ('yo', 'Picnic primaveral al atardecer 🧺', 'Manta blanca, fresas y muchas fotos juntos.', '2027-03-20'::date, 'pendiente'),
  ('yo', 'Tarde de helado y paseo 🍦', 'Por nuestro sabor favorito y caminar sin prisa.', '2027-04-18'::date, 'pendiente'),
  ('yo', 'Pintar juntos con música 🎨', 'Lienzos chiquitos, acuarelas y dibujar algo para el otro.', '2027-05-16'::date, 'pendiente'),
  ('yo', 'Noche de pelis y palomitas 🎬', 'Pijamas, cobija suavecita y maratón.', '2027-06-19'::date, 'pendiente'),
  ('yo', 'Tarde de café y postres ☕', 'Buscar una cafetería bonita y compartir pastelito.', '2027-07-17'::date, 'pendiente'),
  ('yo', 'Cena casera especial 🍝', 'Cocinar juntos pasta o pizza en forma de corazón.', '2027-08-21'::date, 'pendiente'),
  ('yo', 'Sesión de fotos de recuerdos 📸', 'Un día bonito para llenar la galería.', '2027-09-18'::date, 'pendiente'),
  ('yo', 'Noche de pelis de otoño 🧸', 'Manta, chocolate caliente y abrazos.', '2027-10-23'::date, 'pendiente'),
  ('yo', 'Paseo viendo lucecitas 🌙', 'Salir a platicar de todo lo vivido este año.', '2027-11-20'::date, 'pendiente'),
  ('yo', 'Noche navideña juntos 🎀', 'Chocolatito, detallitos y cerrar el año felices.', '2027-12-19'::date, 'pendiente')
) as seed(creada_por, titulo, mensaje, fecha, estado)
where not exists (select 1 from public.invitaciones limit 1);
