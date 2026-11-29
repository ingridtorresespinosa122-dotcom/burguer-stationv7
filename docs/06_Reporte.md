# Reporte de ejecución
Versión V7 · ejecución automatizada en entorno de desarrollo. Comando npm test. Evidencia original: resultado-automatico.txt; código: test/kernel.test.js. Tres subpruebas ejecutadas, tres aprobadas, cero fallidas. CP01–CP04 son grupos de verificaciones dentro de esas dos subpruebas, no cuatro ejecuciones independientes.
| Caso | Resultado observado | Estado |
|---|---|---|
| CP01 | Validaciones y transición inválida comprobadas | Aprobado |
| CP02 | Permisos, total 17800 centavos, ciclo y archivo persistido | Aprobado |
| CP03 | Cuatro altas y total 37000 centavos; entradas inválidas rechazadas | Aprobado |
| CP04 | Cuatro bajas, permisos, menú, rechazo de recompra y conservación del pedido | Aprobado |
| CP05–CP11 | Sin ejecución manual documentada | Ausente |
No se afirma aprobación de interfaz, impresión, reinicio real, beta ni despliegue. Completar cada caso con fecha, responsable, resultado y evidencia antes de entrega.

## Validación V7
CP12: adaptador Netlify, sesión persistente, dos pedidos concurrentes, reintento de revisión y cierre de sesión; ejecutar npm test. Resultado: aprobado con servicio REST simulado (test/cloud.test.js). CP13: desplegar, abrir dos dispositivos, cobrar, preparar, entregar y verificar persistencia en Supabase; resultado Ausente, requiere cuentas y URL reales. Evidencia automática: resultado-automatico.txt. No se ha probado la nube real.
