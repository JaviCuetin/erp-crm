# Análisis de ERP-CRM del mercado (RA1)

> **Borrador de partida.** El enunciado pide comparar al menos 3 soluciones con criterios claros y relacionarlo con
> el diseño propio. Las celdas marcadas con ✎ las debe contrastar y completar el grupo con documentación oficial
> de cada producto (versiones y planes cambian con frecuencia). Exportad este documento a `docs/analisis.pdf`.

## 1. Soluciones comparadas

1. **Odoo CRM** (módulo del ERP Odoo, código abierto en su edición Community) — se despliega con Docker en clase.
2. **Salesforce Sales Cloud** (CRM SaaS).
3. **HubSpot CRM** (CRM SaaS con plan gratuito).
4. **Microsoft Dynamics 365 Sales** (CRM/ERP SaaS integrado con el ecosistema Microsoft). _Opcional como 4.ª_.

## 2. Criterios y comparativa

| Criterio | Odoo CRM | Salesforce | HubSpot | CRM del ERP Meseta (nuestro módulo) |
|---|---|---|---|---|
| Modelo de licencia | ✎ Community (código abierto) y Enterprise | ✎ Suscripción por usuario | ✎ Plan gratuito + planes de pago | Propio, sin licencia |
| Despliegue | ✎ On-premise / Odoo.sh / SaaS | ✎ SaaS | ✎ SaaS | Contenedores Docker en servidor propio |
| Pipeline de ventas | ✎ Kanban por etapas | ✎ Oportunidades por etapas | ✎ Tratos por etapas | Kanban de 6 etapas con drag & drop |
| Ficha 360 del cliente | ✎ Contacto + historial | ✎ Cuenta/contacto con actividad | ✎ Registro de contacto/empresa | Cliente + contactos + oportunidades + interacciones + pedidos y facturas |
| Integración con otros módulos | ✎ Nativa (mismo ERP) | ✎ API/AppExchange | ✎ API/Marketplace | API REST entre microservicios (I1, I6, I7) |
| Personalización | ✎ Alta (código abierto) | ✎ Alta (plataforma) | ✎ Media | Total (código propio) |
| Informes / BI | ✎ Informes y dashboards | ✎ Informes y dashboards | ✎ Informes y dashboards | `/api/estadisticas` + cuadro de mando con Chart.js |
| Coste de implantación | ✎ | ✎ | ✎ | Tiempo de desarrollo |

## 3. Qué hemos aprendido y cómo influye en nuestro diseño

_Completar tras explorar el módulo CRM de Odoo desplegado en clase:_

- El pipeline Kanban de Odoo inspira la pantalla de oportunidades (columnas por etapa y arrastrar y soltar).
- La probabilidad asociada a cada etapa (Odoo la configura por etapa) se ha fijado en el código: 10/25/50/75/100/0 %.
- La ficha 360 reúne datos de varios módulos; en nuestro caso lo hacemos por API REST (I6) y toleramos que Ventas no responda.
- ✎ _Añadir conclusiones propias, capturas de pantalla y fuentes consultadas._

## 4. Conclusiones

✎ _Justificar en 5–10 líneas qué solución encajaría mejor en Distribuciones Meseta y por qué, y qué decisiones de diseño
de nuestro CRM se derivan de la comparación._

## 5. Fuentes

✎ _Enlaces a la documentación oficial de cada producto y fecha de consulta._
