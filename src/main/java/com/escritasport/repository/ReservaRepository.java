package com.escritasport.repository;

import com.escritasport.model.Reserva;

import java.time.LocalDate;
import java.time.LocalTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {

   // Busca no banco se já existe reserva na mesma quadra, na mesma data
    // e com horário que "cruza" com o solicitado.
    // Retorna true se houver conflito, false se o horário estiver livre.
    @Query("SELECT COUNT(r) > 0 FROM Reserva r WHERE r.quadra.id = :quadraId " +
           "AND r.dataReserva = :data " +
           "AND (:horaInicio < r.horaFim AND :horaFim > r.horaInicio)")
    boolean existeConflitoHorario(
        @Param("quadraId") Long quadraId,
        @Param("data") LocalDate data,
        @Param("horaInicio") LocalTime horaInicio,
        @Param("horaFim") LocalTime horaFim
    );
}