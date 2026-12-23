create table if not exists church_settings (
  id integer primary key default 1 check (id = 1),
  full_name text not null default 'Iglesia Cristiana Cuadrangular Central',
  short_name text not null default 'ICC Central',
  motto text not null default 'Gestión interna',
  welcome_message text,
  location text,
  accent_color text not null default '#2563eb',
  logo_bytes bytea,
  logo_mime text,
  logo_updated_at timestamptz,
  updated_at timestamptz not null default now()
);

insert into church_settings (id, full_name, short_name, motto, welcome_message, location, accent_color)
values (
  1,
  'Iglesia Cristiana Cuadrangular Central',
  'ICC Central',
  'Gestión interna',
  'Bienvenidos al sistema interno de la iglesia.',
  null,
  '#2563eb'
)
on conflict (id) do nothing;
