# Burger Station V7
Proyecto académico. Diseño y flujo V6 conservados. Local: Node 20+, npm start, http://localhost:3000. Usuarios admin / Admin2026! y cocina / Cocina2026! (solo local). npm test ejecuta pruebas locales y adaptador con REST simulado.

## Publicación gratuita
1. Supabase: crear proyecto Free, SQL Editor → New query → pegar schema.sql completo → Run. En Connect/Settings copiar Project URL y clave legacy service_role (no anon). Nunca publicar la clave.
2. GitHub: subir contenido de esta carpeta, incluyendo netlify.toml y netlify/functions/api.js. Excluir data, .env y claves.
3. Netlify: Add new project → Import existing project → GitHub → repositorio. Build command vacío, publish public, functions netlify/functions. Añadir variables SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD y KITCHEN_PASSWORD (contraseñas nuevas). Variables disponibles para Functions. Deploy/redeploy.
4. Abrir URL asignada y comprobar menú, login, pedido, cocina y entrega desde dos navegadores. La nube inicia con catálogo semilla, no importa pedidos locales automáticamente. No requiere MySQL.

PostgreSQL almacena un documento JSONB con revisión optimista para evitar escrituras perdidas; no es esquema normalizado. RLS y permisos restringen acceso al backend. Sesiones persistentes. Planes gratuitos sujetos a cuotas y pausas; cerrar paneles al terminar. Actualización de panel cada 15 segundos. No se ha realizado despliegue real ni prueba visual. Ver docs/09_Manual.md y demás entregables.
