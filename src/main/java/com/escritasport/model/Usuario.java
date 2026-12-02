package com.escritasport.model;

import jakarta.persistence.*;

@Entity 
@Table(name = "usuarios") // Vinculo a tabela usuarios do banco de dados

public class Usuario {
    @Id 
    @GeneratedValue( strategy = GenerationType.IDENTITY) // Gera o id automaticamente
    private long id;

    private String nome;
    private String email;
    private String senha;
    private String cargo = "ADMIN";

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }
    public String getNome(){
        return nome;
    }
    public void setNome(String nome){
        this.nome = nome;
    }
    public String getEmail(){
        return email;
    }
    public void setEmail(String email){
        this.email = email;
    }
    public String getSenha(){
        return senha;
    }
    public void setSenha(String senha){
        this.senha = senha;
    }
    public String getCargo(){
        return cargo;        
    }
    public void setCargo(String cargo){
        this.cargo = cargo;
    }
}
