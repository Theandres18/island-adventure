// IA del novio: rutina en casa, acompañar de la mano, despedida y regreso caminando
const Novio = {
  estado: "casa",               // casa | acompana | regresando
  pos: { escena: "casa", x: 360, y: 668, dir: "abajo", paso: 0, salto: 0, alfa: 1 },
  camino: [],
  tarea: null,
  reloj: 0,
  saludo: 0,
  dicho: null,                  // burbuja de diálogo { texto, t }

  RUTINA: [
    { escena: "casa", x: 360, y: 668, texto: "📖 Leyendo en el sillón" },
    { escena: "casa", x: 630, y: 420, texto: "🔥 Junto a la chimenea" },
    { escena: "casa", x: 560, y: 600, texto: "🍳 Preparando algo rico" },
    { escena: "isla", x: 1842, y: 372, texto: "🌱 Arreglando el huerto" }
  ],
  SALIDA: { casa: [512, 880], isla: [1818, 316] },

  reiniciar(estado) {
    this.estado = estado === "acompana" ? "acompana" : "casa";
    this.dicho = null;
    this.saludo = 0;
    this.indice = 0;
    this.tarea = this.RUTINA[0];
    this.camino = [];
    this.reloj = 14;
    Object.assign(this.pos, { escena: "casa", x: 360, y: 668, dir: "abajo", paso: 0, salto: 0, alfa: 1 });
  },

  decir(texto, t = 2.6) { this.dicho = { texto, t }; },

  alViajar(escena) {
    if (this.estado === "acompana") { this.pos.escena = escena; this.pegarse(); return; }
    this.dicho = null;
    if (escena === "casa" && this.pos.escena === "casa") this.saludo = 0;
  },

  pegarse() {
    const yo = Juego.yo, el = this.pos;
    // Va a su lado (o un paso atrás al caminar hacia los costados) sin taparla
    const lado = MUNDO[el.escena].altura * .62 * (yo.dir === "der" ? -1 : 1);
    const libre = (x) => Rutas.libre(el.escena, x, yo.y);
    el.x = libre(yo.x + lado) ? yo.x + lado : libre(yo.x - lado) ? yo.x - lado : yo.x;
    el.y = yo.y - 3;
    el.dir = yo.dir;
    el.paso = yo.paso;
    el.salto = yo.salto;
    el.alfa = 1;
  },

  acompanar() {
    this.estado = "acompana";
    this.camino = [];
    this.dicho = null;
    this.pos.escena = Juego.escena;
    this.pegarse();
    Juego.banner("De la mano ❤");
    this.decir("¡Vamos juntos!");
    Efectos.letras(Juego.yo.x, Juego.yo.y - MUNDO[Juego.escena].altura, "♥", "#ff4d6d", 8);
    Audio8.fanfarria();
    Juego.recordarPosicion();
  },

  // Se giran de frente, beso, "¡Te veo en casa!" y regresa
  despedirse() {
    if (this.estado !== "acompana" || Juego.actividad) return;
    $("menu-pareja").hidden = true;
    Juego.meta = null;
    Entrada.soltar();
    const yo = Juego.yo, el = this.pos;
    const h = MUNDO[Juego.escena].altura;
    const centro = yo.x, piso = yo.y;
    const izq = Rutas.libre(Juego.escena, centro - h * .3, piso) ? centro - h * .3 : centro;
    let t = 0, fase = 0, chispa = 0;
    yo.paso = el.paso = yo.salto = el.salto = 0;
    Juego.actividad = {
      ocultaPareja: true,
      fija: true,
      actualizar: (dt) => {
        t += dt;
        if (fase === 0 && t > .7) { fase = 1; Juego.banner("¡Beso!"); Audio8.beso(); }
        if (fase === 1 && (chispa += dt) > .12) { chispa = 0; Efectos.letras(centro, piso - h, "♥", "#ff4d6d"); }
        if (fase === 1 && t > 3) { fase = 2; this.decir("¡Te veo en casa! ❤️", 3); }
        if (t > 4.8) {
          Juego.actividad = null;
          Juego.animo(8);
          this.volver();
        }
      },
      dibujar: () => {
        if (fase === 1) {
          Sprites.sombra(centro, piso, h / 70);
          Sprites.apoyado("beso", centro, piso + 5, h / 100);
          return;
        }
        Sprites.persona({ x: izq, y: piso, dir: "der", paso: 0, salto: 0 }, "ella", h);
        Sprites.persona({ x: izq + h * .62, y: piso, dir: "izq", paso: 0, salto: 0 }, "el", h);
        if (fase === 2) this.burbuja(izq + h * .62, piso - h - 8);
      }
    };
  },

  volver() {
    const el = this.pos;
    this.estado = "regresando";
    el.x += MUNDO[el.escena].altura * .32;
    if (el.escena === "casa") { this.llegarACasa(el.x, el.y); return; }
    const puerta = { cueva: LUGARES.cueva, vecinos: LUGARES.puertaVecinos }[el.escena];
    if (puerta) { el.escena = "isla"; [el.x, el.y] = puerta; }
    if (!Rutas.libre("isla", el.x, el.y)) el.x = Juego.yo.x;
    this.camino = Rutas.buscar("isla", [el.x, el.y], LUGARES.puertaCasa);
    Juego.recordarPosicion();
  },

  llegarACasa(x, y) {
    this.estado = "casa";
    Object.assign(this.pos, { escena: "casa", x, y, alfa: 1, paso: 0, salto: 0 });
    this.irA(this.RUTINA[0]);
    Juego.recordarPosicion();
  },

  irA(tarea) {
    this.tarea = tarea;
    const el = this.pos;
    const cambia = tarea.escena !== el.escena;
    const destino = cambia ? this.SALIDA[el.escena] : [tarea.x, tarea.y];
    this.camino = Rutas.buscar(el.escena, [el.x, el.y], destino);
  },

  // Avanza por el camino; devuelve true al llegar
  andar(dt, vel) {
    const el = this.pos;
    let paso = vel * dt;
    while (this.camino.length && paso > 0) {
      const [x, y] = this.camino[0];
      const dx = x - el.x, dy = y - el.y, d = Math.hypot(dx, dy);
      if (d > .5) el.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "izq" : "der") : (dy < 0 ? "arriba" : "abajo");
      if (d <= paso) { el.x = x; el.y = y; paso -= d; this.camino.shift(); }
      else { el.x += dx / d * paso; el.y += dy / d * paso; paso = 0; }
    }
    el.paso = this.camino.length ? el.paso + dt * .75 : 0;
    return !this.camino.length;
  },

  actualizar(dt, bloqueado) {
    const el = this.pos;
    if (this.dicho && (this.dicho.t -= dt) <= 0) this.dicho = null;
    this.saludo -= dt;

    if (this.estado === "acompana") {
      if (el.escena !== Juego.escena) el.escena = Juego.escena;
      if (!Juego.actividad) {
        this.pegarse();
        if (Math.random() < dt * .9)
          Efectos.crear((el.x + Juego.yo.x) / 2, el.y - MUNDO[el.escena].altura * .45, Math.random() * 8 - 4, -18, 1, "#ff5c7a", 14, { letra: "♥" });
      }
      return;
    }
    if (Juego.actividad) { el.paso = 0; return; }

    if (this.estado === "regresando") {
      if (this.andar(dt, 75)) {
        el.alfa -= dt * .9;
        if (el.alfa <= 0) this.llegarACasa(512, 850);
      }
      return;
    }

    // En casa: si ella se acerca, se detiene y la saluda
    if (Juego.cerca(MUNDO[el.escena].altura * 1.6)) {
      el.paso = 0;
      const dx = Juego.yo.x - el.x, dy = Juego.yo.y - el.y;
      el.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "izq" : "der") : (dy < 0 ? "arriba" : "abajo");
      if (this.saludo <= 0) {
        this.decir("¡Hola, mi amor! ❤️");
        Efectos.letras(el.x, el.y - MUNDO[el.escena].altura, "♥", "#ff4d6d", 5);
        Audio8.nota(784, .12); Audio8.nota(1047, .18, .12);
      }
      this.saludo = 8;
      return;
    }
    if (this.camino.length) { this.andar(dt, el.escena === "casa" ? 90 : 60); return; }
    // Cambio de escena por la puerta
    if (this.tarea.escena !== el.escena) {
      el.escena = this.tarea.escena;
      [el.x, el.y] = this.SALIDA[el.escena];
      this.irA(this.tarea);
      return;
    }
    el.paso = 0;
    if (this.tarea.escena === "isla" && el.escena === Juego.escena && Math.random() < dt * 5)
      Efectos.crear(el.x + Math.random() * 24 - 12, el.y, Math.random() * 40 - 20, -40, .4, "#8a5a34", 4, { gravedad: 160 });
    if ((this.reloj -= dt) <= 0) {
      this.indice = (this.indice + 1) % this.RUTINA.length;
      this.reloj = 16 + Math.random() * 10;
      this.irA(this.RUTINA[this.indice]);
    }
  },

  burbuja(x, y) {
    const texto = this.dicho ? this.dicho.texto : this.estado === "casa" && !this.camino.length ? this.tarea.texto : null;
    if (!texto) return;
    g.font = "700 16px Pixel, monospace";
    const ancho = g.measureText(texto).width + 18;
    const k = this.pos.escena === "casa" ? 1.2 : 1;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.fillStyle = "#2a1610"; g.fillRect(-ancho / 2 - 3, -31, ancho + 6, 30);
    g.fillStyle = "#fff8e6"; g.fillRect(-ancho / 2, -28, ancho, 24);
    g.fillRect(-4, -4, 8, 6);
    g.fillStyle = "#2a1610";
    g.textAlign = "center";
    g.fillText(texto, 0, -11);
    g.textAlign = "left";
    g.restore();
  },

  dibujar() {
    const el = this.pos;
    if (el.escena !== Juego.escena || el.alfa <= 0) return;
    const h = MUNDO[el.escena].altura;
    g.globalAlpha = el.alfa;
    const agachado = this.estado === "casa" && !this.camino.length && el.escena === "isla" && !Juego.cerca();
    Sprites.persona(agachado ? { ...el, salto: -Math.abs(Math.sin(Juego.tiempo * 5)) * 7 } : el, "el", h);
    g.globalAlpha = 1;
    this.burbuja(el.x, el.y - h - 6);
  }
};
