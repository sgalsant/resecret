// 1. Dibuja lo que se ve en pantallas, servidores y teclados, y lo guarda en tex/.
const {chromium}=require('playwright');const D=__dirname+'/tex/';const N=__dirname+'/node_modules/';
let sem=7;const R=()=>(sem=(sem*16807)%2147483647)/2147483647;
const C='#7fdcff',A='#ffc24a',V='#ff5b45',G='#6ff0b8';
const marco=(w,h,t,x,bg='#03121b')=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="DejaVu Sans Mono,monospace" fill="${C}"><rect width="${w}" height="${h}" fill="${bg}"/>${t?`<rect width="${w}" height="${h*.075}" fill="#0d4057"/><text x="${h*.03}" y="${h*.055}" font-size="${h*.045}" fill="#e6faff">${t}</text>`:''}${x}</svg>`;
const onda=(x,y,w,h,c,n=60,f=i=>R()-.5,sw=3)=>`<path d="M${Array.from({length:n},(_,i)=>`${(x+w*i/(n-1)).toFixed(1)} ${(y+h*f(i)).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const texto=(x,y,w,n,s,c=C)=>Array.from({length:n},(_,i)=>{let d='',a=x;while(a<x+w*(.45+R()*.5)){const l=s*(1+R()*4);d+=`<rect x="${a}" y="${y+i*s*1.9}" width="${l}" height="${s*.8}" fill="${i%5===2?A:c}" opacity="${.45+R()*.5}"/>`;a+=l+s*.7}return d}).join('');
const barras=(x,y,w,h,n,c)=>Array.from({length:n},(_,i)=>{const k=h*(.2+R()*.8);return`<rect x="${x+w*i/n}" y="${y+h-k}" width="${w/n*.7}" height="${k}" fill="${i%4===3?A:c}"/>`}).join('');
const T={};
require('fs').mkdirSync(D,{recursive:true});
(async()=>{
 const geo=await import(N+'d3-geo/dist/d3-geo.mjs'),topo=require(N+'topojson-client');const land=topo.feature(require(N+'world-atlas/land-110m.json'),'land'),bor=topo.mesh(require(N+'world-atlas/countries-110m.json'),'countries');
 // principal 2400x900
 {const w=2400,h=900,pr=geo.geoNaturalEarth1().fitExtent([[430,95],[1970,850]],{type:'Sphere'}),p=geo.geoPath(pr);const pt=(a,b)=>pr([a,b]);
  const pts=[[-15.4,28.1,A],[-74,40.7,C],[2.3,48.8,C],[78,-28,V],[139.7,35.7,C],[-46.6,-23.5,C],[18.4,-33.9,A],[77.2,28.6,C],[151,-33.8,C],[-118,34,C]];
  let x=`<path d="${p(geo.geoGraticule10())}" fill="none" stroke="#1c5670" stroke-width="1.5"/><path d="${p(land)}" fill="#1f7d9f"/><path d="${p(bor)}" fill="none" stroke="#7fdcff" stroke-width="1.6" opacity=".7"/>`;
  for(const q of pts.slice(1))x+=`<path d="${p({type:'LineString',coordinates:[pts[0].slice(0,2),q.slice(0,2)]})}" fill="none" stroke="${q[2]}" stroke-width="3.5" opacity=".85"/>`;
  for(const q of pts){const[a,b]=pt(q[0],q[1]);x+=`<circle cx="${a}" cy="${b}" r="9" fill="#fff"/><circle cx="${a}" cy="${b}" r="20" fill="none" stroke="${q[2]}" stroke-width="4"/>`}
  const[a,b]=pt(78,-28);x+=`<path d="M${a-55} ${b-30}v-25h25M${a+55} ${b-30}v-25h-25M${a-55} ${b+30}v25h25M${a+55} ${b+30}v25h-25" fill="none" stroke="${V}" stroke-width="6"/>`;
  x+=`<g><text x="40" y="130" font-size="30" fill="#e6faff">ENLACES</text>${texto(40,160,340,13,13)}<text x="40" y="560" font-size="30" fill="#e6faff">CARGA</text>${barras(40,590,340,240,16,C)}</g><g><text x="2020" y="130" font-size="30" fill="#e6faff">SEÑAL</text>${onda(2020,230,340,130,G,90)}${onda(2020,360,340,90,A,90)}<text x="2020" y="490" font-size="30" fill="#e6faff">ACCESOS</text>${Array.from({length:24},(_,i)=>`<rect x="${2020+i%6*58}" y="${520+(i/6|0)*58}" width="46" height="46" fill="${i===23?A:G}" opacity="${.55+R()*.45}"/>`).join('')}${texto(2020,770,340,4,12)}</g>`;
  T.main=marco(w,h,'RED GLOBAL',x)}
 // radar
 {let x='<defs><radialGradient id="s"><stop offset="0" stop-color="#6ff0b8" stop-opacity=".1"/><stop offset="1" stop-color="#6ff0b8" stop-opacity=".25"/></radialGradient></defs>';for(const r of[80,160,240])x+=`<circle cx="400" cy="325" r="${r}" fill="${r===240?'url(#s)':'none'}" stroke="${G}" stroke-width="3"/>`;x+=`<path d="M160 325h480M400 85v480" stroke="${G}" opacity=".6" stroke-width="2"/>`;for(let i=0;i<40;i++){const a=-1.5+i*.02;x+=`<path d="M400 325L${400+240*Math.cos(a)} ${325+240*Math.sin(a)}L${400+240*Math.cos(a+.025)} ${325+240*Math.sin(a+.025)}z" fill="${G}" opacity="${i/40*.8}"/>`}for(const[a,b,c]of[[470,210,V],[320,270,G],[350,430,G],[520,400,A],[440,290,G]])x+=`<circle cx="${a}" cy="${b}" r="10" fill="${c}"/>`;T.radar=marco(800,600,'RADAR',x+texto(20,80,120,8,10,G)+texto(670,420,110,7,10,G),'#02140f')}
 // satélite: la Tierra desde órbita
 {const pr=geo.geoOrthographic().rotate([10,-25,10]).scale(420).translate([400,640]),p=geo.geoPath(pr);T.sat=marco(800,600,'SATÉLITE',`<path d="${p({type:'Sphere'})}" fill="#0c3f63" stroke="#8fe0ff" stroke-width="6"/><path d="${p(land)}" fill="#3f9a78"/><path d="${p(geo.geoGraticule10())}" fill="none" stroke="#7fdcff" opacity=".35" stroke-width="2"/><path d="M20 400Q400 -40 790 330" fill="none" stroke="${A}" stroke-width="4" stroke-dasharray="16 12"/><g transform="translate(405 168) rotate(-6)"><rect x="-22" y="-26" width="44" height="52" fill="#eef8fc"/><path d="M-120-18h84v36h-84zM36-18h84v36h-84z" fill="#3f78c9" stroke="#dff4ff" stroke-width="4"/></g>`)}
 // comunicaciones y sensores
 T.com1=marco(800,500,'COMUNICACIONES',[0,1,2,3].map(i=>onda(30,110+i*100,740,70,[V,A,C,G][i],120,j=>Math.sin(j*(.35+i*.2))*Math.sin(j*.07)*.5+(R()-.5)*.12,4)).join(''),'#160806');
 T.com2=marco(800,500,'CANALES',texto(30,70,420,20,10)+barras(500,90,270,160,12,V)+barras(500,290,270,160,12,C));
 T.sen1=marco(800,500,'SENSORES',barras(30,80,740,200,34,A)+onda(30,390,740,110,C,100),'#120d02');
 T.sen2=marco(800,500,'ESTADO',[[200,250,.8,C],[560,180,.55,A],[620,370,.9,G]].map(([a,b,k,c],i)=>{const r=i?75:130,L=2*Math.PI*r;return`<circle cx="${a}" cy="${b}" r="${r}" fill="none" stroke="#174557" stroke-width="26"/><circle cx="${a}" cy="${b}" r="${r}" fill="none" stroke="${c}" stroke-width="26" stroke-dasharray="${L*k} ${L}"/><text x="${a}" y="${b+14}" font-size="40" text-anchor="middle" fill="#fff">${Math.round(k*100)}</text>`}).join(''));
 T.gua1=marco(800,500,'GUARDIA',texto(30,70,500,20,10)+Array.from({length:12},(_,i)=>`<rect x="${580+i%3*65}" y="${80+(i/3|0)*95}" width="52" height="80" fill="${i===4?A:'#1d6d8a'}"/>`).join(''));
 T.gua2=marco(800,500,'PLANO',`<g fill="none" stroke="${C}" stroke-width="5"><path d="M60 80h680v380H60zM60 260h250M310 80v100M310 230v230M500 80v160h240M500 300v160M310 350h190"/></g><circle cx="410" cy="200" r="14" fill="${A}"/><circle cx="620" cy="380" r="14" fill="${V}"/>`);
 T.reg1=marco(800,500,'REGISTRO',texto(30,70,740,22,10,A),'#120d02');
 T.reg2=marco(800,500,'TRÁFICO',onda(30,180,740,160,A,80)+onda(30,360,740,140,C,80),'#120d02');
 // frontales de servidor: color y emisión
 const col=[],emi=[];const W=640,H=2048;let y=40;const q=(a,x,y,w,h,c,o='')=>a.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${o}/>`);
 while(y<H-60){const k=[44,44,88,88,132][R()*5|0],h=Math.min(k,H-50-y);if(h<40)break;const tono=['#23272b','#1a1d20','#2b3034','#15181a'][R()*4|0];q(col,24,y+2,W-48,h-4,tono,'rx="3"');q(col,24,y+2,W-48,2,'#555d63');q(col,24,y+h-4,W-48,2,'#08090a');q(col,30,y+h/2-5,12,10,'#6b747a');q(col,W-42,y+h/2-5,12,10,'#6b747a');
  const tipo=R();if(h>80&&tipo<.6){for(let r=0;r<(h/40|0);r++)for(let i=0;i<8;i++){const x=54+i*58,yy=y+8+r*40;q(col,x,yy,54,34,'#0c0e10','rx="2"');q(col,x+4,yy+4,36,26,'#30363b');for(let b=0;b<5;b++)q(col,x+7,yy+7+b*4.600,30,2,'#0b0d0e');if(R()<.93)q(emi,x+44,yy+6,6,7,R()<.85?'#2fd0ff':A);if(R()<.55)q(emi,x+44,yy+18,6,7,G)}q(emi,540,y+14,40,5,C)}
  else if(tipo<.8){for(let i=0;i<24;i++){const x=56+i*19;q(col,x,y+h/2-4,15,15,'#050606');if(R()<.8)q(emi,x+1,y+h/2-11,5,4,R()<.7?G:A);if(R()<.6)q(emi,x+9,y+h/2-11,5,4,G)}q(emi,540,y+h/2-6,52,13,'#1aa0d8')}
  else{for(let i=0;i<46;i++)q(col,56+i*9,y+9,5,h-18,'#060708');for(let i=0;i<4;i++)q(emi,500+i*22,y+h/2-4,9,9,[C,G,A,C][R()*4|0])}
  y+=h}
 const sv=(a,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${a.join('')}</svg>`;T.rackc=sv(col,'#0b0d0f');T.racke=sv(emi,'#000');
 // teclado/panel de consola
 {const c=[],e=[];for(let f=0;f<5;f++)for(let i=0;i<22;i++){const x=20+i*35,yy=20+f*44;q(c,x,yy,30,36,'#17191c','rx="4"');q(c,x+2,yy+2,26,28,'#262a2e','rx="3"');if(R()<.3)q(e,x+6,yy+10,18,12,[C,A,V,G,C][R()*5|0],'rx="2"');else q(e,x+11,yy+11,8,8,'#345')}
 const k=(a,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="250" viewBox="0 0 800 250"><rect width="800" height="250" fill="${bg}"/>${a.join('')}</svg>`;T.tecc=k(c,'#0c0e10');T.tece=k(e,'#000')}
 const b=await chromium.launch();await Promise.all(Object.entries(T).map(async([n,s])=>{const[,w,h]=s.match(/width="(\d+)" height="(\d+)"/);const p=await b.newPage({viewport:{width:+w,height:+h}});await p.setContent(`<body style="margin:0">${s.replace('<svg','<svg style="display:block"')}`);await p.screenshot({path:D+n+'.png'});await p.close()}));await b.close();console.log(Object.keys(T).join(' '))})().catch(e=>{console.log('FALLO',e);process.exit(1)})
