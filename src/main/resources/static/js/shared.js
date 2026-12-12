// URL base da API Spring Boot
const API_URL = "http://localhost:8080/api";

// Bloqueia o acesso direto às telas internas se o usuário não estiver logado
(function verificarAutenticacao() {
  const paginaAtual = window.location.pathname;
  const usuarioSessao = sessionStorage.getItem("usuarioSessao");

  if (!usuarioSessao && !paginaAtual.endsWith("login.html")) {
    window.location.href = "login.html";
  }
})();

/**
 * Calcula o valor proporcional da reserva com base na hora de início, fim e preço/hora.
 * Suporta horas cheias e minutos fracionados (ex: 08:00 às 09:30 = 1.5h).
 */
function calcularValorReserva(horaInicio, horaFim, precoHora) {
  const [hIni, mIni] = horaInicio.split(":").map(Number);
  const [hFim, mFim] = horaFim.split(":").map(Number);

  const minutosInicio = (hIni * 60) + mIni;
  const minutosFim = (hFim * 60) + mFim;

  const diferencaMinutos = minutosFim - minutosInicio;

  if (diferencaMinutos <= 0) return 0;

  const horasFracionadas = diferencaMinutos / 60;
  const valorTotal = horasFracionadas * Number(precoHora);

  return Number(valorTotal.toFixed(2));
}

// Função auxiliar para formatar em Real (Ex: R$ 180,00)
function formatarMoedaBRL(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Atualiza dados do usuário logado no menu lateral e ativa o botão Sair
function inicializarSessaoELogout() {
  const usuarioSessao = JSON.parse(sessionStorage.getItem("usuarioSessao"));

  if (usuarioSessao) {
    const elNome = document.getElementById("sessao-nome");
    const elCargo = document.getElementById("sessao-cargo");
    const elFoto = document.getElementById("sessao-foto");

    if (elNome) elNome.textContent = usuarioSessao.nome || "Gestor";
    if (elCargo) elCargo.textContent = usuarioSessao.cargo || "ADMIN";
    if (elFoto && usuarioSessao.nome) {
      elFoto.src = `https://ui-avatars.com{encodeURIComponent(usuarioSessao.nome)}&background=22c55e&color=fff&bold=true`;
    }
  }

  const btnSair = document.getElementById("btn-sair");
  if (btnSair) {
    btnSair.addEventListener("click", () => {
      if (confirm("Deseja realmente sair do sistema?")) {
        sessionStorage.removeItem("usuarioSessao");
        window.location.href = "login.html";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", inicializarSessaoELogout);
