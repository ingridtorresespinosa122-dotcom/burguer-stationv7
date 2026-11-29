# Análisis y requerimientos
Burger Station · V7 · 28 noviembre 2026
## Alcance y actores
Hamburguesería de atención presencial con solicitud digital opcional. Administrador: captura, cobra, imprime, entrega, administra catálogo y consulta ventas. Cocinero/supervisor: consulta y asigna preparación; parrillero prepara y comunica terminado mediante el panel compartido. Cliente: personaliza y consulta seguimiento. No se procesan pagos bancarios.
## Especificación
La matriz siguiente deriva del proyecto integrador, secciones 3, 5 y 6; no se recibió el acta de consenso grupal, por lo que requiere aprobación del analista y profesora. La entrega exclusiva de caja sigue la sección 3.1 y aclaración del equipo.
| ID | Actor | Prioridad | Descripción y aceptación |
|---|---|---|---|
| RF01 | Ambos | Obligatorio | Acceso por rol; sin sesión se rechaza acceso interno. |
| RF02 | Admin | Obligatorio | Alta de cuatro categorías; producto visible en menú. |
| RF03 | Admin | Obligatorio | Capturar pedido; dos clásicas suman $178. |
| RF04 | Admin | Obligatorio | Registrar efectivo, tarjeta o transferencia exclusivamente. |
| RF05 | Admin | Obligatorio | Dos tickets con mismo folio, total y detalle. |
| RF06 | Cocina | Obligatorio | Consultar pedido cobrado y personalizaciones. |
| RF07 | Cocina | Obligatorio | Pendiente a Preparación a Listo; impedir saltos. |
| RF08 | Admin | Obligatorio | Aviso al marcar Listo. |
| RF09 | Admin | Obligatorio | Entregar solo desde Listo; retirar de activos. |
| RF10 | Admin | Obligatorio | Ventas totales, día y periodo; historial consultable. |
| RF11 | Ambos | Obligatorio | Conservar datos tras cerrar sesión y reiniciar. |
| RP01 | Cliente/admin | Particular | Quitar ingredientes y agregar extras con precio. |
| RP02 | Cliente/admin | Particular | Papas y refrescos con tres tamaños y precios. |
| RP03 | Cliente | Complementario | Enviar solicitud por cobrar y consultar con token. |
| RP04 | Admin | Particular | Baja lógica de producto; desaparece del menú y conserva historial. |
| RP05 | Cliente | Complementario | Inicio, carrusel, doodles, navegación y carrito. |

## Validación V7
CP12: adaptador Netlify, sesión persistente, dos pedidos concurrentes, reintento de revisión y cierre de sesión; ejecutar npm test. Resultado: aprobado con servicio REST simulado (test/cloud.test.js). CP13: desplegar, abrir dos dispositivos, cobrar, preparar, entregar y verificar persistencia en Supabase; resultado Ausente, requiere cuentas y URL reales. Evidencia automática: resultado-automatico.txt. No se ha probado la nube real.
