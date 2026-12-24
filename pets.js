// Mascotas que rondan la isla: Lana (gata carey), Terry (chihuahua) y Budo (perro café)
const Mascotas = {
  CELDA: { ancho: 136, alto: 116 },        // cada pose dentro de su hoja (8 columnas x 2 filas)
  CERCA: 62,                               // a esta distancia se puede acariciar
  DURACION: 2.2,                           // segundos que dura la caricia

  FICHAS: {
    lana: {
      nombre: "Lana", escala: .46, velocidad: 32, sonido: "gato", inicio: [1754, 402],
      frases: ["Prrr... ♥", "Miau ♥", "*ronronea*", "Mrrau ♥"],
      poses: { izq: [1, 5], der: [2, 6], abajo: [4], arriba: [3], sentado: [0, 8], echado: [9], dormir: [12], juego: [13, 14], feliz: [15] }
    },
    terry: {
      nombre: "Terry", escala: .4, velocidad: 46, sonido: "chico", inicio: [1150, 650],
      frases: ["¡Guau! ♥", "¡Yip yip! ♥", "*mueve la cola*", "¡Más! ♥"],
      poses: { izq: [1, 5], der: [2, 6], abajo: [4, 0], arriba: [3], sentado: [8, 12], echado: [11], dormir: [11], juego: [13, 10], feliz: [15, 14] }
    },
    budo: {
      nombre: "Budo", escala: .5, velocidad: 40, sonido: "perro", inicio: [1905, 454],
      frases: ["¡Woof! ♥", "¡Guau guau! ♥", "*lengüetazo*", "¡Qué rico! ♥"],
      poses: { izq: [1, 9], der: [2, 10], abajo: [0, 4], arriba: [3, 11], sentado: [8, 4], echado: [6], dormir: [6], juego: [13, 14], feliz: [15, 12] }
    }
  },

  // Sitios por los que les gusta andar: casas, plaza, huertos, senderos y playa
  SITIOS: [
    [1754, 402], [1905, 454], [1818, 470], [2374, 446], [2389, 466], [2250, 470], [1184, 717], [1140, 640], [1393, 657], [1011, 511],
    [900, 620], [760, 700], [640, 560], [348, 487], [520, 400], [1473, 538], [1610, 593], [2198, 760], [2244, 863], [1900, 512],
    [1710, 922], [1181, 841], [1100, 1214], [1350, 1280], [1622, 1262], [1978, 1241], [797, 1016], [430, 1240]
  ],

  lista: [],
  caricia: null,                           // { m, t }

  crear() {
    this.lista = Object.entries(this.FICHAS).map(([id, ficha]) => {
      const imagen = new Image();
      imagen.src = `assets/juego/mascota_${id}.png`;
      return { id, ...ficha, imagen, x: ficha.inicio[0], y: ficha.inicio[1], dir: "abajo", estado: "idle",
        pose: "sentado", camino: [], reloj: 2 + Math.random() * 4, t: 0, dicho: null };
    });
  },

  // Piso libre con un poco de margen, para no quedar pegadas a muros, agua ni bordes
  libre(x, y) {
    return [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].every(([a, b]) => Rutas.libre("isla", x + a, y + b));
  },
  // Que no se planten delante de una puerta ni de otro punto de acción
  estorba(x, y) {
    return ["puertaCasa", "puertaVecinos", "cueva", "muelle", "picnic", "arbol", "fuente"]
      .some((k) => Math.hypot(x - LUGARES[k][0], y - LUGARES[k][1]) < 110);
  },

  pasear(m) {
    const cercanos = this.SITIOS.filter(([x, y]) => { const d = Math.hypot(x - m.x, y - m.y); return d > 80 && d < 620; });
    const opciones = cercanos.length ? cercanos : this.SITIOS;
    for (let intento = 0; intento < 12; intento++) {
      const [sx, sy] = opciones[Math.floor(Math.random() * opciones.length)];
      const x = sx + Math.random() * 140 - 70, y = sy + Math.random() * 100 - 50;
      if (!this.libre(x, y) || this.estorba(x, y)) continue;
      const camino = Rutas.buscar("isla", [m.x, m.y], [x, y]);
      if (!camino.length || camino.length > 160) continue;
      m.camino = camino;
      m.estado = "wander";
      return;
    }
    m.reloj = 2;
  },

  descansar(m) {
    m.estado = "idle";
    m.camino = [];
    const azar = Math.random();
    m.pose = azar < .4 ? "sentado" : azar < .6 ? "echado" : azar < .8 ? "juego" : "dormir";
    m.reloj = m.pose === "dormir" ? 9 + Math.random() * 8 : 4 + Math.random() * 6;
  },

  mirar(m, x, y) {
    const dx = x - m.x, dy = y - m.y;
    m.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "izq" : "der") : (dy < 0 ? "arriba" : "abajo");
  },

  andar(m, dt) {
    let paso = m.velocidad * dt;
    while (m.camino.length && paso > 0) {
      const [x, y] = m.camino[0];
      const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy);
      if (d > 1) {
        if (Math.abs(dx) > Math.abs(dy) * 1.2) m.dir = dx < 0 ? "izq" : "der";
        else if (Math.abs(dy) > Math.abs(dx) * 1.2) m.dir = dy < 0 ? "arriba" : "abajo";
      }
      if (d <= paso) { m.x = x; m.y = y; paso -= d; m.camino.shift(); }
      else { m.x += dx / d * paso; m.y += dy / d * paso; paso = 0; }
    }
  },

  distancia(m) { return Math.hypot(Juego.yo.x - m.x, Juego.yo.y - m.y); },

  acariciar(m) {
    if (this.caricia) return;
    const yo = Juego.yo;
    Juego.meta = null;
    Entrada.soltar();
    this.caricia = { m, t: 0, corazon: 0 };
    m.estado = "happy";
    m.camino = [];
    m.t = 0;
    this.mirar(m, yo.x, yo.y);
    yo.dir = Math.abs(m.x - yo.x) > Math.abs(m.y - yo.y) ? (m.x < yo.x ? "izq" : "der") : (m.y < yo.y ? "arriba" : "abajo");
    yo.paso = 0;
    m.dicho = { texto: m.frases[Math.floor(Math.random() * m.frases.length)], t: this.DURACION };
    Audio8.mascota(m.sonido);
    Efectos.letras(m.x, m.y - 40, "♥", "#ff4d6d", 5);

    const guardada = Guardado.datos.mascotas[m.id];
    guardada.caricias++;
    guardada.ultima = Date.now();
    if (Date.now() > (m.animoListo || 0)) { m.animoListo = Date.now() + 30000; Juego.animo(3); }
    else Guardado.guardar();
    window.dispatchEvent(new CustomEvent("mascota:caricia", { detail: { id: m.id, nombre: m.nombre, total: guardada.caricias } }));
  },

  terminarCaricia() {
    if (!this.caricia) return;
    const m = this.caricia.m;
    this.caricia = null;
    Juego.yo.agachada = false;
    m.estado = "idle";
    m.pose = "sentado";
    m.reloj = 3 + Math.random() * 3;
  },

  actualizar(dt, escena) {
    const c = this.caricia;
    if (c) {
      const yo = Juego.yo;
      c.t += dt;
      yo.agachada = true;
      if ((c.corazon += dt) > .35) { c.corazon = 0; Efectos.letras(c.m.x, c.m.y - 38, "♥", "#ff4d6d"); }
      // termina sola, o antes si ella se mueve, salta o cambia de lugar
      if (c.t > this.DURACION || yo.paso || yo.salto || escena !== "isla" || Juego.actividad || this.distancia(c.m) > this.CERCA * 1.4) this.terminarCaricia();
    }
    for (const m of this.lista) {
      m.t += dt;
      if (m.dicho && (m.dicho.t -= dt) <= 0) m.dicho = null;
      if (m.estado === "happy") continue;
      // si ella está al lado, la esperan y la miran
      if (escena === "isla" && this.distancia(m) < this.CERCA) {
        if (m.estado === "wander") { m.estado = "idle"; m.pose = "sentado"; m.camino = []; m.reloj = 3; }
        m.reloj = Math.max(m.reloj, 1.5);
        if (m.pose !== "sentado") m.pose = "sentado";
        continue;
      }
      if (m.estado === "wander") {
        this.andar(m, dt);
        if (!m.camino.length) this.descansar(m);
      } else if ((m.reloj -= dt) <= 0) this.pasear(m);
    }
  },

  // Qué cuadro de la hoja toca según el estado
  cuadro(m) {
    let pose, ritmo;
    if (m.estado === "happy") { pose = "feliz"; ritmo = 4; }
    else if (m.estado === "wander") { pose = m.dir; ritmo = 6; }
    else { pose = m.pose; ritmo = pose === "juego" ? 1.6 : pose === "sentado" ? 1.2 : 1; }
    const cuadros = m.poses[pose];
    return cuadros[Math.floor(m.t * ritmo) % cuadros.length];
  },

  dibujar(m) {
    if (!m.imagen.width) return;
    const { ancho, alto } = this.CELDA, n = this.cuadro(m), k = m.escala;
    let salto = 0;
    if (m.estado === "happy") salto = Math.abs(Math.sin(m.t * 9)) * 5;
    else if (m.estado === "wander") salto = Math.abs(Math.sin(m.t * 10)) * 2;
    const respira = m.estado === "idle" && m.pose === "dormir" ? Math.sin(m.t * 2) * .03 : 0;
    Sprites.sombra(m.x, m.y, k * 2.2);
    g.drawImage(m.imagen, (n % 8) * ancho, Math.floor(n / 8) * alto, ancho, alto,
      m.x - ancho * k / 2, m.y + 2 - salto - alto * k * (1 + respira), ancho * k, alto * k * (1 + respira));
    if (m.estado === "idle" && m.pose === "dormir" && Math.random() < .012) Efectos.letras(m.x + 12, m.y - 30, "z", "#eaf6ff");
  },

  // Mano que acaricia la cabeza
  mano(m) {
    const x = m.x + (Juego.yo.x < m.x ? -8 : 8) + Math.sin(this.caricia.t * 9) * 7;
    const y = m.y - 95 * m.escala - 3;                 // sobre la coronilla, sin tapar la cara
    g.fillStyle = "#3a1c14"; g.fillRect(x - 7, y - 5, 14, 10);
    g.fillStyle = "#f7c3a0"; g.fillRect(x - 5, y - 3, 10, 6);
    g.fillStyle = "#ee6f95"; g.fillRect(x + (Juego.yo.x < m.x ? -11 : 5), y - 4, 6, 8);
  },

  encima(escena) {
    if (escena !== "isla") return;
    if (this.caricia) this.mano(this.caricia.m);
    for (const m of this.lista) {
      const y = m.y - 116 * m.escala - 6;
      if (m.dicho) Vecinos.globo(m.x, y - 24, m.dicho.texto, 13);
      else if (this.distancia(m) < this.CERCA * 1.8) Vecinos.globo(m.x, y, m.nombre, 12);
    }
  },

  puntos(escena) {
    if (escena !== "isla" || this.caricia) return [];
    return this.lista.map((m) => ({ x: m.x, y: m.y, r: this.CERCA, texto: "Acariciar a " + m.nombre, accion: () => this.acariciar(m) }));
  },

  // Clic o toque sobre una mascota que está cerca
  toque(x, y) {
    if (Juego.escena !== "isla") return false;
    const m = this.lista.find((p) => Math.abs(x - p.x) < 34 && y > p.y - 56 && y < p.y + 14);
    if (!m || this.distancia(m) > this.CERCA * 1.7) return false;
    this.acariciar(m);
    return true;
  }
};
Mascotas.crear();
Juego.registrar({
  puntos: (escena) => Mascotas.puntos(escena),
  actualizar: (dt, escena) => Mascotas.actualizar(dt, escena),
  personas: (escena) => escena === "isla" ? Mascotas.lista.map((m) => ({ y: m.y, pintar: () => Mascotas.dibujar(m) })) : [],
  encima: (escena) => Mascotas.encima(escena),
  toque: (x, y) => Mascotas.toque(x, y)
});
