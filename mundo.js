// Mundo. La isla mide 2688 x 1512 (el mapa a doble tamaño); su colisión está en rejilla.js
const MUNDO = {
  isla: { ancho: 2688, alto: 1512, altura: 72, inicio: [1818, 342] },
  casa: {
    ancho: 1024, alto: 1024, altura: 122, inicio: [512, 830],
    limites: [85, 360, 945, 895],
    muros: [[130,300,480,440],[600,300,955,370],[660,380,955,515],[635,525,965,760],[60,470,440,645],[175,700,445,815],[120,815,235,900],[575,640,635,735],[650,820,735,900],[725,770,965,900]]
  },
  // Casa arrendada de Andylito y Parki
  vecinos: {
    ancho: 1152, alto: 864, altura: 112, inicio: [561, 752],
    limites: [72, 300, 1083, 795],
    muros: [
      [60,290,215,452],[60,405,138,465],[212,338,300,435],[212,290,340,318],[308,290,378,462],
      [376,325,452,462],[392,440,426,492],[478,370,528,440],[583,290,800,318],[790,290,872,315],
      [672,345,842,470],[880,290,945,322],[942,290,1095,432],[1025,395,1082,462],
      [60,465,234,608],[296,465,378,608],[778,465,866,608],[932,465,1095,608],
      [346,658,378,800],[778,465,806,800],
      [72,562,215,638],[100,600,168,668],[72,718,232,800],[290,710,346,800],[385,722,502,800],
      [478,545,668,636],[645,722,730,800],[728,555,782,800],
      [808,555,856,628],[952,562,1083,638],[1025,625,1064,664],[806,720,858,800],[950,718,1083,800]
    ]
  },
  cueva: {
    ancho: 768, alto: 768, altura: 88, inicio: [384, 660],
    limites: [80, 170, 688, 700],
    muros: [[250,300,330,370],[470,420,560,480],[120,470,210,530]]
  }
};
// Puertas y lugares de la isla (coordenadas del mundo)
const LUGARES = {
  puertaCasa: [1818, 312], puertaVecinos: [2464, 382], cueva: [286, 396], muelle: [1776, 1382],
  picnic: [2356, 858], arbol: [2010, 276], fuente: [1270, 604], jardin: [1842, 372]
};
// Tesoros sueltos (los otros tres están en los cofres de la cueva)
const TESOROS_ISLA = { copa: [1096,590], moneda: [1402,80], corazon: [2572,394], trebol: [112,1388], bomba: [530,308], estrella: [1300,1300], manzana: [2540,806] };
const NOMBRES = { copa: "Trofeo", diamante: "Diamante", moneda: "Moneda", manzana: "Manzana", trebol: "Trébol", bomba: "Bomba", corazon: "Corazón", estrella: "Estrella", pocion: "Poción", espada: "Espada" };
const ORDEN = ["copa", "diamante", "moneda", "manzana", "trebol", "bomba", "corazon", "estrella", "pocion", "espada"];
