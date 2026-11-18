package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.TipoInteraccion;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

/** La fecha es opcional: si no se envía se usa la fecha y hora actuales. */
public record InteraccionRequest(
        @NotNull TipoInteraccion tipo,
        LocalDateTime fecha,
        @NotBlank @Size(max = 150) String asunto,
        @Size(max = 2000) String descripcion,
        @Positive Long empleadoId) {
}
