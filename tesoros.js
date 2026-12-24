// Tesoros sueltos en la isla: flotan y se recogen al pasar por encima
Juego.registrar({
  actualizar(dt, escena) {
    if (escena !== "isla" || Juego.actividad) return;
    for (const [id, [x, y]] of Object.entries(TESOROS_ISLA)) {
      if (Guardado.datos.collectedIds.includes(id)) continue;
      if (Math.hypot(Juego.yo.x - x, Juego.yo.y - 25 - y) < 46) Juego.premio(id, x, y);
    }
  },
  suelo(escena) {
    if (escena !== "isla") return;
    for (const [id, [x, y]] of Object.entries(TESOROS_ISLA)) {
      const im = Arte[id];
      if (Guardado.datos.collectedIds.includes(id) || !im.width) continue;
      const h = 42, w = h * im.width / im.height;
      const flota = Math.sin(Juego.tiempo * 3 + x) * 5;
      g.drawImage(im, x - w / 2, y - h / 2 + flota, w, h);
      if (Math.random() < .03) Efectos.crear(x + Math.random() * 50 - 25, y + Math.random() * 40 - 20, 0, -18, .6, "#fff6a0", 5);
    }
  }
});
