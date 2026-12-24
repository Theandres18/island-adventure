// Casa arrendada de Andylito y Parki: puerta, rutinas, encargos y recompensas
const Vecinos = {
  SALIDA: [561, 778],
  ESPERA: 90000,                       // ms entre un encargo y el siguiente
  npcs: [
    { id: "parki", nombre: "Parki", x: 930, y: 500, icono: "ico_flor", lado: "izq",
      pide: (n) => ({ cosa: "verduras", cantidad: 1 + (n % 2) }),
      premios: ["semilla", "moneda", "regalo"],
      rutina: [
        { x: 930, y: 448, texto: "🐰 Acomodando peluches" },
        { x: 915, y: 650, texto: "🎀 Arreglándose" },
        { x: 645, y: 415, texto: "🍵 Preparando té" },
        { x: 440, y: 700, texto: "🌷 Cuidando sus flores" },
        { x: 560, y: 480, texto: "✨ Qué bonito día" }
      ],
      charlas: ["Me encanta tenerlos de vecinos.", "Andylito dice que no, pero duerme con tres pandas.", "Hoy la casa huele a flores."] },
    { id: "andylito", nombre: "Andylito", x: 260, y: 500, icono: "ico_pez", lado: "der",
      pide: () => ({ cosa: "pez_o_comida", cantidad: 1 }),
      premios: ["moneda", "regalo", "semilla"],
      rutina: [
        { x: 190, y: 682, texto: "✏️ Dibujando pandas" },
        { x: 575, y: 675, texto: "🐟 Planeando la cena" },
        { x: 540, y: 335, texto: "🎵 Poniendo un disco" },
        { x: 720, y: 335, texto: "🔥 Calentándose" },
        { x: 260, y: 460, texto: "🐼 Saludando a sus pandas" }
      ],
      charlas: ["Parki me cambió los cojines otra vez.", "Si pescan algo grande, avisen.", "El arriendo vale la pena por la chimenea."] }
  ],
  retrato: null,                       // carita junto al diálogo { img, nombre, t }

  crear() {
    for (const n of this.npcs) Object.assign(n, {
      dir: "abajo", paso: 0, camino: [], indice: 0, reloj: 3 + Math.random() * 4,
      dicho: null, saludo: 0, brinco: 0, premiado: 0, charla: 0
    });
    const fotos = ["vecinos.jpg", "ico_flor.png", "ico_pez.png", "ico_regalo.png"];
    for (const n of this.npcs) for (const k of ["frente", "lado", "paso", "atras", "saluda", "feliz"]) fotos.push(`npc_${n.id}_${k}.png`);
    for (const f of fotos) {
      const nombre = f.split(".")[0];
      Arte[nombre] = new Image();
      Arte[nombre].src = "assets/juego/" + f;
    }
  },

  mision(n) { return Guardado.datos.misiones[n.id]; },
  descansando(n) { return Date.now() < this.mision(n).libre; },
  opciones(n) {                        // qué se puede entregar ahora mismo
    const pide = n.pide(this.mision(n).hechas), d = Guardado.datos.despensa;
    if (pide.cosa === "verduras") return d.verduras >= pide.cantidad ? ["verduras"] : [];
    return ["peces", "platos"].filter((k) => d[k] >= 1);
  },
  pedido(n) {
    const pide = n.pide(this.mision(n).hechas);
    if (pide.cosa !== "verduras") return "un pez del muelle o algo que hayan cocinado 🐟";
    return pide.cantidad === 1 ? "una cosecha del huerto 🌼" : "dos cosechas del huerto 🌼🌼";
  },

  decir(n, texto, cara = "saluda") {
    n.dicho = { texto, t: 2.8 };
    this.retrato = { img: `npc_${n.id}_${cara}`, nombre: n.nombre, t: 4 };
    Juego.decir(`${n.nombre}: ${texto}`);
  },

  mirar(n) {
    const dx = Juego.yo.x - n.x, dy = Juego.yo.y - n.y;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "izq" : "der") : (dy < 0 ? "arriba" : "abajo");
  },

  etiqueta(n) {
    if (this.mision(n).activa && this.opciones(n).length) return "Entregar a " + n.nombre;
    return "Hablar con " + n.nombre;
  },

  hablar(n) {
    const m = this.mision(n);
    this.mirar(n);
    n.camino = [];
    n.paso = 0;
    n.reloj = 6;
    Audio8.nota(n.id === "parki" ? 1047 : 660, .16);
    if (this.descansando(n)) {
      this.decir(n, n.charlas[n.charla++ % n.charlas.length], "feliz");
      return;
    }
    if (!m.activa) {
      m.activa = true;
      Guardado.guardar();
      this.decir(n, `¿Me traen ${this.pedido(n)}?`);
      Juego.banner("Nuevo encargo de " + n.nombre);
      return;
    }
    const tengo = this.opciones(n);
    if (!tengo.length) { this.decir(n, `Aún espero ${this.pedido(n)}. ¡Sin prisa!`); return; }
    if (tengo.length > 1) { this.elegir(n); return; }
    this.entregar(n, tengo[0]);
  },

  // Si hay pez y comida, la jugadora decide cuál entregar
  elegir(n) {
    const menu = $("menu-pareja");
    menu.replaceChildren(...[["Dar un pez", "peces"], ["Dar comida", "platos"]].map(([texto, cosa]) => {
      const b = document.createElement("button");
      b.textContent = texto;
      b.addEventListener("click", () => { menu.hidden = true; this.entregar(n, cosa); });
      return b;
    }));
    menu.hidden = false;
    menu.querySelector("button").focus({ preventScroll: true });
    Entrada.soltar();
    Juego.meta = null;
  },

  entregar(n, cosa) {
    const d = Guardado.datos, m = this.mision(n);
    const cantidad = n.pide(m.hechas).cantidad;
    if (!m.activa || d.despensa[cosa] < cantidad) return;
    const premio = n.premios[m.hechas % n.premios.length];
    d.despensa[cosa] -= cantidad;
    m.activa = false;
    m.hechas++;
    m.libre = Date.now() + this.ESPERA;
    let texto;
    if (premio === "moneda") { d.monedas += 3; texto = "+3 monedas"; }
    else if (premio === "semilla") { d.semillas++; texto = "+1 semilla especial"; }
    else { d.regalos++; texto = "+1 regalo"; }
    Guardado.guardar();
    n.brinco = 1.4;
    n.premiado = 4;
    this.decir(n, "¡Muchas gracias! Esto es para ustedes.", "feliz");
    Juego.banner(texto);
    Efectos.letras(n.x, n.y - 125, "♥", "#ff4d6d", 8);
    Efectos.brillo(Juego.yo.x, Juego.yo.y - 60);
    Audio8.fanfarria();
    Juego.animo(premio === "regalo" ? 15 : 8);
    window.dispatchEvent(new CustomEvent("mision:completada", { detail: { npc: n.id, pide: cosa, premio, total: m.hechas } }));
  },

  entrar() {
    Guardado.datos.regreso = [Math.round(Juego.yo.x), Math.round(Juego.yo.y)];
    Juego.viajar("vecinos");
    Juego.recuerdo(10);
    Juego.decir("Casa de Andylito y Parki. Acérquense a ellos para hablar.");
  },

  actualizar(dt, escena) {
    if (this.retrato && ((this.retrato.t -= dt) <= 0 || escena !== "vecinos")) this.retrato = null;
    if (escena !== "vecinos") return;
    for (const n of this.npcs) {
      if (n.dicho && (n.dicho.t -= dt) <= 0) n.dicho = null;
      n.saludo -= dt;
      n.brinco = Math.max(0, n.brinco - dt);
      n.premiado = Math.max(0, n.premiado - dt);
      const cerca = Math.hypot(Juego.yo.x - n.x, Juego.yo.y - n.y) < 120;
      if (cerca) {                     // se detiene y la mira
        n.paso = 0;
        this.mirar(n);
        if (n.saludo <= 0 && !n.dicho) n.dicho = { texto: "¡Hola! 👋", t: 1.8 };
        n.saludo = 8;
        continue;
      }
      if (n.camino.length) { this.andar(n, dt, 55); continue; }
      n.paso = 0;
      if ((n.reloj -= dt) > 0) continue;
      n.indice = (n.indice + 1 + Math.floor(Math.random() * (n.rutina.length - 1))) % n.rutina.length;
      const destino = n.rutina[n.indice];
      n.camino = Rutas.buscar("vecinos", [n.x, n.y], [destino.x, destino.y]);
      n.reloj = 7 + Math.random() * 7;
    }
  },

  andar(n, dt, vel) {
    let paso = vel * dt;
    while (n.camino.length && paso > 0) {
      const [x, y] = n.camino[0];
      const dx = x - n.x, dy = y - n.y, d = Math.hypot(dx, dy);
      // solo cambia de lado si el tramo es claro, para que no tiemble en diagonal
      if (d > 1) {
        if (Math.abs(dx) > Math.abs(dy) * 1.2) n.dir = dx < 0 ? "izq" : "der";
        else if (Math.abs(dy) > Math.abs(dx) * 1.2) n.dir = dy < 0 ? "arriba" : "abajo";
      }
      if (d <= paso) { n.x = x; n.y = y; paso -= d; n.camino.shift(); }
      else { n.x += dx / d * paso; n.y += dy / d * paso; paso = 0; }
    }
    n.paso += dt;
  },

  dibujarNpc(n) {
    const cuadro = Math.floor(n.paso * 5) % 2;
    let pose = n.dir === "arriba" ? "atras" : n.dir === "abajo" ? "frente" : n.paso && cuadro ? "paso" : "lado";
    // de perfil se voltea si la hoja lo dibujó hacia el otro lado ("paso" siempre mira a la izquierda)
    const mira = pose === "lado" ? n.lado : "izq";
    const voltear = (pose === "lado" || pose === "paso") && mira !== n.dir;
    const im = Arte[`npc_${n.id}_${pose}`];
    if (!im || !im.width) return;
    const k = .52;                     // misma escala para todas las poses
    const bote = n.paso ? Math.abs(Math.sin(n.paso * 10)) * 5 : Math.sin(Juego.tiempo * 2 + n.x) * 1.2;
    const salto = n.brinco ? Math.abs(Math.sin(n.brinco * 9)) * 18 : 0;
    Sprites.sombra(n.x, n.y, 1.4);
    g.save();
    g.translate(n.x, n.y + 2 - bote - salto);
    if (voltear) g.scale(-1, 1);
    g.drawImage(im, -im.width * k / 2, -im.height * k, im.width * k, im.height * k);
    g.restore();
  },

  burbuja(n) {
    const y = n.y - 132;
    if (n.dicho) {
      this.globo(n.x, y, n.dicho.texto);
      return;
    }
    const icono = n.premiado ? "ico_regalo" : this.descansando(n) ? null : n.icono;
    if (icono) {
      const listo = this.mision(n).activa && this.opciones(n).length;
      const flota = Math.sin(Juego.tiempo * (listo ? 7 : 2.5)) * (listo ? 6 : 3);
      Sprites.apoyado(icono, n.x, y + 6 + flota, .75);
    }
    const tarea = n.rutina[n.indice];
    if (!n.camino.length && Math.hypot(n.x - tarea.x, n.y - tarea.y) < 24) this.globo(n.x, n.y + 34, tarea.texto, 13);
  },

  // Globo de texto; las frases largas se reparten en varios renglones
  globo(x, y, texto, tam = 16) {
    g.font = `700 ${tam}px Pixel, monospace`;
    const renglones = [""];
    for (const palabra of texto.split(" ")) {
      const i = renglones.length - 1;
      if (renglones[i] && (renglones[i] + " " + palabra).length > 24) renglones.push(palabra);
      else renglones[i] += (renglones[i] ? " " : "") + palabra;
    }
    const ancho = Math.max(...renglones.map((l) => g.measureText(l).width)) + 16;
    const alto = renglones.length * (tam + 3) + 6;
    g.fillStyle = "#2a1610"; g.fillRect(x - ancho / 2 - 3, y - alto - 3, ancho + 6, alto + 6);
    g.fillStyle = "#fff8e6"; g.fillRect(x - ancho / 2, y - alto, ancho, alto);
    g.fillStyle = "#2a1610";
    g.textAlign = "center";
    renglones.forEach((l, i) => g.fillText(l, x, y - alto + (i + 1) * (tam + 3)));
    g.textAlign = "left";
  },

  puntos(escena) {
    if (escena === "isla") {
      const [x, y] = LUGARES.puertaVecinos;
      return [{ x, y, r: 55, texto: "Visitar a Andylito y Parki", accion: () => this.entrar() }];
    }
    if (escena !== "vecinos") return [];
    return [{ x: this.SALIDA[0], y: this.SALIDA[1], r: 50, texto: "Salir", accion: () => Juego.salirDeInterior() },
      ...this.npcs.map((n) => ({ x: n.x, y: n.y, r: 85, texto: this.etiqueta(n), accion: () => this.hablar(n) }))];
  },

  suelo(escena) {
    if (escena !== "vecinos") return;
    if (Arte.vecinos.width) g.drawImage(Arte.vecinos, 0, 0, 1152, 864);
    const t = Juego.tiempo;
    g.globalCompositeOperation = "lighter";
    for (const [x, y, r0] of [[715, 265, 90], [408, 434, 70], [99, 702, 70], [912, 262, 55]]) {
      const r = r0 + Math.sin(t * 9 + x) * 4;
      const luz = g.createRadialGradient(x, y, 0, x, y, r);
      luz.addColorStop(0, "rgba(255,170,60,.22)");
      luz.addColorStop(1, "rgba(255,170,60,0)");
      g.fillStyle = luz;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    if (Math.random() < .2) Efectos.crear(715 + Math.random() * 40 - 20, 270, Math.random() * 10 - 5, -30, .7, "#ffb43c", 4);
    if (Math.random() < .015) Efectos.letras(560, 225, "♪", "#5a3418");
  },

  encima(escena) {
    if (escena !== "vecinos") return;
    for (const n of this.npcs) this.burbuja(n);
  },

  // Carita del NPC bajo el cuadro de diálogo
  pantalla() {
    const r = this.retrato;
    if (!r) return;
    const im = Arte[r.img];
    if (!im || !im.width) return;
    const caja = $("dialogo").getBoundingClientRect();
    // en pantallas angostas queda por debajo del aviso central
    const y = Math.max($("dialogo").hidden ? 110 : caja.bottom + 8, W < 700 ? H * .31 + 52 : 0);
    g.fillStyle = "#2a1610"; g.fillRect(10, y, 96, 108);
    g.fillStyle = "#fdf0d2"; g.fillRect(13, y + 3, 90, 102);
    const k = Math.min(84 / im.width, 80 / im.height);
    g.drawImage(im, 58 - im.width * k / 2, y + 7, im.width * k, im.height * k);
    g.fillStyle = "#2a1610";
    g.font = "700 14px Pixel, monospace";
    g.textAlign = "center";
    g.fillText(r.nombre, 58, y + 100);
    g.textAlign = "left";
  }
};
Vecinos.crear();
Juego.registrar({
  puntos: (escena) => Vecinos.puntos(escena),
  actualizar: (dt, escena) => Vecinos.actualizar(dt, escena),
  suelo: (escena) => Vecinos.suelo(escena),
  personas: (escena) => escena === "vecinos" ? Vecinos.npcs.map((n) => ({ y: n.y, pintar: () => Vecinos.dibujarNpc(n) })) : [],
  encima: (escena) => Vecinos.encima(escena),
  pantalla: () => Vecinos.pantalla()
});
