package com.escritasport.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity // Indica ao Spring/JPA que esta classe é uma entidade do banco de dados
@Table(name = "quadra") // Vincula a classe à tabela 'quadra' do banco de dados
public class Quadra {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Gera o id automaticamente
    private Long id;

    @Column(nullable = false, length = 100) // Espelha VARCHAR(100) NOT NULL do SQL
    private String nome;

    @Column(name = "tipo_piso", nullable = false, length = 50) // Liga o campo 'tipoPiso' do Java à coluna 'tipo_piso' do banco de dados
    private String tipoPiso;

    @Column(name = "preco_por_hora", nullable = false, precision = 10, scale = 2) // Liga o campo 'precoPorHora' do Java à coluna 'preco_por_hora' do banco de dados
    private BigDecimal precoPorHora;

    // Construtor vazio obrigatório para o JPA
    public Quadra() {}

    // Construtor completo
    public Quadra(String nome, String tipoPiso, BigDecimal precoPorHora) {
        this.nome = nome;
        this.tipoPiso = tipoPiso;
        this.precoPorHora = precoPorHora;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getTipoPiso() { return tipoPiso; }
    public void setTipoPiso(String tipoPiso) { this.tipoPiso = tipoPiso; }

    public BigDecimal getPrecoPorHora() { return precoPorHora; }
    public void setPrecoPorHora(BigDecimal precoPorHora) { this.precoPorHora = precoPorHora; }
}
