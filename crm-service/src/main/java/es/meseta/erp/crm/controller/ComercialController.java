package es.meseta.erp.crm.controller;

import es.meseta.erp.crm.dto.ComercialResponse;
import es.meseta.erp.crm.service.ComercialService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/comerciales")
public class ComercialController {

    private final ComercialService comerciales;

    public ComercialController(ComercialService comerciales) {
        this.comerciales = comerciales;
    }

    /** Desplegable de comerciales del frontal: proxy de RRHH (I7). Devuelve 503 si RRHH no responde. */
    @GetMapping
    public List<ComercialResponse> listar() {
        return comerciales.listar();
    }
}
