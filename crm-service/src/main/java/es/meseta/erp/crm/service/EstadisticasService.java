package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.EstadisticasResponse;
import es.meseta.erp.crm.dto.EstadisticasResponse.Kpi;
import es.meseta.erp.crm.dto.EstadisticasResponse.Punto;
import es.meseta.erp.crm.dto.EstadisticasResponse.Serie;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.repository.ClienteRepository;
import es.meseta.erp.crm.repository.OportunidadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/** KPIs del CRM en el formato común del cuadro de mando. */
@Service
public class EstadisticasService {

    private final ClienteRepository clientes;//consulta los datos de los clientes.
    private final OportunidadRepository oportunidades;//consulta las oportunidades comerciales.

    public EstadisticasService(ClienteRepository clientes, OportunidadRepository oportunidades) {
        this.clientes = clientes;
        this.oportunidades = oportunidades;
    }

    @Transactional(readOnly = true) //indica que la transacción está destinada únicamente a realizar consultas.
    public EstadisticasResponse generar() { //EstadisticasResponse: DTO que contiene los resultados.-- generar(): método que calcula todas las estadísticas.
        Map<EstadoCliente, Long> porEstado = new EnumMap<>(EstadoCliente.class);//Consultar los clientes por estado
        for (Object[] f : clientes.contarPorEstado()) {
            porEstado.put((EstadoCliente) f[0], (Long) f[1]);
        }
        
        Map<EtapaOportunidad, Long> numPorEtapa = new EnumMap<>(EtapaOportunidad.class);//Consultar las oportunidades por etapa
        Map<EtapaOportunidad, BigDecimal> valorPorEtapa = new EnumMap<>(EtapaOportunidad.class);
        for (Object[] f : oportunidades.resumenPorEtapa()) {
            numPorEtapa.put((EtapaOportunidad) f[0], (Long) f[1]);
            valorPorEtapa.put((EtapaOportunidad) f[0], ((BigDecimal) f[2]).setScale(2, RoundingMode.HALF_UP));
        }

        long totalClientes = porEstado.values().stream().mapToLong(Long::longValue).sum();
        long abiertas = 0;
        BigDecimal valorPipeline = BigDecimal.ZERO;
        for (EtapaOportunidad e : EtapaOportunidad.values()) {
            if (!e.esFinal()) {
                abiertas += numPorEtapa.getOrDefault(e, 0L);
                valorPipeline = valorPipeline.add(valorPorEtapa.getOrDefault(e, BigDecimal.ZERO));
            }
        }
        
        long ganadas = numPorEtapa.getOrDefault(EtapaOportunidad.GANADA, 0L);
        long perdidas = numPorEtapa.getOrDefault(EtapaOportunidad.PERDIDA, 0L);
        // Tasa de conversión = ganadas / oportunidades cerradas
        BigDecimal tasa = (ganadas + perdidas) == 0 ? BigDecimal.ZERO
                : BigDecimal.valueOf(ganadas * 100.0 / (ganadas + perdidas)).setScale(2, RoundingMode.HALF_UP);
        
        
        List<Kpi> kpis = List.of(
                kpi("totalClientes", "Clientes totales", totalClientes, ""),
                kpi("clientesActivos", "Clientes activos", porEstado.getOrDefault(EstadoCliente.ACTIVO, 0L), ""),
                kpi("leads", "Leads", porEstado.getOrDefault(EstadoCliente.LEAD, 0L), ""),
                kpi("oportunidadesAbiertas", "Oportunidades abiertas", abiertas, ""),
                new Kpi("valorPipeline", "Valor del pipeline", valorPipeline.setScale(2, RoundingMode.HALF_UP), "€"),
                new Kpi("tasaConversion", "Tasa de conversión", tasa, "%"));

        List<Punto> puntosEstado = Arrays.stream(EstadoCliente.values())
                .map(e -> punto(e.name(), porEstado.getOrDefault(e, 0L))).toList();
        List<Punto> puntosPipeline = Arrays.stream(EtapaOportunidad.values())
                .map(e -> new Punto(e.name(), valorPorEtapa.getOrDefault(e, BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP)))
                .toList();
        List<Punto> puntosProvincia = clientes.contarPorProvincia().stream()
                .map(f -> punto((String) f[0], (Long) f[1])).toList();
        
        //Preparar los gráficos del dashboard
        List<Serie> series = List.of(
                new Serie("clientesPorEstado", "Clientes por estado", puntosEstado),
                new Serie("pipelinePorEtapa", "Valor del pipeline por etapa (€)", puntosPipeline),
                new Serie("clientesPorProvincia", "Clientes por provincia", puntosProvincia));

        return new EstadisticasResponse("crm", LocalDateTime.now().withNano(0), kpis, series);//Devolver los resultados
    }

    private Kpi kpi(String clave, String etiqueta, long valor, String unidad) {
        return new Kpi(clave, etiqueta, BigDecimal.valueOf(valor), unidad);
    }

    private Punto punto(String etiqueta, long valor) {
        return new Punto(etiqueta, BigDecimal.valueOf(valor));
    }
}
