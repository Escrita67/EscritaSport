package com.escritasport.controller;

import com.escritasport.model.Quadra;
import com.escritasport.repository.QuadraRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quadras")
@CrossOrigin(origins = "*")
public class QuadraController {

    @Autowired
    private QuadraRepository quadraRepository;

    // GET /api/quadras -> Lista todas
    @GetMapping
    public List<Quadra> listarTodas() {
        return quadraRepository.findAll();
    }

    // GET /api/quadras/{id} -> Busca uma quadra específica (útil para preencher tela de edição)
    @GetMapping("/{id}")
    public ResponseEntity<Quadra> buscarPorId(@PathVariable Long id) {
        return quadraRepository.findById(id)
                .map(ResponseEntity::ok) // Se achar, retorna 200 OK com a quadra
                .orElse(ResponseEntity.notFound().build()); // Se não achar, retorna 404
    }

    // POST /api/quadras -> Cadastra nova
    @PostMapping
    public ResponseEntity<Quadra> cadastrar(@RequestBody Quadra quadra) {
        Quadra novaQuadra = quadraRepository.save(quadra);
        return ResponseEntity.status(HttpStatus.CREATED).body(novaQuadra);
    }

    // PUT /api/quadras/{id} -> Edita uma quadra existente
    @PutMapping("/{id}")
    public ResponseEntity<Quadra> editar(@PathVariable Long id, @RequestBody Quadra dadosAtualizados) {
        return quadraRepository.findById(id)
                .map(quadraExistente -> {
                    // Atualiza os campos com os valores enviados no JSON
                    quadraExistente.setNome(dadosAtualizados.getNome());
                    quadraExistente.setTipoPiso(dadosAtualizados.getTipoPiso());
                    quadraExistente.setPrecoPorHora(dadosAtualizados.getPrecoPorHora());
                    
                    Quadra salva = quadraRepository.save(quadraExistente);
                    return ResponseEntity.ok(salva); // Retorna 200 OK com os dados atualizados
                })
                .orElse(ResponseEntity.notFound().build()); // Retorna 404 se o ID não existir
    }

    // DELETE /api/quadras/{id} -> Remove
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (!quadraRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        try {
            quadraRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Não é possível excluir esta quadra pois existem reservas vinculadas a ela.");
        }
    }
}
