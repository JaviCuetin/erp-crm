
package es.meseta.erp.crm.exception;

/** El recurso no existe (404). También se usa si un id referenciado no existe en otro servicio. */

public class ResourceNotFoundException extends RuntimeException { // Excepción personalizada para recursos que no existen.

    public ResourceNotFoundException(String message) { // Constructor que recibe el mensaje descriptivo del recurso no encontrado.

        super(message); // Envía el mensaje al constructor de la clase padre.

    }

}
