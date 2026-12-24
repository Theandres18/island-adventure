// Picnic: se sientan juntos y recuperan el ánimo
const Picnic = {
  empezar() {
    if (!Parejas.conEl()) return;
    const [x, y] = LUGARES.picnic;
    let t = 0, chispa = 0;
    Juego.meta = null;
    Juego.banner("Picnic juntos");
    Juego.actividad = {
      ocultaPareja: true,
      etiqueta: "Terminar",
      actualizar(dt) {
        t += dt;
        if ((chispa += dt) > .3) { chispa = 0; Efectos.letras(x, y - 70, "♥", "#ff4d6d"); }
        if (t > 4.5) this.confirmar();
      },
      confirmar() {
        Juego.actividad = null;
        Juego.animo(100);
        Juego.recuerdo(3);
        Juego.decir("Ánimo al máximo. Qué rico descansar contigo.");
      },
      dibujar() {
        Sprites.apoyado("picnic", x, y + 14, .8);
      }
    };
  }
};
Juego.registrar({
  puntos: (escena) => escena === "isla" ? [{ x: LUGARES.picnic[0], y: LUGARES.picnic[1], r: 70, texto: "Hacer picnic", accion: () => Picnic.empezar() }] : []
});
