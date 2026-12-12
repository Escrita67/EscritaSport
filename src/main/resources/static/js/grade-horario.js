// Aguarda que todo o DOM esteja carregado antes de construir a grade
document.addEventListener('DOMContentLoaded', async () => {
  let quadras = [];
  let reservas = [];
  let precoHoraSelecionada = 0;

  // =========================================================================
  // 1. DEFINIÇÃO DOS HORÁRIOS DE FUNCIONAMENTO E ELEMENTOS DO DOM
  // =========================================================================
  const horasSlots = [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
    "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
    "18:00", "19:00", "20:00", "21:00", "22:00"
  ];

  const horasFimOpcoes = [
    "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
    "13:00", "14:00", "15:00", "16:00", "17:00", "18:00",
    "19:00", "20:00", "21:00", "22:00", "23:00"
  ];

  const headerEl = document.getElementById("grade-header");
  const linhasEl = document.getElementById("grade-linhas");
  const filtroDataGrade = document.getElementById("filtro-data-grade");

  // Define a data de hoje por padrão no filtro da grade
  const hojeISO = new Date().toISOString().split("T")[0];
  if (filtroDataGrade) {
    filtroDataGrade.value = hojeISO;
    filtroDataGrade.addEventListener("change", () => {
      renderizarGrade();
      atualizarKPIs();
    });
  }

  // Elementos do Modal de Reserva
  const modalReserva = document.getElementById("modal-reserva");
  const formReservaRapida = document.getElementById("form-reserva-rapida");
  const btnFecharModal = document.getElementById("btn-fechar-modal");
  const btnCancelarModal = document.getElementById("btn-cancelar-modal");
  const modalQuadraId = document.getElementById("modal-quadra-id");
  const modalQuadraNome = document.getElementById("modal-quadra-nome");
  const modalPrecoHoraTexto = document.getElementById("modal-preco-hora-texto");
  const modalClienteNome = document.getElementById("modal-cliente-nome");
  const modalClienteEmail = document.getElementById("modal-cliente-email");
  const modalData = document.getElementById("modal-data");
  const modalHoraInicio = document.getElementById("modal-hora-inicio");
  const modalHoraFim = document.getElementById("modal-hora-fim");
  const modalCustoTotal = document.getElementById("modal-custo-total");

  // Preenche os selects de Início e Fim da Partida no modal
  function preencherSelectsHorarios() {
    if (!modalHoraInicio || !modalHoraFim) return;

    modalHoraInicio.innerHTML = "";
    modalHoraFim.innerHTML = "";

    horasSlots.forEach(h => {
      modalHoraInicio.innerHTML += `<option value="${h}">${h}</option>`;
    });

    horasFimOpcoes.forEach(h => {
      modalHoraFim.innerHTML += `<option value="${h}">${h}</option>`;
    });
  }

  // Atualiza automaticamente o valor total da reserva no modal
  function atualizarCustoModal() {
    const inicio = modalHoraInicio.value;
    const fim = modalHoraFim.value;
    const total = calcularValorReserva(inicio, fim, precoHoraSelecionada);
    modalCustoTotal.textContent = formatarMoedaBRL(total);
  }

  if (modalHoraInicio) modalHoraInicio.addEventListener("change", atualizarCustoModal);
  if (modalHoraFim) modalHoraFim.addEventListener("change", atualizarCustoModal);
  // =========================================================================
  // 2. CONSTRUÇÃO DO CABEÇALHO DE HORAS
  // =========================================================================
  horasSlots.forEach(hora => {
    const col = document.createElement("div");
    col.textContent = hora;
    headerEl.appendChild(col);
  });

  // =========================================================================
  // 3. BUSCAR QUADRAS E RESERVAS DA API E DESENHAR A GRADE
  // =========================================================================
  async function carregarGradeDoBanco() {
    try {
      const [respQuadras, respReservas] = await Promise.all([
        fetch(`${API_URL}/quadras`),
        fetch(`${API_URL}/reservas`)
      ]);

      quadras = respQuadras.ok ? await respQuadras.json() : [];
      reservas = respReservas.ok ? await respReservas.json() : [];

      renderizarGrade();
      atualizarKPIs();
    } catch (erro) {
      console.error("Erro ao carregar grade de horários:", erro);
      linhasEl.innerHTML = "<p style='padding:16px;'>Não foi possível carregar os horários do servidor.</p>";
    }
  }
    function renderizarGrade() {
    linhasEl.innerHTML = "";
    const dataSelecionada = filtroDataGrade ? filtroDataGrade.value : hojeISO;

    if (quadras.length === 0) {
      linhasEl.innerHTML = `
        <div style="padding: 24px; text-align: center; color: #64748b;">
          Nenhuma quadra cadastrada no banco de dados ainda.
          <a href="quadras.html" style="color: #16a34a; font-weight: 700;">Cadastre uma quadra aqui</a> para visualizar os horários livres.
        </div>`;
      return;
    }

    quadras.forEach(quadra => {
      const row = document.createElement("div");
      row.className = "quadra-row";

      let html = `
        <div class="quadra-info">
          <div class="quadra-title">${quadra.nome}</div>
          <div class="quadra-piso">${quadra.tipoPiso} • ${formatarMoedaBRL(quadra.precoPorHora)}/h</div>
        </div>
      `;

      horasSlots.forEach(hora => {
        const slotIni = `${hora}:00`;
        const proxHora = String(Number(hora.split(":")[0]) + 1).padStart(2, "0");
        const slotFim = `${proxHora}:00:00`;

        // Verifica se alguma reserva daquela quadra e data cobre este slot
        const reserva = reservas.find(r => {
          const qId = r.quadra ? r.quadra.id : r.quadraId;
          if (qId !== quadra.id || r.data !== dataSelecionada) return false;
          return (slotIni < r.horaFim && slotFim > r.horaInicio);
        });

        if (reserva) {
          html += `
            <div class="slot-cell">
              <div class="booking-block">
                ${reserva.nomeCliente}<br>
                <small>${reserva.horaInicio.substring(0, 5)}-${reserva.horaFim.substring(0, 5)}</small>
              </div>
            </div>
          `;
        } else {
          html += `
            <div class="slot-cell">
              <div class="free-slot"
                data-quadra-id="${quadra.id}"
                data-quadra="${quadra.nome}"
                data-preco="${quadra.precoPorHora}"
                data-hora="${hora}">
                Livre
              </div>
            </div>
          `;
        }
      });

      row.innerHTML = html;
      linhasEl.appendChild(row);
    });
  }

  function atualizarKPIs() {
    const dataSelecionada = filtroDataGrade ? filtroDataGrade.value : hojeISO;
    const reservasDoDia = reservas.filter(r => r.data === dataSelecionada);

    const elCount = document.getElementById("kpi-reservas-count");
    const elOcupacao = document.getElementById("kpi-ocupacao");
    const elReceita = document.getElementById("kpi-receita-dia");

    const totalSlots = quadras.length * horasSlots.length;

    if (elCount) {
      elCount.textContent = `${reservasDoDia.length} reservas`;
    }

    if (elOcupacao && totalSlots > 0) {
      const taxa = Math.min(100, Math.round((reservasDoDia.length / totalSlots) * 100));
      elOcupacao.textContent = `${taxa}%`;
    }

    if (elReceita) {
      let somaDia = 0;
      reservasDoDia.forEach(r => {
        const qId = r.quadra ? r.quadra.id : r.quadraId;
        const quadra = quadras.find(q => q.id === qId);
        const preco = r.quadra ? r.quadra.precoPorHora : (quadra ? quadra.precoPorHora : 0);
        somaDia += calcularValorReserva(r.horaInicio, r.horaFim, preco);
      });
      elReceita.textContent = formatarMoedaBRL(somaDia);
    }
  }

  // =========================================================================
  // 4. MODAL DE RESERVA AO CLICAR EM HORÁRIO LIVRE (INÍCIO E FIM LIVRES)
  // =========================================================================
  linhasEl.addEventListener("click", (event) => {
    const slotLivre = event.target.closest(".free-slot");
    if (!slotLivre) return;

    const quadraId = slotLivre.dataset.quadraId;
    const nomeQuadra = slotLivre.dataset.quadra;
    const horaIni = slotLivre.dataset.hora;
    precoHoraSelecionada = Number(slotLivre.dataset.preco || 0);

    const proxHoraNum = String(Number(horaIni.split(":")[0]) + 1).padStart(2, "0");
    const horaFimSugerida = `${proxHoraNum}:00`;

    modalQuadraId.value = quadraId;
    modalQuadraNome.textContent = nomeQuadra;
    modalPrecoHoraTexto.textContent = `${formatarMoedaBRL(precoHoraSelecionada)}/h`;
    modalData.value = filtroDataGrade ? filtroDataGrade.value : hojeISO;
    modalClienteNome.value = "";
    modalClienteEmail.value = "";
    modalHoraInicio.value = horaIni;
    modalHoraFim.value = horaFimSugerida;

    atualizarCustoModal();
    modalReserva.classList.add("active");
  });

  function fecharModal() {
    modalReserva.classList.remove("active");
  }

  if (btnFecharModal) btnFecharModal.addEventListener("click", fecharModal);
  if (btnCancelarModal) btnCancelarModal.addEventListener("click", fecharModal);

  if (modalReserva) {
    modalReserva.addEventListener("click", (e) => {
      if (e.target === modalReserva) fecharModal();
    });
  }

  if (formReservaRapida) {
    formReservaRapida.addEventListener("submit", async (e) => {
      e.preventDefault();

      const inicio = modalHoraInicio.value;
      const fim = modalHoraFim.value;
      const email = modalClienteEmail.value.trim();

      if (inicio >= fim) {
        alert("O horário de fim da partida deve ser posterior ao horário de início.");
        return;
      }

      if (!email) {
        alert("O e-mail do cliente é obrigatório para enviar a confirmação.");
        return;
      }

      const novaReserva = {
        quadra: { id: Number(modalQuadraId.value) },
        nomeCliente: modalClienteNome.value.trim(),
        emailCliente: email,
        data: modalData.value,
        horaInicio: inicio,
        horaFim: fim
      };

      try {
        const resposta = await fetch(`${API_URL}/reservas`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(novaReserva)
        });

        if (resposta.ok) {
          fecharModal();
          await carregarGradeDoBanco();
        } else {
          const erroTexto = await resposta.text();
          alert(erroTexto || "Não foi possível reservar este horário.");
        }
      } catch (erro) {
        console.error("Erro ao salvar reserva:", erro);
        alert("Erro ao conectar com o servidor Spring Boot.");
      }
    });
  }

  preencherSelectsHorarios();
  await carregarGradeDoBanco();
});
