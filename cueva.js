// Cueva: entrada en la montaña, interior con antorchas, halo, cofres y salida segura
const Cueva = {
  COFRES: [{ id: "diamante", x: 170, y: 235 }, { id: "espada", x: 600, y: 250 }, { id: "pocion", x: 590, y: 600 }],
  ANTORCHAS: [[140, 140], [330, 140], [500, 140], [640, 140], [70, 420], [698, 420]],
  CRISTALES: [[250, 190, "#6fe0ff"], [450, 185, "#ff8ad0"], [110, 640, "#9dff8a"], [660, 330, "#6fe0ff"], [240, 650, "#ff8ad0"]],
  abrir(cofre) {
    if (Guardado.datos.cofres.includes(cofre.id)) { Juego.decir("Este cofre ya está vacío."); return; }
    Guardado.datos.cofres.push(cofre.id);
    Juego.premio(cofre.id, cofre.x, cofre.y - 30);
  },
  // La roca se pinta una sola vez en un lienzo aparte (pixeles de 4 x 4)
  fondo() {
    if (!this.lienzo) this.lienzo = this.pintarRoca();
    g.drawImage(this.lienzo, 0, 0, 768, 768);
  },
  pintarRoca() {
    const c = document.createElement("canvas");
    c.width = c.height = 192;
    const p = c.getContext("2d");
    let semilla = 7;
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    const piedra = (x, y, rx, ry, base, luz, borde = "#1b1210") => {
      for (let j = -ry; j <= ry; j++) {
        const a = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry + 1)) + azar() * 1.4 - .7);
        p.fillStyle = borde; p.fillRect(x - a - 1, y + j, a * 2 + 2, 1);
        p.fillStyle = j < -ry * .35 ? luz : base; p.fillRect(x - a, y + j, a * 2, 1);
      }
      p.fillStyle = borde; p.fillRect(x - rx + 2, y + ry + 1, Math.max(1, rx * 2 - 4), 1);
    };
    const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
    p.fillStyle = "#1b1210"; p.fillRect(0, 0, 192, 192);
    // suelo: tierra y lajas
    p.fillStyle = "#5a4336"; p.fillRect(18, 38, 156, 140);
    for (let n = 0; n < 2600; n++) { p.fillStyle = elegir(["#4f3a2f", "#664d3e", "#705645", "#47342b"]); p.fillRect(18 + Math.floor(azar() * 154), 38 + Math.floor(azar() * 138), 2, 1); }
    for (let n = 0; n < 150; n++) piedra(22 + Math.floor(azar() * 148), 44 + Math.floor(azar() * 128), 2 + Math.floor(azar() * 4), 1 + Math.floor(azar() * 2), elegir(["#6d5749", "#765e4e", "#624d41"]), "#8b715e", "#4a362c");
    // sendero desde la salida
    for (let y = 176; y > 60; y -= 4) piedra(96 + Math.round(Math.sin(y / 17) * 9), y, 8, 3, "#8a6f57", "#a3866a", "#5a4336");
    // charca
    piedra(150, 118, 17, 9, "#1f5a78", "#2f7ea0", "#0f2c3c");
    p.fillStyle = "#9fe0ff"; p.fillRect(142, 114, 7, 1); p.fillRect(152, 121, 9, 1);
    // paredes de roca
    const roca = () => elegir([["#4a372f", "#66503f"], ["#54403a", "#735c4d"], ["#3e2f2a", "#57443a"]]);
    for (let y = 6; y < 38; y += 8) for (let x = 4; x < 196; x += 13) { const [b, l] = roca(); piedra(x + Math.floor(azar() * 6), y + Math.floor(azar() * 4), 7 + Math.floor(azar() * 3), 6, b, l); }
    for (let y = 40; y < 196; y += 9) for (const x of [4, 13, 179, 188]) { const [b, l] = roca(); piedra(x + Math.floor(azar() * 4), y, 7, 6, b, l); }
    for (let x = 6; x < 192; x += 11) if (x < 78 || x > 114) { const [b, l] = roca(); piedra(x, 183 + Math.floor(azar() * 4), 7, 6, b, l); }
    // salida con puntales de madera y luz de fuera
    p.fillStyle = "#cdeeff"; p.fillRect(84, 178, 24, 14);
    p.fillStyle = "#fff6d0"; p.fillRect(88, 180, 16, 12);
    p.fillStyle = "#3b2414"; p.fillRect(79, 172, 7, 20); p.fillRect(106, 172, 7, 20); p.fillRect(77, 170, 38, 6);
    p.fillStyle = "#8a5a30"; p.fillRect(81, 173, 3, 19); p.fillRect(108, 173, 3, 19); p.fillRect(78, 171, 36, 3);
    // rocas que bloquean el paso
    for (const [a, b, d, e] of MUNDO.cueva.muros) {
      const x = (a + d) >> 3, y = (b + e) >> 3, rx = (d - a) >> 3, ry = (e - b) >> 3;
      piedra(x, y - 1, rx + 1, ry + 2, "#5b4740", "#82695a");
      piedra(x - 4, y - 5, Math.max(3, rx >> 1), 4, "#6a544a", "#99806d");
    }
    // piedrecitas
    for (let n = 0; n < 40; n++) piedra(24 + Math.floor(azar() * 144), 46 + Math.floor(azar() * 126), 1, 1, "#8b715e", "#b39a82");
    return c;
  }
};

Juego.registrar({
  puntos(escena) {
    if (escena === "isla") return [{ x: LUGARES.cueva[0], y: LUGARES.cueva[1], r: 60, texto: "Entrar a la cueva", accion: () => {
      Juego.viajar("cueva");
      Juego.recuerdo(4);
      Juego.decir("Qué oscuro… Busca los cofres a la luz de las antorchas.");
    } }];
    if (escena !== "cueva") return [];
    return [{ x: 384, y: 700, r: 60, texto: "Volver a la isla", accion: () => Juego.salirDeInterior() },
      ...Cueva.COFRES.map((c) => ({ x: c.x, y: c.y + 30, r: 65, texto: "Abrir cofre", accion: () => Cueva.abrir(c) }))];
  },
  suelo(escena) {
    if (escena !== "cueva") return;
    Cueva.fondo();
    for (const [x, y, color] of Cueva.CRISTALES) {
      g.fillStyle = color;
      g.fillRect(x - 4, y - 22, 8, 22);
      g.fillRect(x - 14, y - 12, 7, 12);
      g.fillRect(x + 8, y - 15, 7, 15);
    }
    for (const c of Cueva.COFRES) {
      const abierto = Guardado.datos.cofres.includes(c.id);
      Sprites.apoyado("cofre", c.x, c.y, .65);
      if (abierto) {
        g.fillStyle = "#1d0f08"; g.fillRect(c.x - 20, c.y - 44, 40, 12);
      } else if (Math.random() < .05) Efectos.crear(c.x + Math.random() * 50 - 25, c.y - 40, 0, -20, .7, "#ffe27a", 4);
    }
  },
  encima(escena) {
    if (escena !== "cueva") return;
    const { x, y } = Juego.yo, t = Juego.tiempo;
    const sombra = g.createRadialGradient(x, y - 40, 140, x, y - 40, 430);
    sombra.addColorStop(0, "rgba(8,4,16,0)");
    sombra.addColorStop(1, "rgba(8,4,16,.74)");
    g.fillStyle = sombra;
    g.fillRect(-400, -400, 1600, 1600);
    g.globalCompositeOperation = "lighter";
    for (const [ax, ay] of Cueva.ANTORCHAS) {
      const r = 70 + Math.sin(t * 11 + ax) * 8;
      const luz = g.createRadialGradient(ax, ay, 0, ax, ay, r);
      luz.addColorStop(0, "rgba(255,150,50,.55)");
      luz.addColorStop(1, "rgba(255,150,50,0)");
      g.fillStyle = luz;
      g.fillRect(ax - r, ay - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    for (const [ax, ay] of Cueva.ANTORCHAS) {
      g.fillStyle = "#6a3d1f"; g.fillRect(ax - 3, ay, 6, 18);
      g.fillStyle = "#ff7a2a"; g.fillRect(ax - 6, ay - 8 - (Math.sin(t * 13 + ax) > 0 ? 3 : 0), 12, 11);
      g.fillStyle = "#ffe27a"; g.fillRect(ax - 3, ay - 5, 6, 7);
    }
  }
});
