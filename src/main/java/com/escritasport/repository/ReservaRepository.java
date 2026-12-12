package com.escritasport.repository;

import com.escritasport.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;

@Repository
public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    // Verifico se já existe alguma reserva na mesma quadra e data com conflito de horário ao cadastrar
    boolean existsByQuadraIdAndDataAndHoraInicioLessThanAndHoraFimGreaterThan(
        Long quadraId,
        LocalDate data,
        LocalTime horaFim,
        LocalTime horaInicio
    );

    // Verifico se existe conflito de horário em outra reserva (ignorando o ID da reserva que estou editando)
    boolean existsByQuadraIdAndDataAndIdNotAndHoraInicioLessThanAndHoraFimGreaterThan(
        Long quadraId,
        LocalDate data,
        Long id,
        LocalTime horaFim,
        LocalTime horaInicio
    );

}
