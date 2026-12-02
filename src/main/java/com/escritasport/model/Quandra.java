package com.escritasport.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity // Indica ao Spring/JPA que esta classe é uma entidade do banco de dados
@Table(name = "quadras") // Vincula a classe à tabela 'quadras' do banco de dados

public class Quandra {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Gera o id automaticamente
    private Long id;
    private String nome;
    @Column (name = "tipo_piso") // Liga o campo 'tipoPiso' do Java à coluna 'tipo_piso' do banco de dados
    private String tipoPiso;
    @Column (name = "preco_por_hora") // Liga o campo 'precoPorHora' do Java à coluna 'preco_por_hora' do banco de dados
    private BigDecimal precoPorHora;
    
    public long getId(){return id;}
    public void setId(Long id){this.id =id;}

    public String getNome(){return nome;}
    public void setNome(String nome){this.nome = nome;}

    public String getTipoPiso(){return tipoPiso;}
    public void setTipoPiso(String tipoPiso){ this.tipoPiso = tipoPiso;}

    public BigDecimal getPrecoPorHora(){return precoPorHora;}
    public void setPrecoPorHora(BigDecimal precoPorHora){this.precoPorHora = precoPorHora;}
}
