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
| 1 | Plan de pruebas, casos y umbrales | Plan elaborado, pendiente de verificar trazabilidad |
| 2 | Pruebas unitarias y de componentes | Pendiente |
| 3 | Pruebas API y E2E con Playwright | Pendiente |
| 4 | Carga, estrés y volumen con JMeter | Pendiente |
| 5 | Seguridad con ZAP | Pendiente |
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

Resultado definitivo de la ampliación: pendiente de ejecutar.

### Justificación de la cobertura

El objetivo mínimo es del 90 % de líneas en los archivos seleccionados.

Las funciones de api.js relacionadas con otros apartados del CRM no se comprueban exhaustivamente en esta práctica individual. El informe definitivo permitirá identificar las líneas y funciones pendientes de cobertura.

### Seguridad de las dependencias

La auditoría inicial de npm detectó cuatro vulnerabilidades moderadas en dependencias transitivas de desarrollo relacionadas con c8, glob y minimatch.

No se ha aplicado npm audit fix --force, ya que propone una actualización mayor que podría introducir incompatibilidades.

Las dependencias de desarrollo, los archivos de pruebas y los archivos de configuración de npm se han excluido del empaquetado del frontend mediante .dockerignore.

Se mantiene pendiente la revisión de las vulnerabilidades detectadas.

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
