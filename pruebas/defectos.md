# Ejercicio 9 - Detección y corrección de defectos

| Defecto | Herramienta | Corrección |
|---|---|---|
| Contraste insuficiente | Lighthouse | Cambio de color de #6b7a89 a #526171 |
| Vulnerabilidades en Nginx | OWASP ZAP | Actualización de 1.31.8 a 1.31.9 |
| Ausencia de CSP | OWASP ZAP | Configuración de la política de seguridad |
| Riesgo de clickjacking | OWASP ZAP | Bloqueo de incrustación mediante cabeceras |
| Estilos en línea permitidos | OWASP ZAP | Restricción de style-src |
| Falso fallo en el informe | Node.js | Diferenciación entre FAIL y N/A |

## Pruebas de regresión

- Playwright: 21 pruebas superadas.
- Lighthouse: 6 auditorías realizadas y umbrales superados.
- OWASP ZAP frontend: 14 URL analizadas, 65 PASS,
  3 WARN y 0 FAIL.
- Informe global: 62 comprobaciones aprobadas,
  0 fallidas y 1 no aplicable.

## Conclusión

Las correcciones superan los criterios de aceptación
establecidos. Las advertencias residuales de seguridad
no equivalen a una certificación de ausencia de vulnerabilidades.