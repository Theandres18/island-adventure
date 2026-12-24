// Colisiones y búsqueda de caminos (A*) sobre rejillas de 8 px
const Rutas = {
  CEL: 8,
  cache: {},
  libre(escena, x, y) {
    if (escena === "isla") {
      const fila = REJILLA_ISLA[Math.floor(y / 8)];
      return !!fila && (fila[Math.floor(x / 8)] || "0") !== "0";
    }
    const m = MUNDO[escena], [x1, y1, x2, y2] = m.limites;
    if (x < x1 || x > x2 || y < y1 || y > y2) return false;
    return !m.muros.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
  },
  // Coste por celda: los senderos valen menos para que camine por ellos
  rejilla(escena) {
    if (this.cache[escena]) return this.cache[escena];
    const cols = Math.ceil(MUNDO[escena].ancho / 8), filas = Math.ceil(MUNDO[escena].alto / 8);
    const coste = new Uint8Array(cols * filas);
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
      if (!this.libre(escena, i * 8 + 4, j * 8 + 4)) continue;
      coste[j * cols + i] = escena === "isla" && REJILLA_ISLA[j][i] === "1" ? 1 : 3;
    }
    return (this.cache[escena] = { cols, filas, coste });
  },
  celdaLibre(r, x, y) {
    const cx = Math.floor(x / 8), cy = Math.floor(y / 8);
    for (let d = 0; d < 20; d++)
      for (let j = cy - d; j <= cy + d; j++)
        for (let i = cx - d; i <= cx + d; i++)
          if (i >= 0 && j >= 0 && i < r.cols && j < r.filas && r.coste[j * r.cols + i]) return j * r.cols + i;
    return -1;
  },
  buscar(escena, desde, hasta) {
    const r = this.rejilla(escena);
    const a = this.celdaLibre(r, desde[0], desde[1]), b = this.celdaLibre(r, hasta[0], hasta[1]);
    if (a < 0 || b < 0) return [];
    const { cols, filas, coste } = r;
    // g en doble precisión y celdas cerradas: cada celda se revisa una sola vez
    const g = new Float64Array(cols * filas).fill(Infinity), padre = new Int32Array(cols * filas).fill(-1);
    const cerrada = new Uint8Array(cols * filas);
    const monton = [[0, a]];
    const meter = (n) => {
      let i = monton.push(n) - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (monton[p][0] <= n[0]) break; monton[i] = monton[p]; i = p; }
      monton[i] = n;
    };
    const sacar = () => {
      const cima = monton[0], ult = monton.pop();
      if (monton.length) {
        let i = 0;
        for (;;) {
          let h = i * 2 + 1;
          if (h >= monton.length) break;
          if (h + 1 < monton.length && monton[h + 1][0] < monton[h][0]) h++;
          if (monton[h][0] >= ult[0]) break;
          monton[i] = monton[h]; i = h;
        }
        monton[i] = ult;
      }
      return cima;
    };
    g[a] = 0;
    const bx = b % cols, by = (b / cols) | 0;
    while (monton.length) {
      const n = sacar()[1];
      if (n === b) break;
      if (cerrada[n]) continue;
      cerrada[n] = 1;
      const x = n % cols, y = (n / cols) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const i = x + dx, j = y + dy;
        if (i < 0 || j < 0 || i >= cols || j >= filas) continue;
        const v = j * cols + i;
        if (!coste[v] || cerrada[v] || (dx && dy && (!coste[y * cols + i] || !coste[j * cols + x]))) continue;
        const nuevo = g[n] + coste[v] * (dx && dy ? 1.414 : 1);
        if (nuevo < g[v]) { g[v] = nuevo; padre[v] = n; meter([nuevo + Math.hypot(i - bx, j - by), v]); }
      }
    }
    if (a !== b && padre[b] < 0) return [];
    const camino = [];
    for (let n = b; n >= 0; n = padre[n]) camino.unshift([(n % cols) * 8 + 4, ((n / cols) | 0) * 8 + 4]);
    return camino;
  }
};
