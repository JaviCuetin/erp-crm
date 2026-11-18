package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.TipoCliente;
import es.meseta.erp.crm.validation.NifCif;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** El estado es opcional: en el alta es LEAD por defecto. */
public record ClienteRequest(
        @NotBlank @NifCif @Size(max = 15) String nif,
        @NotBlank @Size(max = 150) String razonSocial,
        @Size(max = 150) String nombreComercial,
        @Email @Size(max = 120) String email,
        @Size(max = 30) String telefono,
        @Size(max = 200) String direccion,
        @Size(max = 100) String localidad,
        @Size(max = 100) String provincia,
        @Size(max = 10) String codigoPostal,
        @NotNull TipoCliente tipo,
        EstadoCliente estado,
        @Positive Long comercialId) {
}
