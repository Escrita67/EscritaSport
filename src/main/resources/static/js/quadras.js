// Aguarda que todo o DOM esteja carregado antes de executar a lógica
document.addEventListener('DOMContentLoaded', () => {

  // URL base da API do Spring Boot
  const API_URL = "http://localhost:8080/api/quadras";

  // Lista que receberá os dados reais do banco
  let quadras = [];

  // =========================================================================
  // 1. SELEÇÃO DOS ELEMENTOS DO DOM
  // =========================================================================
  const container = document.getElementById("lista-quadras-cards");
  const kpiTotalQuadras = document.getElementById("kpi-total-quadras");
  const btnNovaQuadra = document.getElementById("btn-nova-quadra");

  // =========================================================================
  // 2. BUSCAR QUADRAS NA BASE DE DADOS (GET)
  // =========================================================================
  async function carregarQuadras() {
    try {
      const resposta = await fetch(API_URL);
      if (!resposta.ok) throw new Error("Erro ao buscar quadras do servidor");

      quadras = await resposta.json();
      renderGridQuadras();
    } catch (erro) {
      console.error("Falha ao carregar quadras:", erro);
      container.innerHTML = "<p>Não foi possível carregar as quadras da base de dados.</p>";
    }
  }

  // =========================================================================
  // 3. FUNÇÃO PARA DESENHAR OS CARTÕES DAS QUADRAS NA TELA
  // =========================================================================
  function renderGridQuadras() {
    container.innerHTML = "";

    quadras.forEach(quadra => {
      // Compatibilidade caso o back-end envie 'precoPorHora' ou 'precoHora'
      const valorHora = Number(quadra.precoPorHora ?? quadra.precoHora ?? 0);

      const card = document.createElement("div");
      card.className = "quadra-card";

      card.innerHTML = `
        <div class="quadra-banner">
          <span class="tag">Ativa</span>
          <span class="quadra-preco">R$ ${valorHora.toFixed(2).replace('.', ',')}/h</span>
        </div>
        <div class="quadra-details">
          <h3 class="quadra-nome">${quadra.nome}</h3>
          <div class="item-row">
            <span>Tipo de Piso</span>
            <span>${quadra.tipoPiso}</span>
          </div>
          <div class="item-row">
            <span>Iluminação LED</span>
            <span>Modo Noturno Habilitado</span>
          </div>
          <div class="quadra-actions">
            <a href="grade-horarios.html" class="btn btn-secondary btn-ver-grade">Ver Grade</a>
            <button type="button" class="btn btn-excluir" data-id="${quadra.id}">Excluir</button>
          </div>
        </div>
      `;

      container.appendChild(card);
    });

    // Atualiza o indicador (KPI) com a quantidade atual de quadras
    if (kpiTotalQuadras) {
      kpiTotalQuadras.textContent = quadras.length;
    }
  }

  // =========================================================================
  // 4. FUNÇÃO PARA REMOVER UMA QUADRA NA BASE DE DADOS (DELETE)
  // =========================================================================
  async function removerQuadraItem(id) {
    if (!confirm("Remover esta quadra?")) return;

    try {
      const resposta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (resposta.ok) {
        await carregarQuadras(); // Recarrega a lista atualizada do banco
      } else {
        alert("Não foi possível excluir a quadra. Verifique se há reservas vinculadas a ela.");
      }
    } catch (erro) {
      console.error("Erro ao excluir quadra:", erro);
    }
  }

  // =========================================================================
  // 5. EVENTOS DE CLIQUE (CADASTRAR E EXCLUIR)
  // =========================================================================

  // Evento do botão "+ Cadastrar Nova Quadra" no topo (POST)
  btnNovaQuadra.addEventListener("click", async () => {
    const nome = prompt("Nome da Quadra:");
    if (!nome) return;

    const tipoPiso = prompt("Tipo de Piso:");
    if (!tipoPiso) return;

    const precoInput = prompt("Preço por hora (R$):", "120.00");
    const preco = parseFloat(precoInput ? precoInput.replace(',', '.') : NaN);

    if (nome.trim() && tipoPiso.trim() && !isNaN(preco)) {
      const novaQuadra = {
        nome: nome.trim(),
        tipoPiso: tipoPiso.trim(),
        precoPorHora: preco // Alinhado com a entidade Quadra do seu Spring Boot
      };

      try {
        const resposta = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(novaQuadra)
        });

        if (resposta.ok) {
          await carregarQuadras(); // Busca a quadra recém-salva no banco
        } else {
          alert("Erro ao salvar a quadra na base de dados.");
        }
      } catch (erro) {
        console.error("Erro ao cadastrar quadra:", erro);
      }
    }
  });

  // Delegação de evento para capturar cliques nos botões "Excluir" dos cartões
  container.addEventListener("click", (event) => {
    const botaoExcluir = event.target.closest(".btn-excluir");
    if (botaoExcluir) {
      const idQuadra = Number(botaoExcluir.dataset.id);
      removerQuadraItem(idQuadra);
    }
  });

  // Inicialização: busca os dados reais do banco ao abrir a página
  carregarQuadras();

});
