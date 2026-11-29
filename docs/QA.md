# Análisis, diseño y aseguramiento de calidad
Negocio: hamburguesería. Actores: administrador, supervisor/cocinero y parrillero operativo. Dos interfaces. El núcleo conserva estados Pendiente → Preparación → Listo → Entregado. La entrega es exclusiva del administrador según aclaración del equipo. Cocina notifica al marcar Listo. No se recibió el documento separado de consenso grupal; esta matriz es propuesta basada en los anexos.

| ID | Actor | Requerimiento obligatorio | Criterio de aceptación |
|---|---|---|---|
| RF01 | Ambos | Sesión y permisos | Credenciales válidas; cocina no crea pedidos |
| RF02 | Administrador | Registrar productos | Categoría, precios y personalizaciones persistidos |
| RF03 | Administrador | Capturar pedido y calcular total | 2 clásicas = $178 |
| RF04 | Administrador | Registrar pago | Solo efectivo, tarjeta o transferencia |
| RF05 | Administrador | Dos tickets | Vista de impresión cliente y supervisor |
| RF06 | Cocina | Consultar pedidos y detalle | Orden nueva visible en otra sesión |
| RF07 | Cocina | Preparación y terminado | No se pueden saltar estados |
| RF08 | Administrador | Notificación | Aviso de orden lista |
| RF09 | Administrador | Entrega | Sale de activos, queda en historial |
| RF10 | Administrador | Ventas totales, día y periodo | Sumas de pedidos cobrados |
| RF11 | Ambos | Persistencia | Datos sobreviven cierre y reinicio |

Particular: catálogo de hamburguesas y complementos. Arquitectura: navegador HTML/CSS/JS → API Node.js → Supabase PostgreSQL JSONB en nube; archivo JSON local. Sesiones aleatorias persistentes con cookie HttpOnly/SameSite; HTTPS en despliegue. Precios en centavos enteros. Productos, órdenes, detalle histórico y eventos de estado. Ventajas: instalación simple, sin dependencias; limitaciones: una instancia, sin alta disponibilidad, sin protección avanzada contra fuerza bruta; uso académico. Interfaz responsive con navegación según rol.

## Plan y catálogo de pruebas
Analista valida requisitos; diseñador revisa interfaz; desarrollador ejecuta unidad/caja blanca; tester integración, sistema, seguridad, regresión y alfa; usuarios beta ejecutan flujo real. Herramientas: node:test, navegador, herramientas de desarrollo y capturas. Precondición general: servidor iniciado y catálogo inicial, salvo pruebas automáticas que usan archivo temporal. Estado Ausente = no ejecutado. No inventar evidencia.

| ID | RF | Objetivo/tipo | Entrada y pasos | Esperado | Obtenido / estado | Evidencia |
|---|---|---|---|---|---|---|
| CP01 | RF03,07 | Unidad/caja blanca/desarrollador | npm test; cantidad 2 y 0; transición inválida | Acepta 2, rechaza 0 y salto | Aprobado | resultado-automatico.txt |
| CP02 | RF01,03,06,07,09,11 | Integración/seguridad/caja negra | npm test; sin sesión, login ambos, cocina intenta cobrar, admin cobra 2 clásicas, cocina prepara y termina; entrega rechazada a cocina y aceptada a admin | 401,403,17800 centavos, orden compartida, salto 409, entrega persistida | Aprobado | resultado-automatico.txt |
| CP03 | RF02 | Sistema/alfa | Admin registra producto $50 | Aparece en catálogo | Ausente | Capturar |
| CP04 | RF04,05 | Sistema/caja negra | Crear pedido por cada pago, imprimir | Dos tickets correctos por pedido | Ausente | Capturar |
| CP05 | RF06,08,09 | Sistema/beta/usuario | Dos dispositivos, cobrar, preparar, terminar, entregar | Aviso y retiro de activos | Ausente | Capturar |
| CP06 | RF10 | Sistema/tester | Filtrar fecha de pedido conocido | Total coincide | Ausente | Capturar |
| CP07 | RF11 | Sistema | Cerrar sesión, reiniciar servidor y entrar | Historial conservado | Ausente | Capturar |
| CP08 | RF01 | Seguridad | Login incorrecto, cocina intenta crear producto | Rechazo | Ausente | Capturar |
| CP09 | RF01–11 | Regresión | Tras cada corrección ejecutar npm test y repetir casos afectados | Sin fallos nuevos | Ausente | Guardar nueva salida |

## Registro de defectos (completar con hallazgos reales)
ID | descripción | funcionalidad | pasos | esperado | obtenido | evidencia | severidad | causa | corrección | reprueba | regresión.
No se afirma ausencia de defectos: falta validación visual, alfa/beta y revisión docente. Distinguir defecto, incumplimiento y mejora.

## Exposición 2 diciembre (10 minutos)
Analista 2 min: escenario y requisitos; diseñador 2 min: interfaces y flujo; desarrollador 3 min: demostración con dos sesiones y tickets; tester 3 min: pruebas reales, evidencias y pendientes. Revisión 1 diciembre según documento; entrega final 8 diciembre. Completar nombres de integrantes y URL de repositorio y sitio tras publicación.

## Regresión V5
Defectos reportados: cocina podía entregar (permiso incorrecto); productos nuevos carecían de categoría y configuración. Se corrigieron servidor y formulario. npm test verifica rechazo de entrega por cocina, entrega por admin, alta de cuatro categorías, rechazo de alta por cocina, precios de tamaños y extras, y total de $370. Evidencia: resultado-automatico.txt. Prueba visual y manual pendiente.

## V7
Consultar documentos numerados 02–09, que sustituyen esta matriz inicial para la entrega. Baja lógica de productos comprobada por API; prueba visual pendiente.

## Validación V7
CP12: adaptador Netlify, sesión persistente, dos pedidos concurrentes, reintento de revisión y cierre de sesión; ejecutar npm test. Resultado: aprobado con servicio REST simulado (test/cloud.test.js). CP13: desplegar, abrir dos dispositivos, cobrar, preparar, entregar y verificar persistencia en Supabase; resultado Ausente, requiere cuentas y URL reales. Evidencia automática: resultado-automatico.txt. No se ha probado la nube real.
