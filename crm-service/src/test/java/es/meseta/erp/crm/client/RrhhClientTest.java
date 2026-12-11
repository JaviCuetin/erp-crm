package es.meseta.erp.crm.client;

import com.sun.net.httpserver.HttpServer;
import es.meseta.erp.crm.exception.ExternalServiceException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/** Prueba RrhhClient contra un servidor HTTP falso que hace de rrhh-service. */
class RrhhClientTest {

    private HttpServer servidor;
    private volatile int estado = 200;
    private volatile String cuerpo = "";
    private volatile int retrasoMs = 0;
    private volatile String ultimaPeticion;

    @BeforeEach
    void arrancar() throws IOException {
        servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        servidor.createContext("/", ex -> {
            ultimaPeticion = ex.getRequestURI().toString();
            try {
                Thread.sleep(retrasoMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            byte[] bytes = cuerpo.getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(estado, bytes.length == 0 ? -1 : bytes.length);
            if (bytes.length > 0) {
                ex.getResponseBody().write(bytes);
            }
            ex.close();
        });
        servidor.start();
    }

    @AfterEach
    void parar() {
        servidor.stop(0);
    }

    private RrhhClient cliente() {
        return new RrhhClient("http://127.0.0.1:" + servidor.getAddress().getPort(), 500, false);
    }

    @Test
    void listaComercialesIgnorandoCamposDeMas() {
        cuerpo = """
                [{"id":2,"nombre":"Lucía","apellidos":"Pardo","rol":"COMERCIAL","activo":true,"salario":1}]""";

        List<EmpleadoDto> r = cliente().listarComerciales();

        assertEquals("/api/empleados?rol=COMERCIAL", ultimaPeticion);
        assertEquals("Lucía Pardo", r.get(0).nombreCompleto());
    }

    @Test
    void empleadoInexistenteEs404() {
        estado = 404;
        assertThrows(ResourceNotFoundException.class, () -> cliente().obtenerEmpleado(99L));
        assertEquals("/api/empleados/99", ultimaPeticion);
    }

    @Test
    void un404EnElListadoEsServicioNoDisponible() {
        estado = 404;
        assertThrows(ExternalServiceException.class, () -> cliente().listarComerciales());
    }

    @Test
    void unErrorDeRrhhEsServicioNoDisponible() {
        estado = 500;
        assertThrows(ExternalServiceException.class, () -> cliente().listarComerciales());
        assertThrows(ExternalServiceException.class, () -> cliente().obtenerEmpleado(2L));
    }

    @Test
    void unaRespuestaIlegibleEsServicioNoDisponible() {
        cuerpo = "esto no es JSON";
        assertThrows(ExternalServiceException.class, () -> cliente().listarComerciales());
    }

    @Test
    void siRrhhTardaMasQueElTimeoutEsServicioNoDisponible() {
        retrasoMs = 1500;
        cuerpo = "[]";
        assertThrows(ExternalServiceException.class, () -> cliente().listarComerciales());
    }

    @Test
    void siRrhhEstaApagadoEsServicioNoDisponible() {
        RrhhClient c = cliente();
        servidor.stop(0);
        assertThrows(ExternalServiceException.class, c::listarComerciales);
    }
}
