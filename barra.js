// Barra de precisión con aguja móvil, compartida por pesca y cocina
const Barra = {
  crear(titulo, velocidad, alTerminar, textoPerfecto = "¡Sazón Perfecto!") {
    let t = 0, resultado = null, espera = 0;
    const posicion = () => { const v = (t * velocidad) % 2; return v > 1 ? 2 - v : v; };
    return {
      actualizar(dt) {
        if (!resultado) t += dt;
        else if ((espera += dt) > 1) alTerminar(resultado);
      },
      confirmar() {
        if (resultado) return;
        const d = Math.abs(posicion() - .5);
        resultado = d < .07 ? "perfecto" : d < .2 ? "bien" : "fallo";
        Audio8.nota(resultado === "fallo" ? 160 : resultado === "bien" ? 660 : 1047, .25);
      },
      pintar() {
        const w = Math.min(W - 40, 420), x = (W - w) / 2, y = H * (H > W ? .74 : .78);
        g.fillStyle = "#2a1610"; g.fillRect(x - 8, y - 44, w + 16, 84);
        g.fillStyle = "#c8432f"; g.fillRect(x, y, w, 26);
        g.fillStyle = "#e8b23a"; g.fillRect(x + w * .3, y, w * .4, 26);
        g.fillStyle = "#4fae4b"; g.fillRect(x + w * .43, y, w * .14, 26);
        g.fillStyle = "#ffffff55"; g.fillRect(x, y + 3, w, 5);
        const a = x + w * posicion();
        g.fillStyle = "#fff";
        g.beginPath(); g.moveTo(a - 9, y - 10); g.lineTo(a + 9, y - 10); g.lineTo(a, y + 4); g.fill();
        g.fillRect(a - 2, y, 4, 32);
        g.font = "700 18px Pixel, monospace";
        g.textAlign = "center";
        g.fillStyle = resultado === "perfecto" ? "#9dff8a" : "#fdf0d2";
        g.fillText(resultado ? { perfecto: textoPerfecto, bien: "¡Bien!", fallo: "Fallaste" }[resultado] : titulo, W / 2, y - 20);
        g.textAlign = "left";
      }
    };
  }
};
