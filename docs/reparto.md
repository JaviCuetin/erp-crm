# Reparto del trabajo · Grupo 1 · CRM

Rellenad los nombres y cada persona hace commits **con su propia cuenta de GitHub**.

| Paquete | Alumno/a | Rol sugerido | Backend | Frontend |
|---|---|---|---|---|
| **A** | _por asignar_ | Coordinador/a | `Cliente` y `Contacto`: CRUD, validación NIF/CIF, búsqueda y filtros (`ClienteService`, `ContactoService`, `ClienteController`, `ContactoController`, `NifCifValidator`) | `clientes.html`, `cliente-form.html` (+ contactos) |
| **B** | _por asignar_ | Calidad y documentación | `Oportunidad`: CRUD, cambio de etapa, LEAD→ACTIVO (`OportunidadService`, `OportunidadController`) | `pipeline.html` (Kanban con drag & drop) |
| **C** | _por asignar_ | Responsable de integración | `Interaccion` + ficha 360 con `VentasClient` y tratamiento del 503 (`InteraccionService`, `ResumenService`) | `ficha.html` (pestañas) |
| **D** | _por asignar_ | DevOps | Estadísticas, `RrhhClient` (I7), `CorsConfig`, Dockerfiles y compose | `index.html` (Chart.js), `ui.js`, layout y menú común |

## Responsabilidades de rol

- **Coordinador/a**: tablero de GitHub Projects, reparto de historias, reunión semanal, entregas en plazo.
- **Calidad y documentación**: colección Postman, revisión de tests, README, manuales de instalación y de usuario.
- **Responsable de integración**: mantiene `docs/openapi.yaml`, va al comité de integración semanal y coordina con
  Ventas (G3, I1/I6) y RRHH (G5, I7).
- **DevOps**: Dockerfiles, `docker-compose.yml`, publicación de imágenes en GHCR (`crm-service:1.0`, `crm-web:1.0`).

## Integraciones

| Código | Dirección | Endpoint | Estado |
|---|---|---|---|
| I1 | Ventas → CRM | `GET /api/clientes/{id}` | Implementado. **Cerrar el JSON con G3 antes de H1.** |
| I6 | CRM → Ventas | `GET /api/pedidos?clienteId=` · `GET /api/facturas?clienteId=` | Cliente hecho (stub activable). Falta contrastar JSON con G3. |
| I7 | CRM → RRHH | `GET /api/empleados?rol=COMERCIAL` · `/{id}` | Cliente hecho (stub activable). Falta contrastar JSON con G5. |

## Pendiente por sprint

- **Sprint 0 (semana 1)**: contrastar JSON de I1/I6/I7 con G3 y G5, subir `docs/openapi.yaml` a `erp-integracion/contratos/`,
  completar `docs/analisis.md` y exportar los UML de `docs/uml/` a imagen. Entrega E1.
- **Sprint 1 (semanas 2–3)**: demo del módulo aislado, tag `v0.1`.
- **Sprint 2 (semanas 4–5)**: integración real, imágenes en GHCR, tag `v1.0`.
- **Sprint 3 (semana 6)**: compose global, escenario E2E, manuales y defensa.
