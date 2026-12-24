// Partículas y burbujas en coordenadas del mapa
const Efectos = {
  lista: [],
  burbujas: [],
  limpiar() { this.lista.length = 0; this.burbujas.length = 0; },
  crear(x, y, vx, vy, vida, color, tam = 5, extra = {}) { this.lista.push({ x, y, vx, vy, vida, color, tam, ...extra }); },
  brillo(x, y, color = "#ffd23f", n = 24) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 110;
      this.crear(x, y, Math.cos(a) * v, Math.sin(a) * v, .5 + Math.random() * .7, i % 3 ? color : "#fff", 5, { gravedad: 90 });
    }
  },
  letras(x, y, letra, color, n = 1) {
    for (let i = 0; i < n; i++)
      this.crear(x + Math.random() * 60 - 30, y + Math.random() * 20 - 10, Math.random() * 16 - 8, -20 - Math.random() * 30, 1.4, color, 22, { letra });
  },
  polvo(x, y) {
    for (let i = 0; i < 8; i++) this.crear(x + Math.random() * 30 - 15, y, Math.random() * 90 - 45, -Math.random() * 25, .45, "#e3cfa8", 6);
  },
  burbuja(x, y, tipo, t = 1.8) { this.burbujas.push({ x, y, tipo, t }); },
  dibujar(dt) {
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const p = this.lista[i];
      p.vida -= dt;
      if (p.vida <= 0) { this.lista.splice(i, 1); continue; }
      p.vy += (p.gravedad || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.fillStyle = p.color;
      if (p.letra) { g.font = p.tam + "px Pixel, monospace"; g.fillText(p.letra, p.x, p.y); }
      else g.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
    }
    for (let i = this.burbujas.length - 1; i >= 0; i--) {
      const b = this.burbujas[i];
      b.t -= dt;
      if (b.t <= 0) { this.burbujas.splice(i, 1); continue; }
      if (b.tipo === "!") {
        g.font = "700 44px Pixel, monospace";
        g.lineWidth = 6;
        g.strokeStyle = "#2a1610";
        g.fillStyle = "#ffd25a";
        g.strokeText("!", b.x, b.y);
        g.fillText("!", b.x, b.y);
      } else if (Arte[b.tipo]) g.drawImage(Arte[b.tipo], b.x, b.y - 36);
    }
  }
};
