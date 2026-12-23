# Gestión ICC Central

Aplicación interna en español para la Iglesia Cristiana Cuadrangular Central: inventario, mantenimiento, agenda de servidores y portal de asistencia.

## Requisitos

- Node.js 20 o superior
- npm

## Cómo ejecutar en local

```bash
npm install
env -u DATABASE_URL npm run dev
```

Abra `http://localhost:3000`. Sin `DATABASE_URL`, la app usa PGlite y guarda los datos en `.pglite/`.

Para producción local:

```bash
env -u DATABASE_URL npm run build
env -u DATABASE_URL npm start
```

En el hospedaje publicado, `DATABASE_URL` lo entrega la plataforma. Las migraciones están en `migrations/` y el build ejecuta `scripts/migrate.mjs`.

## Roles

- **Administrador**: control total, usuarios, ajustes de identidad y todos los módulos.
- **Líder de ministerio**: inventario y mantenimiento de su área; agenda y asignación de sus servidores.
- **Servidor**: consulta servicios, confirma asistencia o informa que no puede asistir.

El administrador cambia su contraseña en **Mi cuenta**. También puede restablecer la de otra persona en **Usuarios**. En **Ajustes** edita el nombre, el lema, el logo y los colores de la iglesia.

Los datos de ejemplo se pueden editar o eliminar desde cada pantalla.

## Publicación

La app declara Postgres en `cursor-app.json`. Debe publicarse como aplicación **pública** con el inicio de sesión propio de la iglesia.
