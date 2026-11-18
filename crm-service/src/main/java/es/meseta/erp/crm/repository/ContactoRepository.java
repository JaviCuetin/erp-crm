package es.meseta.erp.crm.repository;

import es.meseta.erp.crm.model.Contacto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContactoRepository extends JpaRepository<Contacto, Long> {

    List<Contacto> findByClienteIdOrderByPrincipalDescNombreAsc(Long clienteId);

    List<Contacto> findByClienteIdAndPrincipalTrue(Long clienteId);
}
