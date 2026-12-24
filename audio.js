// Sonidos generados con WebAudio: no hay archivos externos
const Audio8 = {
  ctx: null,
  general: null,
  activo: true,
  volumen: 0.5,

  iniciar() {
    if (this.ctx) { this.ctx.resume(); return; }
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    this.ctx = new Contexto();
    this.general = this.ctx.createGain();
    this.general.connect(this.ctx.destination);
    this.ajustar();
    this.olas();
  },

  ajustar() {
    if (this.general) this.general.gain.value = this.activo ? this.volumen : 0;
  },

  olas() {
    const c = this.ctx;
    const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    const fuente = c.createBufferSource();
    fuente.buffer = buffer;
    fuente.loop = true;
    const filtro = c.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 450;
    const nivel = c.createGain();
    nivel.gain.value = 0.05;
    const vaiven = c.createOscillator();
    vaiven.frequency.value = 0.14;
    const fuerza = c.createGain();
    fuerza.gain.value = 0.035;
    vaiven.connect(fuerza).connect(nivel.gain);
    fuente.connect(filtro).connect(nivel).connect(this.general);
    fuente.start();
    vaiven.start();
  },

  nota(frecuencia, duracion = 0.07, espera = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + espera;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.value = frecuencia;
    vol.gain.setValueAtTime(0.09, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + duracion);
    osc.connect(vol).connect(this.general);
    osc.start(t);
    osc.stop(t + duracion);
  },

  // Beso: dos tonos suaves que suben, con un pequeño "muac"
  beso() {
    if (!this.ctx) return;
    [[520, 880, 0], [660, 1180, .18]].forEach(([de, a, espera]) => {
      const t = this.ctx.currentTime + espera;
      const osc = this.ctx.createOscillator(), vol = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(de, t);
      osc.frequency.exponentialRampToValueAtTime(a, t + .14);
      vol.gain.setValueAtTime(.001, t);
      vol.gain.exponentialRampToValueAtTime(.22, t + .04);
      vol.gain.exponentialRampToValueAtTime(.001, t + .32);
      osc.connect(vol).connect(this.general);
      osc.start(t);
      osc.stop(t + .34);
    });
    this.nota(1568, .18, .42);
  },
  // Voces suaves de las mascotas: ronroneo y maullido, o ladriditos
  mascota(tipo) {
    if (!this.ctx) return;
    const voz = (de, a, espera, dura, nivel, onda = "triangle", temblor = 0) => {
      const t = this.ctx.currentTime + espera;
      const osc = this.ctx.createOscillator(), vol = this.ctx.createGain();
      osc.type = onda;
      osc.frequency.setValueAtTime(de, t);
      osc.frequency.exponentialRampToValueAtTime(a, t + dura);
      vol.gain.setValueAtTime(.001, t);
      vol.gain.exponentialRampToValueAtTime(nivel, t + .03);
      vol.gain.exponentialRampToValueAtTime(.001, t + dura);
      if (temblor) {
        const vibra = this.ctx.createOscillator(), fuerza = this.ctx.createGain();
        vibra.frequency.value = temblor;
        fuerza.gain.value = de * .25;
        vibra.connect(fuerza).connect(osc.frequency);
        vibra.start(t);
        vibra.stop(t + dura);
      }
      osc.connect(vol).connect(this.general);
      osc.start(t);
      osc.stop(t + dura);
    };
    if (tipo === "gato") {
      voz(620, 480, 0, .35, .12);
      voz(70, 66, .35, 1.3, .25, "triangle", 26);
    } else if (tipo === "chico") {
      voz(700, 980, 0, .09, .14);
      voz(760, 1050, .16, .09, .14);
    } else {
      voz(330, 230, 0, .12, .2);
      voz(360, 250, .2, .14, .2);
    }
  },
  mover() { this.nota(520); },
  elegir() { this.nota(660, 0.08); this.nota(990, 0.14, 0.08); },
  fanfarria() { [523, 659, 784, 1047].forEach((f, i) => this.nota(f, 0.22, i * 0.11)); }
};
