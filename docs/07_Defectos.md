# Registro de defectos
Hallazgos comunicados por el usuario durante iteraciones. No se dispone de capturas originales de todos los fallos; conversación del equipo es evidencia reportada, no prueba automatizada histórica.
| ID | Función / reproducción | Esperado / observado | Severidad propuesta | Causa y corrección | Reprueba |
|---|---|---|---|---|---|
| D01 | V3 abrir raíz o logo | Inicio / blanco | Alta | Inicialización anticipada; V4 reorganiza carga | Usuario confirma mejora general; CP09 pendiente |
| D02 | V4 cocina marca listo y entrega | Solo caja entrega / cocina podía entregar | Alta | Permiso incorrecto; V5 restringe transición | CP02 aprobado |
| D03 | V4 alta de producto | Cuatro categorías / solo complemento | Alta | Formulario y validación limitados; V5 añade categorías | CP03 aprobado |
| D04 | V5 catálogo admin | Eliminar producto / no disponible | Media | No existía botón ni endpoint; V6 baja lógica y validación de permisos | CP04 aprobado API; CP10 pendiente |
D04 se clasifica como incumplimiento de requisito particular solicitado por equipo, no como fallo de una función existente. D01–D03 son defectos reportados. Evidencia de correcciones: código y log V6; faltan capturas manuales. Responsable y fecha de cierre formal: completar por tester.
