document.addEventListener("DOMContentLoaded", async () => {
  let quadras = [];
  let reservas = [];

  const tbody = document.querySelector("#tabela-logs tbody");
  const inputFiltro = document.getElementById("filtro");
  const kpiCount = document.getElementById("kpi-count-reservas");

  // Elementos do Modal de Edição
  const modalEditar = document.getElementById("modal-editar-reserva");
  const formEditar = document.getElementById("form-editar-reserva");
  const btnFecharEditar = document.getElementById("btn-fechar-editar");
  const btnCancelarEditar = document.getElementById("btn-cancelar-editar");
  const alertaErro = document.getElementById("editar-alerta-erro");

  const editId = document.getElementById("edit-reserva-id");
  const editCliente = document.getElementById("edit-cliente");
  const editEmail = document.getElementById("edit-email");
  const editQuadra = document.getElementById("edit-quadra");
  const editData = document.getElementById("edit-data");
  const editHoraInicio = document.getElementById("edit-hora-inicio");
  const editHoraFim = document.getElementById("edit-hora-fim");

  // =========================================================================
  // 1. BUSCAR QUADRAS E RESERVAS DO BANCO DE DADOS (GET)
  // =========================================================================
  async function carregarDadosDoBanco() {
    try {
      const [respQuadras, respReservas] = await Promise.all([
        fetch(`${API_URL}/quadras`),
        fetch(`${API_URL}/reservas`)
      ]);

      quadras = respQuadras.ok ? await respQuadras.json() : [];
      reservas = respReservas.ok ? await respReservas.json() : [];

      carregarOpcoesQuadras();
      renderizarTabela(inputFiltro ? inputFiltro.value : "");
    } catch (erro) {
      console.error("Erro ao carregar dados do banco:", erro);
    }
  }

  function carregarOpcoesQuadras() {
    if (!editQuadra) return;
    editQuadra.innerHTML = "";
    quadras.forEach(q => {
      const opt = document.createElement("option");
      opt.value = q.id;
      opt.textContent = `${q.nome} (${q.tipoPiso})`;
      editQuadra.appendChild(opt);
    });
  }

  function obterNomeQuadra(reserva) {
    if (reserva.quadra && reserva.quadra.nome) return reserva.quadra.nome;
    const qId = reserva.quadra ? reserva.quadra.id : reserva.quadraId;
    const quadra = quadras.find(q => Number(q.id) === Number(qId));
    return quadra ? quadra.nome : `Quadra #${qId}`;
  }

  function obterPrecoQuadra(reserva) {
    if (reserva.quadra && reserva.quadra.precoPorHora != null) return reserva.quadra.precoPorHora;
    const qId = reserva.quadra ? reserva.quadra.id : reserva.quadraId;
    const quadra = quadras.find(q => Number(q.id) === Number(qId));
    return quadra ? quadra.precoPorHora : 0;
  }

  // =========================================================================
  // 2. RENDERIZAR TABELA COM DADOS REAIS DO BANCO
  // =========================================================================
  function renderizarTabela(termoBusca = "") {
    if (!tbody) return;
    tbody.innerHTML = "";

    const termo = termoBusca.toLowerCase().trim();
    const filtradas = reservas.filter(r => {
      const nomeQuadra = obterNomeQuadra(r).toLowerCase();
      return (
        (r.nomeCliente || "").toLowerCase().includes(termo) ||
        (r.emailCliente || "").toLowerCase().includes(termo) ||
        nomeQuadra.includes(termo)
      );
    });

    if (kpiCount) kpiCount.textContent = filtradas.length;

    filtradas.forEach(reserva => {
      const custoTotal = calcularValorReserva(
        reserva.horaInicio,
        reserva.horaFim,
        obterPrecoQuadra(reserva)
      );

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>#${reserva.id}</td>
        <td><strong>${reserva.nomeCliente}</strong></td>
        <td>${reserva.emailCliente}</td>
        <td>${obterNomeQuadra(reserva)}</td>
        <td>${reserva.data}</td>
        <td>${reserva.horaInicio} - ${reserva.horaFim}</td>
        <td><strong>${formatarMoedaBRL(custoTotal)}</strong></td>
        <td><span class="badge-mail">✔ Enviado</span></td>
        <td>
          <button type="button" class="btn-editar-row" data-id="${reserva.id}">Editar</button>
          <button type="button" class="btn-excluir-row" data-id="${reserva.id}">Excluir</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // =========================================================================
  // 3. MODAL DE EDIÇÃO E EXCLUSÃO INTEGRADOS COM PUT / DELETE
  // =========================================================================
  function abrirModalEdicao(id) {
    const reserva = reservas.find(r => Number(r.id) === Number(id));
    if (!reserva) return;

    alertaErro.style.display = "none";
    editId.value = reserva.id;
    editCliente.value = reserva.nomeCliente;
    editEmail.value = reserva.emailCliente || "";
    editQuadra.value = reserva.quadra ? reserva.quadra.id : reserva.quadraId;
    editData.value = reserva.data;
    editHoraInicio.value = reserva.horaInicio;
    editHoraFim.value = reserva.horaFim;

    modalEditar.classList.add("active");
  }

  function fecharModalEdicao() {
    modalEditar.classList.remove("active");
  }

  tbody.addEventListener("click", async (event) => {
    const btnEditar = event.target.closest(".btn-editar-row");
    if (btnEditar) {
      abrirModalEdicao(btnEditar.dataset.id);
      return;
    }

    const btnExcluir = event.target.closest(".btn-excluir-row");
    if (btnExcluir) {
      const id = Number(btnExcluir.dataset.id);
      if (!confirm("Deseja realmente cancelar esta reserva?")) return;

      const resposta = await fetch(`${API_URL}/reservas/${id}`, { method: "DELETE" });
      if (resposta.ok) {
        await carregarDadosDoBanco();
      } else {
        alert("Erro ao excluir reserva.");
      }
    }
  });

  formEditar.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = Number(editId.value);
    const payload = {
      nomeCliente: editCliente.value.trim(),
      emailCliente: editEmail.value.trim(),
      quadra: { id: Number(editQuadra.value) },
      data: editData.value,
      horaInicio: editHoraInicio.value,
      horaFim: editHoraFim.value
    };

    try {
      const resposta = await fetch(`${API_URL}/reservas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (resposta.ok) {
        fecharModalEdicao();
        await carregarDadosDoBanco();
      } else {
        const msgErro = await resposta.text();
        alertaErro.textContent = msgErro || "Erro ao atualizar reserva.";
        alertaErro.style.display = "block";
      }
    } catch (erro) {
      console.error("Erro ao atualizar:", erro);
    }
  });

  btnFecharEditar.addEventListener("click", fecharModalEdicao);
  btnCancelarEditar.addEventListener("click", fecharModalEdicao);
  modalEditar.addEventListener("click", (e) => {
    if (e.target === modalEditar) fecharModalEdicao();
  });

  if (inputFiltro) {
    inputFiltro.addEventListener("input", () => renderizarTabela(inputFiltro.value));
  }

  await carregarDadosDoBanco();
});
