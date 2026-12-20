# Ejercicio 1 - Plan de pruebas

## 1. Identificación y alcance

Módulo CRM de Distribuciones Meseta.
Paquete D: Estadísticas, RRHH, Dashboard y Docker.

### Funcionalidades incluidas

- Cálculo de indicadores KPI.
- Tasa de conversión comercial.
- Valor del pipeline de oportunidades abiertas.
- Consulta y validación de comerciales.
- Representación de gráficos mediante Chart.js.
- Actualización del Dashboard.
- Gestión de errores de comunicación.
- Configuración CORS.
- Despliegue mediante Docker.
- Rendimiento, seguridad y accesibilidad.

### Funcionalidades excluidas

No se probará exhaustivamente la lógica de clientes,
contactos, oportunidades e interacciones de los demás
paquetes, salvo cuando sea necesaria para comprobar
estadísticas o la validación de comerciales.

La integración real con RRHH y Ventas queda pendiente
de la disponibilidad de los servicios externos.

Se utilizarán stubs para las pruebas independientes y
respuestas simuladas para los errores de integración.

## 2. Riesgos ordenados por impacto

| ID | Riesgo | Impacto | Usuarios afectados |
|---|---|---|---|
| R01 | Aceptar un empleado inexistente o sin rol comercial | Asignación incorrecta de clientes y responsabilidades | Comerciales y responsables |
| R02 | Calcular incorrectamente los KPI | Decisiones comerciales basadas en cifras erróneas | Dirección y responsables |
| R03 | Fallo de carga del Dashboard o de la comunicación con la API | Imposibilidad de consultar estadísticas actualizadas | Dirección y equipo comercial |

## 3. Diseño de casos de prueba

### 3.1 Regla RN01 - Tasa de conversión

Clase: EstadisticasService.java.

Fórmula:

Tasa = ganadas * 100 / (ganadas + perdidas)

Si no existen oportunidades cerradas, devuelve 0.
El resultado se redondea a dos decimales.

Las oportunidades abiertas no intervienen en el cálculo.

| ID | Clase o límite | Ganadas | Perdidas | Resultado esperado | Tipo |
|---|---|---:|---:|---|---|
| CONV01 | Sin oportunidades cerradas | 0 | 0 | 0 % | Unitaria |
| CONV02 | Límite inferior | 0 | 1 | 0 % | Unitaria |
| CONV03 | Límite superior | 1 | 0 | 100 % | Unitaria |
| CONV04 | Conversión intermedia | 1 | 1 | 50 % | Unitaria |
| CONV05 | Redondeo inferior | 1 | 2 | 33,33 % | Unitaria |
| CONV06 | Redondeo superior | 2 | 1 | 66,67 % | Unitaria |
| CONV07 | Vecino del límite inferior | 1 | 99 | 1 % | Unitaria |
| CONV08 | Vecino del límite superior | 99 | 1 | 99 % | Unitaria |
| CONV09 | Ganadas negativas | -1 | 1 | Entrada inválida | Unitaria |
| CONV10 | Perdidas negativas | 1 | -1 | Entrada inválida | Unitaria |
| CONV11 | Cantidad no entera | 1,5 | 1 | Entrada inválida | Unitaria |
| CONV12 | Cantidad no numérica | abc | 1 | Entrada inválida | Unitaria |

Los casos inválidos no son entradas directas de la API
de estadísticas. Los valores del backend proceden de
recuentos de la base de datos.

Se comprobarán mediante una función pura de validación
y cálculo en JavaScript durante el ejercicio 2.

### 3.2 Regla RN02 - Validación de comerciales

Clases implicadas:

- ClienteRequest.java.
- ClienteService.java.
- ComercialService.java.
- RrhhClient.java.

La asignación de un comercial es opcional.

Si se proporciona un identificador, debe ser positivo,
corresponder a un empleado existente en RRHH, tener
rol COMERCIAL y no estar dado de baja.

Datos simulados mediante stubs:

- ID 1: DIRECCION.
- ID 2: COMERCIAL.
- ID 3: COMERCIAL.
- ID 4: ALMACEN.
- ID 5: COMPRAS.
- ID 6: ADMINISTRACION.

| ID | Clase o límite | Entrada | Resultado esperado | Tipo |
|---|---|---|---|---|
| COM01 | Comercial válido | ID 2 | Aceptado | Unitaria/API |
| COM02 | Comercial válido | ID 3 | Aceptado | Unitaria/API |
| COM03 | Rol incorrecto | ID 1 | HTTP 409 | Unitaria/API |
| COM04 | Rol incorrecto | ID 4 | HTTP 409 | Unitaria/API |
| COM05 | Límite no positivo | ID 0 | HTTP 400 | Unitaria/API |
| COM06 | Empleado inexistente | ID 7 | HTTP 404 | Unitaria/API |
| COM07 | ID negativo | ID -1 | HTTP 400 | Unitaria/API |
| COM08 | ID no entero | ID 2,5 | Rechazado en JavaScript | Unitaria |
| COM09 | ID no numérico | abc | HTTP 400 | Unitaria/API |
| COM10 | Empleado inexistente | ID 99999 | HTTP 404 | Unitaria/API |
| COM11 | Servicio no disponible | RRHH caído | HTTP 503 | Integración simulada |
| COM12 | Listado de comerciales | GET /api/comerciales | Solo comerciales | API |
| COM13 | Comercial inactivo | activo=false | HTTP 409 | Unitaria |
| COM14 | Comercial opcional | null | Aceptado sin asignación | Unitaria/API |
| COM15 | Primer ID positivo | ID 1 | Supera el DTO, pero devuelve HTTP 409 por su rol | Unitaria/API |

La validación se realiza en diferentes niveles:

- Frontend: comprobación del formato del identificador.
- DTO: comprobación mediante la anotación @Positive.
- Service: comprobación de las reglas de negocio.
- RrhhClient: consulta de empleados y gestión de errores.

Los códigos HTTP esperados son:

- 400: datos de entrada incorrectos.
- 404: empleado inexistente.
- 409: empleado con rol incorrecto o dado de baja.
- 503: servicio de RRHH no disponible.

Las comprobaciones de negocio se realizan con la
validación comercial habilitada.

Los casos de empleados inactivos y fallos de RRHH
se comprobarán mediante respuestas simuladas, ya que
los stubs actuales contienen empleados activos.

La validación JavaScript se implementará en el
ejercicio 2. El backend seguirá siendo el responsable
de validar definitivamente las reglas de negocio.


## 4. Ciclo de vida y alternativa CRUD

El paquete D no administra directamente entidades con
ciclo de vida propio.

Consume información de clientes y oportunidades,
cuyos estados pertenecen a los paquetes A y B.

Se comprobará un CRUD de clientes relacionado con
la asignación comercial y su repercusión en los KPI.

CRUD significa Create, Read, Update y Delete.

```mermaid
flowchart TD
    A[Formulario de cliente] --> B[Validar comercial]
    B --> C{Empleado válido}
    C -->|Sí| D[POST Crear cliente]
    C -->|No| E[Respuesta de error]
    D --> F[GET Consultar cliente]
    F --> G[PUT Actualizar cliente]
    G --> H[DELETE Baja lógica]
    H --> I[Cliente INACTIVO]
    I --> J[Actualizar estadísticas]
```

| ID | Operación | Resultado esperado |
|---|---|---|
| CRUD01 | POST cliente válido | HTTP 201 y cliente creado |
| CRUD02 | GET cliente creado | HTTP 200 y datos correctos |
| CRUD03 | PUT cliente existente | HTTP 200 y datos actualizados |
| CRUD04 | DELETE cliente existente | HTTP 204 y baja lógica |
| CRUD05 | GET cliente inexistente | HTTP 404 |
| CRUD06 | POST con datos inválidos | HTTP 400 |
| CRUD07 | POST con NIF duplicado | HTTP 409 |

Se utilizarán clientes exclusivos de pruebas.
No se modificarán los clientes semilla compartidos.

## 5. Umbrales de aceptación

### Hipótesis de utilización

Los datos iniciales del CRM contienen cinco clientes
y cuatro oportunidades.

Para diseñar las pruebas de rendimiento se establece
una hipótesis de dimensionamiento, no una medición real:

- Carga normal: 5 usuarios simultáneos.
- Hora punta: 10 usuarios simultáneos.
- Estrés: incremento progresivo desde 20 usuarios.
- Hora punta prevista: inicio de la jornada comercial.

Se supone que dirección y comerciales consultan el
Dashboard al comenzar la jornada y durante el seguimiento
de clientes y oportunidades.

### Umbrales propuestos

| ID | Métrica | Umbral | Justificación |
|---|---|---|---|
| NF01 | GET estadísticas p95 | <= 800 ms | Consulta agregada utilizada por dirección |
| NF02 | GET comerciales p95 | <= 1000 ms | Alimenta el selector de comerciales y depende de RRHH |
| NF03 | POST clientes p95 | <= 1500 ms | Incluye validación comercial y escritura en MySQL |
| NF04 | Porcentaje de errores inesperados | <= 1 % | Evita interrupciones frecuentes durante la jornada |
| NF05 | Rendimiento mínimo en hora punta | >= 5 peticiones/s | Hipótesis de diez usuarios con una petición cada dos segundos |
| NF06 | Lighthouse rendimiento | >= 0,85 | Facilita la consulta frecuente del Dashboard |
| NF07 | Lighthouse accesibilidad | >= 0,90 | Facilita el acceso a indicadores y controles |
| NF08 | Lighthouse buenas prácticas | >= 0,90 | Reduce problemas técnicos del frontend |
| NF09 | LCP | <= 2500 ms | Limita la espera para visualizar contenido principal |
| NF10 | CLS | <= 0,10 | Evita desplazamientos inesperados al cargar los KPI |
| NF11 | Auditoría label | 1,00 | Los controles deben disponer de etiquetas accesibles |
| NF12 | Auditoría color-contrast | 1,00 | Los textos deben tener contraste suficiente |
| NF13 | Alertas ZAP altas | 0 | No se aceptan vulnerabilidades de riesgo alto |
| NF14 | Alertas ZAP medias no justificadas | 0 | Se exige corregir o justificar las alertas medias |
| NF15 | Cobertura de líneas de lógica JS | >= 90 % | Las funciones de cálculo y validación son críticas y fácilmente aislables |

p95: el 95 % de las peticiones debe completarse dentro
del tiempo establecido.

LCP: Largest Contentful Paint, tiempo de aparición
del contenido principal.

CLS: Cumulative Layout Shift, desplazamiento visual
acumulado durante la carga.

ZAP: Zed Attack Proxy, herramienta de análisis de seguridad.

Los umbrales son criterios de aceptación previos.
No representan resultados de pruebas ejecutadas.

## 6. Matriz de trazabilidad

| Requisito | Pruebas previstas |
|---|---|
| RN01 - Calcular la conversión | CONV01 a CONV13 |
| RN02 - Validar comerciales | COM01 a COM17, COMP05 a COMP12 |
| RN03 - Gestionar clientes relacionados con comerciales | CRUD01 a CRUD07 |
| RN04 - Obtener los KPI del CRM | API01, API02, KPI01 a KPI04, SERIE01 y SERIE02 |
| RN05 - Excluir PERDIDA del gráfico del pipeline | DASH01 |
| RN06 - Actualizar Dashboard | DASH03 |
| RN07 - Mostrar errores de la API | COMP01 a COMP04, DASH04 |
| RN08 - Controlar peticiones simultáneas | CONC01 |
| RN09 - Permitir orígenes CORS autorizados | CORS01, CORS02, CORS03 |
| RN10 - Desplegar el CRM correctamente | DOCK01 |
| RN11 - Cumplir los umbrales de carga | NF01 a NF05 |
| RN12 - Cumplir rendimiento y accesibilidad | NF06 a NF12 |
| RN13 - Cumplir los criterios de seguridad | NF13, NF14 |
| RN14 - Cumplir cobertura de código | NF15 |

Los identificadores anteriores se utilizarán en los
nombres reales de las pruebas automatizadas.

La matriz se actualizará durante los ejercicios
siguientes hasta verificar que todos los requisitos
tienen pruebas implementadas.

## 7. Resultados

Ejercicios 2 y 3 ejecutados correctamente; ejercicio 4 aprobado en el rango probado. Seguridad, accesibilidad e integración continua pendientes.

Los informes serán generados automáticamente por las
herramientas de pruebas y GitHub Actions.

No se registrarán como superadas pruebas que todavía
no hayan sido ejecutadas.
## Ampliación de casos de prueba — Ejercicio 2

Durante la implementación de las pruebas automatizadas se han incorporado casos adicionales para comprobar los límites de las funciones, la construcción de peticiones HTTP y la validación previa del identificador comercial.

| ID | Requisito | Entrada o condición | Resultado esperado |
|---|---|---|---|
| CONV13 | RN01 | Total superior al entero seguro | RangeError |
| COM16 | RN02 | Identificador distinto al empleado recibido | 404 simulado |
| COM17 | RN02 | Rol comercial en minúsculas | Validación correcta |
| KPI01 | RN04 | Importe monetario | Formato en euros |
| KPI02 | RN04 | Valor porcentual | Formato de porcentaje |
| KPI03 | RN04 | Valor numérico | Formato numérico |
| KPI04 | RN04 | Importe nulo | 0,00 € |
| SERIE01 | RN04 | Serie existente | Puntos correspondientes |
| SERIE02 | RN04 | Serie inexistente | Array vacío |
| COMP04 | RN07 | Respuesta HTTP 500 sin JSON | Mensaje genérico de error |
| COMP05 | RN02 | Comercial ID 0 | Error local y 0 peticiones |
| COMP06 | RN02 | Comercial ID -1 | Error local y 0 peticiones |
| COMP07 | RN02 | Comercial ID 2,5 | Error local y 0 peticiones |
| COMP08 | RN02 / RN03 | Comercial válido | Una petición POST |
| COMP09 | RN02 / RN03 | Comercial nulo | Una petición POST |
| COMP10 | RN02 / RN03 | Actualización con comercial inválido | Error local y 0 peticiones |
| COMP11 | RN02 / RN03 | Actualización con comercial válido | Una petición PUT |
| COMP12 | RN02 / RN03 | Comercial omitido | Una petición POST |

### Alcance de las pruebas unitarias y de componentes

Las pruebas unitarias se implementan en `crm-web/test/logica.test.js` y las pruebas de componentes en `crm-web/test/componentes.test.js`.

Las funciones de formato de indicadores, selección de series y filtrado del pipeline se utilizan directamente en el Dashboard.

La función de validación del identificador comercial se utiliza antes de crear o actualizar clientes mediante `api.js`.

Las funciones JavaScript que reproducen el cálculo de conversión y la validación completa del empleado constituyen modelos comprobables de las reglas de negocio. La implementación efectiva de estas reglas permanece en Spring Boot y debe verificarse también mediante pruebas del backend y de la API REST.

Las pruebas de componentes utilizan mocks de fetch para comprobar las peticiones sin modificar la base de datos.

El ciclo de vida y la concurrencia se han comprobado en el ejercicio 3; el rendimiento, en el ejercicio 4. Seguridad y accesibilidad quedan pendientes.

### Criterio de cobertura

Se establece un mínimo del 90 % de cobertura conjunta de líneas para los archivos `logica.js` y `api.js`, excluyendo los propios archivos de pruebas.

La cobertura de estos archivos no representa la cobertura completa del frontend ni del backend del CRM.

## Resultados de trazabilidad del ejercicio 3

| Requisito | Pruebas ejecutadas | Resultado |
|---|---|---|
| Disponibilidad del backend | API00 | Correcto |
| Estadísticas del CRM | API01, API02 | Correcto |
| Listado de comerciales | API03 | Correcto |
| Cliente inexistente | API04, CRUD05 | Correcto |
| Identificador incorrecto | API05 | Correcto |
| Ciclo CRUD | CRUD01-04 | Correcto |
| Validación de datos | CRUD06, API06 | Correcto |
| Comercial no autorizado | COM03, COM04 | Correcto |
| Identificador comercial incorrecto | COM05, COM07, COM09 | Correcto |
| Comercial inexistente | COM06, COM10 | Correcto |
| NIF duplicado | CRUD07 | Correcto |
| Carga del dashboard | DASH02 | Correcto |
| Actualización del dashboard | DASH03 | Correcto |
| Error de conexión | DASH04 | Correcto |
| Concurrencia | CONC01 | Correcto |

CRUD05 se verifica mediante la prueba API04.

Se han ejecutado 21 pruebas correctamente y posteriormente
63 ejecuciones mediante tres repeticiones en paralelo.

No se han detectado fallos durante estas ejecuciones.

## Resultados de trazabilidad del ejercicio 4

| Requisito | Evidencia | Resultado |
|---|---|---|
| RN10 / DOCK01 | Entorno aislado y endpoint de salud UP | Verificación manual correcta |
| RN11 / NF01 | GET_estadisticas, p95 51,15 ms con 320 usuarios | Correcto |
| RN11 / NF02 | GET_comerciales, p95 8 ms con 320 usuarios | Correcto |
| RN11 / NF03 | POST_clientes, p95 68,30 ms con 320 usuarios | Correcto |
| RN11 / NF04 | 0 errores en 22.834 muestras | Correcto |
| RN11 / NF05 | 6,22 peticiones/s en punta; 197,29 con 320 usuarios | Correcto |
| RN14 / NF15 | c8, cobertura de líneas 94,80 % | Correcto |

NF05 se aplica a punta y estrés; no al piloto ni a la carga normal. Los valores originales de umbrales.json se mantienen. El primer incumplimiento real no se ha alcanzado; queda pendiente. CORS01-03 requieren verificar su evidencia automatizada; NF06 a NF14 se completarán en los ejercicios de accesibilidad y seguridad.

Consultar [el informe de rendimiento](../rendimiento/README.md) para resultados, reproducción y limitaciones.

## Resultados de trazabilidad del ejercicio 5

| Requisito | Evidencia | Resultado |
|---|---|---|
| RN13 / NF13 | Informe frontend.json, alerta 20020 | No cumple: alerta alta |
| RN13 / NF14 | Informes ZAP, alertas 10038, 10020 y 40042 | Pendiente de corrección y justificación |
| RN10 / DOCK01 | GET /actuator/health devuelve UP | Correcto |

La política de seguridad revisada conserva los umbrales de aceptación establecidos inicialmente.

Las correcciones y las pruebas de regresión se documentarán en el ejercicio 9. Los informes originales permanecerán sin modificar.

