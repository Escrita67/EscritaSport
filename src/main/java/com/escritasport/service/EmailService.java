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

    public void enviarEmailConfirmacao(Reserva reserva){
        SimpleMailMessage email = new SimpleMailMessage();

        email.setTo(reserva.getEmailCliente()); // Destinatário do e-mail
        email.setSubject("EscritaSport - Reserva Confirmada! "); // Assunto do email
        email.setText(String.format("Olá, %s!\n\nSua reserva foi confirmaada.\n\n" +
            "Quadra: %s (%s)\nData: %s\nHorário: %s ás %s\n\nAgradecemos a preferência!\n\nAtenciosamente,\nEscritaSportnSIUUUU 🐐",
            reserva.getNomeCliente(),
            reserva.getQuadra().getNome(),
            reserva.getQuadra().getTipoPiso(),
            reserva.getData(),
            reserva.getHoraInicio(),
            reserva.getHoraFim()
        ));
        mailSender.send(email); // Envia o e-mail
    }

}
