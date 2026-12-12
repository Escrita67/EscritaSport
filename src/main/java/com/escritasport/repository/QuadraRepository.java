package com.escritasport.repository;

import com.escritasport.model.Quadra;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

// Interface de acesso ao banco de dados para Quadra. 
// O Spring Data JPA implementa automaticamente métodos como save(), findAll(), findById() e delete().
@Repository
public interface QuadraRepository extends JpaRepository<Quadra, Long> {
    
}
