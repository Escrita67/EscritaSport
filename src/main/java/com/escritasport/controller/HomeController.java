package com.escritasport.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller

public class HomeController {
    // Garante que a rota raiz do projeto seja obrigatoriamente a tela do login
    
    @GetMapping("/")
    public String paginaInicial(){
        return "redirect:/login.html";
    }
    

    @GetMapping("/login")
    public String login() {
        return "redirect:/login.html";
    }

    @GetMapping("/grade-horario")
    public String gradeHorario() {
        return "redirect:/grade-horario.html";
    }

    @GetMapping("/reservar-clientes")
    public String reservarClientes() {
        return "redirect:/reservar-clientes.html";
    }

    @GetMapping("/quadras")
    public String quadras() {
        return "redirect:/quadras.html";
    }

    @GetMapping("/configuracoes")
    public String configuracoes() {
        return "redirect:/configuracoes.html";
    }
}