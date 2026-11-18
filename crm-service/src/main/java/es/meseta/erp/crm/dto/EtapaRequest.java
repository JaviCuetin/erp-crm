package es.meseta.erp.crm.dto;

import es.meseta.erp.crm.model.EtapaOportunidad;
import jakarta.validation.constraints.NotNull;

public record EtapaRequest(@NotNull EtapaOportunidad etapa) {
}
