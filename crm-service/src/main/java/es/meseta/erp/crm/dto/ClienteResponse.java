package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.Cliente;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.TipoCliente;

import java.time.LocalDate;

/** Este JSON es el que consume Ventas (integración I1): no cambiar sin acuerdo del comité. */
public record ClienteResponse(
        Long id,
        String nif,
        String razonSocial,
        String nombreComercial,
        String email,
        String telefono,
        String direccion,
        String localidad,
        String provincia,
        String codigoPostal,
        TipoCliente tipo,
        EstadoCliente estado,
        Long comercialId,
        LocalDate fechaAlta) {

    public static ClienteResponse from(Cliente c) {
        return new ClienteResponse(c.getId(), c.getNif(), c.getRazonSocial(), c.getNombreComercial(),
                c.getEmail(), c.getTelefono(), c.getDireccion(), c.getLocalidad(), c.getProvincia(),
                c.getCodigoPostal(), c.getTipo(), c.getEstado(), c.getComercialId(), c.getFechaAlta());
    }
}
