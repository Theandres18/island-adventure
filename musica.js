// Música y baile junto a la fuente (y en el tocadiscos de casa)
const Musica = {
  MELODIA: [523, 587, 659, 784, 659, 587, 523, 440, 523, 659, 784, 880, 784, 659, 587, 523],
  empezar(x, y) {
    if (!Parejas.conEl()) return;
    let t = 0, i = 0, pulso = 0;
    Juego.meta = null;
    Juego.banner("Música y baile");
    Juego.actividad = {
      ocultaPareja: true,
      etiqueta: "Terminar",
      actualizar(dt) {
        t += dt;
        if ((pulso += dt) > .34) {
          pulso = 0;
          Audio8.nota(Musica.MELODIA[i++ % Musica.MELODIA.length], .28);
          Efectos.letras(x, y - MUNDO[Juego.escena].altura, i % 2 ? "♪" : "♫", i % 3 ? "#fff0a0" : "#ff8ad0");
        }
        if (t > 7) this.confirmar();
      },
      confirmar() {
        Juego.actividad = null;
        Juego.animo(15);
        Juego.recuerdo(8);
      },
      dibujar() {
        const h = MUNDO[Juego.escena].altura / 96;
        Sprites.apoyado("guitarra", x - 75 * h, y, h * .7);
        g.save();
        g.translate(x, y);
        if (Math.floor(t * 2.6) % 2) g.scale(-1, 1);
        Sprites.apoyado("baile", 0, -Math.abs(Math.sin(t * 8)) * 12, h * .9);
        g.restore();
      }
    };
  }
};
Juego.registrar({
  puntos: (escena) => escena === "isla" ? [{ x: LUGARES.fuente[0], y: LUGARES.fuente[1], r: 55, texto: "Bailar junto a la fuente", accion: () => Musica.empezar(LUGARES.fuente[0], LUGARES.fuente[1] + 6) }]
    : escena === "casa" ? [{ x: 250, y: 668, r: 55, texto: "Poner música", accion: () => Musica.empezar(300, 690) }] : []
});
