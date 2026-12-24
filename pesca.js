// Pesca: caña que se arquea, flotador, "¡Pica!", barra de timing y pez que salta
const Pesca = {
  pez(x, y, giro) {
    g.save();
    g.translate(x, y);
    g.rotate(giro);
    g.fillStyle = "#1d4f78"; g.fillRect(-14, -8, 26, 16);
    g.fillStyle = "#6fc3e8"; g.fillRect(-12, -6, 22, 12);
    g.fillStyle = "#1d4f78"; g.fillRect(-22, -9, 8, 18);
    g.fillStyle = "#fff"; g.fillRect(4, -3, 4, 4);
    g.restore();
  },
  salpicar(x, y, n) {
    for (let i = 0; i < n; i++) Efectos.crear(x, y, Math.random() * 130 - 65, -50 - Math.random() * 110, .6, i % 2 ? "#eafcff" : "#8fd8ff", 5, { gravedad: 320 });
  },
  empezar() {
    const [x, y] = LUGARES.muelle;
    const fx = x + 78, fy = y + 70;                 // flotador en el agua
    let t = 0, fase = "espera", espera = 2 + Math.random() * 3, ventana = 1.4, barra = null, vuelo = 0, premio = 0;
    const juntos = Novio.estado === "acompana";
    const terminar = () => { Juego.actividad = null; };
    Juego.meta = null;
    Juego.viajarQuieto(x, y);
    Juego.decir("Lanzaste la línea. Cuando veas ¡Pica!, presiona E o toca la pantalla.");
    this.salpicar(fx, fy, 8);
    Juego.actividad = {
      ocultaPareja: true,
      etiqueta: "Recoger",
      actualizar(dt) {
        t += dt;
        if (fase === "espera") {
          if ((espera -= dt) <= 0) { fase = "pica"; Efectos.burbuja(x, y - 92, "!", ventana); Juego.banner("¡Pica!"); Audio8.nota(990, .3); }
        } else if (fase === "pica") {
          if (Math.random() < dt * 14) Pesca.salpicar(fx, fy, 3);
          if ((ventana -= dt) <= 0) { Juego.decir("Se escapó. Inténtalo otra vez."); terminar(); }
        } else if (fase === "barra") {
          barra.actualizar(dt);
          if (Math.random() < dt * 8) Pesca.salpicar(fx, fy, 3);
        } else {
          vuelo += dt;
          if (vuelo > 1.1) {
            terminar();
            Guardado.datos.despensa.peces += premio;
            Juego.banner(`+${premio} pez para la cocina`);
            Juego.recuerdo(2);
            Juego.animo(8);
          }
        }
      },
      confirmar() {
        if (fase === "barra") { barra.confirmar(); return; }
        if (fase === "salto") return;
        if (fase === "espera") { Juego.decir("Muy pronto, el pez se asustó."); terminar(); return; }
        fase = "barra";
        barra = Barra.crear("¡Atrápalo en el verde!", 1.1, (r) => {
          if (r === "fallo") { Juego.decir("Casi. El pez se soltó."); terminar(); return; }
          premio = r === "perfecto" ? 2 : 1;
          fase = "salto";
          Pesca.salpicar(fx, fy, 26);
          Audio8.fanfarria();
        }, "¡Captura perfecta!");
      },
      dibujar() {
        Sprites.persona({ x, y, dir: "abajo", paso: 0, salto: 0 }, "ella", 72);
        if (juntos) Sprites.persona({ x: x - 56, y, dir: "abajo", paso: 0, salto: 0 }, "el", 72);
        const tira = fase === "espera" ? .08 : fase === "salto" ? .2 : .75 + Math.sin(t * 28) * .2;
        const puntaX = x + 58 - tira * 8, puntaY = y - 78 + tira * 46;
        g.strokeStyle = "#5a3418"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x + 12, y - 26); g.quadraticCurveTo(x + 36, y - 80, puntaX, puntaY); g.stroke();
        const hundido = fase === "espera" ? Math.sin(t * 4) * 2 : 7;
        g.strokeStyle = "#ffffffcc"; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(puntaX, puntaY); g.quadraticCurveTo(x + 80, y, fx, fy + hundido); g.stroke();
        if (fase !== "salto") {
          g.fillStyle = "#e63950"; g.fillRect(fx - 5, fy + hundido - 6, 10, 7);
          g.fillStyle = "#fff"; g.fillRect(fx - 5, fy + hundido + 1, 10, 5);
        } else {
          const k = Math.min(1, vuelo / .9);
          Pesca.pez(fx + (x - fx) * k, fy + (y - 40 - fy) * k - Math.sin(k * Math.PI) * 130, -1.4 + k * 3);
        }
      },
      pantalla() { if (fase === "barra") barra.pintar(); }
    };
  }
};
Juego.viajarQuieto = function (x, y) { this.yo.x = x; this.yo.y = y; this.yo.paso = 0; };
Juego.registrar({
  puntos: (escena) => escena === "isla" ? [{ x: LUGARES.muelle[0], y: LUGARES.muelle[1], r: 75, texto: "Pescar", accion: () => Pesca.empezar() }] : []
});
