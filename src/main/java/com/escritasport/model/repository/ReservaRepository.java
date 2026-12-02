package com.escritasport.model.repository;

import com.escritasport.model.Reserva;

import java.time.LocalDate;
import java.time.LocalTime;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
     // Consulta personalizada gerada pelo nome do método (Spring Data JPA):
    // Retorna 'true' se já existir uma reserva na mesma quadra e data onde os horários se sobrepõem
    // Lógica: (inicio_existente < novo_fim) E (fim_existente > novo_inicio)
   boolean existsByQuadraIdAndDataAndHoraInicioLessThanAndHoraFimGreaterThan(
        Long quadraId, LocalDate data, LocalTime horaFim, LocalTime horaInicio
    );
}
