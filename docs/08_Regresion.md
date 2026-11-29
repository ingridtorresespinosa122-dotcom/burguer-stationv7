# Evidencias de regresión
Tras incorporar baja lógica V7 se ejecutó npm test. Resultado: 3/3 subpruebas aprobadas. Archivo original resultado-automatico.txt y código test/kernel.test.js. Se comprobó que cálculo, permisos, ciclo de pedido, alta de categorías y persistencia de detalles siguen funcionando. Nuevas verificaciones: baja de cuatro categorías, rechazo sin sesión y cocina, repetición rechazada, menú actualizado, pedido histórico de $370 intacto y compra de producto dado de baja rechazada.
## Evidencia pendiente
CP05–CP11: guardar capturas de tickets, notificación, historial, reinicio, inicio, confirmación de baja y login. Registrar versión, fecha, responsable, resultado esperado y observado. No se considera completada la regresión visual ni la beta. Repetir tras revisión del 1 diciembre y correcciones del 2 al 7 diciembre.

## Validación V7
CP12: adaptador Netlify, sesión persistente, dos pedidos concurrentes, reintento de revisión y cierre de sesión; ejecutar npm test. Resultado: aprobado con servicio REST simulado (test/cloud.test.js). CP13: desplegar, abrir dos dispositivos, cobrar, preparar, entregar y verificar persistencia en Supabase; resultado Ausente, requiere cuentas y URL reales. Evidencia automática: resultado-automatico.txt. No se ha probado la nube real.
