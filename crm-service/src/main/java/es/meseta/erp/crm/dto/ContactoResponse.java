package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.Contacto;

public record ContactoResponse(Long id, Long clienteId, String nombre, String cargo, String email,
                               String telefono, boolean principal) {

    public static ContactoResponse from(Contacto c) {
        return new ContactoResponse(c.getId(), c.getCliente().getId(), c.getNombre(), c.getCargo(),
                c.getEmail(), c.getTelefono(), c.isPrincipal());
    }
}
