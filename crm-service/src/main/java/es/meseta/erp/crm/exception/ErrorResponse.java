
package es.meseta.erp.crm.exception;

import java.time.LocalDateTime; // Permite almacenar la fecha y hora del error.

/** Cuerpo de error común a todos los microservicios del ERP (apartado 4.3). */

public record ErrorResponse(
        LocalDateTime timestamp, // Fecha y hora en la que se produce el error.
        int status,              // Código numérico del estado HTTP.
        String error,            // Descripción del estado HTTP.
        String message,          // Mensaje explicativo del error.
        String path              // Ruta de la petición que ha provocado el error.
) {

}
