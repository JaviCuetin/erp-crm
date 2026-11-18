package es.meseta.erp.crm.exception;

/** Se incumple una regla de negocio (409). */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
