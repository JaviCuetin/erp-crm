package es.meseta.erp.crm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactoRequest(
        @NotBlank @Size(max = 120) String nombre,
        @Size(max = 100) String cargo,
        @Email @Size(max = 120) String email,
        @Size(max = 30) String telefono,
        boolean principal) {
}
