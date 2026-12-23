create table if not exists ministries (
  id serial primary key,
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id serial primary key,
  email text not null unique,
  password_hash text not null,
  full_name text not null,
  phone text,
  role text not null check (role in ('admin', 'leader', 'server')),
  ministry_id integer references ministries(id),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id serial primary key,
  user_id integer not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists login_attempts (
  id serial primary key,
  email text not null,
  attempted_at timestamptz not null default now(),
  success boolean not null default false
);

create table if not exists inventory_items (
  id serial primary key,
  name text not null,
  category text not null check (category in ('sonido', 'instrumentos', 'microfonos', 'cables', 'iluminacion', 'multimedia', 'otros')),
  brand_model text,
  serial_number text,
  location text,
  status text not null check (status in ('operativo', 'en_mantenimiento', 'requiere_ajuste', 'danado', 'prestado')),
  responsible_user_id integer references users(id),
  ministry_id integer references ministries(id),
  notes text,
  registered_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists inventory_loans (
  id serial primary key,
  item_id integer not null references inventory_items(id) on delete cascade,
  holder_user_id integer references users(id),
  holder_name text not null,
  checkout_date date not null,
  return_date date,
  notes text,
  recorded_by integer references users(id),
  created_at timestamptz not null default now()
);

create table if not exists maintenance_schedules (
  id serial primary key,
  item_id integer not null unique references inventory_items(id) on delete cascade,
  interval_value integer not null check (interval_value > 0),
  interval_unit text not null check (interval_unit in ('days', 'months')),
  next_due_date date,
  created_at timestamptz not null default now()
);

create table if not exists maintenance_records (
  id serial primary key,
  item_id integer not null references inventory_items(id) on delete cascade,
  performed_on date not null,
  kind text not null check (kind in ('preventivo', 'correctivo', 'ajuste')),
  description text not null,
  responsible_user_id integer references users(id),
  responsible_name text not null,
  next_due_date date,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id serial primary key,
  title text not null,
  event_type text not null check (event_type in ('servicio', 'ensayo', 'actividad', 'evento')),
  event_date date not null,
  start_time time,
  end_time time,
  location text,
  description text,
  created_by integer references users(id),
  created_at timestamptz not null default now()
);

create table if not exists event_assignments (
  id serial primary key,
  event_id integer not null references events(id) on delete cascade,
  user_id integer not null references users(id),
  ministry_id integer references ministries(id),
  function_name text not null,
  attendance_status text not null default 'pendiente' check (attendance_status in ('pendiente', 'confirmado', 'no_puede')),
  attendance_note text,
  assigned_by integer references users(id),
  created_at timestamptz not null default now(),
  unique (event_id, user_id, function_name)
);

create index if not exists idx_users_ministry on users(ministry_id);
create index if not exists idx_sessions_user on sessions(user_id);
create index if not exists idx_sessions_expires on sessions(expires_at);
create index if not exists idx_login_attempts_email on login_attempts(email, attempted_at);
create index if not exists idx_inventory_category on inventory_items(category);
create index if not exists idx_inventory_status on inventory_items(status);
create index if not exists idx_inventory_ministry on inventory_items(ministry_id);
create index if not exists idx_loans_item on inventory_loans(item_id);
create index if not exists idx_maint_records_item on maintenance_records(item_id);
create index if not exists idx_events_date on events(event_date);
create index if not exists idx_assignments_user on event_assignments(user_id);
create index if not exists idx_assignments_event on event_assignments(event_id);
