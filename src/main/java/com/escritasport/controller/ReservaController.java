package com.escritasport.controller;

import com.escritasport.model.Reserva;
import com.escritasport.repository.ReservaRepository;
import com.escritasport.service.ReservaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
@CrossOrigin(origins = "*")
public class ReservaController {

    @Autowired
    private ReservaService reservaService;

    @Autowired
    private ReservaRepository reservaRepository;

    // GET /api/reservas -> Lista todas
    @GetMapping
    public List<Reserva> listarTodas() {
        return reservaRepository.findAll();
    }

    // GET /api/reservas/{id} -> Busca uma reserva pelo ID
    @GetMapping("/{id}")
    public ResponseEntity<Reserva> buscarPorId(@PathVariable Long id) {
        return reservaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/reservas -> Cria nova reserva
    @PostMapping
    public ResponseEntity<?> criar(@RequestBody Reserva reserva) {
        try {
            Reserva criada = reservaService.criarReserva(reserva);
            return ResponseEntity.status(HttpStatus.CREATED).body(criada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    // PUT /api/reservas/{id} -> Edita uma reserva existente validando conflito de horário
    @PutMapping("/{id}")
    public ResponseEntity<?> editar(@PathVariable Long id, @RequestBody Reserva dadosAtualizados) {
        try {
            Reserva atualizada = reservaService.atualizarReserva(id, dadosAtualizados);
            return ResponseEntity.ok(atualizada); // Retorna 200 OK com a reserva editada
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage()); // 400 se ID não existir ou hora inválida
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage()); // 409 se houver conflito
        }
    }

    // DELETE /api/reservas/{id} -> Cancela reserva
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelar(@PathVariable Long id) {
        if (!reservaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        reservaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
