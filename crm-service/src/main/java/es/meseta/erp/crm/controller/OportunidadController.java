package es.meseta.erp.crm.controller;

import es.meseta.erp.crm.dto.EtapaRequest;
import es.meseta.erp.crm.dto.OportunidadRequest;
import es.meseta.erp.crm.dto.OportunidadResponse;
import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.service.OportunidadService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/oportunidades")
public class OportunidadController {

    private final OportunidadService oportunidades;

    public OportunidadController(OportunidadService oportunidades) {
        this.oportunidades = oportunidades;
    }

    @GetMapping
    public List<OportunidadResponse> listar(@RequestParam(required = false) EtapaOportunidad etapa,
                                            @RequestParam(required = false) Long comercialId,
                                            @RequestParam(required = false) Long clienteId) {
        return oportunidades.listar(etapa, comercialId, clienteId);
    }

    @GetMapping("/{id}")
    public OportunidadResponse obtener(@PathVariable Long id) {
        return oportunidades.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OportunidadResponse crear(@Valid @RequestBody OportunidadRequest req) {
        return oportunidades.crear(req);
    }

    @PutMapping("/{id}")
    public OportunidadResponse actualizar(@PathVariable Long id, @Valid @RequestBody OportunidadRequest req) {
        return oportunidades.actualizar(id, req);
    }

    @PatchMapping("/{id}/etapa")
    public OportunidadResponse cambiarEtapa(@PathVariable Long id, @Valid @RequestBody EtapaRequest req) {
        return oportunidades.cambiarEtapa(id, req.etapa());
    }
}
