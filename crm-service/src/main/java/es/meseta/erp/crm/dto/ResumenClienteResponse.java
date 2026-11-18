package es.meseta.erp.crm.dto;

import java.util.List;
import java.util.Map;

/**
 * Ficha 360. Los pedidos y facturas vienen de Ventas (I6) con el JSON tal cual lo devuelve ese módulo.
 * Si Ventas no responde, las listas vienen vacías y se explica en {@code avisos} (la ficha se sigue mostrando).
 */
public record ResumenClienteResponse(
        ClienteResponse cliente,
        List<ContactoResponse> contactos,
        List<OportunidadResponse> oportunidades,
        List<InteraccionResponse> interacciones,
        List<Map<String, Object>> pedidos,
        List<Map<String, Object>> facturas,
        boolean ventasDisponible,
        List<String> avisos) {
}
