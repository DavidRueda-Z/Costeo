

const DB_KEYS = {
  USUARIOS: "costeo_db_usuarios",
  RECETAS: "costeo_db_recetas",
  SESION: "costeo_sesion_activa",
  EDITAR_RECETA: "costeo_receta_editar_id"
};

const DOMINIOS_OFICIALES = [
  "gmail.com", "outlook.com", "outlook.es", "hotmail.com", "hotmail.es",
  "live.com", "live.com.co", "yahoo.com", "yahoo.es", "icloud.com"
];

const DOMINIOS_BLOQUEADOS = [
  "yopmail.com", "yopmail.fr", "yopmail.net", "tempmail.com", "temp-mail.org",
  "guerrillamail.com", "10minutemail.com", "mailinator.com", "trashmail.com",
  "fakeinbox.com", "dispostable.com", "getnada.com", "sharklasers.com"
];

function inicializarDB() {
  let usuarios = JSON.parse(localStorage.getItem(DB_KEYS.USUARIOS)) || [];
  if (usuarios.length === 0) {
    usuarios.push({
      email: "demo@gmail.com",
      nombre: "Chef Administrador",
      negocio: "Restaurante & Bar La Estación",
      cargo: "Administrador / Chef",
      telefono: "3001234567",
      password: "Admin1234*",
      pin: "1234",
      preguntaSeguridad: "¿Cuál es el nombre de tu primera mascota?",
      respuestaSeguridad: "max",
      fechaRegistro: new Date().toISOString()
    });
    localStorage.setItem(DB_KEYS.USUARIOS, JSON.stringify(usuarios));

    const recetasDemo = [
      {
        id: "1732380000001",
        usuarioEmail: "demo@gmail.com",
        nombre: "Mojito Tradicional",
        cifPct: 10,
        ingredientes: [
          { nombre: "Limón tahití", cantidad: 12, unidadCompra: "und", precio: 6000, dosis: 1, unidadDosis: "und" },
          { nombre: "Ron blanco", cantidad: 750, unidadCompra: "ml", precio: 45000, dosis: 60, unidadDosis: "ml" }
        ],
        estrategias: [35, 30, 25],
        costoDirecto: 4100,
        costoFinal: 4510,
        precioSugerido: 15500,
        accion: "Creada",
        fechaCreacion: new Date(Date.now() - 86400000).toISOString(),
        fechaModificacion: new Date(Date.now() - 86400000).toISOString()
      }
    ];
    localStorage.setItem(DB_KEYS.RECETAS, JSON.stringify(recetasDemo));
  }
}

inicializarDB();

function validarCorreoOficial(email) {
  const limpio = (email || "").trim().toLowerCase();
  const regexFormato = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!regexFormato.test(limpio)) {
    return { valido: false, mensaje: "El formato del correo electrónico no es válido." };
  }

  const dominio = limpio.split("@")[1];
  if (
    DOMINIOS_BLOQUEADOS.includes(dominio) ||
    dominio.includes("yopmail") ||
    dominio.includes("tempmail") ||
    dominio.includes("fake")
  ) {
    return {
      valido: false,
      mensaje: "No se permiten correos temporales o falsos (como @yopmail). Usa un correo real."
    };
  }

  if (DOMINIOS_OFICIALES.includes(dominio)) {
    return { valido: true, mensaje: "Correo oficial válido." };
  }

  if (/\.(edu|gov|mil|org)(\.[a-z]{2})?$/.test(dominio)) {
    return { valido: true, mensaje: "Correo institucional válido." };
  }

  return {
    valido: false,
    mensaje: "Solo se aceptan correos oficiales (Gmail, Outlook, Hotmail) o institucionales (.edu, .edu.co, .gov.co)."
  };
}

function validarPassword(pwd) {
  const texto = pwd || "";
  const reglas = {
    longitud: texto.length > 8,
    mayuscula: /[A-Z]/.test(texto),
    numero: /[0-9]/.test(texto),
    especial: /[^A-Za-z0-9\s]/.test(texto)
  };
  return {
    valida: reglas.longitud && reglas.mayuscula && reglas.numero && reglas.especial,
    reglas
  };
}

function enmascararCorreo(email) {
  if (!email || !email.includes("@")) return email;
  const [local, dominio] = email.split("@");
  if (local.length <= 4) {
    return "****" + local + "@" + dominio;
  }
  const ocultos = "*".repeat(local.length - 4);
  const visibles = local.slice(-4);
  return `${ocultos}${visibles}@${dominio}`;
}


function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(DB_KEYS.USUARIOS)) || [];
}

function buscarUsuarioPorEmail(email) {
  const limpio = (email || "").trim().toLowerCase();
  return obtenerUsuarios().find(u => u.email.toLowerCase() === limpio) || null;
}

function registrarUsuario(nuevoUsuario) {
  const usuarios = obtenerUsuarios();
  const emailPK = nuevoUsuario.email.trim().toLowerCase();
  if (usuarios.some(u => u.email.toLowerCase() === emailPK)) {
    return { ok: false, mensaje: "Este correo electrónico ya está registrado como cuenta principal." };
  }
  nuevoUsuario.email = emailPK;
  nuevoUsuario.fechaRegistro = new Date().toISOString();
  usuarios.push(nuevoUsuario);
  localStorage.setItem(DB_KEYS.USUARIOS, JSON.stringify(usuarios));
  return { ok: true };
}

function actualizarUsuario(emailPK, datosActualizados) {
  const usuarios = obtenerUsuarios();
  const idx = usuarios.findIndex(u => u.email.toLowerCase() === emailPK.toLowerCase());
  if (idx === -1) return { ok: false, mensaje: "Usuario no encontrado." };
  usuarios[idx] = { ...usuarios[idx], ...datosActualizados, email: usuarios[idx].email };
  localStorage.setItem(DB_KEYS.USUARIOS, JSON.stringify(usuarios));
  return { ok: true, usuario: usuarios[idx] };
}


function iniciarSesionUsuario(email, password) {
  const usuario = buscarUsuarioPorEmail(email);
  if (!usuario) {
    return { ok: false, mensaje: "No existe una cuenta registrada con ese correo." };
  }
  if (usuario.password !== password) {
    return { ok: false, mensaje: "Contraseña incorrecta." };
  }
  localStorage.setItem(DB_KEYS.SESION, usuario.email);
  return { ok: true, usuario };
}

function obtenerUsuarioActivo() {
  const email = localStorage.getItem(DB_KEYS.SESION);
  if (!email) return null;
  return buscarUsuarioPorEmail(email);
}

function requerirSesion() {
  const usuario = obtenerUsuarioActivo();
  if (!usuario) {
    window.location.href = "login.html";
    return null;
  }
  return usuario;
}

function cerrarSesion() {
  localStorage.removeItem(DB_KEYS.SESION);
  window.location.href = "login.html";
}

function renderizarNavbar(paginaActiva) {
  const usuario = obtenerUsuarioActivo();
  const nav = document.getElementById("app-navbar");
  if (!nav || !usuario) return;

  nav.innerHTML = `
    <div class="navbar-inner">
      <a href="index.html" class="brand">
        <span>CosteoPro</span>
      </a>
      <nav class="nav-links">
        <a href="index.html" class="nav-link ${paginaActiva === "inicio" ? "activo" : ""}">Inicio</a>
        <a href="inicio.html" class="nav-link ${paginaActiva === "panel" ? "activo" : ""}">Panel</a>
        <a href="calculadora.html" class="nav-link ${paginaActiva === "calculadora" ? "activo" : ""}">Calculadora</a>
        <a href="perfil.html" class="nav-link ${paginaActiva === "perfil" ? "activo" : ""}">Mi Perfil</a>
      </nav>
      <div class="nav-user">
        <span class="user-pill">${escaparTexto(usuario.nombre)}</span>
        <button class="btn-secundario" style="padding: 6px 12px; font-size: 0.84rem;" onclick="cerrarSesion()">Cerrar sesión</button>
      </div>
    </div>
  `;
}


function obtenerTodasLasRecetas() {
  return JSON.parse(localStorage.getItem(DB_KEYS.RECETAS)) || [];
}

function obtenerRecetasUsuario(email) {
  return obtenerTodasLasRecetas()
    .filter(r => r.usuarioEmail && r.usuarioEmail.toLowerCase() === email.toLowerCase())
    .sort((a, b) => new Date(b.fechaModificacion) - new Date(a.fechaModificacion));
}

function guardarRecetaDB(recetaObj) {
  const todas = obtenerTodasLasRecetas();
  const idx = todas.findIndex(r => r.id === recetaObj.id);
  const ahora = new Date().toISOString();

  if (idx >= 0) {
    todas[idx] = {
      ...todas[idx],
      ...recetaObj,
      accion: "Modificada",
      fechaModificacion: ahora
    };
  } else {
    todas.push({
      ...recetaObj,
      accion: "Creada",
      fechaCreacion: ahora,
      fechaModificacion: ahora
    });
  }
  localStorage.setItem(DB_KEYS.RECETAS, JSON.stringify(todas));
}

function eliminarRecetaDB(id) {
  const todas = obtenerTodasLasRecetas().filter(r => r.id !== id);
  localStorage.setItem(DB_KEYS.RECETAS, JSON.stringify(todas));
}

function exportarBaseDatosJSON() {
  const usuario = obtenerUsuarioActivo();
  if (!usuario) return;
  const payload = {
    exportadoEn: new Date().toISOString(),
    usuario: { ...usuario, password: "***" },
    recetas: obtenerRecetasUsuario(usuario.email)
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `respaldo_costeo_${usuario.email.split("@")[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function escaparTexto(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

function formatoFechaHora(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" }) +
    " · " +
    d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}

function toggleVisibilidad(idInput, btn) {
  const input = document.getElementById(idInput);
  if (!input) return;
  const esOculto = input.type === "password";
  input.type = esOculto ? "text" : "password";
  if (btn) btn.textContent = esOculto ? "Ocultar" : "Mostrar";
}