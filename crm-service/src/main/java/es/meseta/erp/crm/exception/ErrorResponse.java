package es.meseta.erp.crm.exception;

import java.time.LocalDateTime;

/** Cuerpo de error común a todos los microservicios del ERP (apartado 4.3). */
public record ErrorResponse(LocalDateTime timestamp, int status, String error, String message, String path) {
}
