
package es.meseta.erp.crm.exception;

/** Un microservicio del que dependemos no responde o da timeout (503). */

public class ExternalServiceException extends RuntimeException { // Excepción personalizada para errores de servicios externos.

    public ExternalServiceException(String message) { // Constructor que recibe únicamente un mensaje de error.

        super(message); // Envía el mensaje al constructor de la clase padre.

    }

    public ExternalServiceException(String message, Throwable cause) { // Constructor que recibe el mensaje y la causa original del error.

        super(message, cause); // Envía el mensaje y la causa a la clase padre, conservando el error original.

    }

}
