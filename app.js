const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
let diaActual = "Lun";

// Cargar datos guardados en el navegador o iniciar vacío
let agenda = JSON.parse(localStorage.getItem("miAgendaSemanal")) || {};

const diasNav = document.getElementById("dias-nav");
const listaEl = document.getElementById("lista-actividades");
const formEl = document.getElementById("form-actividad");
const resumenEl = document.getElementById("resumen-progreso");

function guardar() {
  localStorage.setItem("miAgendaSemanal", JSON.stringify(agenda));
}

function renderDias() {
  diasNav.innerHTML = "";
  DIAS.forEach((dia) => {
    const btn = document.createElement("button");
    btn.textContent = dia;
    btn.className = `dia-btn ${dia === diaActual ? "active" : ""}`;
    btn.onclick = () => {
      diaActual = dia;
      renderDias();
      renderLista();
    };
    diasNav.appendChild(btn);
  });
}

function renderLista() {
  const actividades = (agenda[diaActual] || []).sort((a, b) =>
    a.hora.localeCompare(b.hora)
  );

  const completadas = actividades.filter((a) => a.completado).length;
  resumenEl.textContent = `${completadas} de ${actividades.length} completados el ${diaActual}`;

  listaEl.innerHTML = "";

  if (actividades.length === 0) {
    listaEl.innerHTML = `<p style="text-align:center;color:#94a3b8;margin-top:1rem;">No hay actividades para el ${diaActual}. ¡Agrega la primera!</p>`;
    return;
  }

  actividades.forEach((act) => {
    const div = document.createElement("div");
    div.className = `item ${act.categoria} ${act.completado ? "completado" : ""}`;

    div.innerHTML = `
      <div class="item-left">
        <input type="checkbox" ${act.completado ? "checked" : ""} />
        <div class="item-info">
          <h3>${act.titulo}</h3>
          <span>${act.hora} · ${act.categoria}</span>
        </div>
      </div>
      <button class="btn-delete" title="Eliminar">✕</button>
    `;

    div.querySelector('input[type="checkbox"]').onchange = (e) => {
      act.completado = e.target.checked;
      guardar();
      renderLista();
    };

    div.querySelector(".btn-delete").onclick = () => {
      agenda[diaActual] = agenda[diaActual].filter((item) => item.id !== act.id);
      guardar();
      renderLista();
    };

    listaEl.appendChild(div);
  });
}

formEl.onsubmit = (e) => {
  e.preventDefault();
  const titulo = document.getElementById("input-titulo").value.trim();
  const hora = document.getElementById("input-hora").value;
  const categoria = document.getElementById("input-categoria").value;

  if (!agenda[diaActual]) agenda[diaActual] = [];

  agenda[diaActual].push({
    id: Date.now(),
    titulo,
    hora,
    categoria,
    completado: false,
  });

  guardar();
  formEl.reset();
  renderLista();
};

// Registrar Service Worker para que sea instalable en Android
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((err) => {
      console.log("Error al registrar SW:", err);
    });
  });
}

renderDias();
renderLista();