package es.meseta.erp.crm.service;

import es.meseta.erp.crm.client.EmpleadoDto;
import es.meseta.erp.crm.client.RrhhClient;
import es.meseta.erp.crm.dto.ComercialResponse;
import es.meseta.erp.crm.exception.ConflictException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

/** Integración I7: comerciales de RRHH. */
@Service
public class ComercialService {

    private final RrhhClient rrhh;
    private final boolean validar;

    public ComercialService(RrhhClient rrhh, @Value("${crm.validar-comercial}") boolean validar) {
        this.rrhh = rrhh;
        this.validar = validar;
    }

    public List<ComercialResponse> listar() {
        return rrhh.listarComerciales().stream()
                .map(e -> new ComercialResponse(e.id(), e.nombreCompleto()))
                .toList();
    }

    /**
     * El comercialId debe existir en RRHH (404) y tener rol COMERCIAL (409).
     * Si RRHH no responde se propaga el 503. Con id null no se valida nada.
     */
    public void validar(Long comercialId) {
        if (!validar || comercialId == null) {
            return;
        }
        EmpleadoDto e = rrhh.obtenerEmpleado(comercialId);
        if (!"COMERCIAL".equalsIgnoreCase(e.rol())) {
            throw new ConflictException("El empleado " + e.nombreCompleto() + " (id " + comercialId
                    + ") no tiene rol COMERCIAL en RRHH");
        }
        if (Boolean.FALSE.equals(e.activo())) {
            throw new ConflictException("El comercial " + e.nombreCompleto() + " está dado de baja en RRHH");
        }
    }
}
