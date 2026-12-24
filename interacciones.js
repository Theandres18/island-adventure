// Menú con él, animaciones en pareja y lugares para sentarse
const Parejas = {
  ACCIONES: {
    abrazo: { banner: "¡Abrazo!", burbuja: "b_corazon" },
    beso: { banner: "¡Beso!", burbuja: "b_corazon" },
    saltar: { banner: "¡Saltan juntos!", burbuja: "b_nota", brinco: true },
    sentar: { banner: "Sentados juntos", burbuja: "b_dialogo" },
    regalo: { banner: "¡Un regalo para ti!", burbuja: "!" }
  },
  abrirMenu() {
    const juntos = Novio.estado === "acompana";
    const opciones = juntos
      ? [["Despedirse", () => Novio.despedirse()], ["Soltar la mano", () => Novio.despedirse()]]
      : [["Acompáñame", () => Novio.acompanar()], ["Dar la mano", () => Novio.acompanar()]];
    opciones.push(["Abrazar", () => this.hacer("abrazo")], ["Beso", () => this.hacer("beso")]);
    if (juntos) opciones.push(["Saltar juntos", () => this.hacer("saltar")], ["Sentarse", () => this.hacer("sentar")]);
    opciones.push(["Dar regalo", () => this.hacer("regalo")]);
    $("menu-pareja").replaceChildren(...opciones.map(([texto, hacer]) => {
      const b = document.createElement("button");
      b.textContent = texto;
      b.addEventListener("click", () => { $("menu-pareja").hidden = true; hacer(); });
      return b;
    }));
    $("menu-pareja").hidden = false;
    $("menu-pareja").querySelector("button").focus({ preventScroll: true });
    Entrada.soltar();
    Juego.meta = null;
  },
  // Las actividades de pareja necesitan que él esté a tu lado
  conEl() {
    if (Novio.estado === "acompana" || Juego.cerca(220)) return true;
    Juego.decir("Esto es para hacerlo juntos. Ve a casa por él y pídele que te acompañe.");
    return false;
  },
  hacer(tipo, alTerminar) {
    if (!this.conEl()) return;
    const a = this.ACCIONES[tipo];
    const x = Juego.yo.x, y = Juego.yo.y;
    const h = MUNDO[Juego.escena].altura;
    let t = 0, chispa = 0;
    Juego.meta = null;
    Juego.banner(a.banner);
    Efectos.burbuja(x + h * .25, y - h - 6, a.burbuja);
    if (tipo === "beso") Audio8.beso(); else Audio8.elegir();
    // Un regalo ganado con los vecinos anima todavía más
    if (tipo === "regalo" && Guardado.datos.regalos > 0) { Guardado.datos.regalos--; Juego.animo(10); Efectos.brillo(x, y - h * .5); }
    Juego.actividad = {
      ocultaPareja: true,
      actualizar(dt) {
        t += dt;
        if ((chispa += dt) > .18) { chispa = 0; Efectos.letras(x, y - h, "♥", "#ff4d6d"); if (a.brinco) Efectos.polvo(x, y); }
        if (t > 2.6) {
          Juego.actividad = null;
          Juego.animo(6);
          const escena = Juego.escena;
          if (alTerminar) alTerminar();
          window.dispatchEvent(new CustomEvent("pareja:fin", { detail: { tipo, x, y, escena } }));
        }
      },
      dibujar() {
        const salto = a.brinco ? Math.abs(Math.sin(t * 6)) * h * .3 : 0;
        Sprites.sombra(x, y, h / 70);
        Sprites.apoyado(tipo, x, y + 5 - salto, h / 96);
      }
    };
  }
};

Juego.registrar({
  puntos(escena) {
    const sentar = (x, y) => ({ x, y, r: 45, texto: "Sentarnos", accion: () => Parejas.hacer("sentar") });
    if (escena === "casa") return [sentar(230, 668)];
    if (escena !== "isla") return [];
    return [sentar(1140, 608), sentar(1402, 634)];
  }
});
