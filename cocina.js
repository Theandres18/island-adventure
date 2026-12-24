// Cocina juntos: recetas con lo cosechado y pescado
const Cocina = {
  RECETAS: [
    { nombre: "Cena especial", verduras: 1, peces: 1 },
    { nombre: "Pescado al limón", verduras: 0, peces: 1 },
    { nombre: "Sopa del jardín", verduras: 1, peces: 0 }
  ],
  empezar() {
    const d = Guardado.datos;
    const receta = this.RECETAS.find((r) => d.despensa.verduras >= r.verduras && d.despensa.peces >= r.peces);
    if (!receta) { Juego.decir("La despensa está vacía. Cosecha en el huerto o pesca en el muelle y vuelve."); return; }
    let vapor = 0;
    const barra = Barra.crear(receta.nombre + ": presiona en el verde", .85, (r) => {
      Juego.actividad = null;
      if (r === "fallo") { Juego.decir("Se pasó de sal. Los ingredientes se salvaron, intenta otra vez."); return; }
      d.despensa.verduras -= receta.verduras;
      d.despensa.peces -= receta.peces;
      d.recetas[receta.nombre] = (d.recetas[receta.nombre] || 0) + 1;
      d.despensa.platos++;               // se puede regalar a Andylito
      Juego.banner(`¡${receta.nombre} lista!`);
      Juego.decir(`Han cocinado "${receta.nombre}" ${d.recetas[receta.nombre]} vez(es).`);
      Efectos.brillo(800, 660);
      if (r === "perfecto") Juego.recuerdo(7);
      Juego.animo(12);
    });
    Juego.meta = null;
    // Si él está en casa o te acompaña, cocinan juntos
    const conEl = Novio.pos.escena === "casa" && Novio.estado !== "regresando";
    Juego.actividad = {
      ocultaPareja: true,
      etiqueta: "Sazonar",
      actualizar(dt) {
        barra.actualizar(dt);
        if ((vapor += dt) > .12) { vapor = 0; Efectos.crear(800 + Math.random() * 40 - 20, 630, Math.random() * 10 - 5, -35, 1, "#fff9", 8); }
      },
      confirmar: barra.confirmar,
      dibujar() {
        Sprites.persona({ x: 560, y: 745, dir: "der", paso: 0, salto: 0 }, "ella", 122);
        if (conEl) Sprites.persona({ x: 615, y: 790, dir: "der", paso: 0, salto: 0 }, "el", 122);
        Sprites.apoyado("olla", 800, 730);
      },
      pantalla: barra.pintar
    };
  }
};
Juego.registrar({
  puntos: (escena) => escena === "casa" ? [{ x: 600, y: 700, r: 85, texto: "Cocinar juntos", accion: () => Cocina.empezar() }] : []
});
