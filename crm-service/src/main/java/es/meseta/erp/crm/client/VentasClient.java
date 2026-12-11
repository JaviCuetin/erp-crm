
package es.meseta.erp.crm.client;

// Fábrica encargada de configurar y crear clientes REST.
import es.meseta.erp.crm.config.RestClientFactory;

// Excepción personalizada para errores de servicios externos.
import es.meseta.erp.crm.exception.ExternalServiceException;

// Permite obtener valores de application.properties.
import org.springframework.beans.factory.annotation.Value;

// Permite convertir respuestas JSON con tipos genéricos.
import org.springframework.core.ParameterizedTypeReference;

// Registra la clase como componente de Spring.
import org.springframework.stereotype.Component;

// Gestiona errores HTTP del cliente.
import org.springframework.web.client.HttpClientErrorException;

// Gestiona errores de conexión con servicios externos.
import org.springframework.web.client.ResourceAccessException;

// Cliente utilizado para realizar peticiones HTTP.
import org.springframework.web.client.RestClient;

// Gestiona respuestas HTTP de error.
import org.springframework.web.client.RestClientResponseException;

// Permite trabajar con listas.
import java.util.List;

// Permite almacenar información mediante claves y valores.
import java.util.Map;

// Representa una operación que devuelve un resultado.
import java.util.function.Supplier;

/**
 * Cliente REST hacia ventas-service (integración I6: pedidos y facturas de un cliente para la ficha 360).
 * Se devuelven como mapas para no acoplarnos a campos que el grupo de Ventas pueda ampliar.
 */

// Spring crea y administra automáticamente esta clase.
@Component
public class VentasClient {

    // Cliente HTTP para comunicarse con el servicio de Ventas.
    private final RestClient rest;

    // Indica si se utilizan datos simulados o el servicio real.
    private final boolean stubs;

    // Constructor: recibe los valores de application.properties.
    public VentasClient(@Value("${ventas.service.url}") String baseUrl,
                        @Value("${clients.timeout-ms}") int timeoutMs,
                        @Value("${crm.stubs.enabled}") boolean stubs) {

        // Crea el cliente REST con la URL y el tiempo de espera.
        this.rest = RestClientFactory.create(baseUrl, timeoutMs);

        // Guarda la configuración del modo de simulación.
        this.stubs = stubs;
    }

    /** GET /api/pedidos?clienteId= */

    // Obtiene los pedidos asociados a un cliente.
    public List<Map<String, Object>> pedidosDeCliente(Long clienteId) {

        // Comprueba si está activado el modo de simulación.
        if (stubs) {

            // Si el cliente tiene ID 1, devuelve un pedido simulado.
            // Para cualquier otro ID, devuelve una lista vacía.
            return clienteId == 1L
                    ? List.of(Map.of("id", 1, "numero", "PV-2026-0001", "clienteId", 1, "fecha", "2026-11-10",
                    "estado", "SERVIDO", "total", 726.00))
                    : List.of();
        }

        // Realiza una petición GET al servicio real de Ventas.
        // Sustituye {id} por el identificador del cliente.
        // retrieve() obtiene la respuesta HTTP.
        // body() convierte el JSON en una lista de mapas.
        return call(() -> rest.get().uri("/api/pedidos?clienteId={id}", clienteId).retrieve()
                .body(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                }));
    }

    /** GET /api/facturas?clienteId= */

    // Obtiene las facturas asociadas a un cliente.
    public List<Map<String, Object>> facturasDeCliente(Long clienteId) {

        // Comprueba si está activado el modo de simulación.
        if (stubs) {

            // Si el cliente tiene ID 1, devuelve una factura simulada.
            // Para cualquier otro ID, devuelve una lista vacía.
            return clienteId == 1L
                    ? List.of(Map.of("id", 1, "numero", "F-2026-0001", "clienteId", 1, "fecha", "2026-11-11",
                    "estado", "COBRADA", "total", 726.00))
                    : List.of();
        }

        // Realiza una petición GET al servicio real de Ventas.
        // Convierte la respuesta JSON en una lista de mapas.
        return call(() -> rest.get().uri("/api/facturas?clienteId={id}", clienteId).retrieve()
                .body(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                }));
    }

    // Método auxiliar que ejecuta peticiones y centraliza los errores.
    private List<Map<String, Object>> call(Supplier<List<Map<String, Object>>> action) {

        try {

            // Ejecuta la petición HTTP recibida como parámetro.
            List<Map<String, Object>> r = action.get();

            // Si la respuesta es null, devuelve una lista vacía.
            return r == null ? List.of() : r;

        } catch (HttpClientErrorException.NotFound e) {

            // Si el servicio devuelve HTTP 404, devuelve una lista vacía.
            return List.of();

        } catch (ResourceAccessException e) {

            // Gestiona errores de conexión o tiempos de espera agotados.
            throw new ExternalServiceException("El servicio de Ventas no está disponible en este momento.", e);

        } catch (RestClientResponseException e) {

            // Gestiona otros errores HTTP e incluye su código de estado.
            throw new ExternalServiceException("El servicio de Ventas ha respondido con un error (" + e.getStatusCode().value() + ").", e);
        }
    }
}
