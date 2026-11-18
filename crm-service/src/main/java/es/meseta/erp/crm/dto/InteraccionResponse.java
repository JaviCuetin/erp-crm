package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.Interaccion;
import es.meseta.erp.crm.model.TipoInteraccion;

import java.time.LocalDateTime;

public record InteraccionResponse(Long id, Long clienteId, TipoInteraccion tipo, LocalDateTime fecha,
                                  String asunto, String descripcion, Long empleadoId) {

    public static InteraccionResponse from(Interaccion i) {
        return new InteraccionResponse(i.getId(), i.getCliente().getId(), i.getTipo(), i.getFecha(),
                i.getAsunto(), i.getDescripcion(), i.getEmpleadoId());
    }
}
