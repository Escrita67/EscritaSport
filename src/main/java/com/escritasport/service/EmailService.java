package com.escritasport.service;

import com.escritasport.model.Reserva;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired // Injeta automaticamente o configurador de e-mail do Spring
    private JavaMailSender mailSender;

    public void enviarEmailConfirmacao(Reserva reserva) {
        if (reserva.getEmailCliente() == null || reserva.getEmailCliente().isBlank()) {
            return; // Não tento enviar caso o cliente não tenha informado e-mail
        }

        try {
            SimpleMailMessage email = new SimpleMailMessage();

            email.setTo(reserva.getEmailCliente()); // Destinatário do e-mail
            email.setSubject("EscritaSport - Reserva Confirmada!"); // Assunto do email
            email.setText(String.format(
                "Olá, %s!\n\nSua reserva foi confirmada.\n\n" +
                "Quadra: %s (%s)\nData: %s\nHorário: %s às %s\n\nAgradecemos a preferência!\n\nAtenciosamente,\nEscritaSport SIUUUU 🐐",
                reserva.getNomeCliente(),
                reserva.getQuadra().getNome(),
                reserva.getQuadra().getTipoPiso(),
                reserva.getData(),
                reserva.getHoraInicio(),
                reserva.getHoraFim()
            ));

            mailSender.send(email); // Envia o e-mail
        } catch (Exception e) {
            // Registro o erro no console sem impedir que a reserva seja salva no banco
            System.err.println("Aviso: Não foi possível enviar o e-mail via Spring Mail: " + e.getMessage());
        }
    }
}
