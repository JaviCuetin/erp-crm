package es.meseta.erp.crm.repository;

import es.meseta.erp.crm.model.Cliente;
import es.meseta.erp.crm.model.EstadoCliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    boolean existsByNif(String nif);

    boolean existsByNifAndIdNot(String nif, Long id);

    @Query("""
            select c from Cliente c
            where (:q is null
                   or lower(c.razonSocial) like lower(concat('%', :q, '%'))
                   or lower(c.nombreComercial) like lower(concat('%', :q, '%'))
                   or lower(c.nif) like lower(concat('%', :q, '%'))
                   or lower(c.email) like lower(concat('%', :q, '%')))
              and (:estado is null or c.estado = :estado)
              and (:provincia is null or lower(c.provincia) = lower(:provincia))
              and (:comercialId is null or c.comercialId = :comercialId)
            order by c.razonSocial
            """)
    List<Cliente> buscar(@Param("q") String q,
                         @Param("estado") EstadoCliente estado,
                         @Param("provincia") String provincia,
                         @Param("comercialId") Long comercialId);

    @Query("select c.estado, count(c) from Cliente c group by c.estado")
    List<Object[]> contarPorEstado();

    @Query("select c.provincia, count(c) from Cliente c where c.provincia is not null group by c.provincia order by count(c) desc")
    List<Object[]> contarPorProvincia();
}
