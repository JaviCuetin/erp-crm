package es.meseta.erp.crm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/** La etapa NO se envía aquí: se cambia con PATCH /api/oportunidades/{id}/etapa. */
public record OportunidadRequest(
        @NotNull @Positive Long clienteId,
        @NotBlank @Size(max = 150) String titulo,
        @NotNull @Positive BigDecimal importeEstimado,
        LocalDate fechaCierrePrevista,
        @Positive Long comercialId) {
}
