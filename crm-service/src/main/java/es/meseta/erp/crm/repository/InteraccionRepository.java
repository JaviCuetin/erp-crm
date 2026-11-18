package es.meseta.erp.crm.repository;

import es.meseta.erp.crm.model.Interaccion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InteraccionRepository extends JpaRepository<Interaccion, Long> {

    List<Interaccion> findByClienteIdOrderByFechaDesc(Long clienteId);
}
