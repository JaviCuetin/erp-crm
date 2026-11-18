package es.meseta.erp.crm.validation;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class NifCifValidatorTest {

    @Test
    void aceptaLosCifDeLosDatosSemilla() {
        for (String cif : new String[]{"B47123450", "B47123468", "G47123476", "B00123455", "B28123453"}) {
            assertTrue(NifCifValidator.esValido(cif), cif);
        }
    }

    @Test
    void aceptaDniYNieConLetraCorrecta() {
        assertTrue(NifCifValidator.esValido("12345678Z"));
        assertTrue(NifCifValidator.esValido("X1234567L"));
    }

    @Test
    void rechazaDigitoOLetraDeControlIncorrecta() {
        assertFalse(NifCifValidator.esValido("B47123451"));
        assertFalse(NifCifValidator.esValido("12345678A"));
        assertFalse(NifCifValidator.esValido("X1234567A"));
    }

    @Test
    void rechazaFormatosInvalidos() {
        assertFalse(NifCifValidator.esValido("123"));
        assertFalse(NifCifValidator.esValido("ZZZZZZZZZ"));
        assertFalse(NifCifValidator.esValido(""));
    }

    @Test
    void normalizaEspaciosGuionesYMayusculas() {
        assertEquals("B47123450", NifCifValidator.normalizar(" b-4712 3450 "));
        assertTrue(NifCifValidator.esValido("b-47123450"));
    }
}
