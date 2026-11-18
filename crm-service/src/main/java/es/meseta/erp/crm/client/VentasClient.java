package es.meseta.erp.crm.client;

import es.meseta.erp.crm.config.RestClientFactory;
import es.meseta.erp.crm.exception.ExternalServiceException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

/**
 * Cliente REST hacia ventas-service (integración I6: pedidos y facturas de un cliente para la ficha 360).
 * Se devuelven como mapas para no acoplarnos a campos que el grupo de Ventas pueda ampliar.
 */
@Component
public class VentasClient {

    private final RestClient rest;
    private final boolean stubs;

    public VentasClient(@Value("${ventas.service.url}") String baseUrl,
                        @Value("${clients.timeout-ms}") int timeoutMs,
                        @Value("${crm.stubs.enabled}") boolean stubs) {
        this.rest = RestClientFactory.create(baseUrl, timeoutMs);
        this.stubs = stubs;
    }

    /** GET /api/pedidos?clienteId= */
    public List<Map<String, Object>> pedidosDeCliente(Long clienteId) {
        if (stubs) {
            return clienteId == 1L
                    ? List.of(Map.of("id", 1, "numero", "PV-2026-0001", "clienteId", 1, "fecha", "2026-11-10",
                    "estado", "SERVIDO", "total", 726.00))
                    : List.of();
        }
        return call(() -> rest.get().uri("/api/pedidos?clienteId={id}", clienteId).retrieve()
                .body(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                }));
    }

    /** GET /api/facturas?clienteId= */
    public List<Map<String, Object>> facturasDeCliente(Long clienteId) {
        if (stubs) {
            return clienteId == 1L
                    ? List.of(Map.of("id", 1, "numero", "F-2026-0001", "clienteId", 1, "fecha", "2026-11-11",
                    "estado", "COBRADA", "total", 726.00))
                    : List.of();
        }
        return call(() -> rest.get().uri("/api/facturas?clienteId={id}", clienteId).retrieve()
                .body(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                }));
    }

    private List<Map<String, Object>> call(Supplier<List<Map<String, Object>>> action) {
        try {
            List<Map<String, Object>> r = action.get();
            return r == null ? List.of() : r;
        } catch (HttpClientErrorException.NotFound e) {
            return List.of();
        } catch (ResourceAccessException e) {
            throw new ExternalServiceException("El servicio de Ventas no está disponible en este momento.", e);
        } catch (RestClientResponseException e) {
            throw new ExternalServiceException("El servicio de Ventas ha respondido con un error (" + e.getStatusCode().value() + ").", e);
        }
    }
}
