package com.escritasport.service;

import com.escritasport.model.Quadra;
import com.escritasport.model.Reserva;
import com.escritasport.repository.QuadraRepository;
import com.escritasport.repository.ReservaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service 

public class ReservaService {
    
    @Autowired 
    private ReservaRepository reservaRepository;
    @Autowired 
    private QuadraRepository quadraRepository;
    @Autowired 
    private EmailService emailService;

    public Reserva criarReserva(Reserva reserva){

        if (!reserva.getHoraInicio().isBefore(reserva.getHoraFim())){
            throw new IllegalArgumentException("A hora de início deve ser anterior à hora de fim");
        }

        Quadra quadra = quadraRepository.findById(reserva.getQuadra().getId()).orElseThrow(() -> new IllegalArgumentException("Quadra não foi encontrada"));
        reserva.setQuadra(quadra);

        boolean ocupado = reservaRepository.existeConflitoHorario(
            reserva.getId(),
            reserva.getData(),
            reserva.getHoraInicio(),
            reserva.getHoraFim()

        );
        if (ocupado){
            throw new IllegalArgumentException("Conflito: O horário selecionado já está ocupado para a quadra escolhida.");

        }

        Reserva reservaSalva = reservaRepository.save(reserva);
        emailService.enviarEmailConfirmacao(reservaSalva);
        return reservaSalva;
    }
    // Adicione este método dentro da classe ReservaService:

    public Reserva atualizarReserva(Long id, Reserva dadosAtualizados) {
        // 1. Verifica se a reserva que queremos editar realmente existe no banco
        Reserva reservaExistente = reservaRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Reserva não encontrada para edição."));

        // 2. Valida se a hora de início é menor que a hora de fim
        if (!dadosAtualizados.getHoraInicio().isBefore(dadosAtualizados.getHoraFim())) {
            throw new IllegalArgumentException("A hora de início deve ser anterior à hora de fim.");
        }

        // 3. Busca e valida a quadra informada
        Quadra quadra = quadraRepository.findById(dadosAtualizados.getQuadra().getId())
            .orElseThrow(() -> new IllegalArgumentException("Quadra não encontrada."));

        // 4. Verifica conflito de horário ignorando a própria reserva que está sendo editada
        boolean ocupado = reservaRepository.existeConflitoHorario(
            id,
            dadosAtualizados.getData(),
            dadosAtualizados.getHoraInicio(),
            dadosAtualizados.getHoraFim()
        );

        if (ocupado) {
            throw new RuntimeException("Conflito: Já existe outra reserva nesta quadra neste novo horário.");
        }

        // 5. Atualiza os campos da reserva existente com os novos dados
        reservaExistente.setData(dadosAtualizados.getData());
        reservaExistente.setHoraInicio(dadosAtualizados.getHoraInicio());
        reservaExistente.setHoraFim(dadosAtualizados.getHoraFim());
        reservaExistente.setNomeCliente(dadosAtualizados.getNomeCliente());
        reservaExistente.setEmailCliente(dadosAtualizados.getEmailCliente());
        reservaExistente.setQuadra(quadra);

        // 6. Salva as alterações no MySQL
        return reservaRepository.save(reservaExistente);
    }

}
