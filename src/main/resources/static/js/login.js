document.addEventListener("DOMContentLoaded", () => {
  const API_USUARIOS = "http://localhost:8080/api/usuarios";

  // Elementos das abas e formulários
  const tabLogin = document.getElementById("tab-login");
  const tabCadastro = document.getElementById("tab-cadastro");
  const formLogin = document.getElementById("form-login");
  const formCadastro = document.getElementById("form-cadastro");

  // Elementos de alerta
  const alertaErro = document.getElementById("alerta-erro");
  const alertaSucesso = document.getElementById("alerta-sucesso");

  function mostrarErro(mensagem) {
    if (!alertaErro) return;
    alertaErro.textContent = mensagem;
    alertaErro.style.display = "block";
    if (alertaSucesso) alertaSucesso.style.display = "none";
  }

  function mostrarSucesso(mensagem) {
    if (!alertaSucesso) return;
    alertaSucesso.textContent = mensagem;
    alertaSucesso.style.display = "block";
    if (alertaErro) alertaErro.style.display = "none";
  }

  // Alternar entre as abas Entrar / Criar Conta
  if (tabLogin && tabCadastro) {
    tabLogin.addEventListener("click", () => {
      tabLogin.classList.add("active");
      tabCadastro.classList.remove("active");
      formLogin.style.display = "block";
      formCadastro.style.display = "none";
      if (alertaErro) alertaErro.style.display = "none";
      if (alertaSucesso) alertaSucesso.style.display = "none";
    });

    tabCadastro.addEventListener("click", () => {
      tabCadastro.classList.add("active");
      tabLogin.classList.remove("active");
      formCadastro.style.display = "block";
      formLogin.style.display = "none";
      if (alertaErro) alertaErro.style.display = "none";
      if (alertaSucesso) alertaSucesso.style.display = "none";
    });
  }

  // =========================================================================
  // 1. ENTRAR NO SISTEMA -> AUTENTICA NO BANCO E REDIRECIONA PARA grade-horario.html
  // =========================================================================
  if (formLogin) {
    formLogin.addEventListener("submit", async (event) => {
      event.preventDefault();

      const email = document.getElementById("login-usuario").value.trim();
      const senha = document.getElementById("login-senha").value.trim();

      if (!email || !senha) {
        mostrarErro("Preencha o e-mail e a senha para entrar.");
        return;
      }

      try {
        const resposta = await fetch(`${API_USUARIOS}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, senha })
        });

        if (resposta.ok) {
          const usuarioAutenticado = await resposta.json();
          sessionStorage.setItem("usuarioSessao", JSON.stringify(usuarioAutenticado));
          window.location.href = "grade-horario.html";
        } else {
          const msgErro = await resposta.text();
          mostrarErro(msgErro || "E-mail ou senha inválidos.");
        }
      } catch (erro) {
        console.error("Erro ao conectar com o servidor:", erro);
        mostrarErro("Não foi possível conectar ao servidor Spring Boot.");
      }
    });
  }

  // =========================================================================
  // 2. CRIAR CONTA -> SALVA NO BANCO MYSQL E VOLTA PARA A ABA DE LOGIN
  // =========================================================================
  if (formCadastro) {
    formCadastro.addEventListener("submit", async (event) => {
      event.preventDefault();

      const nome = document.getElementById("cad-nome").value.trim();
      const email = document.getElementById("cad-email").value.trim();
      const senha = document.getElementById("cad-senha").value;
      const confirmar = document.getElementById("cad-confirmar").value;

      if (senha !== confirmar) {
        mostrarErro("As senhas não coincidem.");
        return;
      }

      try {
        const resposta = await fetch(API_USUARIOS, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome, email, senha, cargo: "ADMIN" })
        });

        if (resposta.ok) {
          mostrarSucesso("Conta criada com sucesso! Faça login para entrar.");
          formCadastro.reset();
          if (tabLogin) tabLogin.click();
          document.getElementById("login-usuario").value = email;
        } else {
          const msgErro = await resposta.text();
          mostrarErro(msgErro || "Erro ao cadastrar usuário. Verifique os requisitos da senha.");
        }
      } catch (erro) {
        console.error("Erro ao cadastrar:", erro);
        mostrarErro("Não foi possível conectar ao servidor Spring Boot.");
      }
    });
  }
});
