package com.escritasport.repository;

import com.escritasport.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    // Método customizado: uso para que o Spring crie o SQL "SELECT * FROM usuario WHERE email = ?" automaticamente
    Optional<Usuario> findByEmail(String email);

    // Método customizado: uso para validar e-mail e senha na tela de login
    Optional<Usuario> findByEmailAndSenha(String email, String senha);
    
}
