package es.meseta.erp.crm.exception;

/** El recurso no existe (404). También se usa si un id referenciado no existe en otro servicio. */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
