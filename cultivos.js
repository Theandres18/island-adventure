// Huerto comunitario: semilla -> regada -> brote -> planta joven -> cosecha (tiempo real)
const Cultivos = {
  PARCELAS: [[826, 668], [976, 664], [826, 746], [976, 742]],
  etapa(c) {
    if (c.st === 0) return "vacia";
    if (c.st === 1) return "semilla";
    const s = (Date.now() - c.t) / 1000 * (c.especial ? 2 : 1);
    return s > 22 ? "lista" : s > 14 ? "joven" : s > 6 ? "brote" : "regada";
  },
  usar(i) {
    const c = Guardado.datos.cultivos[i];
    const [x, y] = this.PARCELAS[i];
    const etapa = this.etapa(c);
    if (etapa === "vacia") {
      this.animar("cavar", x, y, () => {
        const d = Guardado.datos;
        c.st = 1;
        c.especial = d.semillas > 0;
        if (c.especial) d.semillas--;
        Juego.hud();
        Juego.decir(c.especial ? "¡Semilla especial! Crece el doble de rápido y da dos cosechas." : "Semillas plantadas. Ahora riégalas.");
      });
    } else if (etapa === "semilla") {
      this.animar("regar", x, y, () => { c.st = 2; c.t = Date.now(); Juego.decir("Regadas. Mira cómo van creciendo."); });
    } else if (etapa === "lista") {
      const cosecha = c.especial ? 2 : 1;
      c.st = 0;
      c.especial = false;
      Guardado.datos.despensa.verduras += cosecha;
      Efectos.brillo(x, y - 20);
      Juego.banner(`+${cosecha} cosecha para la despensa`);
      Audio8.fanfarria();
      Juego.recuerdo(6);
      Juego.animo(5);
    } else {
      Juego.decir("Todavía está creciendo. Dale un momento.");
    }
    Guardado.guardar();
  },
  animar(tipo, x, y, fin) {
    let t = 0, gota = 0;
    const ayuda = Novio.estado === "acompana";
    Juego.actividad = {
      ocultaPareja: ayuda,
      fija: true,
      actualizar(dt) {
        t += dt;
        if ((gota += dt) > .05) {
          gota = 0;
          if (tipo === "regar") Efectos.crear(x - 24 + Math.random() * 48, y - 34, Math.random() * 14 - 7, 40, .5, "#9fe0ff", 4, { gravedad: 180 });
          else Efectos.crear(x + Math.random() * 40 - 20, y, Math.random() * 70 - 35, -60, .45, "#8a5a34", 5, { gravedad: 200 });
        }
        if (t > 1.5) { Juego.actividad = null; Efectos.brillo(x, y - 10, "#c8ff8a", 14); fin(); Guardado.guardar(); }
      },
      dibujar() {
        if (ayuda) {
          Sprites.persona({ x: x - 68, y: y + 10, dir: "der", paso: 0, salto: 0 }, "ella", 72);
          Sprites.persona({ x: x + 68, y: y + 14, dir: "izq", paso: 0, salto: -Math.abs(Math.sin(t * 9)) * 9 }, "el", 72);
        }
        if (tipo === "regar") Sprites.apoyado("regadera", x - 22, y - 26, .65);
      }
    };
  },
  planta(x, y, alto) {
    g.fillStyle = "#2f7d32";
    g.fillRect(x - 1, y - alto, 3, alto);
    g.fillStyle = "#57b64a";
    g.fillRect(x - 7, y - alto, 7, 4);
    g.fillRect(x + 1, y - alto - 2, 7, 4);
    if (alto > 12) { g.fillRect(x - 9, y - alto / 2, 9, 4); g.fillRect(x + 1, y - alto / 2 - 3, 9, 4); }
  }
};

Juego.registrar({
  puntos(escena) {
    if (escena !== "isla") return [];
    return Cultivos.PARCELAS.map(([x, y], i) => {
      const etapa = Cultivos.etapa(Guardado.datos.cultivos[i]);
      const texto = { vacia: "Plantar", semilla: "Regar", lista: "Cosechar" }[etapa] || "Creciendo…";
      return { x, y, r: 48, texto, accion: () => Cultivos.usar(i) };
    });
  },
  suelo(escena) {
    if (escena !== "isla") return;
    Cultivos.PARCELAS.forEach(([x, y], i) => {
      const etapa = Cultivos.etapa(Guardado.datos.cultivos[i]);
      const mojada = etapa !== "vacia" && etapa !== "semilla";
      g.fillStyle = "#4a2c19"; g.fillRect(x - 56, y - 36, 112, 72);
      g.fillStyle = mojada ? "#70442a" : "#9c6a3d"; g.fillRect(x - 52, y - 32, 104, 64);
      g.fillStyle = mojada ? "#573320" : "#80522e";
      for (let f = -20; f <= 24; f += 22) g.fillRect(x - 48, y + f, 96, 5);
      for (let n = 0; n < 6; n++) {
        const px = x - 32 + (n % 3) * 32, py = y - 4 + Math.floor(n / 3) * 24;
        if (etapa === "semilla") { g.fillStyle = "#f4dc9a"; g.fillRect(px - 3, py - 3, 5, 5); }
        if (etapa === "regada") { g.fillStyle = "#4a2c19"; g.fillRect(px - 6, py - 4, 12, 7); }
        if (etapa === "brote") Cultivos.planta(px, py, 8);
        if (etapa === "joven") Cultivos.planta(px, py, 18);
        if (etapa === "lista") Sprites.apoyado(n % 2 ? "flor" : "margaritas", px, py + 6, .42);
      }
      if (etapa === "lista" && Math.random() < .08) Efectos.crear(x + Math.random() * 96 - 48, y - 30, 0, -18, .7, "#ffe66a", 5);
    });
  }
});
