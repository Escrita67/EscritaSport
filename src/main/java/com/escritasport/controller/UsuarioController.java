package com.escritasport.controller;


import com.escritasport.model.Usuario;
import com.escritasport.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController 
@RequestMapping("/api/usuarios")
public class UsuarioController {
    @Autowired 
    private UsuarioRepository usuarioRepository;
    // Get/api/usuarios - lista todos os usuários
    @GetMapping 
    public List<Usuario> listarUsuarios(){
        return usuarioRepository.findAll();
    }     
    // Post/api/usuarios - cadastra um usuario novo
    @PostMapping
    public ResponseEntity<?> cadastrar(@RequestBody Usuario usuario){
        try{
            Usuario salvo = usuarioRepository.save(usuario);
            return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
        } catch (Exception e ){
            return ResponseEntity.badRequest().body("Erro ao cadastrar: verifique o email e a senha");

        }

    }

    // Put/api/usuarios/{id} - Edita um usuário existente
    @PutMapping("/{id}")
    public ResponseEntity<?> editar(@PathVariable Long id, @RequestBody Usuario dadosAtualizados){
        return usuarioRepository.findById(id)
                .map(usuarioExistente -> {
                    try{
                        usuarioExistente.setNome(dadosAtualizados.getNome());
                        usuarioExistente.setEmail(dadosAtualizados.getEmail());
                        usuarioExistente.setSenha(dadosAtualizados.getSenha());
                        usuarioExistente.setCargo(dadosAtualizados.getCargo());

                        Usuario atualizado = usuarioRepository.save(usuarioExistente);
                        return ResponseEntity.ok(atualizado);
                    } catch (Exception e){
                        return ResponseEntity.badRequest().body("Erro ao cadastrar: verifique o email e a senha");
                    }
                }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE/api/usuarios/{id} -> remove um usuário existente
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id){
        if(!usuarioRepository.existsById(id)){
            return ResponseEntity.notFound().build();
        }
        usuarioRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
