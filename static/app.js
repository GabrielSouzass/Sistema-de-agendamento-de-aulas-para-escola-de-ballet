const API = "http://localhost:5000";

let editandoIndex = null;
let removendoIndex = null;

// ---------- Elementos ----------
const inputNome     = document.getElementById("input-nome");
const inputTurma    = document.getElementById("input-turma");
const inputDia      = document.getElementById("input-dia");
const inputHorario  = document.getElementById("input-horario");
const btnSalvar     = document.getElementById("btn-salvar");
const btnCancelar   = document.getElementById("btn-cancelar");
const filtroTurma   = document.getElementById("filtro-turma");
const filtroDia     = document.getElementById("filtro-dia");
const listaEl       = document.getElementById("lista");
const badgeCount    = document.getElementById("badge-count");
const formTitle     = document.getElementById("form-title");
const modalRemover  = document.getElementById("modal-remover");

// ---------- Eventos ----------
btnSalvar.addEventListener("click", salvar);
btnCancelar.addEventListener("click", cancelarEdicao);
filtroTurma.addEventListener("change", carregarLista);
filtroDia.addEventListener("change", carregarLista);
document.getElementById("btn-cancelar-modal").addEventListener("click", fecharModal);
document.getElementById("btn-confirmar-remocao").addEventListener("click", confirmarRemocao);

// ---------- CRUD ----------
async function salvar() {
  const nome    = inputNome.value.trim();
  const turma   = inputTurma.value;
  const dia     = inputDia.value;
  const horario = inputHorario.value;

  if (!nome || !horario) {
    mostrarToast("Preencha o nome e o horário!", "error");
    return;
  }

  const payload = { nome, turma, dia, horario };

  if (editandoIndex !== null) {
    const res = await fetch(`${API}/horarios/${editandoIndex}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    mostrarToast(data.mensagem || data.erro, res.ok ? "success" : "error");
    cancelarEdicao();
  } else {
    const res = await fetch(`${API}/horarios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    mostrarToast(data.mensagem || data.erro, res.ok ? "success" : "error");
    limparForm();
  }

  carregarLista();
}

async function confirmarPresenca(index) {
  const res = await fetch(`${API}/horarios/${index}/confirmar`, { method: "PATCH" });
  const data = await res.json();
  mostrarToast(data.mensagem || data.erro, res.ok ? "success" : "error");
  carregarLista();
}

function abrirModalRemover(index) {
  removendoIndex = index;
  modalRemover.classList.add("open");
}

function fecharModal() {
  removendoIndex = null;
  modalRemover.classList.remove("open");
}

async function confirmarRemocao() {
  if (removendoIndex === null) return;
  const res = await fetch(`${API}/horarios/${removendoIndex}`, { method: "DELETE" });
  const data = await res.json();
  mostrarToast(data.mensagem || data.erro, res.ok ? "success" : "error");
  fecharModal();
  carregarLista();
}

// ---------- Formulário ----------
async function preencherFormEdicao(index) {
  const res = await fetch(`${API}/horarios`);
  const horarios = await res.json();
  const a = horarios[index];

  editandoIndex = index;
  inputNome.value    = a.nome;
  inputTurma.value   = a.turma;
  inputDia.value     = a.dia;
  inputHorario.value = a.horario;

  formTitle.textContent      = "Editar Agendamento";
  btnSalvar.textContent      = "Salvar alterações";
  btnCancelar.style.display  = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelarEdicao() {
  editandoIndex = null;
  limparForm();
  formTitle.textContent     = "Novo Agendamento";
  btnSalvar.textContent     = "Agendar Aula";
  btnCancelar.style.display = "none";
}

function limparForm() {
  inputNome.value    = "";
  inputTurma.value   = "Ballet Infantil";
  inputDia.value     = "Segunda-feira";
  inputHorario.value = "";
}

// ---------- Renderização ----------
async function carregarLista() {
  const res = await fetch(`${API}/horarios`);
  let horarios = await res.json();

  const turmaFiltro = filtroTurma.value;
  const diaFiltro   = filtroDia.value;

  if (turmaFiltro) horarios = horarios.filter(a => a.turma === turmaFiltro);
  if (diaFiltro)   horarios = horarios.filter(a => a.dia === diaFiltro);

  badgeCount.textContent = horarios.length;

  if (horarios.length === 0) {
    listaEl.innerHTML = `
      <div class="empty">
        <svg width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path d="M8 7V3m8 4V3M3 11h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
        </svg>
        Nenhum agendamento encontrado.
      </div>`;
    return;
  }

  listaEl.innerHTML = horarios.map((a, i) => `
    <div class="agendamento-item ${a.confirmado ? "confirmado" : ""}">
      <div class="item-top">
        <span class="item-nome">${a.nome}</span>
        <div class="item-actions">
          <button class="btn btn-icon" onclick="confirmarPresenca(${i})" title="${a.confirmado ? "Desmarcar" : "Confirmar presença"}">
            ${a.confirmado ? "✓" : "○"}
          </button>
          <button class="btn btn-icon" onclick="preencherFormEdicao(${i})" title="Editar">✎</button>
          <button class="btn btn-icon btn-danger" onclick="abrirModalRemover(${i})" title="Remover">✕</button>
        </div>
      </div>
      <div class="item-info">
        <span><span class="pill pill-turma">${a.turma}</span></span>
        <span>📅 ${a.dia}</span>
        <span>🕐 ${a.horario}</span>
        <span class="pill ${a.confirmado ? "pill-confirmado" : "pill-pendente"}">
          ${a.confirmado ? "Confirmado" : "Pendente"}
        </span>
      </div>
    </div>
  `).join("");
}

// ---------- Toast ----------
function mostrarToast(msg, tipo) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = `toast ${tipo} show`;
  setTimeout(() => t.classList.remove("show"), 3000);
}

// ---------- Init ----------
carregarLista();
