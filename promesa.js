// Árbol de la Promesa: preguntar, cinemática del tronco tallado y promesa guardada
const Promesa = {
  TEXTO: "Prometo elegirte todos los días, en esta isla y fuera de ella.",   // cámbialo por tus palabras
  DURACION: 18,                        // la escena se cierra sola si nadie la cierra
  ENTRADA: 4,                          // segundo en el que las dos luces se juntan
  // contorno del corazón tallado, en píxeles de la imagen (864x1152); el 14 es la punta de abajo
  CORAZON: [[437,470],[415,435],[385,405],[345,385],[290,378],[235,392],[190,425],[162,465],[150,520],[155,575],[180,640],[225,700],[285,765],[360,830],[437,890],[505,840],[585,775],[650,705],[695,640],[718,575],[722,520],[708,465],[678,422],[635,392],[585,380],[530,385],[490,405],[460,435]],
  // flores que brotan en la copa del árbol del mapa cuando ya hay promesa
  FLORES: [[1976,128],[1993,121],[2036,120],[2052,129],[1964,143],[1985,141],[2006,137],[2025,139],[2044,144],[2062,146],[1971,160],[1998,157],[2017,162],[2038,160],[2056,167],[1983,175],[2007,179],[2029,178],[2047,181],[1996,193],[2019,197],[2035,194],[2012,208]],
  RADIO: 130,                          // un beso dado a esta distancia del árbol también cuenta
  foto: new Image(),
  panel: null,
  actividadPanel: null,

  firmada() { return !!Guardado.datos.promiseSigned; },
  distancia(x, y) { return Math.hypot(x - LUGARES.arbol[0], y - LUGARES.arbol[1]); },

  crearPanel() {
    this.foto.src = "assets/juego/arbol_promesa.jpg";
    const p = document.createElement("div");
    p.id = "promesa";
    p.className = "panel";
    p.hidden = true;
    p.innerHTML = '<h2></h2><img alt="Nombres tallados en el árbol" hidden><p class="voto"></p><p class="fecha"></p>' +
      '<div><button class="si"></button><button class="ver">Revivir ♥</button><button class="no">Ahora no (Esc)</button></div>';
    p.querySelector(".si").addEventListener("click", () => { if (this.actividadPanel) this.actividadPanel.confirmar(); });
    p.querySelector(".no").addEventListener("click", () => this.cerrarPanel());
    p.querySelector(".ver").addEventListener("click", () => { this.cerrarPanel(); this.cinematica(false, true); });
    document.getElementById("hud").append(p);   // $ aún no existe al cargar
    this.panel = p;
  },

  // E junto al árbol
  interactuar() {
    if (this.firmada()) { this.mostrar(true); return; }
    if (!Parejas.conEl()) return;
    this.mostrar(false);
  },

  // Sin firmar: pregunta. Firmada: muestra la promesa guardada
  mostrar(firmada) {
    const p = this.panel, guardada = Guardado.datos.promesa;
    p.querySelector("h2").textContent = firmada ? "Nuestra promesa" : "Árbol de la Promesa";
    p.querySelector("img").src = this.foto.src;
    p.querySelector("img").hidden = !firmada;
    p.querySelector(".voto").textContent = `“${firmada && guardada ? guardada.texto : this.TEXTO}”`;
    p.querySelector(".fecha").textContent = firmada && guardada
      ? "Tallada el " + new Date(guardada.fecha).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) : "";
    p.querySelector(".si").textContent = firmada ? "Cerrar (E)" : "Prometo (E)";
    p.querySelector(".no").hidden = firmada;
    p.querySelector(".ver").hidden = !firmada;
    p.hidden = false;
    Juego.meta = null;
    Entrada.soltar();
    this.actividadPanel = {
      etiqueta: firmada ? "Cerrar" : "Prometer",
      confirmar: () => {
        this.cerrarPanel();
        if (!firmada) Parejas.hacer("beso", () => this.firmar());
      },
      cancelar: () => this.cerrarPanel()
    };
    Juego.actividad = this.actividadPanel;
    p.querySelector(".si").focus({ preventScroll: true });
  },

  cerrarPanel() {
    this.panel.hidden = true;
    if (Juego.actividad === this.actividadPanel) Juego.actividad = null;
    this.actividadPanel = null;
  },

  // Guarda la promesa y lanza la cinemática (una sola vez)
  firmar() {
    if (this.firmada()) return;
    Guardado.datos.promiseSigned = true;
    Guardado.datos.promesa = { texto: this.TEXTO, fecha: Date.now() };
    const nuevo = Guardado.recuerdo(9);
    Guardado.guardar();
    this.cinematica(nuevo);
  },

  // revivir: se vuelve a ver desde el panel, sin premios de nuevo
  cinematica(nuevoRecuerdo, revivir) {
    let t = 0, salida = -1, reloj = 0, campana = 0, unidas = false;
    const particulas = [];
    const fin = () => {
      $("hud").classList.remove("cine");
      Juego.actividad = null;
      if (revivir) return;
      if (nuevoRecuerdo) Juego.banner("📖 Recuerdo: " + RECUERDOS[9].titulo);
      Juego.animo(15);
      Juego.decir("Nuestro árbol floreció. Vuelve cuando quieras leer la promesa.");
    };
    $("hud").classList.add("cine");
    Entrada.soltar();
    Juego.meta = null;
    Audio8.fanfarria();
    if (!revivir) Audio8.beso();

    Juego.actividad = {
      cine: true,
      etiqueta: "Continuar",
      actualizar: (dt) => {
        t += dt;
        if (salida < 0 && t > this.DURACION) salida = 0;
        if (salida >= 0 && (salida += dt) > .6) { fin(); return; }
        // campanitas mientras las dos luces dibujan el corazón
        if (t > 1.8 && t < this.ENTRADA && (campana += dt) > .22) { campana = 0; Audio8.nota(520 + (t - 1.8) * 330, .16); }
        if (!unidas && t >= this.ENTRADA) {
          unidas = true;
          Audio8.beso();
          for (let i = 0; i < 34; i++) {
            const a = Math.random() * Math.PI * 2, f = 70 + Math.random() * 210;
            particulas.push({ tipo: "estallido", x: 0, y: 0, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 60, tam: 2 + (i % 3), t: 0, vida: 1.8 });
          }
        }
        if ((reloj += dt) > .12) {
          reloj = 0;
          particulas.push({ tipo: "hoja", x: Math.random() * W, y: -20, vx: -12 + Math.random() * 24, vy: 30 + Math.random() * 45, tam: 2 + (Math.random() < .5), t: Math.random() * 6, vida: 40, color: ["#7fbf4a", "#4f9a3c", "#ff9ec0", "#ffc2d6"][Math.floor(Math.random() * 4)] });
          particulas.push({ tipo: "brillo", x: Math.random() * W, y: Math.random() * H * .75, vx: 0, vy: -8, tam: 3 + Math.random() * 6, t: 0, vida: 1.2 });
          if (unidas) particulas.push({ tipo: "corazon", x: Math.random() * W, y: H + 20, vx: 0, vy: -(45 + Math.random() * 70), tam: 2 + Math.floor(Math.random() * 3), t: 0, vida: 30 });
        }
        for (const q of particulas) {
          q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.tipo === "estallido") { q.vx *= .97; q.vy = q.vy * .97 + 90 * dt; }
        }
        for (let i = particulas.length - 1; i >= 0; i--) {
          const q = particulas[i];
          if (q.t > q.vida || q.y > H + 30 || (q.tipo === "corazon" && q.y < -30)) particulas.splice(i, 1);
        }
      },
      // la primera pulsación salta al final de la escena; la siguiente la cierra
      confirmar: () => {
        if (t < 1) return;
        if (t < this.ENTRADA + 3) t = this.ENTRADA + 3;
        else if (salida < 0) salida = 0;
      },
      cancelar: fin,
      pantalla: () => this.pintar(t, salida, particulas)
    };
  },

  corazon(x, y, u, color) {
    g.fillStyle = color;
    ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((fila, j) => {
      for (let i = 0; i < 7; i++) if (fila[i] === "1") g.fillRect(Math.round(x + (i - 3.5) * u), Math.round(y + (j - 3) * u), u, u);
    });
  },

  renglones(texto, ancho) {
    const lista = [""];
    for (const palabra of texto.split(" ")) {
      const i = lista.length - 1, junto = lista[i] ? lista[i] + " " + palabra : palabra;
      if (lista[i] && g.measureText(junto).width > ancho) lista.push(palabra);
      else lista[i] = junto;
    }
    return lista;
  },

  // punto a una fracción k del recorrido de una línea
  enLinea(puntos, k) {
    const largos = puntos.slice(1).map((p, i) => Math.hypot(p[0] - puntos[i][0], p[1] - puntos[i][1]));
    let d = Math.max(0, Math.min(1, k)) * largos.reduce((a, b) => a + b, 0), i = 0;
    while (i < largos.length - 1 && d > largos[i]) d -= largos[i++];
    const f = largos[i] ? d / largos[i] : 0;
    return [puntos[i][0] + (puntos[i + 1][0] - puntos[i][0]) * f, puntos[i][1] + (puntos[i + 1][1] - puntos[i][1]) * f];
  },

  pintar(t, salida, particulas) {
    const suave = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
    const alfa = salida < 0 ? Math.min(1, t / .8) : Math.max(0, 1 - salida / .6);
    const bajo = H < 520;                                    // pantalla acostada de celular
    const fLetra = bajo ? 13 : 16, salto = fLetra + 6;
    g.save();
    g.imageSmoothingEnabled = false;
    g.globalAlpha = salida < 0 ? Math.min(1, t / .5) : alfa;
    g.fillStyle = "#140a10";
    g.fillRect(0, 0, W, H);
    g.globalAlpha = alfa;

    // medidas del cartel de la promesa
    g.font = `700 ${fLetra}px Pixel, monospace`;
    const anchoCartel = Math.min(W - 20, 540);
    const lineas = this.renglones(Guardado.datos.promesa.texto, anchoCartel - 36);
    const altoCartel = (bajo ? 62 : 82) + lineas.length * salto;
    const libre = H - altoCartel - 16;

    // cámara: primero el árbol entero, luego se acerca al corazón
    const im = this.foto;
    const k = suave((t - .5) / 2.6);
    const s0 = Math.min(W / 864, H / 1152), s1 = Math.min(W * .94 / 570, libre * .94 / 540);
    const s = s0 + (s1 - s0) * k + Math.max(0, t - 3.2) * .0012 * s1;
    const ix = 432 + 5 * k, iy = 576 + 59 * k;              // punto de la imagen que se mira
    const px = W / 2, py = H / 2 + (libre * .52 - H / 2) * k; // dónde queda en la pantalla
    const aPantalla = (p) => [px + (p[0] - ix) * s, py + (p[1] - iy) * s];
    if (im.width) {
      // bosque de fondo, oscurecido, para que no queden franjas vacías
      const sf = Math.max(W / 864, H / 1152) * 1.15;
      g.drawImage(im, (W - 864 * sf) / 2, (H - 1152 * sf) / 2, 864 * sf, 1152 * sf);
      g.fillStyle = "rgba(20,10,16,.86)";
      g.fillRect(0, 0, W, H);
      const [x, y] = aPantalla([0, 0]), ancho = 864 * s, alto = 1152 * s;
      g.drawImage(im, x, y, ancho, alto);
      // bordes difuminados contra el fondo
      const borde = (x0, y0, x1, y1, rx, ry, rw, rh) => {
        const d = g.createLinearGradient(x0, y0, x1, y1);
        d.addColorStop(0, "rgba(20,10,16,.86)");
        d.addColorStop(1, "rgba(20,10,16,0)");
        g.fillStyle = d;
        g.fillRect(rx, ry, rw, rh);
      };
      const m = ancho * .15;
      borde(x, 0, x + m, 0, x - 1, y, m + 1, alto);
      borde(x + ancho, 0, x + ancho - m, 0, x + ancho - m, y, m + 1, alto);
      borde(0, y, 0, y + m, x, y - 1, ancho, m + 1);
      borde(0, y + alto, 0, y + alto - m, x, y + alto - m, ancho, m + 1);
    }

    const contorno = this.CORAZON.map(aPantalla);
    const camino = () => { g.beginPath(); contorno.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const [hx, hy] = aPantalla([437, 620]);

    // resplandor que late sobre los nombres
    const r = 420 * s;
    const luz = g.createRadialGradient(hx, hy, 0, hx, hy, r);
    luz.addColorStop(0, `rgba(255,214,140,${(.13 + Math.sin(t * 3) * .06) * k})`);
    luz.addColorStop(1, "rgba(255,214,140,0)");
    g.globalCompositeOperation = "lighter";
    g.fillStyle = luz;
    g.fillRect(hx - r, hy - r, r * 2, r * 2);

    // un destello recorre la madera tallada
    if (t > this.ENTRADA && (t - this.ENTRADA) % 3.2 < 1.1) {
      const paso = ((t - this.ENTRADA) % 3.2) / 1.1, x = hx - 420 * s + paso * 840 * s;
      g.save();
      camino();
      g.clip();
      const raya = g.createLinearGradient(x - 90 * s, hy - 40 * s, x + 90 * s, hy + 40 * s);
      raya.addColorStop(0, "rgba(255,255,235,0)");
      raya.addColorStop(.5, "rgba(255,255,235,.4)");
      raya.addColorStop(1, "rgba(255,255,235,0)");
      g.fillStyle = raya;
      g.fillRect(hx - 400 * s, hy - 320 * s, 800 * s, 640 * s);
      g.restore();
      g.globalCompositeOperation = "lighter";
    }

    // dos luces (rosa ella, azul él) salen de arriba y se juntan abajo
    const trazo = suave((t - 1.8) / (this.ENTRADA - 1.8)), lado = Math.max(3, Math.round(9 * s));
    const mitades = [this.CORAZON.slice(0, 15), [this.CORAZON[0], ...this.CORAZON.slice(14).reverse()]];
    if (trazo > 0) {
      const juntas = t >= this.ENTRADA;
      mitades.forEach((mitad, n) => {
        const color = juntas ? "255,214,110" : n ? "120,200,255" : "255,120,170";
        for (let i = 0; i <= 110 * trazo; i++) {
          const [x, y] = aPantalla(this.enLinea(mitad, i / 110));
          g.fillStyle = `rgba(${color},${juntas ? .45 + Math.sin(t * 4 - i * .17) * .3 : .75})`;
          g.fillRect(Math.round(x - lado / 2), Math.round(y - lado / 2), lado, lado);
        }
        if (juntas) return;
        const [x, y] = aPantalla(this.enLinea(mitad, trazo));
        g.fillStyle = `rgba(${color},.35)`;
        g.fillRect(x - lado * 2, y - lado * 2, lado * 4, lado * 4);
        g.fillStyle = "#fff";
        g.fillRect(x - lado / 2, y - lado / 2, lado, lado);
      });
    }
    g.globalCompositeOperation = "source-over";

    for (const q of particulas) {
      if (q.tipo === "corazon") {
        this.corazon(q.x + Math.sin(q.t * 2 + q.tam) * 18, q.y, q.tam, q.tam % 2 ? "#ff8fb0" : "#e8415f");
      } else if (q.tipo === "estallido") {
        g.globalAlpha = alfa * Math.max(0, 1 - q.t / q.vida);
        this.corazon(hx + q.x, hy + q.y, q.tam, q.tam % 2 ? "#ffd98a" : "#ff7aa8");
        g.globalAlpha = alfa;
      } else if (q.tipo === "hoja") {
        const x = Math.round(q.x + Math.sin(q.t * 2) * 14), y = Math.round(q.y), u = q.tam, gira = Math.sin(q.t * 4) > 0;
        g.fillStyle = q.color;
        g.fillRect(x, y, u * 2, u);
        g.fillRect(x + (gira ? u : -u), y + u, u * 2, u);
      } else {
        const d = Math.sin((q.t / q.vida) * Math.PI) * q.tam;
        g.fillStyle = "#fff6c4";
        g.fillRect(q.x - d, q.y - 1, d * 2, 2);
        g.fillRect(q.x - 1, q.y - d, 2, d * 2);
      }
    }

    // destello blanco cuando las luces se juntan
    const flash = t - this.ENTRADA;
    if (flash >= 0 && flash < .5) {
      g.fillStyle = `rgba(255,244,214,${.7 * (1 - flash / .5)})`;
      g.fillRect(0, 0, W, H);
    }

    // cartel de pergamino: la promesa se escribe sola
    const sube = suave((t - this.ENTRADA - .2) / .6);
    if (sube > 0) {
      const x = Math.round((W - anchoCartel) / 2), y = Math.round(H - 8 - altoCartel * sube);
      g.fillStyle = "#2b1710";
      g.fillRect(x, y, anchoCartel, altoCartel);
      g.fillStyle = "#c9873f";
      g.fillRect(x + 3, y + 3, anchoCartel - 6, altoCartel - 6);
      g.fillStyle = "#fdf0d2";
      g.fillRect(x + 7, y + 7, anchoCartel - 14, altoCartel - 14);
      g.textAlign = "center";
      g.fillStyle = "#b23a5a";
      g.font = `700 ${bajo ? 16 : 21}px Pixel, monospace`;
      g.fillText("♥ Promesa en la Isla ♥", W / 2, y + (bajo ? 26 : 34));
      g.fillStyle = "#3b2416";
      g.font = `700 ${fLetra}px Pixel, monospace`;
      let quedan = Math.max(0, Math.floor((t - this.ENTRADA - .8) * 30));
      const total = lineas.join("").length, escrito = quedan >= total;
      lineas.forEach((l, i) => {
        g.fillText(l.slice(0, quedan), W / 2, y + (bajo ? 46 : 62) + i * salto);
        quedan = Math.max(0, quedan - l.length);
      });
      if (escrito && Math.sin(t * 5) > -.3) {
        g.fillStyle = "#8a6a4a";
        g.font = "700 11px Pixel, monospace";
        g.fillText("E o toca para continuar", W / 2, y + altoCartel - 14);
      }
    }
    g.textAlign = "left";
    g.restore();
  },

  // Ya firmada: el árbol del mapa florece y suelta pétalos
  florecer() {
    const ahora = performance.now() / 1000;
    this.FLORES.forEach(([x, y], i) => {
      g.fillStyle = i % 3 ? "#ff9ec0" : "#ffc2d6";
      g.fillRect(x - 1, y - 3, 3, 7);
      g.fillRect(x - 3, y - 1, 7, 3);
      g.fillStyle = Math.sin(ahora * 2 + i) > .85 ? "#ffffff" : "#ffe27a";
      g.fillRect(x - 1, y - 1, 3, 3);
    });
    for (let i = 0; i < 7; i++) {
      const caida = (ahora * 16 + i * 41) % 100;
      g.fillStyle = i % 2 ? "#ff9ec0" : "#ffc2d6";
      g.fillRect(Math.round(1966 + i * 15 + Math.sin(ahora * 2 + i) * 7), Math.round(190 + caida), 3, 2);
    }
  }
};
Promesa.crearPanel();
// Un beso junto al árbol también sella la promesa
addEventListener("pareja:fin", (e) => {
  const d = e.detail;
  if (d.tipo === "beso" && d.escena === "isla" && Promesa.distancia(d.x, d.y) < Promesa.RADIO) Promesa.firmar();
});
Juego.registrar({
  puntos(escena) {
    if (escena !== "isla") return [];
    const [x, y] = LUGARES.arbol;
    return [{ x, y, r: 60, texto: Promesa.firmada() ? "Ver nuestra promesa" : "Hacer una promesa", accion: () => Promesa.interactuar() }];
  },
  suelo(escena) {
    if (escena === "isla" && Promesa.firmada()) Promesa.florecer();
  },
  actualizar() {
    // Si se sale al título con algo abierto, no queda colgado al volver
    if (!Promesa.panel.hidden && Juego.actividad !== Promesa.actividadPanel) Promesa.cerrarPanel();
    if (!(Juego.actividad && Juego.actividad.cine)) $("hud").classList.remove("cine");
  },
  encima(escena) {
    if (escena !== "isla" || Math.random() > .025) return;
    const [x] = LUGARES.arbol;
    Efectos.letras(x, 190, "♥", "#ff7aa8");
  }
});
