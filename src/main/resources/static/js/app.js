// URL base da sua API (ajuste a porta ou caminho se necessário)
const API_URL = "http://localhost:8080/api";

// Arrays iniciados vazios (serão preenchidos com os dados do banco)
let quadras = [];
let reservas = [];

function formatMoeda(valor) {
    return "R$ " + Number(valor).toFixed(2).replace('.', ',');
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
// 2. RENDERIZAÇÃO NA TELA
// ==========================================

function renderQuadras() {
    const select = document.getElementById("reserva-quadra");
    const tbody = document.querySelector("#tabela-quadras tbody");

    select.innerHTML = '<option value="">-- Selecione uma Quadra --</option>';
    tbody.innerHTML = "";

    quadras.forEach(q => {
        select.innerHTML += `<option value="${q.id}">${q.nome} (${formatMoeda(q.precoHora)}/h)</option>`;
        tbody.innerHTML += `
            <tr>
                <td><strong>${q.nome}</strong></td>
                <td>${q.tipoPiso}</td>
                <td>${formatMoeda(q.precoHora)}</td>
                <td><button class="btn-delete" onclick="removerQuadra(${q.id})">Excluir</button></td>
            </tr>`;
    });
}

function renderReservas() {
    const tbody = document.querySelector("#tabela-reservas tbody");
    tbody.innerHTML = "";

    reservas.forEach(r => {
        // Caso o Spring retorne o objeto 'quadra' aninhado ou apenas 'quadraId'
        const idDaQuadra = r.quadra ? r.quadra.id : r.quadraId;
        const quadra = quadras.find(q => q.id === idDaQuadra);
        const nomeQuadra = quadra ? quadra.nome : `Quadra #${idDaQuadra}`;

        tbody.innerHTML += `
            <tr>
                <td><strong>${r.cliente}</strong></td>
                <td>${nomeQuadra}</td>
                <td>${r.data}</td>
                <td>${r.horaInicio} - ${r.horaFim}</td>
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
    const precoHora = parseFloat(document.getElementById("quadra-preco").value);

    if (!nome || !tipoPiso || isNaN(precoHora)) return;

    const novaQuadra = { nome, tipoPiso, precoHora };

    try {
        const resposta = await fetch(`${API_URL}/quadras`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novaQuadra)
        });

        if (resposta.ok) {
            e.target.reset();
            await carregarQuadras(); // Recarrega a lista atualizada do banco
        } else {
            alert("Erro ao salvar a quadra na base de dados.");
        }
    } catch (erro) {
        console.error("Erro na requisição:", erro);
    }
});

async function removerQuadra(id) {
    try {
        const resposta = await fetch(`${API_URL}/quadras/${id}`, {
            method: "DELETE"
        });

        if (resposta.ok) {
            await carregarQuadras(); // Atualiza a tabela após excluir no banco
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

document.getElementById("form-reserva").addEventListener("submit", async (e) => {
    e.preventDefault();
    const alertaErro = document.getElementById("alerta-conflito");
    const alertaSucesso = document.getElementById("alerta-sucesso");
    alertaErro.style.display = "none";
    alertaSucesso.style.display = "none";

    const quadraId = parseInt(document.getElementById("reserva-quadra").value);
    const cliente = document.getElementById("reserva-cliente").value.trim();
    const data = document.getElementById("reserva-data").value;
    const inicio = document.getElementById("reserva-inicio").value;
    const fim = document.getElementById("reserva-fim").value;

    if (inicio >= fim) {
        alertaErro.innerHTML = "⚠️ A <strong>hora de início</strong> deve ser estritamente anterior à <strong>hora de fim</strong>.";
        alertaErro.style.display = "block";
        return;
    }

    // Validação rápida no front-end (ideal manter também no Spring Boot)
    const conflito = reservas.some(r => {
        const rQuadraId = r.quadra ? r.quadra.id : r.quadraId;
        if (rQuadraId !== quadraId || r.data !== data) return false;
        return (inicio < r.horaFim && fim > r.horaInicio);
    });

    if (conflito) {
        alertaErro.innerHTML = "⚠️ <strong>Conflito detectado!</strong> Esta quadra já está reservada no período selecionado.";
        alertaErro.style.display = "block";
        return;
    }

    // Payload enviado para o Spring Boot
    const novaReserva = {
        quadraId: quadraId, // Nota: Se o seu Controller espera um objeto, use -> quadra: { id: quadraId }
        cliente: cliente,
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
            await carregarReservas(); // Busca a reserva salva no banco
        } else {
            // Caso o Spring Boot retorne erro de conflito (ex: HTTP 409 Conflict ou 400 Bad Request)
            const msgErro = await resposta.text();
            alertaErro.innerHTML = `⚠️ ${msgErro || "Erro ao registrar reserva no servidor."}`;
            alertaErro.style.display = "block";
        }
    } catch (erro) {
        console.error("Erro ao salvar reserva:", erro);
    }
});

// ==========================================
// INICIALIZAÇÃO DA PÁGINA
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    carregarQuadras();
    carregarReservas();
});
