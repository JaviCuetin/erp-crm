package es.meseta.erp.crm.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Empleado tal y como lo devuelve rrhh-service (I7). Solo se leen los campos que nos interesan:
 * ajustar al OpenAPI de RRHH cuando se congele el contrato (hito H1).
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record EmpleadoDto(Long id, String nombre, String apellidos, String rol, Boolean activo) {

    public String nombreCompleto() {
    	 // Evita mostrar null si no tiene apellidos.
        String ap = apellidos == null ? "" : " " + apellidos;
        // Devuelve el nombre completo del empleado.
        return (nombre == null ? "Empleado " + id : nombre) + ap; //Por ejemplo, devolvería Lucía Pardo Martín.
    }
}
