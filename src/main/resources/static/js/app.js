// Arrays iniciados vazios (serão preenchidos com os dados do banco)
// NOTA: API_URL já vem declarado no arquivo js/shared.js
let quadras = [];
let reservas = [];

function formatMoeda(valor) {
    return "R$ " + Number(valor || 0).toFixed(2).replace('.', ',');
}

// ==========================================
// 1. CARREGAR DADOS DA BASE DE DADOS (GET)
// ==========================================

async function carregarQuadras() {
    try {
        const resposta = await fetch(`${API_URL}/quadras`);
        if (!resposta.ok) throw new Error("Erro ao buscar quadras");
        
        quadras = await resposta.json();
        renderQuadras();
    } catch (erro) {
        console.error("Falha ao carregar quadras:", erro);
    }
}

async function carregarReservas() {
    try {
        const resposta = await fetch(`${API_URL}/reservas`);
        if (!resposta.ok) throw new Error("Erro ao buscar reservas");
        
        reservas = await resposta.json();
        renderReservas();
    } catch (erro) {
        console.error("Falha ao carregar reservas:", erro);
    }
}

// ==========================================
// 2. RENDERIZAÇÃO NA TELA E CÁLCULO DE CUSTO
// ==========================================

function atualizarCustoPainel() {
    const selectQuadra = document.getElementById("reserva-quadra");
    const inicio = document.getElementById("reserva-inicio").value;
    const fim = document.getElementById("reserva-fim").value;
    const elCusto = document.getElementById("reserva-custo-total");

    if (!elCusto || !selectQuadra || !inicio || !fim) return;

    const quadra = quadras.find(q => Number(q.id) === Number(selectQuadra.value));
    if (!quadra) {
        elCusto.textContent = "R$ 0,00";
        return;
    }

    const total = calcularValorReserva(inicio, fim, quadra.precoPorHora);
    elCusto.textContent = formatMoeda(total);
}

function renderQuadras() {
    const select = document.getElementById("reserva-quadra");
    const tbody = document.querySelector("#tabela-quadras tbody");

    select.innerHTML = '<option value="">-- Selecione uma Quadra --</option>';
    tbody.innerHTML = "";

    quadras.forEach(q => {
        select.innerHTML += `<option value="${q.id}">${q.nome} (${formatMoeda(q.precoPorHora)}/h)</option>`;
        tbody.innerHTML += `
            <tr>
                <td><strong>${q.nome}</strong></td>
                <td>${q.tipoPiso}</td>
                <td>${formatMoeda(q.precoPorHora)}</td>
                <td><button type="button" class="btn-delete" onclick="removerQuadra(${q.id})">Excluir</button></td>
            </tr>`;
    });
}

function renderReservas() {
    const tbody = document.querySelector("#tabela-reservas tbody");
    tbody.innerHTML = "";

    reservas.forEach(r => {
        const idDaQuadra = r.quadra ? r.quadra.id : r.quadraId;
        const quadra = quadras.find(q => q.id === idDaQuadra);
        const nomeQuadra = r.quadra ? r.quadra.nome : (quadra ? quadra.nome : `Quadra #${idDaQuadra}`);
        const precoHora = r.quadra ? r.quadra.precoPorHora : (quadra ? quadra.precoPorHora : 0);
        const custoTotal = calcularValorReserva(r.horaInicio, r.horaFim, precoHora);

        tbody.innerHTML += `
            <tr>
                <td><strong>${r.nomeCliente}</strong><br><small>${r.emailCliente || ""}</small></td>
                <td>${nomeQuadra}</td>
                <td>${r.data}</td>
                <td>${r.horaInicio} - ${r.horaFim}</td>
                <td><strong>${formatMoeda(custoTotal)}</strong></td>
                <td><span style="color: #10b981; font-weight: 600;">✓ Enviado com Sucesso</span></td>
            </tr>`;
    });
}

// ==========================================
// 3. CADASTRO E EXCLUSÃO DE QUADRAS (POST / DELETE)
// ==========================================

document.getElementById("form-quadra").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nome = document.getElementById("quadra-nome").value.trim();
    const tipoPiso = document.getElementById("quadra-piso").value.trim();
    const precoPorHora = parseFloat(document.getElementById("quadra-preco").value.replace(',', '.'));

    if (!nome || !tipoPiso || isNaN(precoPorHora)) {
        alert("Preencha todos os campos da quadra corretamente.");
        return;
    }

    const novaQuadra = { nome, tipoPiso, precoPorHora };

    try {
        const resposta = await fetch(`${API_URL}/quadras`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novaQuadra)
        });

        if (resposta.ok) {
            e.target.reset();
            await carregarQuadras();
        } else {
            const erroTexto = await resposta.text();
            alert("Erro ao salvar a quadra na base de dados: " + erroTexto);
        }
    } catch (erro) {
        console.error("Erro na requisição:", erro);
        alert("Erro de conexão com o servidor Spring Boot.");
    }
});

async function removerQuadra(id) {
    if (!confirm("Deseja realmente excluir esta quadra?")) return;

    try {
        const resposta = await fetch(`${API_URL}/quadras/${id}`, {
            method: "DELETE"
        });

        if (resposta.ok) {
            await carregarQuadras();
        } else {
            alert("Não foi possível excluir a quadra. Verifique se existem reservas vinculadas a ela.");
        }
    } catch (erro) {
        console.error("Erro ao excluir:", erro);
    }
}

// ==========================================
// 4. CADASTRO DE RESERVA (POST)
// ==========================================

document.getElementById("reserva-quadra").addEventListener("change", atualizarCustoPainel);
document.getElementById("reserva-inicio").addEventListener("change", atualizarCustoPainel);
document.getElementById("reserva-fim").addEventListener("change", atualizarCustoPainel);

document.getElementById("form-reserva").addEventListener("submit", async (e) => {
    e.preventDefault();
    const alertaErro = document.getElementById("alerta-conflito");
    const alertaSucesso = document.getElementById("alerta-sucesso");
    alertaErro.style.display = "none";
    alertaSucesso.style.display = "none";

    const quadraId = parseInt(document.getElementById("reserva-quadra").value);
    const nomeCliente = document.getElementById("reserva-cliente").value.trim();
    const emailCliente = document.getElementById("reserva-email").value.trim();
    const data = document.getElementById("reserva-data").value;
    const inicio = document.getElementById("reserva-inicio").value;
    const fim = document.getElementById("reserva-fim").value;

    if (!quadraId || isNaN(quadraId)) {
        alertaErro.innerHTML = "⚠️ Selecione uma <strong>quadra</strong> antes de reservar.";
        alertaErro.style.display = "block";
        return;
    }

    if (!emailCliente) {
        alertaErro.innerHTML = "⚠️ O <strong>e-mail do cliente</strong> é obrigatório para confirmação.";
        alertaErro.style.display = "block";
        return;
    }

    if (inicio >= fim) {
        alertaErro.innerHTML = "⚠️ A <strong>hora de início</strong> deve ser estritamente anterior à <strong>hora de fim</strong>.";
        alertaErro.style.display = "block";
        return;
    }

    const novaReserva = {
        quadra: { id: quadraId },
        nomeCliente: nomeCliente,
        emailCliente: emailCliente,
        data: data,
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
            alertaSucesso.style.display = "block";
            e.target.reset();
            document.getElementById("reserva-custo-total").textContent = "R$ 0,00";
            await carregarReservas();
        } else {
            const msgErro = await resposta.text();
            alertaErro.innerHTML = `⚠️ ${msgErro || "Erro ao registrar reserva no servidor."}`;
            alertaErro.style.display = "block";
        }
    } catch (erro) {
        console.error("Erro ao salvar reserva:", erro);
        alertaErro.innerHTML = "⚠️ Erro de conexão com o servidor Spring Boot.";
        alertaErro.style.display = "block";
    }
});

// ==========================================
// INICIALIZAÇÃO DA PÁGINA
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
    await carregarQuadras();
    await carregarReservas();
});
