// Teclado y D-pad táctil. Solo actúa mientras el juego está activo
const Entrada = {
  pulsadas: {},
  MAPA: { arrowup: "arriba", w: "arriba", arrowdown: "abajo", s: "abajo", arrowleft: "izq", a: "izq", arrowright: "der", d: "der" },
  direccion() {
    const p = this.pulsadas;
    return { x: (p.der ? 1 : 0) - (p.izq ? 1 : 0), y: (p.abajo ? 1 : 0) - (p.arriba ? 1 : 0) };
  },
  soltar() { this.pulsadas = {}; },
  iniciar() {
    addEventListener("keydown", (e) => {
      if (!Juego.activo) return;
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "b") { e.preventDefault(); Juego.cerrar(); return; }
      if (Album.abierto) { Album.tecla(k, e); return; }
      if (this.MAPA[k]) { e.preventDefault(); this.pulsadas[this.MAPA[k]] = true; Juego.meta = null; return; }
      if (k === "e" || k === "enter") {
        // Enter sobre un botón enfocado ya hace clic solo
        if (k === "enter" && document.activeElement.tagName === "BUTTON") return;
        e.preventDefault();
        if (!e.repeat) Juego.confirmar();
      }
    });
    addEventListener("keyup", (e) => { delete this.pulsadas[this.MAPA[e.key.toLowerCase()]]; });
    addEventListener("blur", () => this.soltar());
    document.querySelectorAll("[data-dir]").forEach((b) => {
      const dir = b.dataset.dir;
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.pulsadas[dir] = true; Juego.meta = null; });
      const fin = () => delete this.pulsadas[dir];
      b.addEventListener("pointerup", fin);
      b.addEventListener("pointercancel", fin);
    });
  }
};
