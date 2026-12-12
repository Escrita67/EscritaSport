package com.escritasport.controller;

import com.escritasport.model.Usuario;
import com.escritasport.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    // Get/api/usuarios - lista todos os usuários
    @GetMapping
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    // GET /api/usuarios/{id} -> Busca um usuário específico
    @GetMapping("/{id}")
    public ResponseEntity<Usuario> buscarPorId(@PathVariable Long id) {
        return usuarioRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/usuarios/login -> Autentica o usuário na tela de login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais) {
        String email = credenciais.get("email");
        String senha = credenciais.get("senha");

        return usuarioRepository.findByEmail(email)
                .filter(usuario -> senha != null && senha.equals(usuario.getSenha()))
                .<ResponseEntity<?>>map(usuario -> {
                    usuario.setSenha(null); // Evita trafegar a senha na resposta JSON
                    return ResponseEntity.ok(usuario);
                })
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("E-mail ou senha inválidos."));
    }

    // Post/api/usuarios - cadastra um usuario novo
    @PostMapping
    public ResponseEntity<?> cadastrar(@RequestBody Usuario usuario) {
        try {
            // Garante o valor padrão da coluna cargo do banco caso venha vazio do formulário
            if (usuario.getCargo() == null || usuario.getCargo().isBlank()) {
                usuario.setCargo("ADMIN");
            }
            Usuario salvo = usuarioRepository.save(usuario);
            salvo.setSenha(null);
            return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("Erro ao cadastrar: verifique se o e-mail já existe e se a senha tem 8 a 30 caracteres, maiúscula, minúscula e número.");
        }
    }

    // Put/api/usuarios/{id} - Edita um usuário existente
    @PutMapping("/{id}")
    public ResponseEntity<?> editar(@PathVariable Long id, @RequestBody Usuario dadosAtualizados) {
        return usuarioRepository.findById(id)
                .map(usuarioExistente -> {
                    try {
                        usuarioExistente.setNome(dadosAtualizados.getNome());
                        usuarioExistente.setEmail(dadosAtualizados.getEmail());
                        if (dadosAtualizados.getSenha() != null && !dadosAtualizados.getSenha().isBlank()) {
                            usuarioExistente.setSenha(dadosAtualizados.getSenha());
                        }
                        if (dadosAtualizados.getCargo() != null && !dadosAtualizados.getCargo().isBlank()) {
                            usuarioExistente.setCargo(dadosAtualizados.getCargo());
                        }

                        Usuario atualizado = usuarioRepository.save(usuarioExistente);
                        atualizado.setSenha(null);
                        return ResponseEntity.ok(atualizado);
                    } catch (Exception e) {
                        return ResponseEntity.badRequest()
                                .body("Erro ao atualizar: verifique o e-mail e as regras da senha.");
                    }
                }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE/api/usuarios/{id} -> remove um usuário existente
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (!usuarioRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        usuarioRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
