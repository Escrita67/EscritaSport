package com.escritasport.repository;

import com.escritasport.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;


public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
     // Método customizado: O Spring cria o SQL "SELECT * FROM usuario WHERE email = ?" automaticamente
    Optional<Usuario> findByEmail(String email);
    
}
