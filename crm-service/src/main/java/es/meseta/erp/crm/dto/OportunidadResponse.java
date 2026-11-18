package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.model.Oportunidad;

import java.math.BigDecimal;
import java.time.LocalDate;

public record OportunidadResponse(
        Long id,
        Long clienteId,
        String clienteNombre,
        String titulo,
        BigDecimal importeEstimado,
        int probabilidad,
        EtapaOportunidad etapa,
        LocalDate fechaCierrePrevista,
        Long comercialId) {

    public static OportunidadResponse from(Oportunidad o) {
        return new OportunidadResponse(o.getId(), o.getCliente().getId(), o.getCliente().getRazonSocial(),
                o.getTitulo(), o.getImporteEstimado(), o.getProbabilidad(), o.getEtapa(),
                o.getFechaCierrePrevista(), o.getComercialId());
    }
}
