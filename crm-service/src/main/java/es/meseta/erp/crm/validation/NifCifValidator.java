package es.meseta.erp.crm.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

/**
 * Valida DNI, NIE y CIF españoles (formato y dígito/letra de control).
 * También ofrece utilidades estáticas para normalizar el valor antes de guardarlo.
 */
public class NifCifValidator implements ConstraintValidator<NifCif, String> {

    private static final String LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE";
    private static final String LETRAS_CIF = "JABCDEFGHI";
    private static final Pattern DNI = Pattern.compile("^\\d{8}[A-Z]$");
    private static final Pattern NIE = Pattern.compile("^[XYZ]\\d{7}[A-Z]$");
    private static final Pattern CIF = Pattern.compile("^[ABCDEFGHJNPQRSUVW]\\d{7}[0-9A-J]$");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        // @NotBlank se encarga de los vacíos
        return value == null || value.isBlank() || esValido(value);
    }

    /** Quita espacios y guiones y pasa a mayúsculas. */
    public static String normalizar(String nif) {
        return nif == null ? null : nif.replaceAll("[\\s-]", "").toUpperCase();
    }

    public static boolean esValido(String valor) {
        String nif = normalizar(valor);
        if (nif == null) {
            return false;
        }
        if (DNI.matcher(nif).matches()) {
            return letraDni(Integer.parseInt(nif.substring(0, 8))) == nif.charAt(8);
        }
        if (NIE.matcher(nif).matches()) {
            int prefijo = "XYZ".indexOf(nif.charAt(0));
            int numero = Integer.parseInt(prefijo + nif.substring(1, 8));
            return letraDni(numero) == nif.charAt(8);
        }
        if (CIF.matcher(nif).matches()) {
            return cifCorrecto(nif);
        }
        return false;
    }

    private static char letraDni(int numero) {
        return LETRAS_DNI.charAt(numero % 23);
    }

    private static boolean cifCorrecto(String cif) {
        int suma = 0;
        for (int i = 1; i <= 7; i++) {
            int d = cif.charAt(i) - '0';
            if (i % 2 == 1) { // posiciones impares (1ª, 3ª, 5ª, 7ª cifra): se duplican
                d *= 2;
                d = d / 10 + d % 10;
            }
            suma += d;
        }
        int control = (10 - suma % 10) % 10;
        char digito = (char) ('0' + control);
        char letra = LETRAS_CIF.charAt(control);
        char dado = cif.charAt(8);
        char tipo = cif.charAt(0);
        if ("PQRSNW".indexOf(tipo) >= 0) {
            return dado == letra;
        }
        if ("ABEH".indexOf(tipo) >= 0) {
            return dado == digito;
        }
        return dado == digito || dado == letra;
    }
}
