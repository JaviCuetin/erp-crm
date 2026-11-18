package es.meseta.erp.crm.model;

/** Etapas del pipeline con la probabilidad asociada (apartado 7.1 del enunciado). */
public enum EtapaOportunidad {
    PROSPECCION(10, false),
    CUALIFICACION(25, false),
    PROPUESTA(50, false),
    NEGOCIACION(75, false),
    GANADA(100, true),
    PERDIDA(0, true);

    private final int probabilidad;
    private final boolean finalEtapa;

    EtapaOportunidad(int probabilidad, boolean finalEtapa) {
        this.probabilidad = probabilidad;
        this.finalEtapa = finalEtapa;
    }

    public int getProbabilidad() {
        return probabilidad;
    }

    /** GANADA y PERDIDA son etapas finales: la oportunidad queda cerrada. */
    public boolean esFinal() {
        return finalEtapa;
    }
}
