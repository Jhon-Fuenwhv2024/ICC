insert into ministries (name, slug, description) values
  ('Sonido', 'sonido', 'Consola, monitores, inalámbricos y refuerzo del santuario'),
  ('Alabanza', 'alabanza', 'Banda, voces e instrumentos del culto'),
  ('Multimedia', 'multimedia', 'Proyección, transmisión y captura de video'),
  ('Protocolo', 'protocolo', 'Recepción, orden del culto y atención a visitantes'),
  ('Intercesión', 'intercesion', 'Oración y cobertura espiritual de los servicios'),
  ('Infantiles', 'infantiles', 'Ministerio con niños durante los cultos');

insert into users (email, password_hash, full_name, phone, role, ministry_id, active) values
  ('admin@icc-central.org', 'scrypt$16384$8$1$xGuFG48KzZ4qEN5ELFVUaQ==$Z/6Ap5vGK+uS+W8RWeXwISCbmKtOQsvJF8H28iMvZw1AiZDnKJ9KTniGOu/INuA8IH0AYJr8vI+W1o97hGpAWg==', 'Administración Central', '3000000001', 'admin', null, true),
  ('maria.sonido@icc-central.org', 'scrypt$16384$8$1$lV4RzTeBC70+zw7w7wcSow==$Hlh2KGrX+U7g0EEf6V4IPAtug67bd9stPEnOV8j+CAjtAmg78NS/sRh4OXHKpmqQkWd/M5iUrFeeEiBW9flVMA==', 'María Restrepo', '3000000002', 'leader', (select id from ministries where slug = 'sonido'), true),
  ('pedro.alabanza@icc-central.org', 'scrypt$16384$8$1$vj5SKBWL0INMqkMDaGUQPg==$G8XKYteu4MUyDeqasL3BWYgkIsah8kkvejxdE4OOddC/OxFdvS0oLNgaMoBmL4X/Mvc2k1E1XK4Cjun1a/Drpw==', 'Pedro Gómez', '3000000003', 'leader', (select id from ministries where slug = 'alabanza'), true),
  ('lucia.media@icc-central.org', 'scrypt$16384$8$1$8TGK3DzRAjeRpUVDDwtvcw==$5aDCcSPoJ9tdzxqiXEYk3YVpH+BSV/gYL6pdY73dKZ02bplCW0c6EzjijykrJm2K9iNk9cPZe8vu55DeklLitQ==', 'Lucía Herrera', '3000000004', 'leader', (select id from ministries where slug = 'multimedia'), true),
  ('ana.servidor@icc-central.org', 'scrypt$16384$8$1$3vzpl96HFsFqoQT1vD3SKg==$27BxLOSJ+Rkv6AKDxb8NpI0JKQkFtfGM4y0L1753NQfdwx0beaneALAJpybIETPmNmiuUZZnz+UqM1mNCioYZw==', 'Ana Morales', '3000000005', 'server', (select id from ministries where slug = 'sonido'), true),
  ('carlos.servidor@icc-central.org', 'scrypt$16384$8$1$rh5XUqG8H0aW/2iyfoA0FA==$qQOgUqIHx/JVSpXZZ793xAn3AApDOHaz5eG/7d0J9wMN40SBtDnrKhzkZx8PBZG4ZhEIhvPmrHveOUlBlPkkyQ==', 'Carlos Díaz', '3000000006', 'server', (select id from ministries where slug = 'alabanza'), true),
  ('lucia.servidor@icc-central.org', 'scrypt$16384$8$1$9TYRMq8i7/5otb4n9L6JzQ==$ot7ad2qnIqB/SyIhPwkkgIomiBXDBu2waHreXj6dAV06vD/wErVCyeWFJ5bDnGWSZUKvRlt5e3TWHgPmytxzfw==', 'Lucía Vargas', '3000000007', 'server', (select id from ministries where slug = 'multimedia'), true);

insert into inventory_items (name, category, brand_model, serial_number, location, status, responsible_user_id, ministry_id, notes, registered_at) values
  ('Consola digital principal', 'sonido', 'Allen & Heath SQ-5', 'SQ5-ICC-001', 'Cabina de sonido', 'operativo', (select id from users where email = 'maria.sonido@icc-central.org'), (select id from ministries where slug = 'sonido'), 'Escena base de domingo guardada en la consola.', current_date - 120),
  ('Parlantes de sala L/R', 'sonido', 'QSC K12.2', 'QSC-K12-LR', 'Santuario, laterales del escenario', 'operativo', (select id from users where email = 'maria.sonido@icc-central.org'), (select id from ministries where slug = 'sonido'), 'Revisar anclajes cada trimestre.', current_date - 200),
  ('Sistema inalámbrico de mano', 'microfonos', 'Shure BLX288/PG58', 'BLX-ICC-014', 'Cabina de sonido', 'requiere_ajuste', (select id from users where email = 'ana.servidor@icc-central.org'), (select id from ministries where slug = 'sonido'), 'Canal B con interferencia ocasional.', current_date - 80),
  ('Micrófono de diadema pastor', 'microfonos', 'Shure MX153', 'MX153-ICC-003', 'Camerino pastoral', 'operativo', (select id from users where email = 'maria.sonido@icc-central.org'), (select id from ministries where slug = 'sonido'), null, current_date - 60),
  ('Guitarra eléctrica de culto', 'instrumentos', 'Fender Player Stratocaster', 'FEN-ICC-021', 'Sala de ensayo', 'operativo', (select id from users where email = 'pedro.alabanza@icc-central.org'), (select id from ministries where slug = 'alabanza'), 'Cuerdas cambiadas el mes pasado.', current_date - 150),
  ('Batería completa', 'instrumentos', 'Pearl Export', 'PRL-ICC-008', 'Escenario', 'en_mantenimiento', (select id from users where email = 'pedro.alabanza@icc-central.org'), (select id from ministries where slug = 'alabanza'), 'Parche del tom de piso en cambio.', current_date - 300),
  ('Teclado de escenario', 'instrumentos', 'Nord Stage 3', 'NORD-ICC-002', 'Escenario', 'operativo', (select id from users where email = 'carlos.servidor@icc-central.org'), (select id from ministries where slug = 'alabanza'), null, current_date - 90),
  ('Snake de escenario 16 canales', 'cables', 'Whirlwind 16x4', 'WH-ICC-016', 'Bodega de cables', 'operativo', (select id from users where email = 'maria.sonido@icc-central.org'), (select id from ministries where slug = 'sonido'), null, current_date - 180),
  ('Cable HDMI 15 m', 'cables', 'Genérico 4K', 'HDMI-ICC-015', 'Cabina multimedia', 'danado', (select id from users where email = 'lucia.media@icc-central.org'), (select id from ministries where slug = 'multimedia'), 'Conector flojo; no usar en transmisión.', current_date - 40),
  ('Luces PAR LED escenario', 'iluminacion', 'Chauvet SlimPAR Pro', 'CHV-ICC-PAR4', 'Puente de luces', 'operativo', (select id from users where email = 'lucia.media@icc-central.org'), (select id from ministries where slug = 'multimedia'), 'Cuatro unidades en el puente.', current_date - 110),
  ('Proyector principal', 'multimedia', 'Epson PowerLite 2250U', 'EPS-ICC-2250', 'Santuario, techo', 'operativo', (select id from users where email = 'lucia.media@icc-central.org'), (select id from ministries where slug = 'multimedia'), 'Filtro limpiado en noviembre.', current_date - 220),
  ('Cámara de transmisión', 'multimedia', 'Sony PXW-Z90', 'SNY-ICC-Z90', 'Cabina multimedia', 'prestado', (select id from users where email = 'lucia.servidor@icc-central.org'), (select id from ministries where slug = 'multimedia'), 'Prestada para el retiro de jóvenes.', current_date - 70),
  ('Atril de lectura', 'otros', 'Madera institucional', 'ATR-ICC-001', 'Escenario', 'operativo', (select id from users where email = 'admin@icc-central.org'), (select id from ministries where slug = 'protocolo'), null, current_date - 400),
  ('Botiquín de protocolo', 'otros', 'Cruz Roja básico', 'BOT-ICC-001', 'Recepción', 'requiere_ajuste', (select id from users where email = 'admin@icc-central.org'), (select id from ministries where slug = 'protocolo'), 'Faltan gasas y alcohol.', current_date - 30);

insert into inventory_loans (item_id, holder_user_id, holder_name, checkout_date, return_date, notes, recorded_by) values
  ((select id from inventory_items where serial_number = 'SNY-ICC-Z90'), (select id from users where email = 'lucia.servidor@icc-central.org'), 'Lucía Vargas', current_date - 3, null, 'Retiro de jóvenes, devolver el lunes.', (select id from users where email = 'lucia.media@icc-central.org')),
  ((select id from inventory_items where serial_number = 'FEN-ICC-021'), (select id from users where email = 'carlos.servidor@icc-central.org'), 'Carlos Díaz', current_date - 20, current_date - 18, 'Ensayo en casa, devuelta sin novedad.', (select id from users where email = 'pedro.alabanza@icc-central.org')),
  ((select id from inventory_items where serial_number = 'BLX-ICC-014'), (select id from users where email = 'ana.servidor@icc-central.org'), 'Ana Morales', current_date - 10, current_date - 10, 'Uso en culto de jóvenes.', (select id from users where email = 'maria.sonido@icc-central.org'));

insert into maintenance_schedules (item_id, interval_value, interval_unit, next_due_date) values
  ((select id from inventory_items where serial_number = 'SQ5-ICC-001'), 3, 'months', current_date - 5),
  ((select id from inventory_items where serial_number = 'QSC-K12-LR'), 6, 'months', current_date + 20),
  ((select id from inventory_items where serial_number = 'BLX-ICC-014'), 30, 'days', current_date + 4),
  ((select id from inventory_items where serial_number = 'EPS-ICC-2250'), 90, 'days', current_date + 2),
  ((select id from inventory_items where serial_number = 'PRL-ICC-008'), 2, 'months', current_date - 12),
  ((select id from inventory_items where serial_number = 'CHV-ICC-PAR4'), 4, 'months', current_date + 40),
  ((select id from inventory_items where serial_number = 'NORD-ICC-002'), 6, 'months', current_date + 60);

insert into maintenance_records (item_id, performed_on, kind, description, responsible_user_id, responsible_name, next_due_date) values
  ((select id from inventory_items where serial_number = 'SQ5-ICC-001'), current_date - 95, 'preventivo', 'Limpieza de faders, respaldo de escenas y revisión de fuentes.', (select id from users where email = 'maria.sonido@icc-central.org'), 'María Restrepo', current_date - 5),
  ((select id from inventory_items where serial_number = 'BLX-ICC-014'), current_date - 26, 'ajuste', 'Reasignación de frecuencias y prueba de alcance en el santuario.', (select id from users where email = 'ana.servidor@icc-central.org'), 'Ana Morales', current_date + 4),
  ((select id from inventory_items where serial_number = 'PRL-ICC-008'), current_date - 70, 'correctivo', 'Cambio de parche del redoblante y ajuste de tensión.', (select id from users where email = 'pedro.alabanza@icc-central.org'), 'Pedro Gómez', current_date - 12),
  ((select id from inventory_items where serial_number = 'EPS-ICC-2250'), current_date - 88, 'preventivo', 'Limpieza de filtro y verificación de horas de lámpara.', (select id from users where email = 'lucia.media@icc-central.org'), 'Lucía Herrera', current_date + 2),
  ((select id from inventory_items where serial_number = 'HDMI-ICC-015'), current_date - 6, 'correctivo', 'Diagnóstico: el conector no hace contacto estable. Queda fuera de servicio.', (select id from users where email = 'lucia.media@icc-central.org'), 'Lucía Herrera', null),
  ((select id from inventory_items where serial_number = 'QSC-K12-LR'), current_date - 160, 'preventivo', 'Revisión de anclajes, cableado y prueba de potencia.', (select id from users where email = 'maria.sonido@icc-central.org'), 'María Restrepo', current_date + 20);

insert into events (title, event_type, event_date, start_time, end_time, location, description, created_by) values
  ('Culto dominical de celebración', 'servicio', current_date + ((7 - extract(dow from current_date)::int) % 7), '09:00', '11:30', 'Santuario principal', 'Servicio general con santa cena el primer domingo del mes.', (select id from users where email = 'admin@icc-central.org')),
  ('Ensayo de alabanza', 'ensayo', current_date + 2, '19:00', '21:00', 'Santuario principal', 'Ensayo general de la banda y voces.', (select id from users where email = 'pedro.alabanza@icc-central.org')),
  ('Culto de jóvenes', 'servicio', current_date + 4, '18:30', '20:30', 'Santuario principal', 'Servicio de jóvenes con transmisión en vivo.', (select id from users where email = 'admin@icc-central.org')),
  ('Noche de oración', 'actividad', current_date + 6, '19:00', '21:00', 'Capilla', 'Cobertura de intercesión y sonido reducido.', (select id from users where email = 'admin@icc-central.org')),
  ('Culto de Nochebuena', 'evento', '2026-12-24', '18:00', '20:00', 'Santuario principal', 'Celebración familiar de Nochebuena.', (select id from users where email = 'admin@icc-central.org')),
  ('Escuela bíblica de vacaciones', 'actividad', current_date + 12, '08:00', '12:00', 'Salones infantiles', 'Apoyo de sonido, multimedia y protocolo.', (select id from users where email = 'admin@icc-central.org'));

insert into event_assignments (event_id, user_id, ministry_id, function_name, attendance_status, attendance_note, assigned_by)
select e.id, u.id, u.ministry_id, x.function_name, x.attendance_status, x.attendance_note, a.id
from (values
  ('Culto dominical de celebración', 'maria.sonido@icc-central.org', 'Dirección de sonido', 'confirmado', null),
  ('Culto dominical de celebración', 'ana.servidor@icc-central.org', 'Operación de consola', 'pendiente', null),
  ('Culto dominical de celebración', 'pedro.alabanza@icc-central.org', 'Dirección de alabanza', 'confirmado', null),
  ('Culto dominical de celebración', 'carlos.servidor@icc-central.org', 'Guitarra', 'pendiente', null),
  ('Culto dominical de celebración', 'lucia.media@icc-central.org', 'Proyección', 'confirmado', null),
  ('Culto dominical de celebración', 'lucia.servidor@icc-central.org', 'Cámara', 'pendiente', null),
  ('Ensayo de alabanza', 'pedro.alabanza@icc-central.org', 'Dirección de ensayo', 'confirmado', null),
  ('Ensayo de alabanza', 'carlos.servidor@icc-central.org', 'Guitarra', 'no_puede', 'Tengo un compromiso familiar esa noche.'),
  ('Ensayo de alabanza', 'ana.servidor@icc-central.org', 'Monitores', 'pendiente', null),
  ('Culto de jóvenes', 'ana.servidor@icc-central.org', 'Operación de consola', 'pendiente', null),
  ('Culto de jóvenes', 'lucia.servidor@icc-central.org', 'Transmisión', 'confirmado', null),
  ('Culto de jóvenes', 'maria.sonido@icc-central.org', 'Supervisión de sonido', 'pendiente', null),
  ('Noche de oración', 'ana.servidor@icc-central.org', 'Sonido de capilla', 'pendiente', null),
  ('Culto de Nochebuena', 'maria.sonido@icc-central.org', 'Dirección de sonido', 'confirmado', null),
  ('Culto de Nochebuena', 'pedro.alabanza@icc-central.org', 'Dirección de alabanza', 'pendiente', null),
  ('Culto de Nochebuena', 'lucia.media@icc-central.org', 'Proyección', 'pendiente', null),
  ('Culto de Nochebuena', 'carlos.servidor@icc-central.org', 'Bajo', 'pendiente', null)
) as x(event_title, email, function_name, attendance_status, attendance_note)
join events e on e.title = x.event_title
join users u on u.email = x.email
join users a on a.email = 'admin@icc-central.org';
