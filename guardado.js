// Partida persistente en localStorage (si no está disponible, queda en memoria)
const Guardado = {
  CLAVE: "island-adventure-save",
  datos: null,
  plantilla() {
    return {
      version: 2, novio: "casa", creada: Date.now(), visitadas: [], collectedIds: [], cofres: [], recuerdos: [],
      cultivos: [0, 1, 2, 3].map(() => ({ st: 0, t: 0 })),
      despensa: { verduras: 0, peces: 0, platos: 0 }, recetas: {}, animo: 60, posicion: null,
      regreso: null, mascotas: { lana: { nombre: "Lana", caricias: 0, ultima: 0 }, terry: { nombre: "Terry", caricias: 0, ultima: 0 }, budo: { nombre: "Budo", caricias: 0, ultima: 0 } },
      promiseSigned: false, promesa: null, monedas: 0, semillas: 0, regalos: 0,
      misiones: { parki: { activa: false, hechas: 0, libre: 0 }, andylito: { activa: false, hechas: 0, libre: 0 } }
    };
  },
  // Las partidas guardadas antes reciben los campos nuevos sin perder nada
  completar(d) {
    const base = this.plantilla(), junto = Object.assign(this.plantilla(), d || {});
    junto.despensa = Object.assign(base.despensa, d && d.despensa);
    junto.misiones = Object.assign(base.misiones, d && d.misiones);
    junto.mascotas = Object.assign(base.mascotas, d && d.mascotas);
    return junto;
  },
  cargar(base) {
    this.datos = this.completar(base);
    // Partidas del mapa anterior: conservan los tesoros, pero la posición ya no sirve
    if (!base || base.version !== 2) { this.datos.version = 2; this.datos.posicion = null; this.datos.novio = "casa"; }
    return this.datos;
  },
  guardar() {
    try { localStorage.setItem(this.CLAVE, JSON.stringify(this.datos)); } catch (e) { /* solo memoria */ }
  },
  recoger(id) {
    if (this.datos.collectedIds.includes(id)) return false;
    this.datos.collectedIds.push(id);
    this.guardar();
    return true;
  },
  recuerdo(i) {
    if (this.datos.recuerdos.includes(i)) return false;
    this.datos.recuerdos.push(i);
    this.guardar();
    return true;
  }
};
