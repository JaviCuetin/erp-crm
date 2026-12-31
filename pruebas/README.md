# Pruebas e informes automatizados - CRM

## Identificación

- Proyecto: ERP Distribuciones Meseta.
- Módulo: CRM (Gestión de relaciones con clientes).
- Grupo: 1.
- Autor: Boni.
- Paquete: D - Estadísticas, RRHH, Dashboard y Docker.
- Asignatura: Desarrollo de Interfaces.
- Curso: 2.º DAM, 2026-2027.

## Índice de ejercicios

| Ejercicio | Contenido | Estado |
|---|---|---|
| 1 | Plan de pruebas, casos y umbrales | Elaborado; trazabilidad en revisión continua |
| 2 | Pruebas unitarias y de componentes | 49/49; cobertura 94,80 % |
| 3 | Pruebas API y E2E con Playwright | 21/21; 63/63 repeticiones |
| 4 | Carga, estrés y volumen con JMeter | 8 escenarios aprobados; límite real no alcanzado |
| 5 | Ejecutado; defectos detectados y documentados, correcciones pendientes
| 6 | Rendimiento y accesibilidad | Pendiente |
| 7 | Integración continua | Pendiente |
| 8 | Informe consolidado automático | Pendiente |
| 9 | Corrección de defectos y regresión | Pendiente |

## Entorno

- Backend: Java 21 y Spring Boot.
- Frontend: HTML, CSS, JavaScript y Chart.js.
- Base de datos: MySQL 8.4.
- Despliegue: Docker Compose.
- API CRM: http://localhost:8081/api
- Frontend CRM: http://localhost:8091
- RRHH y Ventas: servicios simulados mediante stubs.

## Declaración de uso de inteligencia artificial

Herramienta utilizada: ChatGPT (OpenAI).

Ejercicio 1: apoyo en la revisión del código existente,
identificación de riesgos, diseño de casos de prueba,
propuesta de umbrales y preparación del plan de pruebas.

Los resultados de las pruebas se obtendrán mediante la
ejecución real de las herramientas correspondientes.

No se introducirán resultados inventados ni se modificarán
manualmente los informes generados.

Esta declaración se actualizará conforme avance la práctica.

## Ejercicio 2 — Pruebas unitarias y de componentes
### Resultados del ejercicio 2

Fecha de ejecución: 15/12/2026.

- Pruebas unitarias: 35 superadas.
- Pruebas de componentes: 14 superadas.
- Total: 49 pruebas superadas y 0 fallidas.
- Cobertura mínima exigida de líneas: 90 %.
- Cobertura conjunta de líneas: 94,80 %.
- Cobertura de ramas: 98,41 %.
- Cobertura de funciones: 50 %.
- Cobertura de logica.js: 100 %.
- Cobertura de api.js: 91,66 %.
- Código de salida: 0.

La cobertura se limita a logica.js y api.js.

Las líneas 73-87 de api.js corresponden a la parte
no cubierta por esta ejecución. Las operaciones
de otros apartados no se prueban exhaustivamente
en las pruebas individuales del apartado D.

Las pruebas de componentes simulan las respuestas
HTTP mediante mocks de fetch.

Se comprueba que los identificadores comerciales
incorrectos no generan peticiones HTTP.

Los informes JUnit, LCOV y HTML se generan
automáticamente mediante npm run test:informes.

Resultado de las pruebas: CORRECTO.

### Herramientas utilizadas

- Node.js 20.11.0.
- npm 10.2.4.
- Node Test Runner.
- Node Assert.
- c8 10.1.3.
- Docker Compose.

### Ejecución

Desde el directorio `crm-web`:

```bash
npm ci
npm run test:informes
```

El script `scripts/pruebas-unitarias.mjs` automatiza la ejecución de las pruebas, la generación de informes y la comprobación del umbral mínimo de cobertura.

### Informes generados

- `informes/junit.xml`: resultados de las pruebas en formato XML.
- `informes/cobertura/lcov.info`: información de cobertura.
- `informes/cobertura/index.html`: informe visual de cobertura.

Los informes se generan automáticamente y no se incluyen en el repositorio Git.

### Resultados

La ejecución inicial del 15/12/2026 obtuvo 41 pruebas superadas, ningún fallo y un 94,16 % de cobertura conjunta de líneas en api.js y logica.js.

Posteriormente se han añadido pruebas de validación previa a las peticiones HTTP, creación y actualización de clientes.

Resultado definitivo de la ampliación: 49/49 pruebas correctas y 94,80 % de cobertura de líneas.

### Justificación de la cobertura

El objetivo mínimo es del 90 % de líneas en los archivos seleccionados.

Las funciones de api.js relacionadas con otros apartados del CRM no se comprueban exhaustivamente en esta práctica individual. El informe definitivo identifica las líneas 73-87 de api.js como no cubiertas.

### Seguridad de las dependencias

La auditoría inicial de npm detectó cuatro vulnerabilidades moderadas en dependencias transitivas de desarrollo relacionadas con c8, glob y minimatch.

No se ha aplicado npm audit fix --force, ya que propone una actualización mayor que podría introducir incompatibilidades.

Las dependencias de desarrollo, los archivos de pruebas y los archivos de configuración de npm se han excluido del empaquetado del frontend mediante .dockerignore.

La auditoría de producción (npm audit --omit=dev) no detectó vulnerabilidades. Se mantiene pendiente la revisión de las dependencias de desarrollo.

### Declaración de uso de inteligencia artificial

Se ha utilizado ChatGPT como herramienta de apoyo en el ejercicio 2 para separar funciones puras, diseñar casos de prueba, implementar mocks, preparar la automatización de informes, revisar la cobertura y documentar los resultados.

La ejecución de las pruebas y las comprobaciones del entorno se realizan localmente sobre el proyecto del alumno.

## Ejercicio 3. Pruebas automatizadas con Playwright

Fecha de ejecución: 16/12/2026.

### Entorno de pruebas

Se ha creado un entorno Docker independiente del CRM original,
con su propia red, contenedores y volumen de MySQL.

- Backend original: puerto 8081.
- Frontend original: puerto 8091.
- Backend de pruebas: puerto 18081.
- Frontend de pruebas: puerto 18091.
- Proyecto Docker de pruebas: crm-pruebas.
- Volumen de pruebas: crm-pruebas_datos_test.

### Resultados obtenidos

| Comprobación | Resultado |
|---|---|
| Pruebas API | 18 correctas |
| Pruebas de navegador | 3 correctas |
| Total Playwright | 21/21 |
| Repeticiones en paralelo | 63/63 |
| Pruebas fallidas | 0 |
| Duración inicial | 13,2 segundos |
| Duración con repeticiones | 11,4 segundos |
| Código de salida | 0 |

### Informes generados

- informes/playwright/junit.xml
- informes/playwright/html/index.html
- informes/playwright/resultados/

### Concurrencia

Se han enviado dos peticiones POST simultáneas con el mismo NIF.

Una petición ha obtenido HTTP 201 y la otra HTTP 409,
evitando la creación de clientes duplicados.

La comprobación se ha superado también durante las
tres repeticiones en paralelo.

### Limitaciones

RRHH utiliza datos simulados mediante stubs.

Las bajas de clientes son lógicas, por lo que los registros
generados durante las pruebas permanecen como INACTIVO
en la base de datos aislada.

### Uso de inteligencia artificial

Herramienta: ChatGPT.

Finalidad: asistencia en la configuración de Playwright,
diseño de pruebas API y E2E, generación de datos de prueba,
interpretación de resultados y resolución de incidencias.

Los resultados corresponden a ejecuciones reales realizadas
por el alumno en su entorno local.

## Ejercicio 4. Rendimiento con JMeter

Fecha: 16 y 17/12/2026. Apache JMeter 5.6.3.

- Ocho escenarios: piloto, normal, punta y estrés con 20, 40, 80, 160 y 320 usuarios.
- 22.834 peticiones correctas; 0 % de errores.
- 320 usuarios: 197,29 peticiones/s; p95 de estadísticas 51,15 ms, comerciales 8 ms y alta de clientes 68,30 ms.
- 8.437 clientes al finalizar; backend UP.
- Todos los umbrales aplicables superados.
- Comprobador validado con códigos 0 y 1 mediante una copia temporal de umbrales.
- Primer incumplimiento real no alcanzado; requisito pendiente de completar.

Documentación y reproducción: [rendimiento/README.md](../rendimiento/README.md).
Informes generados: `informes/rendimiento/<escenario>/html/index.html`, `statistics.json`, `resultados.jtl` y `jmeter.log` (no versionados).

### Uso de inteligencia artificial

ChatGPT: apoyo en el diseño del JMX, generación de datos, comprobador de umbrales, resolución de incidencias XML, interpretación y documentación. Las ejecuciones y resultados son reales.

## Ejercicio 5. Seguridad con OWASP ZAP

### Alcance

Se ha analizado el frontend con zap-baseline.py y la API REST mediante zap-api-scan.py, utilizando un entorno Docker independiente del CRM original.

El análisis de la API se ha limitado mediante una copia filtrada de OpenAPI a GET /api/estadisticas y GET /api/comerciales, correspondientes al paquete D. ZAP también ha explorado Actuator durante el análisis.

### Informes y evidencias

Los informes originales HTML y JSON se generan en informes/zap/ y no se modifican manualmente ni se versionan.

La política de aceptación está definida en pruebas/seguridad/zap-reglas.tsv.

El escaneo inicial utilizaba reglas WARN. La política revisada clasifica la alerta alta de Nginx como FAIL, al igual que las carencias de CSP y protección frente a clickjacking.

El umbral NF13 no se cumple en el análisis inicial. NF14 tampoco se considera cumplido mientras existan alertas medias sin justificar o corregir.

### Análisis de alerta 1: ausencia de Content Security Policy

- Identificador: 10038.
- Gravedad: media.
- Riesgo: facilita el impacto de una posible inyección de contenido o scripts no autorizados.
- Reproducción: curl -i http://localhost:18091/
- Evidencia: HTTP 200 sin cabecera Content-Security-Policy.
- Corrección propuesta: configurar una política CSP compatible con los scripts locales, Chart.js y las peticiones a la API del CRM.
- Comprobación posterior: verificar la cabecera y repetir el análisis de seguridad, comprobando también que el Dashboard funciona.

### Análisis de alerta 2: Spring Actuator Information Leak

- Identificador: 40042.
- Gravedad: media.
- Riesgo: un tercero podría obtener información sobre la aplicación y sus endpoints de monitorización.
- Reproducción: consultar /actuator, /actuator/health y /actuator/info mediante curl.
- Evidencia: /actuator devuelve HTTP 200 y enlaces de descubrimiento; health devuelve UP e info devuelve un objeto vacío.
- Corrección propuesta: limitar la exposición de Actuator y deshabilitar el descubrimiento cuando no resulte necesario.
- Justificación: Docker necesita comprobar el estado de salud del backend. No se han observado datos sensibles en las respuestas comprobadas.

### Hallazgo adicional: versión de Nginx

ZAP ha identificado nginx/1.31.8 y ha asociado diez vulnerabilidades conocidas a esa versión: tres altas, cuatro medias y tres bajas.

La versión anunciada coincide con la versión ejecutada en el contenedor. Queda pendiente comprobar los parches y actualizar a una versión corregida, conservando la evidencia inicial para el ejercicio 9.

Referencia: https://nginx.org/en/security_advisories.html

### Uso de inteligencia artificial

Se ha utilizado ChatGPT como apoyo para configurar los análisis, interpretar riesgos, diseñar la política de reglas, reproducir las alertas y proponer correcciones. Las pruebas y sus evidencias corresponden a ejecuciones reales realizadas por el alumno.

## Ejercicio 6. Auditoría Lighthouse

- Herramienta: Lighthouse CI 0.15.1.
- Páginas: Dashboard y formulario de clientes.
- Tres ejecuciones por página.
- Defecto detectado: contraste insuficiente del texto.
- Solución experimental: cambiar #6b7a89 por #526171.
- Accesibilidad Dashboard: 94 a 100.
- Accesibilidad formulario: 95 a 100.
- Rendimiento mediano: 100 en ambas páginas.
- Buenas prácticas: 96 en ambas páginas.
- Contraste: 6 de 6 comprobaciones superadas.
- Código de salida final: 0.
- Informes originales: informes/lighthouse-antes.
- Informes posteriores: informes/lighthouse.
- La corrección se aplicó únicamente al contenedor de pruebas.
- Queda pendiente incorporar la corrección definitiva.
