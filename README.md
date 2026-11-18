# erp-crm · Módulo CRM del ERP «Meseta»

Módulo **CRM (Grupo 1)** de la práctica integradora *ERP Meseta basado en microservicios*
(Distribuciones Meseta, S.L.). Gestiona clientes, contactos, oportunidades de venta (pipeline),
interacciones comerciales y la ficha 360 del cliente.

| Componente | Tecnología | Puerto |
|---|---|---|
| `crm-service` (API) | Java 21 · Spring Boot 3.3 · JPA · MySQL 8.4 | **8081** |
| `crm-db` | MySQL 8.4 (esquema `crm`) | — |
| `crm-web` (frontal) | HTML/CSS/JS sin frameworks + Chart.js | **8091** |

## Estructura del repositorio

```
crm-service/   Backend Spring Boot (config, controller, dto, service, repository, model, client, exception, validation)
crm-web/       Frontal web: una página por pantalla, js/api.js (todos los fetch) y js/config.js (URL de la API)
docs/          openapi.yaml, uml/ (PlantUML), analisis.md, reparto.md, postman.json
docker-compose.yml   BD + servicio + frontal del módulo
.env.example         Variables de entorno (copiar a .env)
```

## Ejecutar con Docker (recomendado)

```bash
cp .env.example .env        # y edita las contraseñas
docker compose up -d --build
```

- Frontal: <http://localhost:8091> · API: <http://localhost:8081/api/clientes>
- Swagger UI: <http://localhost:8081/swagger-ui.html> · Contrato: <http://localhost:8081/v3/api-docs>
- Salud: <http://localhost:8081/actuator/health>

Con `CRM_STUBS_ENABLED=true` (valor del `.env.example`) el CRM usa **datos simulados** de RRHH y Ventas,
así que el módulo funciona aislado. Cuando los otros grupos tengan su servicio, ponlo a `false`
y apunta `RRHH_SERVICE_URL` / `VENTAS_SERVICE_URL` a ellos.

## Ejecutar en local (sin Docker)

Necesitas JDK 21 y una MySQL con la base `crm` y el usuario `erp`.

```bash
cd crm-service
export SPRING_DATASOURCE_PASSWORD=erp CRM_STUBS_ENABLED=true
./mvnw spring-boot:run
```

El frontal son archivos estáticos: sírvelos con cualquier servidor (p. ej. `npx serve crm-web -l 8091`).
No abras los HTML con `file://` (los módulos ES no cargan). El origen `http://localhost:8091` ya está
permitido por CORS.

### Tests

```bash
cd crm-service && ./mvnw test
```

Hay un test por regla de negocio (NIF/CIF, comercial, etapas del pipeline, LEAD→ACTIVO, baja lógica,
ficha 360 con Ventas caído, formato de error común).

## Variables de entorno (`crm-service`)

| Variable | Por defecto | Uso |
|---|---|---|
| `SERVER_PORT` | `8081` | Puerto del servicio |
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/crm?...` | Conexión a `crm-db` |
| `SPRING_DATASOURCE_USERNAME` / `_PASSWORD` | `erp` / `erp` | Credenciales (en `.env`, nunca en el repo) |
| `RRHH_SERVICE_URL` | `http://localhost:8085` | `rrhh-service` (I7) |
| `VENTAS_SERVICE_URL` | `http://localhost:8083` | `ventas-service` (I6) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:8080,http://localhost:8091` | Orígenes del navegador |
| `CLIENTS_TIMEOUT_MS` | `3000` | Timeout de conexión/lectura de los clientes REST |
| `CRM_STUBS_ENABLED` | `false` | Datos simulados de RRHH y Ventas |
| `CRM_VALIDAR_COMERCIAL` | `true` | Valida el `comercialId` contra RRHH |

## API principal

Contrato completo en [`docs/openapi.yaml`](docs/openapi.yaml).

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/clientes?q=&estado=&provincia=&comercialId=` | Listado con filtros |
| GET | `/api/clientes/{id}` | Detalle (**lo consume Ventas, I1**) |
| POST / PUT | `/api/clientes` · `/api/clientes/{id}` | Alta y modificación |
| DELETE | `/api/clientes/{id}` | Baja lógica (INACTIVO) |
| GET / POST | `/api/clientes/{id}/contactos` | Contactos |
| PUT / DELETE | `/api/contactos/{id}` | Modificar / borrar contacto |
| GET / POST / PUT | `/api/oportunidades[?etapa=&comercialId=]` | Oportunidades |
| PATCH | `/api/oportunidades/{id}/etapa` | Cambio de etapa del pipeline |
| GET / POST | `/api/clientes/{id}/interacciones` | Interacciones |
| GET | `/api/clientes/{id}/resumen` | Ficha 360 (pedidos y facturas de Ventas, I6) |
| GET | `/api/comerciales` | Comerciales de RRHH (I7) para los desplegables |
| GET | `/api/estadisticas` | KPIs en el formato común del portal |

Los errores siguen el formato común (`timestamp`, `status`, `error`, `message`, `path`).

## Reglas de negocio implementadas

- NIF/CIF/NIE con formato y dígito de control válidos y único (400 si es inválido, 409 si está duplicado).
- `comercialId` debe existir en RRHH (404) y tener rol `COMERCIAL` (409); si RRHH cae, 503.
- Probabilidad por etapa: Prospección 10 %, Cualificación 25 %, Propuesta 50 %, Negociación 75 %, Ganada 100 %, Perdida 0 %.
- `GANADA` y `PERDIDA` son finales: mover o editar una oportunidad cerrada devuelve 409.
- Al ganar una oportunidad, el cliente `LEAD` pasa a `ACTIVO`.
- Baja de cliente = lógica (`INACTIVO`). Un solo contacto principal por cliente.
- Si Ventas no responde, la ficha 360 se devuelve igualmente con un aviso (`ventasDisponible=false`).

## Datos semilla

`crm-service/src/main/resources/data.sql` (idempotente) carga los clientes 1–5 exigidos por el enunciado:
1 Talleres Duero (Valladolid), 2 Gestoría Pisuerga (Palencia), 3 Academia Tormes (Salamanca) — `ACTIVO`, comercial 2;
4 Hostal Las Murallas (Ávila), 5 Construcciones Arlanza (Burgos) — `LEAD`, comercial 3.
Los datos propios adicionales deben usar IDs a partir del 100.

## Flujo de trabajo Git

Ramas `main` (estable, solo por pull request), `develop` (integración) y `feature/<tarea>`.
Commits con *Conventional Commits* (`feat:`, `fix:`, `docs:`, `test:`…) y **cada persona con su propia cuenta**.
Reparto de paquetes y roles en [`docs/reparto.md`](docs/reparto.md).

## Uso de asistentes de IA (declaración)

> Completar por el grupo antes de la entrega: herramienta usada y para qué.

- Herramienta: Claude (Anthropic).
- Uso: generación inicial del esqueleto del proyecto (backend, frontal, Docker y documentación) a partir del
  enunciado. El grupo revisa, prueba y es capaz de explicar y modificar todo el código entregado.
