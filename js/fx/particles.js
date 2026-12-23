const ondas=[],pt=[],burbujas=[];
const azar=(a,b)=>a+Math.random()*(b-a);
function P(x,y,vx,vy,t,c,s=4,gr=0,ch){pt.push({x,y,vx,vy,t,c,s,gr,ch})}
function fiesta(x,y,k){for(let i=0;i<k;i++){const a=azar(0,7),v=azar(40,190);P(x,y,Math.cos(a)*v,Math.sin(a)*v,azar(.6,1.4),['#ffd23f','#ff4d8d','#5ad1ff','#fff'][i%4],6,150)}}
function amor(n){for(let i=0;i<n;i++)fx.push({x:(yo.x+el.x)/2+Math.random()*50-25,y:yo.y-70-Math.random()*20,vy:-25-Math.random()*40,t:1.6})}

function ancla(p,parte){const h=casa?122:88;return{x:p.x+(parte=='manos'?(p==yo?19:-19):0),y:p.y-p.a-{cabeza:h+6,manos:h*.32,pies:0}[parte]}}
function burbuja(quien,tipo,t=1.8){burbujas.push({quien,tipo,t})}
let aireAntes=0,picado=false;
function emitirEfectos(dt){
 const toca=r=>Math.random()<r*dt,m=ancla(yo,'manos');
 if(yo.a>0!=aireAntes>0)for(const p of[yo,el])for(let i=0;i<7;i++)P(p.x+azar(-16,16),p.y,azar(-45,45),azar(-30,-5),.45,'#e3cfa8',6);
 aireAntes=yo.a;
 const amorosa=accion&&['abrazo','beso'].includes(accion.k);
 if((amorosa&&toca(9))||(sigue&&!accion&&toca(1.2)))P((yo.x+el.x)/2+azar(-22,22),m.y-(amorosa?55:0),azar(-8,8),azar(-40,-20),1.2,'#ff4d6d',20,0,'♥');
 if(accion&&accion.k=='saltar'&&toca(10))P((yo.x+el.x)/2+azar(-45,45),yo.y,azar(-30,30),azar(-25,-5),.45,'#e3cfa8',6);
 if(pesca&&pesca.t<0&&!picado)burbuja(yo,'!',1.2);
 picado=!!pesca&&pesca.t<0;
 if(casa){if(toca(6))P(800+azar(-18,18),645,azar(-6,6),azar(-40,-20),1.1,'#fff9',7);
  if(toca(1.5))P(245+azar(-20,20),535,azar(-10,10),-30,1.6,'#fff3b0',24,0,Math.random()<.5?'♪':'♫')}}
function dibujarParticulas(dt){
 for(let i=pt.length;i--;){const p=pt[i];p.t-=dt;p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.fillStyle=p.c;
  if(p.ch){g.font=p.s+'px serif';g.fillText(p.ch,p.x,p.y)}else g.fillRect(p.x,p.y,p.s,p.s);
  if(p.t<=0)pt.splice(i,1)}}
function dibujarBurbujas(dt){
 for(let i=burbujas.length;i--;){const b=burbujas[i],a=ancla(b.quien,'cabeza');b.t-=dt;
  if(b.tipo=='!'){g.font='bold 40px monospace';g.lineWidth=6;g.strokeStyle='#1a1020';g.fillStyle='#ffd23f';g.strokeText('!',a.x+22,a.y);g.fillText('!',a.x+22,a.y)}
  else{const m=I[b.tipo];if(m.width)g.drawImage(m,a.x+10,a.y-34,m.width,m.height)}
  if(b.t<=0)burbujas.splice(i,1)}}
