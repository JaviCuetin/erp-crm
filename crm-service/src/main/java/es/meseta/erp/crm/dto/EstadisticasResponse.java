package es.meseta.erp.crm.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/** Formato común de /api/estadisticas para el cuadro de mando (apartado 4.3). */
public record EstadisticasResponse(String modulo, LocalDateTime generadoEn, List<Kpi> kpis, List<Serie> series) {

    public record Kpi(String clave, String etiqueta, BigDecimal valor, String unidad) {
    }

    public record Serie(String nombre, String etiqueta, List<Punto> puntos) {
    }

    public record Punto(String etiqueta, BigDecimal valor) {
    }
}
