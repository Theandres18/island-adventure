// Núcleo: escenas, movimiento de la jugadora, cámara suave, puntos de acción y HUD
const Juego = {
  activo: false,
  escena: "isla",
  sistemas: [],
  yo: { x: 1818, y: 342, dir: "arriba", paso: 0, salto: 0, vel: 0 },
  camara: { x: 0, y: 0, z: 1, cx: 0, cy: 0, saltar: true },
  meta: null,
  actividad: null,      // minijuego o animación que bloquea el movimiento
  tiempo: 0,
  fundido: 0,
  punto: null,
  cola: { texto: "", n: 0, quieto: 0 },

  // Cada sistema: { puntos(escena), suelo(escena), personas(escena), toque(x, y), encima(escena), pantalla(), actualizar(dt, escena) }
  registrar(sistema) { this.sistemas.push(sistema); },

  get el() { return Novio.pos; },
  get deLaMano() { return Novio.estado === "acompana"; },

  entrar(partida, nueva) {
    Guardado.cargar(partida);
    Guardado.guardar();
    this.activo = true;
    this.actividad = null;
    $("hud").hidden = false;
    const pos = !nueva && Guardado.datos.posicion;
    Novio.reiniciar(Guardado.datos.novio);
    this.viajar(pos ? pos.escena : "isla", pos ? [pos.x, pos.y] : null);
    this.hud();
    Guardado.recuerdo(0);
    this.decir(nueva
      ? "Él está en casa. Entra por la puerta roja que tienes al frente (botón E) y pídele que te acompañe."
      : "¡Qué bueno verte otra vez! Todo está como lo dejaron.");
  },

  salir() {
    this.recordarPosicion();
    this.cerrarTodo();
    this.activo = false;
    Entrada.soltar();
    $("hud").hidden = true;
  },

  recordarPosicion() {
    Guardado.datos.posicion = { escena: this.escena, x: Math.round(this.yo.x), y: Math.round(this.yo.y) };
    Guardado.datos.novio = this.deLaMano ? "acompana" : "casa";
    Guardado.guardar();
  },

  viajar(escena, pos) {
    this.escena = escena;
    const [x, y] = pos || MUNDO[escena].inicio;
    Object.assign(this.yo, { x, y, salto: 0, vel: 0, paso: 0, dir: "abajo", agachada: false });
    this.meta = null;
    this.punto = null;          // el botón de la escena anterior ya no vale
    this.fundido = 1;
    this.camara.saltar = true;
    Efectos.limpiar();
    Novio.alViajar(escena);
    this.recordarPosicion();
  },

  choca(x, y) { return !Rutas.libre(this.escena, x, y); },

  mover(p, dx, dy, dt, vel) {
    if (!dx && !dy) { p.paso = 0; return; }
    const l = Math.hypot(dx, dy);
    dx /= l; dy /= l;
    p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "izq" : "der") : (dy < 0 ? "arriba" : "abajo");
    const nx = p.x + dx * vel * dt, ny = p.y + dy * vel * dt;
    let movio = false;
    if (dx && !this.choca(nx, p.y)) { p.x = nx; movio = true; }
    if (dy && !this.choca(p.x, ny)) { p.y = ny; movio = true; }
    // Si va recto contra un borde, se desliza por el hueco más cercano
    if (!movio) {
      for (const lado of [10, -10, 18, -18]) {
        const ex = Math.abs(dx) > Math.abs(dy) ? 0 : lado, ey = ex ? 0 : lado;
        if (!this.choca(nx + ex, ny + ey)) {
          const sx = p.x + Math.sign(ex) * vel * dt, sy = p.y + Math.sign(ey) * vel * dt;
          if (!this.choca(sx, sy)) { p.x = sx; p.y = sy; }
          break;
        }
      }
    }
    p.paso += dt;
  },

  distanciaNovio() {
    const el = Novio.pos;
    if (el.escena !== this.escena || el.alfa < .6) return Infinity;
    return Math.hypot(this.yo.x - el.x, this.yo.y - el.y);
  },
  cerca(d) { return this.distanciaNovio() < (d || MUNDO[this.escena].altura * 1.3); },

  saltar() {
    if (this.yo.salto > 0) return;
    this.yo.vel = 260;
    Efectos.polvo(this.yo.x, this.yo.y);
    Audio8.nota(700, .2);
  },

  // Qué hace E: el lugar más cercano o hablar con él
  accionDisponible() {
    const dNovio = this.cerca() ? this.distanciaNovio() : Infinity;
    if (this.punto && (this.deLaMano || this.punto.d <= dNovio)) return { texto: this.punto.texto, hacer: this.punto.accion };
    if (dNovio < Infinity) return { texto: this.deLaMano ? "Nosotros" : "Hablar con él", hacer: () => Parejas.abrirMenu() };
    return null;
  },

  confirmar() {
    if (this.actividad) { if (this.actividad.confirmar) this.actividad.confirmar(); return; }
    if (!$("nota").hidden) { this.cerrar(); return; }
    const a = this.accionDisponible();
    if (a) { Audio8.elegir(); a.hacer(); }
    else this.saltar();
  },

  cerrar() {
    if (Album.abierto) { Album.cerrar(); return; }
    if (!$("menu-pareja").hidden || !$("nota").hidden) { $("menu-pareja").hidden = $("nota").hidden = true; return; }
    if (this.actividad) { if (this.actividad.fija) return; if (this.actividad.cancelar) this.actividad.cancelar(); this.actividad = null; return; }
    if (this.escena !== "isla") { this.salirDeInterior(); return; }
    this.salir();
    volverAlTitulo();
  },

  cerrarTodo() {
    this.actividad = null;
    $("menu-pareja").hidden = $("nota").hidden = true;
    Album.cerrar();
  },

  salirDeInterior() {
    const puerta = { casa: LUGARES.puertaCasa, cueva: LUGARES.cueva, vecinos: LUGARES.puertaVecinos }[this.escena];
    // En casa de los vecinos se vuelve justo al punto desde donde se entró
    const regreso = this.escena === "vecinos" && Guardado.datos.regreso;
    this.viajar("isla", regreso && Rutas.libre("isla", ...regreso) ? regreso : [puerta[0], puerta[1] + 22]);
  },

  decir(texto) {
    this.cola = { texto, n: 0, quieto: 0 };
    $("dialogo").hidden = false;
    $("dialogo-texto").textContent = "";
  },

  banner(texto) {
    const b = $("banner");
    b.textContent = texto;
    b.hidden = false;
    clearTimeout(this.relojBanner);
    this.relojBanner = setTimeout(() => { b.hidden = true; }, 2200);
  },

  recuerdo(i) {
    if (Guardado.recuerdo(i)) this.banner("📖 Recuerdo: " + RECUERDOS[i].titulo);
  },

  animo(n) {
    Guardado.datos.animo = Math.min(100, Guardado.datos.animo + n);
    Guardado.guardar();
    this.hud();
  },

  premio(id, x, y) {
    if (!Guardado.recoger(id)) return;
    const total = Guardado.datos.collectedIds.length;
    this.banner(`+1 ${NOMBRES[id]} (${total}/10)`);
    Efectos.brillo(x, y);
    Audio8.fanfarria();
    this.animo(5);
    if (total === 10) { this.recuerdo(5); this.decir("¡Reunieron los 10 tesoros! Vayan a la casa a verlos en los pedestales."); }
  },

  hud() {
    const d = Guardado.datos;
    const llenos = Math.round(d.animo / 20);
    $("animo").textContent = "♥".repeat(llenos) + "♡".repeat(5 - llenos);
    const extras = [["🍲", d.despensa.platos], ["🪙", d.monedas], ["🌱", d.semillas], ["🎁", d.regalos]]
      .filter(([, n]) => n > 0).map(([icono, n]) => `${icono} ${n}`);
    const lineas = [`🌼 ${d.despensa.verduras}  🐟 ${d.despensa.peces}`];
    while (extras.length) lineas.push(extras.splice(0, 2).join("  "));
    $("despensa").textContent = lineas.join("\n");
    $("inventario").replaceChildren(...ORDEN.map((id) => {
      const casilla = document.createElement("i");
      casilla.title = NOMBRES[id];
      if (d.collectedIds.includes(id)) {
        const im = new Image();
        im.src = "assets/juego/" + id + ".png";
        im.alt = NOMBRES[id];
        casilla.append(im);
      }
      return casilla;
    }));
  },

  actualizar(dt) {
    this.tiempo += dt;
    const yo = this.yo;
    const bloqueado = this.actividad || Album.abierto || !$("nota").hidden;
    let { x: dx, y: dy } = Entrada.direccion();
    if (!dx && !dy && this.meta) {
      dx = this.meta.x - yo.x;
      dy = this.meta.y - yo.y;
      if (Math.hypot(dx, dy) < 8) { this.meta = null; dx = dy = 0; }
    }
    if (bloqueado) dx = dy = 0;
    if (dx || dy) $("menu-pareja").hidden = true;
    this.mover(yo, dx, dy, dt, this.escena === "isla" ? 180 : 190);
    if (yo.paso && Math.random() < dt * 9)
      Efectos.crear(yo.x - 8 + Math.random() * 16, yo.y - 3, Math.random() * 20 - 10, -12, .4, "#e8d3ac", 4);

    // Salto
    if (yo.salto || yo.vel) {
      yo.salto += yo.vel * dt;
      yo.vel -= 900 * dt;
      if (yo.salto <= 0) { yo.salto = yo.vel = 0; Efectos.polvo(yo.x, yo.y); }
    }

    Novio.actualizar(dt, !!bloqueado);
    for (const s of this.sistemas) if (s.actualizar) s.actualizar(dt, this.escena);
    if (this.actividad && this.actividad.actualizar) this.actividad.actualizar(dt);

    // Punto de acción más cercano
    this.punto = null;
    let mejor = Infinity;
    for (const s of this.sistemas) {
      for (const p of s.puntos ? s.puntos(this.escena) : []) {
        const d = Math.hypot(yo.x - p.x, yo.y - p.y);
        if (d < p.r && d < mejor) { mejor = d; this.punto = { ...p, d }; }
      }
    }
    const a = this.accionDisponible();
    const boton = $("contexto");
    const etiqueta = this.actividad ? (this.actividad.etiqueta || "") : a ? a.texto : "";
    boton.hidden = !etiqueta || Album.abierto;
    if (etiqueta && boton.dataset.texto !== etiqueta) { boton.dataset.texto = etiqueta; boton.textContent = "E  " + etiqueta; }
    $("pareja").hidden = !!this.actividad || !this.cerca();

    // Texto que se escribe solo
    const c = this.cola;
    if (c.n < c.texto.length) {
      const antes = Math.floor(c.n);
      c.n = Math.min(c.texto.length, c.n + dt * 34);
      if (Math.floor(c.n) !== antes) {
        $("dialogo-texto").textContent = c.texto.slice(0, Math.floor(c.n));
        if (Math.floor(c.n) % 3 === 0) Audio8.nota(400 + Math.random() * 130, .03);
      }
    } else if ((c.quieto += dt) > 5) $("dialogo").hidden = true;
  },

  encuadrar(dt) {
    const m = MUNDO[this.escena], c = this.camara;
    const base = Math.min(W, H) / (this.escena === "casa" || this.escena === "vecinos" ? 800 : 600);
    const z = Math.max(Math.min(1.35, Math.max(.65, base)), Math.min(W / m.ancho, H / m.alto), this.escena === "isla" ? Math.max(W / m.ancho, H / m.alto) : 0);
    const eje = (pos, vista, total) => vista >= total ? (total - vista) / 2 : Math.max(0, Math.min(total - vista, pos - vista / 2));
    const tx = this.yo.x, ty = this.yo.y - m.altura * .5;
    const k = c.saltar ? 1 : 1 - Math.exp(-dt * 6);
    c.saltar = false;
    c.cx += (tx - c.cx) * k;
    c.cy += (ty - c.cy) * k;
    c.z = z;
    c.x = eje(c.cx, W / z, m.ancho);
    c.y = eje(c.cy, H / z, m.alto);
  },

  cuadro(dt) {
    this.actualizar(dt);
    if (!this.activo) return;
    this.encuadrar(dt);
    const c = this.camara, m = MUNDO[this.escena];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = this.escena === "isla" ? "#2f86a8" : "#1d1210";
    g.fillRect(0, 0, lienzo.width, lienzo.height);
    g.setTransform(c.z * ppp, 0, 0, c.z * ppp, -Math.round(c.x * c.z * ppp), -Math.round(c.y * c.z * ppp));
    g.imageSmoothingEnabled = false;
    if (this.escena === "isla" && Arte.mapa.width) g.drawImage(Arte.mapa, 0, 0, m.ancho, m.alto);
    for (const s of this.sistemas) if (s.suelo) s.suelo(this.escena);

    const oculta = this.actividad && this.actividad.ocultaPareja;
    this.dibujarPersonas(oculta);
    if (this.actividad && this.actividad.dibujar) this.actividad.dibujar();
    else if (oculta) Novio.dibujar();
    for (const s of this.sistemas) if (s.encima) s.encima(this.escena);
    Efectos.dibujar(dt);

    // Interfaz en coordenadas de pantalla y fundido
    g.setTransform(ppp, 0, 0, ppp, 0, 0);
    for (const s of this.sistemas) if (s.pantalla) s.pantalla();
    if (this.actividad && this.actividad.pantalla) this.actividad.pantalla();
    if (this.fundido > 0) {
      g.fillStyle = `rgba(10,8,20,${this.fundido})`;
      g.fillRect(0, 0, W, H);
      this.fundido = Math.max(0, this.fundido - dt * 2);
    }
  },

  // La pareja y los demás personajes se ordenan por profundidad
  dibujarPersonas(sinPareja) {
    const m = MUNDO[this.escena], yo = this.yo, el = Novio.pos;
    const lista = [];
    for (const s of this.sistemas) if (s.personas) lista.push(...s.personas(this.escena));
    if (!sinPareja) {
      if (this.deLaMano && !yo.paso && !yo.salto && !yo.agachada) {
        lista.push({ y: yo.y, pintar: () => Sprites.apoyado("mano", yo.x + (el.x - yo.x) / 2, yo.y + 5, m.altura / 100) });
      } else {
        lista.push({ y: yo.y, pintar: () => Sprites.persona(yo, "ella", m.altura) });
        if (el.escena === this.escena) lista.push({ y: el.y, pintar: () => Novio.dibujar() });
      }
    }
    lista.sort((a, b) => a.y - b.y).forEach((o) => o.pintar());
  },

  // Toque o clic sobre el mapa
  toque(px, py) {
    if (this.actividad) { if (this.actividad.confirmar) this.actividad.confirmar(); return; }
    const x = this.camara.x + px / this.camara.z, y = this.camara.y + py / this.camara.z;
    const h = MUNDO[this.escena].altura;
    const sobre = (p) => Math.abs(x - p.x) < h * .4 && y > p.y - h && y < p.y + 12;
    $("menu-pareja").hidden = true;
    $("nota").hidden = true;
    if (Novio.pos.escena === this.escena && sobre(Novio.pos) && this.cerca(h * 1.8)) { Parejas.abrirMenu(); return; }
    for (const s of this.sistemas) if (s.toque && s.toque(x, y)) return;
    if (sobre(this.yo)) { this.saltar(); return; }
    this.meta = { x, y };
    Efectos.crear(x - 3, y - 3, 0, -12, .4, "#fff", 7);
  }
};
