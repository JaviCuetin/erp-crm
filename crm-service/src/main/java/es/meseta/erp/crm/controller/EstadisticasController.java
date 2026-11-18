package es.meseta.erp.crm.controller;

import es.meseta.erp.crm.dto.EstadisticasResponse;
import es.meseta.erp.crm.service.EstadisticasService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/estadisticas")
public class EstadisticasController {

    private final EstadisticasService estadisticas;

    public EstadisticasController(EstadisticasService estadisticas) {
        this.estadisticas = estadisticas;
    }

    /** KPIs para el cuadro de mando del portal (formato común). */
    @GetMapping
    public EstadisticasResponse estadisticas() {
        return estadisticas.generar();
    }
}
