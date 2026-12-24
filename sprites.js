// Carga de imágenes y dibujo de personajes y poses
const Arte = {};
function cargarArte() {
  const lista = ["mapa.jpg", "casa.jpg", "cofre.png", "abrazo.png", "beso.png", "mano.png", "saltar.png", "sentar.png", "picnic.png", "regalo.png",
    "regadera.png", "flor.png", "margaritas.png", "brote.png", "olla.png", "guitarra.png", "baile.png", "pescar.png", "manta.png",
    "b_corazon.png", "b_nota.png", "b_dialogo.png", "b_flotador.png", ...ORDEN.map((n) => n + ".png"), ...ORDEN.map((n) => "p_" + n + ".png")];
  for (const q of ["ella", "el"]) for (const c of ["00", "01", "02", "10", "11", "12"]) lista.push(q + c + ".png");
  for (const f of lista) {
    const nombre = f.split(".")[0];
    Arte[nombre] = new Image();
    Arte[nombre].src = "assets/juego/" + f;
  }
}

const Sprites = {
  sombra(x, y, k = 1) {
    g.fillStyle = "#0004";
    g.beginPath();
    g.ellipse(x, y, 18 * k, 6 * k, 0, 0, Math.PI * 2);
    g.fill();
  },
  // p: {x, y, dir, paso, salto}; quien: "ella" | "el"
  persona(p, quien, altura) {
    const paso = Math.floor(p.paso * 7) % 2;
    let k = p.dir === "abajo" ? (paso ? "11" : "00") : p.dir === "arriba" ? (paso ? "12" : "02") : "10";
    if (quien === "ella" && p.dir === "der") k = "01";
    const im = Arte[quien + k];
    if (!im || !im.width) return;
    const w = altura * im.width / im.height;
    const bote = p.paso ? Math.abs(Math.sin(p.paso * 11)) * altura * .06 : Math.sin(Juego.tiempo * 2.5 + (quien === "el" ? 1 : 0)) * .8;
    this.sombra(p.x, p.y, altura / 88);
    g.save();
    g.translate(p.x, p.y - bote - p.salto);
    if (p.agachada) g.scale(1.04, .8);                // se agacha para acariciar
    if (quien === "el" && p.dir === "der") g.scale(-1, 1);
    g.drawImage(im, -w / 2, -altura, w, altura);
    g.restore();
  },
  // Dibuja una imagen apoyada en (x, y)
  apoyado(nombre, x, y, escala = 1) {
    const im = Arte[nombre];
    if (!im || !im.width) return;
    g.drawImage(im, x - im.width * escala / 2, y - im.height * escala, im.width * escala, im.height * escala);
  }
};
