# Plan de pruebas
Objetivo: verificar RF01–RF11 y RP01–RP05, integridad de importes, permisos y trazabilidad. Alcance: navegador, API, archivo persistente y despliegue. Excluye pagos reales y pruebas de carga comercial.
## Estrategia y responsables
Analista valida criterios y consenso; diseñador revisa interfaz responsive; desarrollador ejecuta unidad/caja blanca con node:test; tester ejecuta integración/caja negra, seguridad, sistema y regresión; usuarios externos ejecutan beta; equipo ejecuta alfa antes de revisión. Nombres pendientes de completar por equipo.
## Procedimiento
Preparar Node 20+, ejecutar npm test con archivo temporal; iniciar servidor local con catálogo de prueba; abrir sesiones separadas; ejecutar catálogo de casos y capturar resultados con folio, fecha y versión. Registrar defectos con severidad, corregir, repetir caso y regresión. Herramientas: VS Code, Node test, navegador, DevTools, impresión PDF y GitHub.
## Criterios de salida
Todos los obligatorios aprobados, sin defectos críticos abiertos, evidencias reales y revisión docente. Estado Ausente si no ejecutado. Alfa: equipo realiza flujo completo local; beta: usuario ajeno realiza pedido desde URL pública. Seguridad: acceso sin sesión, permisos, transiciones y entradas inválidas. Regresión: repetir suite y casos visuales afectados tras cada cambio.

## Validación V7
CP12: adaptador Netlify, sesión persistente, dos pedidos concurrentes, reintento de revisión y cierre de sesión; ejecutar npm test. Resultado: aprobado con servicio REST simulado (test/cloud.test.js). CP13: desplegar, abrir dos dispositivos, cobrar, preparar, entregar y verificar persistencia en Supabase; resultado Ausente, requiere cuentas y URL reales. Evidencia automática: resultado-automatico.txt. No se ha probado la nube real.
