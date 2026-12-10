
package es.meseta.erp.crm.exception;

import jakarta.servlet.http.HttpServletRequest; // Permite acceder a la información de la petición HTTP.
import jakarta.validation.ConstraintViolationException; // Excepción por incumplimiento de restricciones de validación.
import org.slf4j.Logger; // Permite registrar mensajes y errores.
import org.slf4j.LoggerFactory; // Permite crear instancias de Logger.
import org.springframework.dao.DataIntegrityViolationException; // Excepción por incumplimiento de restricciones de la base de datos.
import org.springframework.http.HttpStatus; // Contiene los códigos de estado HTTP.
import org.springframework.http.ResponseEntity; // Permite construir respuestas HTTP completas.
import org.springframework.http.converter.HttpMessageNotReadableException; // Excepción por errores al interpretar el cuerpo de una petición.
import org.springframework.web.bind.MethodArgumentNotValidException; // Excepción por errores de validación de argumentos.
import org.springframework.web.bind.MissingServletRequestParameterException; // Excepción por ausencia de parámetros obligatorios.
import org.springframework.web.bind.annotation.ExceptionHandler; // Identifica los métodos que gestionan excepciones.
import org.springframework.web.bind.annotation.RestControllerAdvice; // Centraliza la gestión de excepciones de los controladores REST.
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException; // Excepción por incompatibilidad de tipos de datos.
import org.springframework.web.servlet.resource.NoResourceFoundException; // Excepción cuando Spring no encuentra un recurso solicitado.

import java.time.LocalDateTime; // Permite obtener la fecha y hora del error.
import java.util.stream.Collectors; // Permite agrupar y transformar elementos de un Stream.

@RestControllerAdvice // Aplica la gestión de excepciones globalmente a los controladores REST.
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class); // Crea el registro de mensajes y errores de esta clase.

    // ERROR 404: RECURSO NO ENCONTRADO.

    @ExceptionHandler(ResourceNotFoundException.class) // Captura nuestra excepción personalizada de recurso no encontrado.
    public ResponseEntity<ErrorResponse> notFound(ResourceNotFoundException ex, HttpServletRequest req) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), req); // Devuelve HTTP 404 con el mensaje original.
    }

    @ExceptionHandler(NoResourceFoundException.class) // Captura errores de recursos no encontrados por Spring.
    public ResponseEntity<ErrorResponse> noResource(NoResourceFoundException ex, HttpServletRequest req) {
        return build(HttpStatus.NOT_FOUND, "Recurso no encontrado: " + req.getRequestURI(), req); // Devuelve HTTP 404 indicando la ruta solicitada.
    }

    // ERROR 409: CONFLICTO DE DATOS.

    @ExceptionHandler(ConflictException.class) // Captura nuestra excepción personalizada de conflicto.
    public ResponseEntity<ErrorResponse> conflict(ConflictException ex, HttpServletRequest req) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), req); // Devuelve HTTP 409 con el mensaje original.
    }

    @ExceptionHandler(DataIntegrityViolationException.class) // Captura errores relacionados con restricciones de integridad de la base de datos.
    public ResponseEntity<ErrorResponse> integrity(DataIntegrityViolationException ex, HttpServletRequest req) {
        log.warn("Violación de integridad: {}", ex.getMostSpecificCause().getMessage()); // Registra la causa específica del error como advertencia.
        return build(HttpStatus.CONFLICT, "La operación viola una restricción de datos (posible duplicado)", req); // Devuelve HTTP 409 sin exponer detalles internos de la base de datos.
    }

    // ERROR 503: SERVICIO EXTERNO NO DISPONIBLE.

    @ExceptionHandler(ExternalServiceException.class) // Captura errores de comunicación con RRHH o Ventas.
    public ResponseEntity<ErrorResponse> external(ExternalServiceException ex, HttpServletRequest req) {
        log.warn("Servicio externo no disponible: {}", ex.getMessage()); // Registra una advertencia en el log.
        return build(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage(), req); // Devuelve HTTP 503.
    }

    // ERROR 400: DATOS DE ENTRADA INCORRECTOS.

    @ExceptionHandler(MethodArgumentNotValidException.class) // Captura errores de validación de los argumentos de un controlador.
    public ResponseEntity<ErrorResponse> invalid(MethodArgumentNotValidException ex, HttpServletRequest req) {
        String msg = ex.getBindingResult().getFieldErrors().stream() // Obtiene los errores de validación de los campos y crea un Stream.
                .map(e -> e.getField() + ": " + e.getDefaultMessage()) // Combina el nombre del campo con su mensaje de error.
                .sorted() // Ordena alfabéticamente los mensajes.
                .collect(Collectors.joining("; ")); // Une todos los mensajes separados por punto y coma.

        return build(HttpStatus.BAD_REQUEST, msg.isBlank() ? "Datos de entrada no válidos" : msg, req); // Devuelve HTTP 400 con los errores o un mensaje genérico.
    }

    @ExceptionHandler(ConstraintViolationException.class) // Captura incumplimientos de restricciones de validación.
    public ResponseEntity<ErrorResponse> constraint(ConstraintViolationException ex, HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage(), req); // Devuelve HTTP 400 con el mensaje de la excepción.
    }

    @ExceptionHandler(HttpMessageNotReadableException.class) // Captura errores de deserialización del cuerpo de la petición.
    public ResponseEntity<ErrorResponse> unreadable(HttpMessageNotReadableException ex, HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, "El cuerpo de la petición no es un JSON válido o contiene valores no permitidos", req); // Devuelve HTTP 400.
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class) // Captura errores de conversión de tipos de los parámetros.
    public ResponseEntity<ErrorResponse> typeMismatch(MethodArgumentTypeMismatchException ex, HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, "Valor no válido para el parámetro '" + ex.getName() + "': " + ex.getValue(), req); // Devuelve HTTP 400 indicando el parámetro y su valor incorrecto.
    }

    @ExceptionHandler(MissingServletRequestParameterException.class) // Captura la ausencia de parámetros obligatorios.
    public ResponseEntity<ErrorResponse> missingParam(MissingServletRequestParameterException ex, HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, "Falta el parámetro obligatorio '" + ex.getParameterName() + "'", req); // Devuelve HTTP 400 indicando el parámetro que falta.
    }

    // ERROR 500: ERROR INTERNO DEL SERVIDOR.

    @ExceptionHandler(Exception.class) // Captura excepciones que no tienen un tratamiento más específico.
    public ResponseEntity<ErrorResponse> generic(Exception ex, HttpServletRequest req) {
        log.error("Error no controlado en {}", req.getRequestURI(), ex); // Registra la ruta y la excepción completa para facilitar la depuración.
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno del servidor", req); // Devuelve HTTP 500 sin revelar detalles internos.
    }

    // MÉTODO COMÚN PARA CONSTRUIR LAS RESPUESTAS DE ERROR.

    private ResponseEntity<ErrorResponse> build(HttpStatus status, String message, HttpServletRequest req) {
        ErrorResponse body = new ErrorResponse(LocalDateTime.now().withNano(0), status.value(), // Obtiene la fecha, la hora sin nanosegundos y el código HTTP.
                status.getReasonPhrase(), message, req.getRequestURI()); // Añade la descripción HTTP, el mensaje de error y la ruta solicitada.

        return ResponseEntity.status(status).body(body); // Construye y devuelve la respuesta HTTP con su cuerpo de error.
    }
}
