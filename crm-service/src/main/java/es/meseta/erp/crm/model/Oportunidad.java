package es.meseta.erp.crm.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "oportunidad")
@Getter
@Setter
@NoArgsConstructor
public class Oportunidad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal importeEstimado;

    @Column(nullable = false)
    private int probabilidad;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtapaOportunidad etapa;

    private LocalDate fechaCierrePrevista;

    /** Id de un empleado de RRHH. */
    private Long comercialId;
}
