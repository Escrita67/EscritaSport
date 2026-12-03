package com.escritasport.repository;

import com.escritasport.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.time.LocalTime;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    // Usado ao CRIAR uma nova reserva
    @Query("SELECT COUNT(r) > 0 FROM Reserva r WHERE r.quadra.id = :quadraId " +
           "AND r.dataReserva = :data " +
           "AND (:horaInicio < r.horaFim AND :horaFim > r.horaInicio)")
    boolean existeConflitoHorario(
        @Param("quadraId") Long quadraId,
        @Param("data") LocalDate data,
        @Param("horaInicio") LocalTime horaInicio,
        @Param("horaFim") LocalTime horaFim
    );

    // Usado ao EDITAR uma reserva existente (ignora o próprio ID da reserva atualizada)
    @Query("SELECT COUNT(r) > 0 FROM Reserva r WHERE r.quadra.id = :quadraId " +
           "AND r.dataReserva = :data " +
           "AND r.id <> :reservaId " + // Ignora ela mesma na checagem
           "AND (:horaInicio < r.horaFim AND :horaFim > r.horaInicio)")
    boolean existeConflitoHorarioNaEdicao(
        @Param("reservaId") Long reservaId,
        @Param("quadraId") Long quadraId,
        @Param("data") LocalDate data,
        @Param("horaInicio") LocalTime horaInicio,
        @Param("horaFim") LocalTime horaFim
    );
}
