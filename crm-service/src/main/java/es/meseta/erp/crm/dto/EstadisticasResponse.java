package es.meseta.erp.crm.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;


//Su función es transportar los resultados calculados por EstadisticasService hasta el Controller, para que este los devuelva en formato JSON.
/** Formato común de /api/estadisticas para el cuadro de mando (apartado 4.3). */
public record EstadisticasResponse(String modulo, LocalDateTime generadoEn, List<Kpi> kpis, List<Serie> series) {
	
	
    public record Kpi(String clave, String etiqueta, BigDecimal valor, String unidad) {
    }

    //Representa una serie de datos para un gráfico
    public record Serie(String nombre, String etiqueta, List<Punto> puntos) {
    }

    //Representa un dato individual de un gráfico.
    public record Punto(String etiqueta, BigDecimal valor) {
    }
}
