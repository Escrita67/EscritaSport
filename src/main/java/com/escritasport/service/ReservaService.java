package com.escritasport.service;

import com.escritasport.model.Quadra;
import com.escritasport.model.Reserva;
import com.escritasport.repository.QuadraRepository;
import com.escritasport.repository.ReservaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservaService {

    @Autowired
    private ReservaRepository reservaRepository;

    @Autowired
    private QuadraRepository quadraRepository;

    @Autowired
    private EmailService emailService;

    @Transactional
    public Reserva criarReserva(Reserva reserva) {
        // Valido se os horários foram preenchidos e se o início é antes do fim
        if (reserva.getHoraInicio() == null || reserva.getHoraFim() == null || !reserva.getHoraInicio().isBefore(reserva.getHoraFim())) {
            throw new IllegalArgumentException("A hora de início deve ser anterior à hora de fim.");
        }

        // Valido se a quadra foi informada na requisição
        if (reserva.getQuadra() == null || reserva.getQuadra().getId() == null) {
            throw new IllegalArgumentException("É obrigatório selecionar uma quadra.");
        }

        Quadra quadra = quadraRepository.findById(reserva.getQuadra().getId())
            .orElseThrow(() -> new IllegalArgumentException("Quadra não foi encontrada."));
        reserva.setQuadra(quadra);

        // Verifico se já existe reserva sobreposta para esta quadra e data
        boolean ocupado = reservaRepository.existsByQuadraIdAndDataAndHoraInicioLessThanAndHoraFimGreaterThan(
            quadra.getId(),
            reserva.getData(),
            reserva.getHoraFim(),
            reserva.getHoraInicio()
        );

        if (ocupado) {
            // Uso IllegalStateException para que o Controller retorne HTTP 409 (Conflict)
            throw new IllegalStateException("Conflito: O horário selecionado já está ocupado para a quadra escolhida.");
        }

        Reserva reservaSalva = reservaRepository.save(reserva);
        emailService.enviarEmailConfirmacao(reservaSalva);
        return reservaSalva;
    }

    @Transactional
    public Reserva atualizarReserva(Long id, Reserva dadosAtualizados) {
        Reserva reservaExistente = reservaRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Reserva não encontrada para edição."));

        if (dadosAtualizados.getHoraInicio() == null || dadosAtualizados.getHoraFim() == null || !dadosAtualizados.getHoraInicio().isBefore(dadosAtualizados.getHoraFim())) {
            throw new IllegalArgumentException("A hora de início deve ser anterior à hora de fim.");
        }

        if (dadosAtualizados.getQuadra() == null || dadosAtualizados.getQuadra().getId() == null) {
            throw new IllegalArgumentException("É obrigatório selecionar uma quadra.");
        }

        Quadra quadra = quadraRepository.findById(dadosAtualizados.getQuadra().getId())
            .orElseThrow(() -> new IllegalArgumentException("Quadra não encontrada."));

        // Verifico conflito ignorando a própria reserva que estou editando
        boolean ocupado = reservaRepository.existsByQuadraIdAndDataAndIdNotAndHoraInicioLessThanAndHoraFimGreaterThan(
            quadra.getId(),
            dadosAtualizados.getData(),
            id,
            dadosAtualizados.getHoraFim(),
            dadosAtualizados.getHoraInicio()
        );

        if (ocupado) {
            // Uso IllegalStateException para que o Controller retorne HTTP 409 (Conflict)
            throw new IllegalStateException("Conflito: Já existe outra reserva nesta quadra neste novo horário.");
        }

        reservaExistente.setData(dadosAtualizados.getData());
        reservaExistente.setHoraInicio(dadosAtualizados.getHoraInicio());
        reservaExistente.setHoraFim(dadosAtualizados.getHoraFim());
        reservaExistente.setNomeCliente(dadosAtualizados.getNomeCliente());
        reservaExistente.setEmailCliente(dadosAtualizados.getEmailCliente());
        reservaExistente.setQuadra(quadra);

        return reservaRepository.save(reservaExistente);
    }
}
