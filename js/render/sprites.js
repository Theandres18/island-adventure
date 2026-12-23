// Recortes de la lámina (1024x1024) x1,y1,x2,y2: {"mano": [555, 100, 690, 218], "b_corazon": [866, 826, 920, 874], "b_nota": [876, 886, 916, 930], "b_dialogo": [866, 948, 920, 992], "b_flotador": [930, 942, 980, 994], "p_copa": [36, 826, 112, 908], "p_diamante": [119, 826, 195, 908], "p_moneda": [204, 826, 279, 908], "p_manzana": [292, 826, 366, 908], "p_trebol": [382, 826, 458, 908], "p_bomba": [36, 914, 112, 1002], "p_corazon": [119, 914, 195, 1002], "p_estrella": [204, 914, 279, 1002], "p_pocion": [292, 914, 366, 1002], "p_espada": [382, 914, 458, 1002]}
// Ajusta aquí cada pose: dx, dy en píxeles del mapa y esc = escala. Tecla G: ver rejilla y anclas.
const POSES={abrazo:{dx:0,dy:6,esc:.95},beso:{dx:0,dy:6,esc:.95},mano:{dx:0,dy:6,esc:.9},saltar:{dx:0,dy:4,esc:.9},sentar:{dx:0,dy:8,esc:.85},picnic:{dx:0,dy:8,esc:.85},regalo:{dx:0,dy:6,esc:.9}};
let debug=false;
// Opcional: assets/girl.png y assets/boy.png con cuadros de 64x96 (columnas: frente, izquierda, espalda; filas: paso 1 y 2)
const externas={};
for(const[q,src]of[['ella','assets/girl.png'],['el','assets/boy.png']]){const m=new Image();m.onload=()=>externas[q]=m;m.src=src}
function persona(p,q){
 const paso=Math.floor(p.t*7)%2,x=externas[q];
 let k=p.d=='down'?(paso?'11':'00'):p.d=='up'?(paso?'12':'02'):'10';
 if(q=='ella'&&p.d=='right'&&!x)k='01';
 const im=x||I[q+k];if(!im.width)return;
 const h=casa?122:88,w=x?h*64/96:h*im.width/im.height,bote=p.t?Math.abs(Math.sin(p.t*11))*5:0;
 g.fillStyle='#0004';g.beginPath();g.ellipse(p.x,p.y,22,7,0,0,7);g.fill();
 g.save();g.translate(p.x,p.y-bote-p.a);
 if(p.d=='right'&&(x||q=='el'))g.scale(-1,1);
 if(x){const col=p.d=='down'?0:p.d=='up'?2:1;g.drawImage(x,col*64,paso*96,64,96,-w/2,-h,w,h)}else g.drawImage(im,-w/2,-h,w,h);
 g.restore()}
function dibujarPose(k,t){
 const c=POSES[k],m=I[k];if(!m.width)return;
 const e=c.esc*(casa?1.38:1),x=(yo.x+el.x)/2+c.dx,y=yo.y+c.dy-(k=='saltar'?Math.abs(Math.sin(t*6))*24:0);
 g.drawImage(m,x-m.width*e/2,y-m.height*e,m.width*e,m.height*e);
 if(debug){g.strokeStyle='#0ff';g.strokeRect(x-m.width*e/2,y-m.height*e,m.width*e,m.height*e)}}
function dibujarPareja(t){
 if(accion)dibujarPose(accion.k,t);
 else if(sigue&&!yo.t&&!yo.a)dibujarPose('mano',t);
 else[[yo,'ella'],[el,'el']].sort((a,b)=>a[0].y-b[0].y).forEach(a=>persona(...a));
 if(debug){g.strokeStyle='#fff5';g.lineWidth=1;for(let v=0;v<=1254;v+=64){g.beginPath();g.moveTo(v,0);g.lineTo(v,1254);g.moveTo(0,v);g.lineTo(1254,v);g.stroke()}
  for(const p of[yo,el])for(const a of['cabeza','manos','pies']){const q=ancla(p,a);g.fillStyle='#f0f';g.fillRect(q.x-3,q.y-3,6,6)}}}
