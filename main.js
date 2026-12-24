"use strict";

const $ = (id) => document.getElementById(id);
const lienzo = $("escena");
const g = lienzo.getContext("2d");

// ---------- Recursos ----------
const img = {};
for (const [nombre, ruta] of Object.entries({
  fondo: "assets/fondo.jpg", logo: "assets/logo.png", start: "assets/start.png", nube: "assets/nube.png"
})) {
  img[nombre] = new Image();
  img[nombre].src = ruta;
}

// ---------- Guardado (localStorage puede no estar disponible) ----------
const memoria = {};
function leer(clave, defecto) {
  try {
    const v = localStorage.getItem(clave);
    return v ? JSON.parse(v) : defecto;
  } catch (e) {
    return clave in memoria ? memoria[clave] : defecto;
  }
}
function escribir(clave, valor) {
  memoria[clave] = valor;
  try {
    if (valor === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) { /* se queda solo en memoria */ }
}
const CLAVE = "island-adventure-save";
const CLAVE_OP = "island-adventure-options";

const opciones = Object.assign({ volumen: 50, velocidad: 100, sonido: true }, leer(CLAVE_OP, {}));
let partida = leer(CLAVE, null);

// ---------- Estado ----------
let estado = "intro";          // intro | titulo | menu | opciones | partida | vista | salida | juego
let tiempo = 0;                // reloj de efectos
let edad = 0;                  // segundos dentro del estado actual
let tiempoIntro = 0;
let seleccion = 0;
let zona = null;
let letras = 0;
let desplazamiento = null;     // arrastre manual en pantallas verticales
const camara = { x: 672, y: 378, z: 1 };
const particulas = [];
let W = 0, H = 0, ppp = 1;

const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

function cambiar(nuevo) {
  estado = nuevo;
  edad = 0;
  $("menu").hidden = nuevo !== "menu";
  $("opciones").hidden = nuevo !== "opciones";
  $("partida").hidden = nuevo !== "partida";
  $("vista").hidden = nuevo !== "vista";
  $("ayuda").hidden = !(nuevo === "titulo" || nuevo === "menu");
  $("ayuda").textContent = "Toca los carteles, el muelle o la pareja (teclas 1 a 5)";
  if (nuevo === "menu") marcar(seleccion);
}

function medir() {
  ppp = Math.min(window.devicePixelRatio || 1, 2);
  W = lienzo.clientWidth;
  H = lienzo.clientHeight;
  lienzo.width = Math.round(W * ppp);
  lienzo.height = Math.round(H * ppp);
}
addEventListener("resize", medir);

// ---------- Cámara ----------
const cubrir = () => Math.max(W / ESCENA.ancho, H / ESCENA.alto);
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
const suave = (x) => { x = limitar(x, 0, 1); return x * x * (3 - 2 * x); };

function objetivoCamara() {
  if (estado === "salida") return { x: 780, y: 520, z: 3 };
  if (estado === "vista") {
    const [x, y, z] = zona.cam;
    return { x, y, z: Math.max(1.6, z * Math.min(1, W / H + 0.25)) };
  }
  let x = 672;
  // En vertical no cabe toda la escena: la cámara pasea (o se arrastra)
  if (W / H < 1.4) x = desplazamiento !== null ? desplazamiento : 690 - Math.cos(tiempo * 0.16) * 330;
  return { x, y: 378, z: 1 };
}

function moverCamara(dt) {
  let meta = objetivoCamara();
  let k = 1 - Math.exp(-dt * 4);
  if (estado === "intro") {
    const a = suave(tiempoIntro / 3.2);
    meta = { x: 1040 + (meta.x - 1040) * a, y: 250 + (378 - 250) * a, z: 2.3 - 1.3 * a };
    k = 1;
  }
  camara.x += (meta.x - camara.x) * k;
  camara.y += (meta.y - camara.y) * k;
  camara.z += (meta.z - camara.z) * k;
}

function escalaActual() { return cubrir() * camara.z; }

function encuadre() {
  const s = escalaActual();
  const vw = W / s, vh = H / s;
  return {
    s,
    x: limitar(camara.x, vw / 2, ESCENA.ancho - vw / 2) - vw / 2,
    y: limitar(camara.y, vh / 2, ESCENA.alto - vh / 2) - vh / 2
  };
}

// ---------- Partículas ----------
function particula(x, y, vx, vy, vida, color, tam, extra = {}) {
  particulas.push({ x, y, vx, vy, vida, total: vida, color, tam, ...extra });
}
const azar = (a, b) => a + Math.random() * (b - a);
const toca = (porSegundo, dt) => Math.random() < porSegundo * dt;

function emitir(dt) {
  if (toca(5, dt)) particula(azar(0, ESCENA.ancho), azar(380, 750), azar(-6, 14), azar(-22, -6), azar(1.5, 3), "#fff1a8", 3);
  if (toca(2.5, dt)) particula(azar(-20, 900), azar(120, 500), azar(25, 55), azar(12, 30), 6, "#ff9fc0", 5);
  for (const [x, y] of ESCENA.antorchas)
    if (toca(9, dt)) particula(x + azar(-4, 4), y - 6, azar(-8, 8), azar(-34, -16), azar(.4, .9), "#ffb43c", 3);
  if (toca(14, dt)) particula(1096 + azar(-8, 8), 525 + azar(0, 55), azar(-10, 10), azar(10, 45), .6, "#e8fbff", 4);

  if (estado !== "vista") return;
  const n = zona.nombre;
  if (n === "TOWN") {
    if (toca(16, dt)) particula(825 + azar(-6, 6), 462, azar(-22, 22), azar(-48, -20), .9, "#d8f6ff", 3, { gravedad: 90 });
    if (toca(3, dt)) particula(azar(720, 930), azar(440, 490), azar(-6, 6), -24, 1.8, "#fff0a0", 18, { letra: Math.random() < .5 ? "♪" : "♫" });
  } else if (n === "DUNGEON") {
    if (toca(12, dt)) particula(1101 + azar(-12, 12), 468 + azar(-14, 10), 0, -8, .8, "#7ee8ff", 3);
    for (const [x, y] of ESCENA.antorchas)
      if (toca(20, dt)) particula(x + azar(-3, 3), y, azar(-10, 10), azar(-45, -20), .5, "#ff7a2a", 3);
  } else if (n === "BEACH") {
    if (toca(14, dt)) particula(azar(590, 800), azar(610, 640), azar(-14, 14), 0, 1, "#ffffff", 3);
    if (toca(1.5, dt)) particula(azar(650, 730), 575, 0, -20, 1.8, "#ff6f91", 18, { letra: "♥" });
  } else if (n === "MUELLE") {
    if (edad > 2.2 && toca(14, dt)) particula(775 + azar(-6, 6), 700, azar(-25, 25), azar(-55, -25), .6, "#e8fbff", 3, { gravedad: 140 });
  } else if (n === "PAREJA") {
    if (toca(6, dt)) particula(azar(345, 465), azar(505, 560), azar(-8, 8), azar(-32, -16), 1.8, "#ff4f7b", 20, { letra: "♥" });
  }
}

// ---------- Dibujo de la escena ----------
function bloque(color, x, y, w, h) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}

function resplandor(x, y, radio, rgb, alfa) {
  const luz = g.createRadialGradient(x, y, 0, x, y, radio);
  luz.addColorStop(0, `rgba(${rgb},${alfa})`);
  luz.addColorStop(1, `rgba(${rgb},0)`);
  g.globalCompositeOperation = "lighter";
  g.fillStyle = luz;
  g.fillRect(x - radio, y - radio, radio * 2, radio * 2);
  g.globalCompositeOperation = "source-over";
}

function destello(x, y, fase, color = "#fffbe0") {
  const v = Math.sin(tiempo * 2.6 + fase);
  if (v < .55) return;
  const r = Math.round((v - .55) * 18);
  bloque(color, x - r, y - 1, r * 2 + 2, 2);
  bloque(color, x, y - r, 2, r * 2);
}

function gaviota(x, y, tam, fase) {
  const ala = Math.round(Math.sin(tiempo * 7 + fase) * 2);
  for (let i = 1; i <= 5; i++) {
    const sube = Math.round(Math.sin(i / 5 * Math.PI) * 3) + Math.round(i * ala / 3);
    bloque("#f7f7fb", x - i * tam, y - sube * tam / 2, tam, tam);
    bloque("#f7f7fb", x + i * tam, y - sube * tam / 2, tam, tam);
  }
  bloque("#6d7890", x - 1, y, tam, tam);
}

function nubes() {
  const n = img.nube;
  if (!n.width) return;
  [[0, 112, 7, .5], [520, 195, 11, .32], [980, 8, 5, .6]].forEach(([inicio, y, vel, escala], i) => {
    const x = ((inicio + tiempo * vel) % (ESCENA.ancho + 260)) - 230;
    g.globalAlpha = i === 1 ? .7 : .85;
    const k = .6 + escala;
    g.drawImage(n, x, y, n.width * k, n.height * k);
    g.globalAlpha = 1;
  });
}

function palmeras() {
  // Desplaza franjas de cada copa; en los bordes el desplazamiento es cero
  for (const [x, y, w, h, fase] of ESCENA.palmeras) {
    for (let fila = 0; fila < h; fila += 3) {
      const peso = Math.sin((fila / h) * Math.PI);
      const dx = Math.round(Math.sin(tiempo * 1.4 + fase + fila * .02) * 3 * peso);
      if (dx) g.drawImage(img.fondo, x, y + fila, w, 3, x + dx, y + fila, w, 3);
    }
  }
}

function mar() {
  ESCENA.mar.forEach(([x, y], i) => {
    const v = Math.sin(tiempo * 1.8 + i * 2.3);
    if (v < .3) return;
    const corre = Math.round(Math.sin(tiempo * .8 + i) * 6);
    g.globalAlpha = (v - .3) * .9;
    bloque("#e9fbff", x + corre, y, 6 + (i % 3) * 4, 2);
  });
  g.globalAlpha = 1;
  // reflejo del sol
  for (let i = 0; i < 26; i++) {
    const y = 312 + i * 5;
    const ancho = 10 + ((i * 7) % 24) + Math.sin(tiempo * 3 + i) * 8;
    g.globalAlpha = .25 + .35 * Math.abs(Math.sin(tiempo * 2 + i * 1.3));
    bloque("#ffe7a3", 1062 - ancho / 2 + Math.sin(tiempo * 1.3 + i * .9) * (6 + i), y, Math.max(4, Math.round(ancho)), 2);
  }
  g.globalAlpha = 1;
}

function escenaDeVista() {
  const n = zona.nombre;
  if (n === "DUNGEON") {
    const sombra = g.createRadialGradient(1101, 465, 40, 1101, 465, 230);
    sombra.addColorStop(0, "rgba(10,5,30,0)");
    sombra.addColorStop(1, `rgba(10,5,30,${.72 * suave(edad)})`);
    g.fillStyle = sombra;
    g.fillRect(0, 0, ESCENA.ancho, ESCENA.alto);
    for (const [x, y] of ESCENA.antorchas) resplandor(x, y, 40, "255,140,40", .22 + .1 * Math.sin(tiempo * 17 + x));
    resplandor(1101, 468, 30 + 6 * Math.sin(tiempo * 4), "90,220,255", .3);
  } else if (n === "MUELLE") {
    const hundido = edad > 2.2 ? 6 : 0;
    const by = 704 + Math.sin(tiempo * 3) * 2 + hundido;
    g.strokeStyle = "#fff";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(668, 628);
    g.quadraticCurveTo(735, 640, 775, by);
    g.stroke();
    bloque("#e63950", 771, by, 8, 5);
    bloque("#fff", 771, by + 5, 8, 4);
    if (edad > 2.2) {
      g.font = "700 34px Pixel, monospace";
      g.lineWidth = 6;
      g.strokeStyle = "#2a1610";
      g.fillStyle = "#ffd25a";
      g.strokeText("!", 772, by - 16);
      g.fillText("!", 772, by - 16);
    }
    // el bote se mece
    const dy = Math.round(Math.sin(tiempo * 2.2) * 3);
    g.drawImage(img.fondo, 712, 660, 90, 50, 712, 660 + dy, 90, 50);
  } else if (n === "PAREJA") {
    const salto = Math.abs(Math.sin(tiempo * 3)) * 6;
    g.font = "700 34px Pixel, monospace";
    g.fillStyle = "#ff4f7b";
    g.fillText("♥", 395, 496 - salto);
  }
}

function dibujarParticulas(dt) {
  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    p.vida -= dt;
    if (p.vida <= 0) { particulas.splice(i, 1); continue; }
    p.vy += (p.gravedad || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    g.globalAlpha = Math.min(1, p.vida / p.total * 2);
    if (p.letra) {
      g.fillStyle = p.color;
      g.font = `${p.tam}px Pixel, monospace`;
      g.fillText(p.letra, p.x, p.y);
    } else {
      bloque(p.color, p.x, p.y, p.tam, p.tam);
    }
  }
  g.globalAlpha = 1;
}

function dibujarMundo(dt) {
  const e = encuadre();
  g.setTransform(e.s * ppp, 0, 0, e.s * ppp, -e.x * e.s * ppp, -e.y * e.s * ppp);
  g.imageSmoothingEnabled = false;
  if (!img.fondo.width) return;
  g.drawImage(img.fondo, 0, 0, ESCENA.ancho, ESCENA.alto);
  nubes();
  resplandor(ESCENA.sol[0], ESCENA.sol[1], 150 + 25 * Math.sin(tiempo * 1.2), "255,190,90", .28 + .08 * Math.sin(tiempo * 1.2));
  mar();
  palmeras();
  for (const [x, y] of ESCENA.faroles) resplandor(x, y, 20, "255,200,80", .5 + .25 * Math.sin(tiempo * 9 + x) * Math.sin(tiempo * 5));
  for (const [x, y] of ESCENA.antorchas) resplandor(x, y, 22, "255,130,30", .3 + .12 * Math.sin(tiempo * 14 + x));
  for (let i = 0; i < 3; i++) {
    const x = ((tiempo * (26 + i * 9) + i * 470) % (ESCENA.ancho + 120)) - 60;
    gaviota(x, 130 + i * 55 + Math.sin(tiempo * 1.5 + i) * 12, i === 1 ? 2 : 3, i * 2);
  }
  [[195, 357], [1000, 245], [180, 345], [1225, 420], [820, 355]].forEach(([x, y], i) => destello(x, y, i * 1.9));
  if (estado === "vista") escenaDeVista();
  dibujarParticulas(dt);
}

// ---------- Logo y PRESS START (en coordenadas de pantalla) ----------
function cajaLogo() {
  const s = cubrir();
  const escala = Math.min(s, (W * .94) / img.logo.width);
  const w = img.logo.width * escala, h = img.logo.height * escala;
  const y = W / H < 1.4 ? H * .07 : ESCENA.logo.y * s - (ESCENA.alto * s - H) / 2;
  return { x: (W - w) / 2, y: Math.max(8, y), w, h, escala };
}

function dibujarPortada() {
  if (!img.logo.width || estado === "vista" || estado === "salida") return;
  g.setTransform(ppp, 0, 0, ppp, 0, 0);
  g.imageSmoothingEnabled = false;
  const c = cajaLogo();
  const caida = estado === "intro" ? suave((tiempoIntro - 2.2) / 1.1) : 1;
  if (caida <= 0) return;
  const rebote = estado === "intro" ? Math.sin(caida * Math.PI) * 18 : 0;
  const respira = 1 + Math.sin(tiempo * 1.7) * .012;
  const flota = Math.sin(tiempo * 1.3) * 5;
  const w = c.w * respira, h = c.h * respira;
  const x = c.x - (w - c.w) / 2;
  const y = -h + (c.y + h) * caida + rebote + flota;
  g.drawImage(img.logo, x, y, w, h);
  [[.06, .25], [.93, .18], [.1, .82], [.9, .8], [.5, .02]].forEach(([px, py], i) =>
    destello(Math.round(x + w * px), Math.round(y + h * py), i * 2.1, "#fff"));

  const listo = estado === "titulo" || (estado === "intro" && tiempoIntro > 3.4);
  if (listo) {
    const escala = Math.min(c.escala, (W * .8) / img.start.width);
    const sw = img.start.width * escala, sh = img.start.height * escala;
    g.globalAlpha = .35 + .65 * (.5 + .5 * Math.cos(tiempo * 4));
    g.drawImage(img.start, (W - sw) / 2, y + h + 6, sw, sh);
    g.globalAlpha = 1;
  }
}

// ---------- Bucle ----------
let anterior = 0;
function cuadro(ms) {
  const real = Math.min(.05, (ms - anterior) / 1000 || 0);
  anterior = ms;
  if (estado === "juego") {
    // Si algo falla en un cuadro, se anota y el juego sigue en vez de quedarse congelado
    try { Juego.cuadro(real); } catch (e) { console.error(e); }
    requestAnimationFrame(cuadro);
    return;
  }
  if (estado === "salida" && edad > 1.5) {
    cambiar("juego");
    Juego.entrar(partida, true);
    requestAnimationFrame(cuadro);
    return;
  }
  const dt = real * (opciones.velocidad / 100);
  tiempo += dt;
  edad += real;
  if (estado === "intro") {
    tiempoIntro += real;
    if (tiempoIntro > 3.6) cambiar("titulo");
  }
  if (estado === "vista" && letras < zona.texto.length) {
    const antes = Math.floor(letras);
    letras = Math.min(zona.texto.length, letras + real * 32);
    if (Math.floor(letras) !== antes) {
      $("texto").textContent = zona.texto.slice(0, Math.floor(letras));
      if (Math.floor(letras) % 3 === 0) Audio8.nota(420 + Math.random() * 120, .03);
    }
  }
  moverCamara(real);
  emitir(dt);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, lienzo.width, lienzo.height);
  dibujarMundo(dt);
  dibujarPortada();
  requestAnimationFrame(cuadro);
}

// ---------- Menú ----------
const botones = [...document.querySelectorAll("#menu [data-op]")];

function marcar(i) {
  seleccion = (i + botones.length) % botones.length;
  botones.forEach((b, j) => {
    b.classList.toggle("activo", j === seleccion);
    b.classList.toggle("apagado", b.dataset.op === "continuar" && !partida);
  });
}

function guardar(datos) {
  partida = datos;
  escribir(CLAVE, datos);
}

let confirmaBorrado = 0;
function volverAlTitulo() {
  partida = Guardado.datos;
  camara.x = 672; camara.y = 378; camara.z = 1;
  particulas.length = 0;
  cambiar("menu");
}

function nuevaPartida() {
  const hayProgreso = partida && ((partida.collectedIds || []).length || (partida.recuerdos || []).length > 1);
  if (hayProgreso && Date.now() - confirmaBorrado > 4000) {
    confirmaBorrado = Date.now();
    $("ayuda").hidden = false;
    $("ayuda").textContent = "Pulsa NEW GAME otra vez para borrar tu partida";
    return;
  }
  guardar(Guardado.plantilla());
  particulas.length = 0;
  Audio8.fanfarria();
  cambiar("salida");
}

function resumen() {
  const zonas = Object.values(ESCENA.zonas);
  const vistas = partida.visitadas;
  const nombres = vistas.length ? vistas.join(", ") : "ninguna todavía";
  const tesoros = (partida.collectedIds || []).length, recuerdos = (partida.recuerdos || []).length;
  return `Tesoros: ${tesoros} de 10. Recuerdos: ${recuerdos} de 10. Vistas de portada: ${vistas.length} de ${zonas.length} (${nombres}).` +
    (partida.ejemplo ? " Es un guardado de ejemplo." : "");
}

function activar(op) {
  if (op === "nuevo") {
    nuevaPartida();
  } else if (op === "continuar") {
    Audio8.elegir();
    $("resumen").textContent = partida ? resumen() : "Todavía no hay partida guardada. Elige NEW GAME.";
    $("seguir").hidden = !partida;
    cambiar("partida");
    (partida ? $("seguir") : document.querySelector("#partida [data-cerrar]")).focus();
  } else {
    Audio8.elegir();
    $("aviso-op").textContent = "";
    cambiar("opciones");
    $("volumen").focus();
  }
}

function empezar() {
  Audio8.iniciar();
  if (estado === "intro") { tiempoIntro = 3.6; return; }
  Audio8.elegir();
  cambiar("menu");
}

function abrirZona(clave) {
  Audio8.iniciar();
  Audio8.elegir();
  zona = ESCENA.zonas[clave];
  letras = 0;
  particulas.length = 0;
  $("texto").textContent = "";
  cambiar("vista");
  $("volver").focus();
  if (partida && !partida.visitadas.includes(zona.nombre)) {
    partida.visitadas.push(zona.nombre);
    guardar(partida);
  }
}

function alTitulo() {
  Audio8.mover();
  particulas.length = 0;
  cambiar("menu");
  document.activeElement.blur();
}

botones.forEach((b, i) => {
  b.addEventListener("pointerenter", () => { if (seleccion !== i) Audio8.mover(); marcar(i); });
  b.addEventListener("click", () => { Audio8.iniciar(); marcar(i); activar(b.dataset.op); });
});
$("select").addEventListener("click", () => activar(botones[seleccion].dataset.op));
$("volver").addEventListener("click", alTitulo);
$("seguir").addEventListener("click", () => {
  Audio8.iniciar();
  Audio8.elegir();
  document.activeElement.blur();
  cambiar("juego");
  Juego.entrar(partida, false);
});
document.querySelectorAll("[data-cerrar]").forEach((b) => b.addEventListener("click", alTitulo));

// ---------- Opciones ----------
function aplicarOpciones() {
  Audio8.volumen = opciones.volumen / 100;
  Audio8.activo = opciones.sonido;
  Audio8.ajustar();
  $("volumen").value = opciones.volumen;
  $("velocidad").value = opciones.velocidad;
  $("sonido").textContent = "Sonido y efectos: " + (opciones.sonido ? "sí" : "no");
  escribir(CLAVE_OP, opciones);
}
$("volumen").addEventListener("input", (e) => { opciones.volumen = +e.target.value; aplicarOpciones(); Audio8.mover(); });
$("velocidad").addEventListener("input", (e) => { opciones.velocidad = +e.target.value; aplicarOpciones(); });
$("sonido").addEventListener("click", () => { opciones.sonido = !opciones.sonido; aplicarOpciones(); Audio8.mover(); });
$("pantalla").addEventListener("click", () => {
  const raiz = document.documentElement;
  const fallo = () => { $("aviso-op").textContent = "Este navegador no permite pantalla completa aquí."; };
  if (document.fullscreenElement) document.exitFullscreen();
  else if (raiz.requestFullscreen) raiz.requestFullscreen().catch(fallo);
  else fallo();
});
$("ejemplo").addEventListener("click", () => {
  guardar({ creada: Date.now(), visitadas: ["TOWN", "BEACH"], ejemplo: true });
  $("aviso-op").textContent = "Guardado de ejemplo creado. Prueba CONTINUE.";
});
$("borrar").addEventListener("click", () => {
  guardar(null);
  $("aviso-op").textContent = "Guardado borrado.";
});

// ---------- Puntero ----------
function zonaEn(px, py) {
  const e = encuadre();
  const x = e.x + px / e.s, y = e.y + py / e.s;
  const dentro = (r) => r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  return Object.keys(ESCENA.zonas).find((k) => dentro(ESCENA.zonas[k].rect) || dentro(ESCENA.zonas[k].extra));
}

let pulso = null;
lienzo.addEventListener("pointerdown", (e) => {
  Audio8.iniciar();
  if (estado === "juego") { Juego.toque(e.offsetX, e.offsetY); return; }
  pulso = { x: e.clientX, y: e.clientY, cam: encuadre().x + W / escalaActual() / 2, arrastro: false };
});
lienzo.addEventListener("pointermove", (e) => {
  lienzo.style.cursor = (estado === "titulo" || estado === "menu") && zonaEn(e.offsetX, e.offsetY) ? "pointer" : "default";
  if (!pulso || W / H >= 1.4 || (estado !== "titulo" && estado !== "menu")) return;
  const dx = e.clientX - pulso.x;
  if (Math.abs(dx) > 10) pulso.arrastro = true;
  if (pulso.arrastro) {
    const mitad = W / escalaActual() / 2;
    desplazamiento = limitar(pulso.cam - dx / escalaActual(), mitad, ESCENA.ancho - mitad);
  }
});
lienzo.addEventListener("pointercancel", () => { pulso = null; });
lienzo.addEventListener("pointerup", (e) => {
  const fue = pulso;
  pulso = null;
  if (!fue || fue.arrastro) return;
  if (estado === "intro") return empezar();
  if (estado !== "titulo" && estado !== "menu") return;
  const clave = zonaEn(e.offsetX, e.offsetY);
  if (clave) abrirZona(clave);
  else if (estado === "titulo") empezar();
});

// ---------- Teclado ----------
addEventListener("keydown", (e) => {
  if (estado === "juego" || estado === "salida") return;
  const k = e.key.toLowerCase();
  const confirmar = k === "enter" || k === "e" || k === " ";
  const arriba = k === "arrowup" || k === "w" || k === "arrowleft" || k === "a";
  const abajo = k === "arrowdown" || k === "s" || k === "arrowright" || k === "d";
  if (e.repeat && confirmar) return;
  const clave = Object.keys(ESCENA.zonas).find((z) => ESCENA.zonas[z].tecla === k);

  if (estado === "intro" || estado === "titulo") {
    if (confirmar) { e.preventDefault(); empezar(); }
    else if (clave && estado === "titulo") abrirZona(clave);
  } else if (estado === "menu") {
    if (arriba || abajo) { e.preventDefault(); Audio8.iniciar(); marcar(seleccion + (abajo ? 1 : -1)); Audio8.mover(); }
    else if (confirmar) { e.preventDefault(); activar(botones[seleccion].dataset.op); }
    else if (clave) abrirZona(clave);
    else if (k === "escape") cambiar("titulo");
  } else {
    if (k === "escape") return alTitulo();
    // Dentro de paneles: W/S mueven el foco y E confirma
    const panel = estado === "opciones" ? $("opciones") : estado === "partida" ? $("partida") : $("vista");
    const foco = [...panel.querySelectorAll("button, input")].filter((el) => !el.hidden);
    const i = foco.indexOf(document.activeElement);
    const vertical = k === "arrowup" || k === "arrowdown" || k === "w" || k === "s";
    if (vertical) {
      e.preventDefault();
      const paso = k === "arrowdown" || k === "s" ? 1 : -1;
      foco[(i + paso + foco.length) % foco.length].focus();
      Audio8.mover();
    } else if (k === "e" && document.activeElement.tagName === "BUTTON") {
      e.preventDefault();
      document.activeElement.click();
    }
  }
});

// ---------- Arranque ----------
// ---------- Botones del juego ----------
cargarArte();
Entrada.iniciar();
$("contexto").addEventListener("click", (e) => { e.currentTarget.blur(); Juego.confirmar(); });
$("pareja").addEventListener("click", () => Parejas.abrirMenu());
$("abrir-album").addEventListener("click", () => Album.abrir());
$("cerrar-album").addEventListener("click", () => Album.cerrar());
$("antes").addEventListener("click", () => Album.pasar(-1));
$("despues").addEventListener("click", () => Album.pasar(1));
$("detalle-cerrar").addEventListener("click", () => { $("detalle").hidden = true; });
$("nota-cerrar").addEventListener("click", () => { $("nota").hidden = true; });
$("inicio").addEventListener("click", () => { Juego.salir(); volverAlTitulo(); });
setInterval(() => { if (Juego.activo) Juego.recordarPosicion(); }, 3000);

medir();
aplicarOpciones();
if (reducido) tiempoIntro = 3.5;
else { camara.x = 1040; camara.y = 250; camara.z = 2.3; }
cambiar("intro");
requestAnimationFrame(cuadro);
