// Álbum de recuerdos: 2 columnas, 3 páginas, vista de detalle
const Album = {
  abierto: false,
  pagina: 0,
  POR_PAGINA: 4,
  abrir() {
    this.abierto = true;
    Entrada.soltar();
    Juego.meta = null;
    $("album").hidden = false;
    $("detalle").hidden = true;
    this.pintar();
    const primera = $("cartas").querySelector("button");
    if (primera) primera.focus({ preventScroll: true });
  },
  cerrar() {
    this.abierto = false;
    $("album").hidden = true;
  },
  paginas() { return Math.ceil(RECUERDOS.length / this.POR_PAGINA); },
  pasar(n) {
    this.pagina = (this.pagina + n + this.paginas()) % this.paginas();
    $("detalle").hidden = true;
    this.pintar();
    Audio8.mover();
  },
  pintar() {
    const vistos = Guardado.datos.recuerdos;
    const desde = this.pagina * this.POR_PAGINA;
    $("cartas").replaceChildren(...RECUERDOS.slice(desde, desde + this.POR_PAGINA).map((r, j) => {
      const libre = vistos.includes(desde + j);
      const b = document.createElement("button");
      const im = new Image();
      im.src = "assets/juego/" + r.imagen;
      im.alt = "";
      const t = document.createElement("span");
      t.textContent = libre ? r.titulo : "🔒 " + r.titulo;
      b.className = libre ? "" : "cerrada";
      b.append(im, t);
      b.addEventListener("click", () => this.detalle(r, libre));
      return b;
    }));
    $("contador").textContent = `Recuerdos desbloqueados: ${vistos.length} / ${RECUERDOS.length}`;
    $("pagina").textContent = `${this.pagina + 1} / ${this.paginas()}`;
  },
  detalle(r, libre) {
    $("detalle-imagen").src = "assets/juego/" + r.imagen;
    $("detalle-imagen").className = libre ? "" : "cerrada";
    $("detalle-titulo").textContent = r.titulo;
    $("detalle-nota").textContent = libre ? r.nota : "Para desbloquear: " + r.pista;
    $("detalle").hidden = false;
    $("detalle-cerrar").focus({ preventScroll: true });
  },
  tecla(k, e) {
    if (k === "arrowleft" || k === "a") { e.preventDefault(); this.pasar(-1); }
    else if (k === "arrowright" || k === "d") { e.preventDefault(); this.pasar(1); }
    else if (k === "arrowup" || k === "arrowdown" || k === "w" || k === "s") {
      e.preventDefault();
      const caja = $("detalle").hidden ? $("album") : $("detalle");
      const lista = [...caja.querySelectorAll("button")].filter((b) => b.offsetParent);
      const i = lista.indexOf(document.activeElement);
      lista[(i + (k === "arrowdown" || k === "s" ? 1 : -1) + lista.length) % lista.length].focus();
    } else if (k === "e" && document.activeElement.tagName === "BUTTON") document.activeElement.click();
  }
};

// Los encargos cumplidos desbloquean recuerdos
addEventListener("mision:completada", (e) => Juego.recuerdo(e.detail.npc === "parki" ? 11 : 12));
