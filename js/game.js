const cv=document.getElementById('c'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
const I={};for(const k in D){I[k]=new Image();I[k].src=D[k]}
let casa=false,z=1,VW=520,VH=900;
function medir(){const p=Math.min(devicePixelRatio||1,2);cv.width=cv.clientWidth*p;cv.height=cv.clientHeight*p;z=casa?Math.max(cv.width/620,cv.height/1024):Math.max(cv.width/520,cv.height/1254);VW=cv.width/z;VH=cv.height/z}
addEventListener('resize',medir);medir();
const yo={x:575,y:665,d:'down',t:0,a:0,v:0},el={x:630,y:665,d:'down',t:0,a:0,v:0};
const tierra=[[40,190],[150,120],[330,110],[620,130],[830,130],[960,160],[1180,170],[1200,330],[1235,560],[1240,900],[1150,1100],[1000,1180],[700,1170],[520,1140],[470,1000],[385,1030],[385,1150],[265,1150],[265,1035],[20,1035],[20,930],[70,850],[50,600],[20,400]];
const muros=[[140,150,310,295],[520,60,750,250],[875,260,1025,350],[1110,285,1200,345],[270,420,415,545],[485,390,650,515],[690,400,870,555],[795,500,900,605],[505,545,615,625],[390,615,475,650],[510,685,620,720],[670,625,730,660],[750,690,950,850],[950,705,990,790],[1070,610,1200,705],[100,595,275,650],[40,540,140,610],[500,1030,690,1150]];
function dentro(x,y){let r=false;for(let i=0,j=tierra.length-1;i<tierra.length;j=i++){const[a,b]=tierra[i],[c,d]=tierra[j];if(b>y!=d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r}
const dentroCasa=[[130,300,480,440],[600,300,955,370],[660,380,955,515],[635,525,965,760],[60,470,440,645],[175,700,445,815],[120,815,235,900],[575,640,635,735],[650,820,735,900],[725,770,965,900]];
const choca=(x,y)=>casa?x<85||x>945||y<360||y>895||dentroCasa.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d):!dentro(x,y)||muros.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d);
const cosas=[['diamante',413,160],['copa',355,283],['moneda',800,327],['corazon',1127,425],['trebol',188,711],['bomba',488,828],['pocion',456,967],['espada',734,995],['estrella',1148,757],['manzana',1067,212]].map(([n,x,y])=>({n,x,y}));
const frases={manzana:'Una manzana: cuídate mucho.',bomba:'Una bomba: así explota mi corazón al verte.',diamante:'Un diamante: como tú no hay otra.',copa:'La copa: eres el mejor premio.',moneda:'Una moneda para la próxima cita.',corazon:'Un corazón: el mío ya es tuyo.',trebol:'Un trébol: qué suerte encontrarte.',escudo:'El escudo: siempre te voy a cuidar.',pocion:'La poción contra un mal día: verte.',espada:'La espada: juntos contra lo que venga.',estrella:'Una estrella: pide un deseo.'};
const nombres={diamante:'el diamante',copa:'la copa',moneda:'la moneda',corazon:'un corazón',trebol:'el trébol',escudo:'el escudo',pocion:'la poción',espada:'la espada',estrella:'la estrella'};
let juntos=0,sigue=false,meta=null,cam={x:0,y:0};const tec={},fx=[];
const pasos=['¡Hola! Esta isla la hicieron para ti. Toca este cuadro y te enseño a jugar.','Toca el suelo hacia donde quieras ir. Intenta caminar un poquito.','¡Muy bien! Ahora tócalo a él: puedes abrazarlo, darle un beso o tomar su mano.','Último paso: hay 10 tesoros en la isla. Camina sobre los que brillan.'];
let paso=0,andado=0,texto='',n=0,reloj=0,quieto=0,sonido=true,ac,dedo=false;
const decir=t=>{texto=t;n=0;quieto=0;$('dialogo').hidden=false};
function blip(f,d=.04){if(!sonido||!ac)return;const o=ac.createOscillator(),v=ac.createGain();o.type='square';o.frequency.value=f;v.gain.setValueAtTime(.025,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function hablar(dt){if(n<texto.length){reloj+=dt;while(reloj>.035&&n<texto.length){reloj-=.035;if(++n%2==0)blip(400+Math.random()*140)}$('msg').textContent=texto.slice(0,n)}else if(paso>2&&(quieto+=dt)>5)$('dialogo').hidden=true}
$('dialogo').onclick=()=>{if(n<texto.length){n=texto.length-1;reloj=.04}else if(!paso)decir(pasos[paso=1])};
const teclas={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
addEventListener('keydown',e=>{const d=teclas[e.key];if(d){tec[d]=1;meta=null;e.preventDefault()}});
addEventListener('keyup',e=>delete tec[teclas[e.key]]);
addEventListener('blur',()=>{for(const k in tec)delete tec[k]});
function mundo(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*VW/r.width+cam.x,y:(e.clientY-r.top)*VH/r.height+cam.y}}

cv.onpointerdown=e=>{if(pesca){if(pesca.t<0){decir('¡Pescaste un pez! Qué buena eres.');logro(2);amor(8)}else decir('Muy pronto, se escapó.');pesca=null;return}
 if(casa){const q=mundo(e);if(q.y<300||(q.x>470&&q.x<555&&q.y>475&&q.y<540)){album();return}}
 const p=mundo(e),sobre=q=>Math.abs(p.x-q.x)<40&&p.y>q.y-100&&p.y<q.y+15;$('menu').hidden=$('panel').hidden=true;
 if(sobre(el)&&(!sobre(yo)||Math.abs(p.x-el.x)<Math.abs(p.x-yo.x))){$('menu').hidden=false;return}
 if(sobre(yo)){if(!yo.a)yo.v=260;blip(700,.2);return}
 dedo=true;meta=p;ondas.push({...p,t:0})};
cv.onpointermove=e=>{if(dedo)meta=mundo(e)};
cv.onpointerup=cv.onpointercancel=()=>dedo=false;
function cerca(){if(Math.hypot(yo.x-el.x,yo.y-el.y)<90)return true;decir('Acércate un poquito más a él');return false}
const REC=[['El primer encuentro','r0','Aquí empieza todo.'],['Nuestra casita','r1','Entra a la cabaña.'],['Atardecer en el muelle','r2','Pesca en el muelle.'],['Picnic en la playa','r3','Hagan un picnic.'],['Aventura en la cueva','r4','Encuentra la espada.'],['Tesoros completos','r5','Junta los 10.'],['Un abrazo','abrazo','Abrázalo.'],['Un beso','beso','Dale un beso.'],['Un regalo','regalo','Pide un regalo.'],['Saltar juntos','saltar','Salten a la vez.']];
let g0={ids:[],rec:[0]},accion=null,pesca=null,armado=true;
try{g0=JSON.parse(localStorage.getItem('isla'))||g0}catch(e){}
const guardar=()=>{try{localStorage.setItem('isla',JSON.stringify(g0))}catch(e){}};
for(const c of cosas)if(g0.ids.includes(c.n)){c.ok=1;juntos++}
$('bolsa').textContent=juntos+' / 10';
function logro(i){if(!g0.rec.includes(i)){g0.rec.push(i);guardar();blip(1175,.3)}}
function album(){$('cartas').replaceChildren(...REC.map(([n,k,p],i)=>{const b=document.createElement('button'),si=g0.rec.includes(i),m=new Image();m.src=D[k];m.alt='';b.className=si?'':'no';b.append(m,si?n:'🔒 '+n);b.onclick=()=>$('pista').textContent=si?'💗 '+n:p;return b}));$('pista').textContent='Recuerdos desbloqueados: '+g0.rec.length+' / 10';$('album').hidden=false;dedo=false;meta=null}
$('al').onclick=album;$('cal').onclick=()=>$('album').hidden=true;
function hacer(k,txt,i){if(!cerca())return;meta=null;el.x=yo.x+(choca(yo.x+40,yo.y)?-40:40);el.y=yo.y;accion={k,t:2.8};const B={abrazo:'b_corazon',beso:'b_corazon',regalo:'!',saltar:'b_nota',sentar:'b_dialogo',picnic:'b_dialogo'};burbuja(yo,B[k]);decir(txt);if(i!=null)logro(i);amor(10)}
$('abrazo').onclick=()=>hacer('abrazo','Un abrazo de esos que no quiero soltar.',6);
$('beso').onclick=()=>hacer('beso','Muac.',7);
const AC={saltar:['¡Arriba los dos!',9],sentar:['Aquí contigo, sin afán.'],picnic:['Picnic para dos.',3],regalo:['Esto es para ti.',8]};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>hacer(b.dataset.a,...AC[b.dataset.a]));
$('mano').onclick=()=>{sigue=!sigue;$('mano').classList.toggle('on',sigue);decir(sigue?'Él camina contigo':'Él te espera aquí')};
$('menu').onclick=()=>{$('menu').hidden=true;if(paso==2&&Math.hypot(yo.x-el.x,yo.y-el.y)<90)paso=3};
$('aj').onclick=()=>$('panel').hidden=!$('panel').hidden;$('cerrar').onclick=()=>$('panel').hidden=true;
$('son').onclick=()=>{sonido=!sonido;$('son').textContent='Sonido: '+(sonido?'sí':'no')};
function viajar(a){casa=a;meta=null;dedo=false;pt.length=fx.length=0;const[x,y]=a?[512,830]:[225,365];yo.x=x;yo.y=y;el.x=x+45;el.y=y;medir();blip(523,.3);if(a){logro(1);decir('¡Nuestra Casa! Aquí se guardan los tesoros. Toca los cuadros para ver recuerdos.')}}
function mover(p,dx,dy,dt,v){
 if(!dx&&!dy){p.t=0;return}
 const m=Math.hypot(dx,dy);dx/=m;dy/=m;
 p.d=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
 if(!choca(p.x+dx*v*dt,p.y))p.x+=dx*v*dt;
 if(!choca(p.x,p.y+dy*v*dt))p.y+=dy*v*dt;
 p.t+=dt}
let antes=0;
function paint(ms){
 const t=ms/1000,dt=Math.min(.05,t-antes);antes=t;
 let dx=(tec.right||0)-(tec.left||0),dy=(tec.down||0)-(tec.up||0);
 if(meta){dx=meta.x-yo.x;dy=meta.y-yo.y;if(Math.hypot(dx,dy)<8){meta=null;dx=dy=0}}
 const ax=yo.x,ay=yo.y;if(accion||pesca||!$('album').hidden||enIntro)dx=dy=0;mover(yo,dx,dy,dt,170);
 if(accion&&(accion.t-=dt)<0)accion=null;
 if(!casa){if(Math.hypot(yo.x-225,yo.y-312)<30)viajar(true);
  const muelle=yo.x>260&&yo.x<390&&yo.y>1085;if(!muelle)armado=true;else if(armado){armado=false;meta=null;pesca={t:2+Math.random()*2};burbuja(yo,'b_flotador');decir('Lanzaste la caña. Cuando veas ❗ toca la pantalla.')}}
 else if(yo.y>868&&Math.abs(yo.x-512)<60)viajar(false);
 if(pesca&&(pesca.t-=dt)<-1.2){pesca=null;decir('Se escapó. Vuelve a la punta del muelle.')}
 if(paso==1&&(andado+=Math.hypot(yo.x-ax,yo.y-ay))>120)decir(pasos[paso=2]);
 if(yo.t&&Math.random()<.3)P(yo.x+azar(-12,12),yo.y,0,-15,.5,'#fff8',5);
 const nx=yo.x-el.x,ny=yo.y-el.y,l=Math.hypot(nx,ny);
 if(sigue){el.x=yo.x+(choca(yo.x+38,yo.y)?-38:38);el.y=yo.y;el.d=yo.d;el.t=yo.t}else el.t=0;
 if(yo.a||yo.v){yo.a+=yo.v*dt;yo.v-=900*dt;if(yo.a<=0)yo.a=yo.v=0}
 const MW=casa?1024:1254;el.a=sigue||Math.hypot(yo.x-el.x,yo.y-el.y)<60?yo.a:0;
 cam.x=Math.max(0,Math.min(MW-VW,yo.x-VW/2));cam.y=Math.max(0,Math.min(MW-VH,yo.y-VH/2));
 g.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);g.imageSmoothingEnabled=false;
 const F=casa?I.casa:I.mapa;if(F.width)g.drawImage(F,0,0,MW,MW);
 if(casa){[['corazon',688,385],['copa',745,385],['diamante',806,385],['moneda',866,385],['manzana',925,385],['trebol',688,464],['bomba',746,464],['estrella',806,464],['pocion',866,464],['espada',925,464]].forEach(([n,x,y])=>{const m=I[n];const q=I['p_'+n];if(g0.ids.includes(n)&&q.width){const h=58*q.height/q.width;g.drawImage(q,x-29,y+48-h,58,h)}});
  g.fillStyle='#fdf3dc';g.fillRect(622,146,62,26);g.fillStyle='#1a1020';g.font='bold 18px monospace';g.fillText(juntos+'/10',631,165)}
 else{g.font='bold 22px "Pixelify Sans"';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#1a1020';g.fillStyle='#fff';const y=135+Math.sin(t*3)*5;g.strokeText('♥ Nuestra Casa',225,y);g.fillText('♥ Nuestra Casa',225,y);g.textAlign='left'}
 for(const c of cosas){if(casa||c.ok)continue;const im=I[c.n];if(!im.width)continue;
  const h=48,w=h*im.width/im.height;g.drawImage(im,c.x-w/2,c.y-h/2+Math.sin(t*3+c.x)*5,w,h);
  if(Math.hypot(yo.x-c.x,yo.y-25-c.y)<48){c.ok=1;juntos++;g0.ids.push(c.n);inventario();guardar();if(c.n=='espada')logro(4);if(juntos==10)logro(5);$('bolsa').textContent=juntos+' / 10';
   paso=3;fiesta(c.x,c.y,40);blip(880,.25);decir(juntos==10?'¡Juntaste los 10 tesoros! El más valioso eres tú. Te amo.':frases[c.n]+' Llevas '+juntos+' de 10.');amor(juntos==10?30:4)}}
 dibujarPareja(t);
 if(pesca){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(yo.x,yo.y-40);g.lineTo(yo.x-70,yo.y+25);g.stroke();g.fillStyle='#e8415f';g.fillRect(yo.x-76,yo.y+22,10,10);}
 for(let i=fx.length;i--;){const p=fx[i];p.y+=p.vy*dt;p.t-=dt;const c=I.corazon;if(c.width)g.drawImage(c,p.x,p.y,20,19);if(p.t<=0)fx.splice(i,1)}
 // efectos
 if(!casa){if(Math.random()<.25)P(azar(540,740),azar(60,190),azar(5,35),azar(20,40),4,Math.random()<.5?'#ff7bac':'#ffc1d9',7);
 if(Math.random()<.6){const a=[[770,710,160,110],[0,1180,1254,70],[900,0,354,110],[1090,630,90,50]][Math.floor(azar(0,4))];P(a[0]+azar(0,a[2]),a[1]+azar(0,a[3]),0,0,.5,'#fff',5)}
 P(560+azar(-6,6),548,azar(-30,30),azar(-70,-30),.7,'#bff0ff',4,200);
 for(const c of cosas)if(!c.ok&&Math.random()<.08)P(c.x+azar(-30,30),c.y+azar(-30,30),0,-20,.6,'#fff6a0',5);
 if(juntos==10&&Math.random()<.06)fiesta(cam.x+azar(0,VW),cam.y+azar(0,VH/2),40);
 }
 emitirEfectos(dt);dibujarParticulas(dt);dibujarBurbujas(dt);
 for(let i=ondas.length;i--;){const o=ondas[i];o.t+=dt;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.ellipse(o.x,o.y,8+o.t*50,4+o.t*25,0,0,7);g.stroke();if(o.t>.5)ondas.splice(i,1)}
 if(!casa)[[210,700],[640,210],[880,620],[380,880],[760,420]].forEach(([x,y],i)=>{const bx=x+Math.sin(t*.7+i)*60,by=y+Math.cos(t*1.1+i*2)*40,a=3+Math.abs(Math.sin(t*14+i))*7;g.fillStyle=['#ffd23f','#ff6fa5','#8fd8ff'][i%3];g.fillRect(bx-a,by-5,a,9);g.fillRect(bx+2,by-5,a,9)});
 g.setTransform(1,0,0,1,0,0);
 const sol=g.createRadialGradient(cv.width,0,0,cv.width,0,cv.height*.8);sol.addColorStop(0,'#ffb04766');sol.addColorStop(1,'#ffb04700');g.fillStyle=sol;g.fillRect(0,0,cv.width,cv.height);
 hablar(dt);if(enIntro)intro(dt);
 requestAnimationFrame(paint)}
const ic=$('intro'),ig=ic.getContext('2d');let enIntro=true,it=0,sale=0;
const suave=e=>{e=Math.max(0,Math.min(1,e));return e*e*(3-2*e)},mezcla=(a,b,e)=>a+(b-a)*e;
function gaviota(x,y,a){ig.strokeStyle='#fff';ig.lineWidth=a/4;ig.beginPath();ig.moveTo(x-a,y);ig.quadraticCurveTo(x-a/2,y-a*.7,x,y);ig.quadraticCurveTo(x+a/2,y-a*.7,x+a,y);ig.stroke()}
function intro(dt){
 const q=Math.min(devicePixelRatio||1,2),W=ic.clientWidth*q|0,H=ic.clientHeight*q|0,im=I.intro;
 if(ic.width!=W||ic.height!=H){ic.width=W;ic.height=H}
 if(!im.width)return;
 it+=dt;if(sale)sale+=dt;
 const c=Math.max(W/im.width,H/im.height),f=Math.min(c,W/540),a=suave(it/3.5),b=suave((it-3.5)/2),z=suave(sale/1);
 let k=mezcla(mezcla(c*1.3,c,a),f,b),x=mezcla(mezcla(390,860,a),671,b),y=mezcla(mezcla(580,430,a),378,b);
 k*=1+z*3;x=mezcla(x,820,z);y=mezcla(y,440,z);
 const lim=(v,ver,max)=>ver>=max?max/2:Math.max(ver/2,Math.min(max-ver/2,v));
 x=lim(x,W/k,im.width);y=lim(y,H/k,im.height);
 const fondo=ig.createLinearGradient(0,0,0,H);fondo.addColorStop(0,'#6b9fd0');fondo.addColorStop(1,'#14466b');ig.fillStyle=fondo;ig.fillRect(0,0,W,H);
 ig.imageSmoothingEnabled=false;ig.drawImage(im,W/2-x*k,H/2-y*k,im.width*k,im.height*k);
 for(let i=0;i<45;i++){const v=Math.max(0,Math.sin(it*3+i*1.7)),px=(i*137.5*q)%W,py=(i*91.3*q)%H,r=v*5*q;ig.fillStyle='#fff6b0';ig.fillRect(px-r,py,r*2,q*1.5);ig.fillRect(px,py-r,q*1.5,r*2)}
 for(let i=0;i<14;i++){const py=H-((it*(30+i*4)*q+i*97*q)%H),px=(i*83*q)%W+Math.sin(it+i)*20*q;ig.font=(12+i%4*5)*q+'px serif';ig.fillStyle=i%2?'#ff5c8a':'#ffd1e0';ig.fillText(i%3?'♥':'✿',px,py)}
 for(let i=0;i<4;i++)gaviota((it*(40+i*12)*q+i*130*q)%(W+60*q)-30*q,H*(.1+i*.05)+Math.sin(it*2+i)*8*q,(9+i*2)*q);
 ig.fillStyle=`rgba(0,0,0,${Math.max(0,1-it)})`;ig.fillRect(0,0,W,H);
 ig.fillStyle=`rgba(255,250,230,${z})`;ig.fillRect(0,0,W,H);
 if(it>5.5&&!sale)$('start').hidden=false;
 if(sale>1){enIntro=false;sale=0;ic.hidden=true;decir(pasos[paso])}
}
ic.onclick=()=>it=Math.max(it,5.5);
$('start').onclick=()=>{ac=ac||new AudioContext();$('start').hidden=true;sale=.01;[523,659,784,1047].forEach((f,i)=>setTimeout(()=>blip(f,.3),i*110))};
$('ver').onclick=()=>{$('panel').hidden=$('dialogo').hidden=true;enIntro=true;it=0;ic.hidden=false};
if(matchMedia('(prefers-reduced-motion:reduce)').matches)it=5.5;
requestAnimationFrame(paint);

function inventario(){$('inv').replaceChildren(...cosas.map(c=>{const d=document.createElement('i');if(g0.ids.includes(c.n)){const m=new Image();m.src=D[c.n];m.alt=c.n;d.append(m)}return d}))}
inventario();
// E / Enter = confirmar (A = izquierda ya está en el mapa de teclas)
addEventListener('keydown',e=>{if(!['e','E','Enter'].includes(e.key)||e.target.tagName=='BUTTON')return;
 if(enIntro){$('start').hidden?it=Math.max(it,5.5):$('start').click()}
 else if(pesca)cv.onpointerdown(e);else if(n<texto.length||!paso)$('dialogo').click();
 else if(Math.hypot(yo.x-el.x,yo.y-el.y)<90){$('menu').hidden=false;$('abrazo').focus()}});
addEventListener('keydown',e=>{if(e.key=='g'||e.key=='G')debug=!debug});
$('cal2').onclick=()=>{debug=!debug;$('panel').hidden=true};
