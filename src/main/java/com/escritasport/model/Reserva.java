package com.escritasport.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity // Marca a classe como uma entidade do banco de dados
@Table(name = "reservas") // Vincula à tabela 'reservas' do seu script SQL
public class Reserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Chave primária com auto incremento
    private Long id;

    @ManyToOne // Relacionamento muitos-para-um com a entidade Quadra
    @JoinColumn(name = "quadra_id") // Chave estrangeira que referencia o ID da quadra reservada
    private Quadra quadra;

    @Column(name = "nome_cliente") // Nome do cliente responsável pela reserva
    private String nomeCliente;

    @Column(name = "email_cliente") // E-mail do cliente para envio de confirmação
    private String emailCliente;

    @Column(name = "data_reserva") // Mapeia o campo 'data' do Java para a coluna 'data_reserva' (DATE)
    private LocalDate data;

    @Column(name = "hora_inicio") // Horário de início da reserva (TIME)
    private LocalTime horaInicio;

    @Column(name = "hora_fim") // Horário de término da reserva (TIME)
    private LocalTime horaFim;

    // Métodos Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Quadra getQuadra() { return quadra; }
    public void setQuadra(Quadra quadra) { this.quadra = quadra; }

    public String getNomeCliente() { return nomeCliente; }
    public void setNomeCliente(String nomeCliente) { this.nomeCliente = nomeCliente; }

    public String getEmailCliente() { return emailCliente; }
    public void setEmailCliente(String emailCliente) { this.emailCliente = emailCliente; }

    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }

    public LocalTime getHoraInicio() { return horaInicio; }
    public void setHoraInicio(LocalTime horaInicio) { this.horaInicio = horaInicio; }

    public LocalTime getHoraFim() { return horaFim; }
    public void setHoraFim(LocalTime horaFim) { this.horaFim = horaFim; }
}

