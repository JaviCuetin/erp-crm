package es.meseta.erp.crm.client;

import es.meseta.erp.crm.config.RestClientFactory;
import es.meseta.erp.crm.exception.ExternalServiceException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.function.Supplier;

/** Cliente REST hacia rrhh-service (integración I7). Timeout 3 s. */
@Component
public class RrhhClient { //Esta clase se encarga de establecer la comunicación entre nuestro CRM y el servicio de RRHH mediante peticiones HTTP.

    private static final List<EmpleadoDto> STUB = List.of( //Datos simulados (STUB)
            new EmpleadoDto(1L, "Marta", "Gil Herrero", "DIRECCION", true),
            new EmpleadoDto(2L, "Lucía", "Pardo Martín", "COMERCIAL", true),
            new EmpleadoDto(3L, "Diego", "Sanz Ortega", "COMERCIAL", true),
            new EmpleadoDto(4L, "Andrés", "Rojo Calvo", "ALMACEN", true),
            new EmpleadoDto(5L, "Elena", "Ruiz Pastor", "COMPRAS", true),
            new EmpleadoDto(6L, "Pablo", "Vega Antón", "ADMINISTRACION", true));

    private final RestClient rest;
    private final boolean stubs;

    //Constructor y configuración -- La anotación @Value obtiene los valores definidos en application.properties.
    public RrhhClient(@Value("${rrhh.service.url}") String baseUrl,
                      @Value("${clients.timeout-ms}") int timeoutMs,
                      @Value("${crm.stubs.enabled}") boolean stubs) {
        this.rest = RestClientFactory.create(baseUrl, timeoutMs);
        this.stubs = stubs;
    }

    /** GET /api/empleados?rol=COMERCIAL */// Listar comerciales
    public List<EmpleadoDto> listarComerciales() {
        if (stubs) {
            return STUB.stream().filter(e -> "COMERCIAL".equals(e.rol())).toList();
        }
        try {
            List<EmpleadoDto> r = call(() -> rest.get().uri("/api/empleados?rol=COMERCIAL").retrieve()
                    .body(new ParameterizedTypeReference<List<EmpleadoDto>>() {
                    }));
            return r == null ? List.of() : r;
        } catch (HttpClientErrorException.NotFound e) {
            // En un listado, un 404 no significa "empleado inexistente": la API de RRHH no está donde se esperaba
            throw new ExternalServiceException("No se puede obtener la lista de comerciales: RRHH no ofrece ese servicio ahora mismo.", e);
        }
    }

    /** GET /api/empleados/{id}. Lanza 404 si no existe y 503 si RRHH no responde. */
    public EmpleadoDto obtenerEmpleado(Long id) {
        if (stubs) {
            return STUB.stream().filter(e -> e.id().equals(id)).findFirst()
                    .orElseThrow(() -> noExiste(id));
        }
        try {
            return call(() -> rest.get().uri("/api/empleados/{id}", id).retrieve().body(EmpleadoDto.class));
        } catch (HttpClientErrorException.NotFound e) {
            throw noExiste(id);
        }
    }

    private ResourceNotFoundException noExiste(Long id) {
        return new ResourceNotFoundException("El empleado " + id + " no existe en RRHH");
    }

    //Control de errores -- captura las excepciones producidas durante la comunicación.
    private <T> T call(Supplier<T> action) {
        try {
            return action.get();
        } catch (HttpClientErrorException.NotFound e) {
            throw e; // lo traduce el llamador a un mensaje comprensible
        } catch (ResourceAccessException e) {
            throw new ExternalServiceException("El servicio de RRHH no está disponible en este momento. Inténtalo más tarde.", e);
        } catch (RestClientResponseException e) {
            throw new ExternalServiceException("El servicio de RRHH ha respondido con un error (" + e.getStatusCode().value() + ").", e);
        } catch (RestClientException e) {
            // Resto de fallos del cliente REST, p. ej. un cuerpo que no es el JSON esperado
            throw new ExternalServiceException("El servicio de RRHH ha enviado una respuesta que no se puede leer.", e);
        }
    }
}
