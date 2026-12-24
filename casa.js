// Nuestra Casa: cuadros, placa y pedestales
const Casa = {
  PEDESTALES: { corazon: [688, 385], copa: [745, 385], diamante: [806, 385], moneda: [866, 385], manzana: [925, 385], trebol: [688, 464], bomba: [746, 464], estrella: [806, 464], pocion: [866, 464], espada: [925, 464] },
  CUADROS: [
    { x: 195, y: 450, titulo: "Nuestro abrazo", nota: "Ese día supe que no quería soltarte." },
    { x: 400, y: 450, titulo: "En la playa", nota: "El mar estaba bonito, pero yo te miraba a ti." }
  ],
  nota(titulo, texto) {
    $("nota-titulo").textContent = titulo;
    $("nota-texto").textContent = texto;
    $("nota").hidden = false;
    Juego.meta = null;
    Entrada.soltar();
  }
};

Juego.registrar({
  puntos(escena) {
    if (escena === "isla") {
      const [cx, cy] = LUGARES.puertaCasa;
      return [
        { x: cx, y: cy, r: 50, texto: "Entrar a casa", accion: () => {
          Juego.viajar("casa");
          Juego.recuerdo(1);
          Juego.decir(Novio.pos.escena === "casa" && !Juego.deLaMano ? "¡Nuestra Casa! Acércate a él y presiona E." : "¡Nuestra Casa! Miren los cuadros, cocinen algo o vean sus tesoros.");
        } }
      ];
    }
    if (escena !== "casa") return [];
    return [{ x: 512, y: 885, r: 55, texto: "Salir", accion: () => Juego.salirDeInterior() },
      { x: 655, y: 375, r: 45, texto: "Ver placa", accion: () => Casa.nota("Placa de tesoros", `Llevan ${Guardado.datos.collectedIds.length} de 10 tesoros.`) },
      ...Casa.CUADROS.map((c) => ({ x: c.x, y: c.y, r: 55, texto: "Ver cuadro", accion: () => Casa.nota(c.titulo, c.nota) }))];
  },
  suelo(escena) {
    const d = Guardado.datos;
    if (escena !== "casa") return;
    if (Arte.casa.width) g.drawImage(Arte.casa, 0, 0, 1024, 1024);
    for (const [id, [x, y]] of Object.entries(Casa.PEDESTALES)) {
      const im = Arte["p_" + id];
      if (!d.collectedIds.includes(id) || !im.width) continue;
      const h = 58 * im.height / im.width;
      g.drawImage(im, x - 29, y + 48 - h, 58, h);
    }
    g.fillStyle = "#fdf0d2";
    g.fillRect(618, 144, 72, 28);
    g.fillStyle = "#2a1610";
    g.font = "700 20px Pixel, monospace";
    g.fillText(d.collectedIds.length + "/10", 628, 166);
    // chispas y humo de la chimenea
    if (Math.random() < .3) Efectos.crear(792 + Math.random() * 30 - 15, 300, Math.random() * 10 - 5, -30, .8, "#ffb43c", 4);
    if (Math.random() < .08) Efectos.crear(785 + Math.random() * 20, 120, Math.random() * 16 - 4, -22, 2, "#d9d4d0aa", 12);
  }
});
