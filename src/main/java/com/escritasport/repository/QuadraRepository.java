package com.escritasport.model.repository;

import com.escritasport.model.Quadra;
import org.springframework.data.jpa.repository.JpaRepository;

// Ao estender JpaRepository, a interface QuadraRepository herda métodos para operações CRUD e consultas no banco de dados para a entidade Quadra.
public interface QuadraRepository extends JpaRepository<Quadra, Long> {
    
}
