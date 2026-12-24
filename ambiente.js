// Atardecer, luces, humo, hojas, ondas del agua, carteles y la flecha hacia él
const Ambiente = {
  LUCES: [[232, 376, 70], [372, 340, 70], [1160, 420, 55], [1380, 424, 55], [1600, 500, 55], [1670, 574, 55], [1746, 1298, 55], [2094, 1298, 55], [1010, 430, 60], [1816, 232, 45]],
  CHIMENEAS: [[1862, 100], [846, 336], [2496, 182], [1952, 570], [1066, 136]],
  CASCADAS: [[2044, 738], [2232, 1176], [1984, 90]],
  CARTELES: [["♥ Nuestra Casa", 1800, 66], ["Andylito y Parki", 2440, 138], ["Cueva", 286, 228], ["Huerto", 900, 590], ["Muelle", 1872, 1262], ["Picnic", 2462, 736]],
  hojas: [],
  humo: [],

  actualizar(dt, escena) {
    if (escena !== "isla") return;
    const c = Juego.camara, vw = W / c.z, vh = H / c.z;
    if (this.hojas.length < 26 && Math.random() < dt * 4)
      this.hojas.push({ x: c.x + Math.random() * vw, y: c.y + Math.random() * vh * .7 - 40, t: 5, f: Math.random() * 7, c: ["#d98b2b", "#8cc04a", "#e3b53c", "#c75b2a"][Math.floor(Math.random() * 4)] });
    for (const h of this.hojas) { h.t -= dt; h.x += (22 + Math.sin(Juego.tiempo * 2 + h.f) * 30) * dt; h.y += (26 + Math.cos(Juego.tiempo * 3 + h.f) * 10) * dt; }
    this.hojas = this.hojas.filter((h) => h.t > 0);
    for (const [x, y] of this.CHIMENEAS) if (Math.random() < dt * 2.2) this.humo.push({ x, y, t: 3 });
    for (const h of this.humo) { h.t -= dt; h.y -= 20 * dt; h.x += 12 * dt; }
    this.humo = this.humo.filter((h) => h.t > 0);
    for (const [x, y] of this.CASCADAS) if (Math.random() < dt * 14)
      Efectos.crear(x + Math.random() * 46 - 23, y + Math.random() * 8, Math.random() * 30 - 15, -30 - Math.random() * 30, .55, "#eafcff", 4, { gravedad: 140 });
  },

  visible(x, y, margen = 80) {
    const c = Juego.camara;
    return x > c.x - margen && y > c.y - margen && x < c.x + W / c.z + margen && y < c.y + H / c.z + margen;
  },

  suelo(escena) {
    if (escena !== "isla") return;
    const t = Juego.tiempo;
    g.lineWidth = 2;
    AGUA.forEach(([x, y], i) => {
      if (!this.visible(x, y)) return;
      const f = (t * .45 + i * .37) % 1.6;
      if (f > 1) return;
      g.strokeStyle = `rgba(220,248,255,${.55 * (1 - f)})`;
      g.beginPath();
      g.ellipse(x, y, 3 + f * 16, 1 + f * 5, 0, 0, Math.PI * 2);
      g.stroke();
    });
  },

  encima(escena) {
    if (escena !== "isla") return;
    const c = Juego.camara, t = Juego.tiempo;
    for (const h of this.humo) {
      const tam = 8 + (3 - h.t) * 6;
      g.fillStyle = `rgba(235,230,225,${h.t / 6})`;
      g.fillRect(h.x - tam / 2, h.y - tam / 2, tam, tam);
    }
    for (const h of this.hojas) {
      g.globalAlpha = Math.min(1, h.t);
      g.fillStyle = h.c;
      const vuelta = Math.abs(Math.sin(t * 4 + h.f));
      g.fillRect(h.x, h.y, 3 + vuelta * 6, 5);
    }
    g.globalAlpha = 1;

    // Luz dorada de atardecer
    const vw = W / c.z, vh = H / c.z;
    const cielo = g.createLinearGradient(c.x + vw, c.y, c.x, c.y + vh);
    cielo.addColorStop(0, "#ffb14a");
    cielo.addColorStop(.55, "#e07a50");
    cielo.addColorStop(1, "#4a3f8f");
    g.globalCompositeOperation = "soft-light";
    g.globalAlpha = .55;
    g.fillStyle = cielo;
    g.fillRect(c.x - 2, c.y - 2, vw + 4, vh + 4);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "lighter";
    for (const [x, y, r0] of this.LUCES) {
      if (!this.visible(x, y)) continue;
      const r = r0 + Math.sin(t * 9 + x) * 4;
      const luz = g.createRadialGradient(x, y, 0, x, y, r);
      luz.addColorStop(0, "rgba(255,170,60,.42)");
      luz.addColorStop(1, "rgba(255,170,60,0)");
      g.fillStyle = luz;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";

    g.font = "700 18px Pixel, monospace";
    g.textAlign = "center";
    g.lineWidth = 5;
    g.strokeStyle = "#2a1610";
    g.fillStyle = "#fff3d0";
    for (const [texto, x, y] of this.CARTELES) {
      const flota = Math.sin(t * 2 + x) * 3;
      g.strokeText(texto, x, y + flota);
      g.fillText(texto, x, y + flota);
    }
    g.textAlign = "left";
  },

  // Corazón en el borde que señala dónde está él
  pantalla() {
    if (Juego.escena !== "isla" || Juego.deLaMano) return;
    const c = Juego.camara;
    const [x, y] = Novio.pos.escena === "isla" ? [Novio.pos.x, Novio.pos.y] : LUGARES.puertaCasa;
    const px = (x - c.x) * c.z, py = (y - c.y) * c.z;
    if (px > 0 && px < W && py > 0 && py < H) return;
    const ex = Math.max(30, Math.min(W - 30, px)), ey = Math.max(170, Math.min(H - 200, py));
    g.fillStyle = "#2a1610"; g.fillRect(ex - 19, ey - 19, 38, 38);
    g.fillStyle = "#fdf0d2"; g.fillRect(ex - 16, ey - 16, 32, 32);
    g.fillStyle = "#e8415f";
    g.font = "22px Pixel, monospace";
    g.textAlign = "center";
    g.fillText("♥", ex, ey + 8);
    g.textAlign = "left";
  }
};
Juego.registrar(Ambiente);
