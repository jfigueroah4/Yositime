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
  ('Ver un anime o serie juntos', 'Ponernos cómodos por la tarde y maratonear los capítulos que más te gusten.', '📺', true),
  ('Leer un manhwa juntos', 'Tarde tranqui leyendo un manhwa bueno y comentando cada capítulo.', '📖', true),
  ('Ver una película de tarde', 'Elegir una peli buena, snacks ricos y pasarla chill.', '🎬', true),
  ('Ir a comer pizza', 'Ir por una pizza deliciosa de las que más te gustan.', '🍕', true),
  ('Ir por hamburguesas', 'Salir por unas hamburguesas riquísimas con papitas.', '🍔', true),
  ('Helado y paseo en la tarde', 'Ir por nuestro sabor favorito y caminar platicando sin prisa.', '🍦', true),
  ('Tarde de café y postres', 'Elegir una cafetería bonita y compartir un pastelito.', '🍰', true),
  ('Pintar juntos con música', 'Lienzos chiquitos, acuarelas y dibujar algo creativo.', '🎨', true),
  ('Picnic de tarde', 'Manta blanca, fresas, limonada y nuestra playlist favorita.', '🧺', true)
) as seed(titulo, descripcion, emoji, activo)
where not exists (select 1 from public.planes limit 1);

-- =====================================================================
-- Invitaciones sugeridas por mes (sin fecha exacta: ella elige el día)
-- =====================================================================
insert into public.invitaciones (creada_por, titulo, mensaje, fecha, estado)
select * from (values
  ('yo', 'Nuestro intercambio de regalos 🎁', 'Sugerencia para Enero: empezar el año con detallitos bonitos.', null::date, 'pendiente'),
  ('yo', 'Tarde de postres en febrero 💌', 'Sugerencia para Febrero: comidita rica, postres y buena música.', null::date, 'pendiente'),
  ('yo', 'Picnic de tarde 🧺', 'Sugerencia para Marzo: manta blanca, fresas y fotos chill.', null::date, 'pendiente'),
  ('yo', 'Tarde de helado y paseo 🍦', 'Sugerencia para Abril: ir por nuestro sabor favorito y platicar sin prisa.', null::date, 'pendiente'),
  ('yo', 'Pintar juntos con música 🎨', 'Sugerencia para Mayo: lienzos chiquitos, acuarelas y pasar el rato.', null::date, 'pendiente'),
  ('yo', 'Tarde de pelis y palomitas 🎬', 'Sugerencia para Junio: snacks ricos y maratón tranquila.', null::date, 'pendiente'),
  ('yo', 'Tarde de café y postres ☕', 'Sugerencia para Julio: buscar una cafetería bonita y compartir pastelito.', null::date, 'pendiente'),
  ('yo', 'Ir a comer pizza o hamburguesas 🍕', 'Sugerencia para Agosto: elegir tu lugar favorito.', null::date, 'pendiente'),
  ('yo', 'Sesión de fotos de recuerdos 📸', 'Sugerencia para Septiembre: un día bonito para llenar la galería.', null::date, 'pendiente'),
  ('yo', 'Tarde de anime o serie 📺', 'Sugerencia para Octubre: ponernos cómodos y ver varios capítulos.', null::date, 'pendiente'),
  ('yo', 'Paseo en la tarde 🌙', 'Sugerencia para Noviembre: salir a platicar de todo lo vivido este año.', null::date, 'pendiente'),
  ('yo', 'Tarde navideña 🎀', 'Sugerencia para Diciembre: chocolatito, detallitos y cerrar el año felices.', null::date, 'pendiente')
) as seed(creada_por, titulo, mensaje, fecha, estado)
where not exists (select 1 from public.invitaciones limit 1);
