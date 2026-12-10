
package es.meseta.erp.crm.exception;

/** Se incumple una regla de negocio (409). */

public class ConflictException extends RuntimeException { // Excepción personalizada para conflictos en las reglas de negocio.

    public ConflictException(String message) { // Constructor que recibe el mensaje descriptivo del conflicto.

        super(message); // Envía el mensaje al constructor de la clase padre.

    }

}
