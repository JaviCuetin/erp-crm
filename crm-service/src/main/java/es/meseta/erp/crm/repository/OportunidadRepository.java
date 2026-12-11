package es.meseta.erp.crm.repository;

import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.model.Oportunidad;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OportunidadRepository extends JpaRepository<Oportunidad, Long> {

    @Query("""
            select o from Oportunidad o join fetch o.cliente
            where (:etapa is null or o.etapa = :etapa)
              and (:comercialId is null or o.comercialId = :comercialId)
              and (:clienteId is null or o.cliente.id = :clienteId)
            order by o.id desc
            """)
    List<Oportunidad> buscar(@Param("etapa") EtapaOportunidad etapa,
                             @Param("comercialId") Long comercialId,
                             @Param("clienteId") Long clienteId);

    @Query("select o from Oportunidad o join fetch o.cliente where o.id = :id")
    Optional<Oportunidad> findConClienteById(@Param("id") Long id);

    
    /** etapa, nº de oportunidades, suma de importes. */
    @Query("select o.etapa, count(o), coalesce(sum(o.importeEstimado), 0) from Oportunidad o group by o.etapa")
    List<Object[]> resumenPorEtapa();
}
