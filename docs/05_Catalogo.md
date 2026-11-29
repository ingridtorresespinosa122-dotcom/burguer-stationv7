# Catálogo de casos de prueba
Precondición común: versión V7, Node 20+, catálogo inicial; para manuales servidor iniciado y sesiones separadas. Automáticos usan archivo temporal. Aprobación si resultado observado coincide íntegramente con esperado.
| ID / RF | Objetivo y tipo | Datos y pasos | Esperado | Obtenido / estado / evidencia |
|---|---|---|---|---|
| CP01 RF03,07 | Unidad/caja blanca | npm test; cantidad 2 y 0, salto de estado | Acepta 2, rechaza 0 y salto | Aprobado; log |
| CP02 RF01,03,06,07,09,11 | Integración/seguridad | npm test; sin sesión; login; caja cobra 2 clásicas; cocina prepara y termina; caja entrega | 401 sin sesión, 403 cocina cobra, $178, 409 entrega cocina, persistencia | Aprobado; log |
| CP03 RF02,RP01,02 | Integración | npm test; alta cuatro categorías, extras y tamaños; precio inválido | Total $370, rechazo de alta cocina y tamaño incompleto | Aprobado; log |
| CP04 RP04 | Integración/regresión | npm test; eliminar cuatro categorías con admin; repetir sin sesión y cocina; intentar comprar producto eliminado | 200 admin, 401/403, 404 repetición, menú sin producto, pedido previo intacto | Aprobado; log |
| CP05 RF04,05 | Sistema/alfa | Caja crea tres pedidos, uno por forma de pago; abre tickets e imprime PDF | Dos tickets por pedido, folio y total iguales | Ausente; capturar |
| CP06 RF06,08,09 | Sistema/beta | Dos dispositivos; cobrar, preparar, marcar listo, entregar | Aviso a caja, entrega exclusiva, historial | Ausente; capturar |
| CP07 RF10 | Sistema | Crear pedido conocido, filtrar fecha actual y periodo vacío | Sumas correctas y cero en periodo vacío | Ausente; capturar |
| CP08 RF11 | Sistema | Cerrar sesión, detener servidor, reiniciar y consultar folio | Datos conservados | Ausente; capturar |
| CP09 RP03,05 | Usuario/beta | Abrir raíz, logo, personalizar, enviar pedido, consultar Mis pedidos | Inicio visible, seguimiento correcto | Ausente; capturar |
| CP10 RP04 | Sistema/alfa | Admin pulsa eliminar; cancelar; repetir y confirmar; recargar cliente | Cancelar conserva; confirmar oculta | Ausente; capturar |
| CP11 RF01 | Seguridad manual | Contraseña incorrecta y acceso a panel sin sesión | Acceso denegado | Ausente; capturar |

## Validación V7
CP12: adaptador Netlify, sesión persistente, dos pedidos concurrentes, reintento de revisión y cierre de sesión; ejecutar npm test. Resultado: aprobado con servicio REST simulado (test/cloud.test.js). CP13: desplegar, abrir dos dispositivos, cobrar, preparar, entregar y verificar persistencia en Supabase; resultado Ausente, requiere cuentas y URL reales. Evidencia automática: resultado-automatico.txt. No se ha probado la nube real.
