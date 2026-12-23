const tabs=document.querySelectorAll('#tabs button');tabs.forEach(button=>button.addEventListener('click',()=>{tabs.forEach(x=>x.classList.remove('active'));document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));button.classList.add('active');document.getElementById(button.dataset.tab).classList.add('active');const nav=document.getElementById('tabs');
// Si el contenido de la pestaña queda fuera de la vista (p. ej. en celular), se lleva justo debajo del menú
const mainEl=document.querySelector('main'),target=mainEl.getBoundingClientRect().top+window.scrollY-nav.offsetHeight;
const navTop=nav.getBoundingClientRect().top;if(Math.abs(window.scrollY-target)>4&&(navTop>window.innerHeight*.35||window.scrollY>target))window.scrollTo({top:target,behavior:'smooth'});}));function update(){const diff=Math.max(0,new Date('2027-04-24T16:30:00-05:00')-new Date());const seconds=Math.floor(diff/1000);document.getElementById('days').textContent=Math.floor(seconds/86400);document.getElementById('hours').textContent=Math.floor(seconds/3600)%24;document.getElementById('minutes').textContent=Math.floor(seconds/60)%60;document.getElementById('seconds').textContent=seconds%60}update();setInterval(update,1000);
const setNavH=()=>document.documentElement.style.setProperty('--nav-h',document.getElementById('tabs').offsetHeight+'px');setNavH();window.addEventListener('resize',setNavH);
// Bloqueo de scroll del fondo al abrir ventanas (overflow:hidden no basta en iPhone)
let lockY=0;
const lockScroll=()=>{if(document.body.classList.contains('modal-lock'))return;lockY=window.scrollY||window.pageYOffset;document.body.style.top=-lockY+'px';document.body.classList.add('modal-lock')};
const unlockScroll=()=>{if(!document.body.classList.contains('modal-lock'))return;document.body.classList.remove('modal-lock');document.body.style.top='';window.scrollTo(0,lockY)};
const isTouch=window.matchMedia('(hover:none)').matches;
const music=new Audio('song.mp3?v=3');music.loop=true;music.preload='none';music.setAttribute('playsinline','');
// song.mp3 ya viene recortado desde el 2:15,7 de la canción, justo antes de que entre la frase del piano: empieza ahí al instante y, al terminar, se repite desde ahí
const startMusic=e=>{if(e&&e.target===musicBtn)return;music.play().catch(()=>{})};
// Respaldo: si el navegador no deja sonar la canción al abrir el sobre, empieza con la siguiente interacción
const musicFallback=()=>{['click','pointerdown','keydown','touchend'].forEach(e=>document.addEventListener(e,startMusic));music.addEventListener('play',()=>['click','pointerdown','keydown','touchend'].forEach(e=>document.removeEventListener(e,startMusic)),{once:true})};
// Bienvenida: el sobre ocupa toda la pantalla, la solapa se levanta y aparece la tarjeta.
// Al raspar el óvalo se descubre la foto y salen los datos uno a uno; el botón lleva a la página
const envIntro=document.getElementById('envIntro');
if(envIntro){
  const $=sel=>envIntro.querySelector(sel);
  const envBtn=$('#envBtn'),flap=$('.env-flap'),face=$('.env-flap-face'),shade=$('.env-flap-shade'),shadow=$('.env-shadow'),
        pocket=$('.env-pocket'),liner=$('.env-liner'),seal=$('.env-seal'),card=$('.env-paper'),box=$('.card-in'),frameSvg=$('.card-frame'),
        scratch=$('.scratch'),coat=$('.scratch-foil'),lip=$('.scratch-lip'),film=$('.scratch-film'),dust=$('.card-dust'),enter=$('.card-enter');
  lockScroll();
  const clamp=v=>v<0?0:v>1?1:v,prog=(t,a,d)=>clamp((t-a)/d),easeSine=x=>.5-.5*Math.cos(Math.PI*x);
  const dpr=Math.max(1,Math.min(window.devicePixelRatio||1,2)); // nunca menos de 1: con el zoom alejado se vería borroso
  const paper=new Image();paper.src='INVITACION/papel-verde.webp';
  const canvasCtx=(c,w,h,r)=>{c.width=Math.round(w*r);c.height=Math.round(h*r);c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(r,r);return g};

  // ---- Sobre ----
  // Todo se dibuja a la medida de la pantalla: así no se deforma ni en celular ni en computadora
  let W=0,H=0,tipY=0;
  const drawEnvelope=()=>{
    W=envIntro.clientWidth;H=envIntro.clientHeight;if(!W||!H)return;
    const wide=W>H,sh=H*(wide?.12:.25),tip=H*(wide?.6:.555),r=Math.min(W*.09,64);
    // Punta redondeada: cuánto sube respecto al vértice
    const half=Math.atan(W/2/(tip-sh));tipY=tip-r*(1/Math.sin(half)-1);
    const fill=g=>{if(paper.naturalWidth){const p=g.createPattern(paper,'repeat');if(p.setTransform)p.setTransform(new DOMMatrix().scale(.8));return p}return '#a4ab88'};
    const flapPath=g=>{g.beginPath();g.moveTo(-4,-4);g.lineTo(W+4,-4);g.lineTo(W+4,sh);g.arcTo(W/2,tip,-4,sh,r);g.lineTo(-4,sh);g.closePath()};
    // Cuerpo: dos lados que forman la boca del sobre y la pieza de abajo encima
    const g=canvasCtx(pocket,W,H,dpr),tex=fill(g),mouth=tip-H*.07;
    // La punta de la pieza de abajo monta sobre el vértice de la boca, descontando su redondeo
    const apex=mouth-H*.014-r*.9*(1/Math.sin(Math.atan(W/2/(H*.9-mouth)))-1);
    const piece=path=>{
      g.save();g.shadowColor='rgba(48,45,25,.42)';g.shadowBlur=12*dpr;g.shadowOffsetY=-1*dpr;path();g.fillStyle=tex;g.fill();g.restore();
      path();g.strokeStyle='rgba(240,243,215,.6)';g.lineWidth=1.3;g.stroke();
    };
    piece(()=>{g.beginPath();g.moveTo(-4,sh-H*.06);g.lineTo(W/2,mouth);g.lineTo(W+4,sh-H*.06);g.lineTo(W+4,H+4);g.lineTo(-4,H+4);g.closePath()});
    piece(()=>{g.beginPath();g.moveTo(-4,H*.9);g.arcTo(W/2,apex,W+4,H*.9,r*.9);g.lineTo(W+4,H*.9);g.lineTo(W+4,H+4);g.lineTo(-4,H+4);g.closePath()});
    const lg=g.createLinearGradient(0,mouth,0,H);lg.addColorStop(0,'rgba(255,255,235,.1)');lg.addColorStop(1,'rgba(50,50,20,.16)');
    g.globalCompositeOperation='source-atop';g.fillStyle=lg;g.fillRect(0,0,W,H);
    // Solapa, con un velo oscuro aparte para cambiar la luz mientras gira
    const fh=Math.ceil(tip),f=canvasCtx(face,W,fh,dpr);
    flapPath(f);f.fillStyle=fill(f);f.fill();
    const fg=f.createLinearGradient(0,0,0,tipY);fg.addColorStop(0,'rgba(40,42,18,.12)');fg.addColorStop(.35,'rgba(255,255,235,.06)');fg.addColorStop(1,'rgba(255,255,235,.17)');
    f.fillStyle=fg;f.fill();f.strokeStyle='rgba(244,247,222,.8)';f.lineWidth=2.4;f.stroke();
    const d=canvasCtx(shade,W,fh,.5);flapPath(d);d.fillStyle='#26280f';d.fill();
    // Sombra ya difuminada, a baja resolución: solo se estira, no se recalcula en cada cuadro
    const q=.25,s=canvasCtx(shadow,W,fh+60,q);
    s.shadowColor='rgba(38,38,16,1)';s.shadowBlur=20*q;s.shadowOffsetX=W*3*q;s.translate(-W*3,0);flapPath(s);s.fill();
    flap.style.width=W+'px';flap.style.height=fh+'px';
    const sz=Math.min(W*.42,H*.25,230);seal.style.width=seal.style.height=sz+'px';seal.style.left=W/2-sz/2+'px';seal.style.top=tipY-sz*.76+'px';
    pose(0);
  };
  // a: 0 = cerrada, 1 = levantada del todo. La bisagra es el borde superior de la pantalla
  const pose=a=>{
    const th=a*Math.PI/2,P=H*2,c=Math.cos(th),s=Math.sin(th),k=P/(P-tipY*s);
    flap.style.transform='perspective('+P+'px) rotateX('+(a*90).toFixed(3)+'deg)';
    flap.style.visibility=a>=1?'hidden':'';
    shade.style.opacity=(.34*s*s).toFixed(3);
    // La sombra se separa de la punta y se suaviza cuanto más se levanta el papel
    shadow.style.transform='translate3d(0,'+(4+H*.012*s)+'px,0) scale('+(1+.03*s)+','+(c*k+.13*s*c+.02*s).toFixed(4)+')';
    shadow.style.opacity=(.5-.22*s)*clamp((1-a)*5);
    liner.style.setProperty('--dim',(.5*(1-s)).toFixed(3));
  };

  // ---- Tarjeta ----
  const drawFrame=()=>{
    const w=box.offsetWidth,h=box.offsetHeight;if(!w)return;
    // Marco con esquinas entrantes; la luz y la sombra corridas 1 px dan el relieve
    const path=(i,r)=>{const a=i,b=w-i,c=h-i,n=7,q=r+n;return`M${a+q} ${a}H${b-q}v${n}a${r} ${r} 0 0 0 ${r} ${r}h${n}V${c-q}h${-n}a${r} ${r} 0 0 0 ${-r} ${r}v${n}H${a+q}v${-n}a${r} ${r} 0 0 0 ${-r} ${-r}h${-n}V${a+q}h${n}a${r} ${r} 0 0 0 ${r} ${-r}Z`};
    const d=path(2,16)+path(9,16);
    frameSvg.setAttribute('viewBox','0 0 '+w+' '+h);
    frameSvg.innerHTML='<path d="'+d+'" stroke="#fff" transform="translate(1.1 1.1)"/><path d="'+d+'" stroke="#bfae8f"/>';
  };
  let sw=0,shh=0,touched=false,uncovered=false,wear=new Float32Array(26*26),total=0,last=null;
  const GRID=26,DONE=.8; // cada celda acumula desgaste; se da por raspada al llegar a DONE
  const drawCoat=()=>{
    if(touched)return;
    sw=scratch.clientWidth;shh=scratch.clientHeight;if(!sw)return;
    // Debajo de la lámina va una copia oscura que se raspa un poco menos: asoma por el borde como su grosor y su sombra
    const u=canvasCtx(lip,sw,shh,dpr);u.fillStyle='rgba(52,34,12,.62)';u.fillRect(0,0,sw,shh);
    // Y sobre la foto, un residuo dorado translúcido que se va limpiando de a poco con cada pasada
    const v=canvasCtx(film,sw,shh,dpr);v.fillStyle='rgba(203,178,130,.86)';v.fillRect(0,0,sw,shh);
    const g=canvasCtx(coat,sw,shh,dpr);
    [coat,lip,film].forEach(c=>{c.style.width=c.style.height=''}); // la medida la da el CSS
    // Lámina metálica champán: bandas de luz, trama fina de seguridad y grano
    const l=g.createLinearGradient(0,shh*.1,sw,shh*.9);
    [[0,'#b89a63'],[.16,'#dcc593'],[.3,'#f0dfb8'],[.42,'#cfb27a'],[.58,'#c2a269'],[.7,'#ecd9ae'],[.84,'#cdb07a'],[1,'#a98a55']].forEach(([p,c])=>l.addColorStop(p,c));
    g.fillStyle=l;g.fillRect(0,0,sw,shh);
    g.lineWidth=.5;
    for(let k=0;k<2;k++){
      g.strokeStyle=k?'rgba(255,248,225,.28)':'rgba(110,78,34,.2)';g.beginPath();
      for(let y=-12;y<shh+12;y+=5)for(let x=0;x<=sw;x+=4){const yy=y+k*1.1+Math.sin(x/sw*Math.PI*6+(y%10?Math.PI:0))*4;x?g.lineTo(x,yy):g.moveTo(x,yy)}
      g.stroke();
    }
    const n=document.createElement('canvas');n.width=coat.width;n.height=coat.height;
    const m=n.getContext('2d'),im=m.createImageData(n.width,n.height),p=im.data;
    for(let i=0;i<p.length;i+=4){const r=Math.random(),w=r>.5;p[i]=w?255:70;p[i+1]=w?246:48;p[i+2]=w?220:18;p[i+3]=r>.99?150:Math.random()*38}
    m.putImageData(im,0,0);g.drawImage(n,0,0,sw,shh);v.globalCompositeOperation='source-atop';v.drawImage(n,0,0,sw,shh);
    // Canto: luz arriba y sombra abajo, como una pieza con relieve
    const e=g.createLinearGradient(0,0,0,shh);e.addColorStop(0,'rgba(255,250,232,.85)');e.addColorStop(.45,'rgba(255,250,232,0)');e.addColorStop(.55,'rgba(96,66,26,0)');e.addColorStop(1,'rgba(96,66,26,.5)');
    g.strokeStyle=e;g.lineWidth=4;g.beginPath();g.ellipse(sw/2,shh/2,sw/2,shh/2,0,0,Math.PI*2);g.stroke();
    g.textAlign='center';g.textBaseline='middle';
    const lines=t('RASPA PARA DESCUBRIR').split(/ (?=PARA|TO )/),fs=Math.max(11,sw*.052);
    g.font=fs+"px 'Baskervville',serif";if('letterSpacing' in g)g.letterSpacing=fs*.24+'px';
    [['rgba(255,250,232,.8)',.8],['#5a2d16',0]].forEach(([c,d])=>{g.fillStyle=c;lines.forEach((s,i)=>g.fillText(s,sw/2+fs*.12,shh/2+d+(i-(lines.length-1)/2)*fs*1.7))});
    total=0;for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++)if(inside(x,y))total++;
  };
  const inside=(x,y)=>{const a=(x+.5)/GRID*2-1,b=(y+.5)/GRID*2-1;return a*a+b*b<=1};
  // La uña son muchos puntos de contacto que raspan a ratos: la primera pasada levanta casi toda la lámina pero deja
  // vetas y residuo, y la segunda limpia. Las vetas siguen la dirección del trazo
  const tips=Array.from({length:46},(_,i)=>{const d=Math.sqrt((i+.5)/46)*1.08,a=i*2.39996;return{x:Math.cos(a)*d,y:Math.sin(a)*d,d,w:.05+Math.random()*.06,on:false,left:0}});
  const soft=document.createElement('canvas');soft.width=soft.height=64;
  {const g=soft.getContext('2d'),l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'rgba(0,0,0,1)');l.addColorStop(.6,'rgba(0,0,0,.8)');l.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=l;g.fillRect(0,0,64,64)}
  const scrape=(x0,y0,x1,y1,r,press=1)=>{
    const g=coat.getContext('2d'),u=lip.getContext('2d'),v=film.getContext('2d');
    g.globalCompositeOperation=u.globalCompositeOperation=v.globalCompositeOperation='destination-out';
    g.lineCap=u.lineCap='round';g.strokeStyle=u.strokeStyle='#000';
    const len=Math.hypot(x1-x0,y1-y0);
    for(const q of tips){
      if((q.left-=len)<=0){q.on=Math.random()<(q.d<.6?.74:q.d<.85?.56:.32)*press;q.left=r*(.2+Math.random()*(q.on?2.2:1.3))}
      if(!q.on)continue;
      const a=x0+q.x*r,b=y0+q.y*r,c=x1+q.x*r+.01,d=y1+q.y*r,w=q.w*r*2*1.25;
      g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();
      // Corrida hacia abajo y a la derecha: la lámina proyecta su sombra sobre la foto
      u.lineWidth=w+.5;u.beginPath();u.moveTo(a+.7,b+1);u.lineTo(c+.7,d+1);u.stroke();
    }
    v.globalAlpha=Math.min(1,.62*len/r*press);v.drawImage(soft,x1-r*1.1,y1-r*1.1,r*2.2,r*2.2);v.globalAlpha=1;
  };
  // Virutas: se quedan a los lados del trazo y la siguiente pasada las barre
  const crumbs=(x0,y0,x1,y1,r)=>{
    const g=coat.getContext('2d'),len=Math.hypot(x1-x0,y1-y0);if(len<.5)return;
    const nx=-(y1-y0)/len,ny=(x1-x0)/len;
    g.globalCompositeOperation='source-over';
    for(let i=len*.3+Math.random();i>1;i--){
      const f=Math.random(),e=(Math.random()<.5?-1:1)*r*(.86+Math.random()*Math.random()*.6),s=.5+Math.random()*Math.random()*1.9;
      g.save();g.translate(x0+(x1-x0)*f+nx*e,y0+(y1-y0)*f+ny*e+Math.random()*2);g.rotate(Math.random()*6.3);
      const chip=()=>{g.beginPath();g.moveTo(-s,-s*.4);g.lineTo(s*.3,-s*.7);g.lineTo(s,s*.2);g.lineTo(-s*.2,s*.6);g.closePath();g.fill()};
      g.fillStyle='rgba(40,25,8,.4)';g.translate(.5,.7);chip();g.translate(-.5,-.7);
      g.fillStyle=['#e9d5a6','#c9ab72','#a88752','#f4e7c6'][Math.floor(Math.random()*4)];chip();g.restore();
    }
  };
  const covered=()=>{let n=0;for(let b=0;b<GRID;b++)for(let a=0;a<GRID;a++)if(wear[b*GRID+a]>=DONE&&inside(a,b))n++;return n/total};
  let speed=0,lastT=0,moved2=0;
  const rub=(x,y)=>{
    if(uncovered)return;
    if(!touched){touched=true;scratch.classList.add('is-touched')}
    const now=performance.now(),p=last||{x,y},dist=Math.hypot(x-p.x,y-p.y);
    if(last&&dist<1.2)return;
    // Velocidad suavizada, en anchos de óvalo por segundo: al pasar rápido la uña agarra menos
    const v=dist/sw/Math.max(.008,(now-lastT)/1000);speed+=(Math.min(6,v)-speed)*.3;lastT=now;moved2+=dist;
    const r=Math.max(13,sw*.072),press=1-.3*clamp((speed-1.2)/4),n=Math.max(1,Math.ceil(dist/(r*.3)));
    for(let i=0;i<n;i++){
      const ax=p.x+(x-p.x)*i/n,ay=p.y+(y-p.y)*i/n,bx=p.x+(x-p.x)*(i+1)/n,by=p.y+(y-p.y)*(i+1)/n;
      scrape(ax,ay,bx,by,r,press);
      // El desgaste se lleva en una cuadrícula, sin leer píxeles (en el celular es lento)
      const add=.62*dist/n/r*press;
      for(let b=0;b<GRID;b++)for(let a=0;a<GRID;a++){const h=Math.hypot((a+.5)/GRID*sw-bx,(b+.5)/GRID*shh-by);if(h<r*1.15)wear[b*GRID+a]+=add}
    }
    crumbs(p.x,p.y,x,y,r);
    last={x,y};hiss(speed);
    if(covered()>=.84)uncover();
  };
  // Roce suave de la uña: ruido filtrado que sube con la velocidad. Si la canción está en pausa, no suena
  let ac=null,gain=null,quiet=0;
  const wakeSound=()=>{
    try{
      if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      ac=new C();const len=ac.sampleRate,buf=ac.createBuffer(1,len,len),d=buf.getChannelData(0);
      for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(Math.random()<.35?1:.45);
      const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=buf;s.loop=true;f.type='bandpass';f.frequency.value=3400;f.Q.value=.7;
      gain=ac.createGain();gain.gain.value=0;s.connect(f);f.connect(gain);gain.connect(ac.destination);s.start();
    }catch(e){ac=null}
  };
  let buzz=0;
  const hiss=v=>{
    const now=performance.now();
    // En Android, además, un cosquilleo muy corto mientras se raspa
    if(now-buzz>70&&navigator.vibrate){buzz=now;try{navigator.vibrate(4)}catch(e){}}
    if(!gain||music.paused)return;
    gain.gain.setTargetAtTime(.012+.045*clamp(v/4),ac.currentTime,.02);
    clearTimeout(quiet);quiet=setTimeout(hush,70);
  };
  const hush=()=>{if(gain)gain.gain.setTargetAtTime(0,ac.currentTime,.04)};
  // Lo que falta se desprende en pedazos, de lo más cercano al último trazo hacia afuera
  const flake=()=>{
    const from=last||{x:sw/2,y:shh/2},rest=[];
    for(let b=0;b<GRID;b++)for(let a=0;a<GRID;a++)if(wear[b*GRID+a]<DONE*1.6){const x=(a+.5)/GRID*sw,y=(b+.5)/GRID*shh;rest.push({x,y,k:Math.hypot(x-from.x,y-from.y)+Math.random()*sw*.25})}
    rest.sort((m,n)=>m.k-n.k);
    const t1=performance.now(),count=rest.length;let done=0;
    const step=now=>{
      const upto=Math.ceil(count*clamp((now-t1)/800));
      for(;done<upto;done++){const c=rest[done];const dx=(Math.random()-.5)*sw*.12,dy=(Math.random()-.5)*sw*.06;for(let k=0;k<2;k++)scrape(c.x-dx,c.y-dy,c.x+dx,c.y+dy,sw*.05,1.3)}
      if(done<count)requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const at=e=>{const o=coat.getBoundingClientRect();return[(e.clientX-o.left)*sw/o.width,(e.clientY-o.top)*shh/o.height]};
  let rubbing=false,taps=0,idle=0;
  coat.addEventListener('pointerdown',e=>{if(uncovered)return;wakeSound();clearTimeout(idle);rubbing=true;last=null;moved2=0;speed=0;lastT=performance.now();try{coat.setPointerCapture(e.pointerId)}catch(x){}rub(...at(e))});
  coat.addEventListener('pointermove',e=>{if(!rubbing)return;const all=e.getCoalescedEvents?e.getCoalescedEvents():[];(all.length?all:[e]).forEach(q=>rub(...at(q)))});
  const lift=()=>{
    if(!rubbing)return;rubbing=false;last=null;hush();if(uncovered)return;
    // Quien solo da toques, sin arrastrar, también llega a ver la foto. Los trazos cortos no cuentan como toque
    if(moved2<8&&++taps>=6)return uncover();
    // Si ya descubrió casi todo y se detiene, lo que queda se desprende solo
    idle=setTimeout(()=>{if(!rubbing&&covered()>=.62)uncover()},1800);
  };
  ['pointerup','pointercancel'].forEach(n=>coat.addEventListener(n,lift));
  // Teclado y lectores de pantalla (el click del ratón o del dedo llega con detail > 0)
  scratch.addEventListener('click',e=>{if(e.detail===0)uncover()});
  const uncover=()=>{
    if(uncovered)return;uncovered=touched=true;hush();flake();
    scratch.classList.add('is-done');scratch.setAttribute('aria-label',t('María Clara y Esteban'));card.classList.add('is-on');
    // Motas finas que se despegan del borde del óvalo y se apagan cerca de él, sin llegar a los textos
    const o=scratch.getBoundingClientRect(),rx=o.width/2,ry=o.height/2;
    for(let i=0;i<46;i++){
      const a=(i+Math.random())/46*Math.PI*2,c=Math.cos(a),s=Math.sin(a),v=10+Math.random()*20;
      mote(o.left+rx+c*(rx+4),o.top+ry+s*(ry+4),c*v,s*v*.7-4,1.1+Math.random()*1.1,Math.random()*.35);
    }
  };
  // Motas doradas: flotan despacio, titilan y se desvanecen (velocidades en px por segundo, vida en segundos)
  let bits=[],dustRaf=0,dg=null,dustT=0;
  const mote=(x,y,vx,vy,life,wait=0)=>{
    bits.push({x,y,vx,vy,life,t:-wait,s:.5+Math.random()*.9,p:Math.random()*6.3,c:['#c9a45f','#d9bd85','#b8925a'][Math.floor(Math.random()*3)]});
    if(!dustRaf){dustT=performance.now();dustRaf=requestAnimationFrame(drift)}
  };
  const drift=now=>{
    const dt=Math.min(.05,Math.max(0,(now-dustT)/1000)),slow=Math.exp(-1.5*dt);dustT=now;
    dg.save();dg.setTransform(1,0,0,1,0,0);dg.clearRect(0,0,dust.width,dust.height);dg.restore();
    bits=bits.filter(b=>(b.t+=dt)<b.life);
    for(const b of bits){
      if(b.t<0)continue;
      b.vx*=slow;b.vy*=slow;b.x+=b.vx*dt;b.y+=b.vy*dt;
      dg.globalAlpha=Math.sin(Math.PI*b.t/b.life)*(.6+.3*Math.sin(b.t*7+b.p));
      dg.fillStyle=b.c;dg.beginPath();dg.arc(b.x,b.y,b.s,0,7);dg.fill();
    }
    dg.globalAlpha=1;dustRaf=bits.length?requestAnimationFrame(drift):0;
  };
  // Cuenta regresiva: la misma de la página
  const tick=()=>['days','hours','minutes'].forEach(id=>{envIntro.querySelector('[data-c='+id+']').textContent=document.getElementById(id).textContent});
  tick();const ticker=setInterval(tick,1000);

  // ---- Secuencia ----
  // Tiempos (ms desde el toque): la solapa se levanta y, antes de que termine, el sobre se funde con la tarjeta
  const T={flapA:120,flapD:2700,card:2250};
  let t0=0,clock=0,shown=false,revealed=false,finished=false,songOn=false;
  const startSong=()=>{
    if(songOn)return;songOn=true;
    if(music.currentTime>.05)try{music.currentTime=0}catch(e){}
    music.play().catch(musicFallback);
  };
  const showCard=()=>{
    if(shown)return;shown=true;
    card.classList.add('is-shown');document.body.classList.add('env-card-on');startSong();
  };
  const frame=()=>{
    pose(easeSine(prog(clock,T.flapA,T.flapD)));
    seal.style.transform='scale('+(1-.06*Math.sin(prog(clock,0,260)*Math.PI))+')';
    if(clock>=T.card)showCard();
    // Si el teléfono se traba un instante, la animación sigue donde iba en lugar de dar un salto
    if(clock<T.flapA+T.flapD)requestAnimationFrame(now=>{clock+=Math.min(Math.max(now-t0,0),100);t0=now;frame()});
  };
  const finish=()=>{if(finished)return;finished=true;clearInterval(ticker);clearTimeout(idle);if(ac)ac.close().catch(()=>{});cancelAnimationFrame(dustRaf);envIntro.remove()};
  const reveal=()=>{
    if(revealed)return;revealed=true;
    unlockScroll();window.scrollTo(0,0);
    document.body.classList.remove('env-showing','env-card-on');startSong();
    envIntro.classList.add('is-gone');setTimeout(finish,1300);
  };
  enter.addEventListener('click',reveal);

  // Las imágenes se descargan antes de abrir; la canción después, para no competir con ellas
  const imgs=[...envIntro.querySelectorAll('img'),paper];
  let ready=false,opening=false;
  const drawAll=()=>{if(!opening)drawEnvelope();drawFrame();drawCoat();dg=canvasCtx(dust,envIntro.clientWidth,envIntro.clientHeight,dpr)};
  drawAll();
  const assets=Promise.all(imgs.map(i=>i.decode?i.decode().catch(()=>{}):null)).then(()=>{ready=true;drawAll();envIntro.classList.add('is-ready');if(!songOn){music.preload='auto';music.load()}});
  setTimeout(()=>envIntro.classList.add('is-ready'),2500);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawFrame();drawCoat()});
  document.addEventListener('langchange',()=>{if(!finished){drawFrame();drawCoat()}});
  window.addEventListener('resize',()=>{if(!finished)drawAll()});
  if('ResizeObserver' in window)new ResizeObserver(()=>{drawFrame();if(scratch.clientWidth!==sw||scratch.clientHeight!==shh)drawCoat()}).observe(box);
  const openEnvelope=()=>{
    if(opening)return;opening=true;
    // iPhone solo deja sonar audio que se inició en un toque: se inicia y se pausa al instante (sin sonido)
    // para desbloquearlo, y suena de verdad cuando aparece la tarjeta
    music.play().catch(()=>{});music.pause();wakeSound();
    if(ready)startOpening();else Promise.race([assets,new Promise(r=>setTimeout(r,1500))]).then(startOpening);
  };
  const startOpening=()=>{
    if(envIntro.classList.contains('is-open'))return;
    envIntro.classList.add('is-ready','is-open');envBtn.setAttribute('aria-expanded','true');envBtn.disabled=true;
    t0=performance.now();frame();
    // Respaldo: si el navegador deja de dibujar (pestaña oculta, ahorro de energía) igual aparece la tarjeta
    setTimeout(()=>{pose(1);showCard()},T.flapA+T.flapD+2000);
  };
  // En pantallas táctiles se abre al levantar el dedo (touchend) y no se espera al "click": algunos teléfonos
  // no generan el click después de haber deslizado el dedo por la pantalla, y el sobre no se abría
  let tx=0,ty=0,moved=false;
  envIntro.addEventListener('touchstart',e=>{const p=e.touches[0];tx=p.clientX;ty=p.clientY;moved=false},{passive:true});
  envIntro.addEventListener('touchmove',e=>{const p=e.touches[0];if(Math.abs(p.clientX-tx)+Math.abs(p.clientY-ty)>14)moved=true},{passive:true});
  envIntro.addEventListener('touchend',e=>{if(opening||moved||e.touches.length)return;e.preventDefault();openEnvelope()});
  // Ratón y teclado
  envIntro.addEventListener('click',openEnvelope);
}else{music.play().catch(musicFallback)}
const musicBtn=document.createElement('button');musicBtn.type='button';musicBtn.setAttribute('aria-label','Reproducir o pausar canción');musicBtn.textContent='♪ Música';
musicBtn.className='music-btn';
// En celular, al cambiar de app o bloquear la pantalla se pausa y luego se reanuda
let resumeMusic=false;
document.addEventListener('visibilitychange',()=>{if(document.hidden){resumeMusic=!music.paused;music.pause()}else if(resumeMusic){music.play().catch(()=>{})}});
musicBtn.innerHTML='<span class="music-icon" aria-hidden="true"></span><span class="music-label"></span>';
const refreshMusicBtn=()=>{musicBtn.querySelector('.music-label').textContent=t(music.paused?'♪ Reproducir canción':'♪ Pausar canción');musicBtn.querySelector('.music-icon').textContent=music.paused?'♪':'❚❚';musicBtn.setAttribute('aria-label',t(music.paused?'Reproducir canción':'Pausar canción'))};
musicBtn.addEventListener('click',()=>{music.paused?music.play().catch(()=>{}):music.pause()});
music.addEventListener('play',refreshMusicBtn);music.addEventListener('pause',refreshMusicBtn);
document.body.appendChild(musicBtn);refreshMusicBtn();
const actionButtons=document.querySelectorAll('.actions button');
const openOnClick=(button,url)=>button.addEventListener('click',()=>window.open(url,'_blank','noopener,noreferrer'));
const modal=document.createElement('div');modal.className='wb-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
modal.innerHTML='<div class="wb-backdrop"></div><div class="wb-box"><div class="wb-head"><span class="wb-title"></span><button type="button" class="wb-close" aria-label="Cerrar">&times;</button></div><div class="wb-body"><div class="wb-loading">Cargando…</div></div></div>';
document.body.appendChild(modal);
const wbBox=modal.querySelector('.wb-body'),loading=modal.querySelector('.wb-loading'),wbTitle=modal.querySelector('.wb-title');
// Las páginas de Wedibox se precargan en segundo plano para que la ventana abra al instante
const frames={};let activeFrame=null;
const getFrame=url=>{
  if(frames[url])return frames[url];
  const f=document.createElement('iframe');f.title='Wedibox';f.allow='camera; microphone; clipboard-write';f.dataset.loaded='';
  f.addEventListener('load',()=>{f.dataset.loaded='1';if(f===activeFrame)loading.hidden=true});
  f.src=url;wbBox.appendChild(f);return frames[url]=f;
};
const closeModal=()=>{modal.classList.remove('open');unlockScroll();
  // Tras cerrar, se recarga en segundo plano para que la próxima vez empiece de cero y ya esté lista
  const f=activeFrame;setTimeout(()=>{if(!modal.classList.contains('open')&&f){f.dataset.loaded='';f.src=f.src}},400)};
const openModal=(url,title)=>{wbTitle.textContent=t(title||'');modal.setAttribute('aria-label',t(title||''));const f=getFrame(url);activeFrame=f;Object.values(frames).forEach(x=>x.classList.toggle('active',x===f));loading.hidden=f.dataset.loaded==='1';modal.classList.add('open');lockScroll();modal.querySelector('.wb-close').focus({preventScroll:true})};
const preloadWedibox=()=>{if(!OWN_RSVP)getFrame('https://www.wedibox.com/w/rsvp/recLJMHzNBgcsm53');if(!OWN_PHOTOS)getFrame('https://www.wedibox.com/w/share/recLJMHzNBgcsm53');
  // Los datos del evento (preguntas, horario) se piden por adelantado para que los formularios propios abran listos
  if(OWN_RSVP||OWN_PHOTOS)getWbEvent().catch(()=>{})};
const schedulePreload=()=>setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(preloadWedibox,{timeout:3000}):preloadWedibox()),800);
document.readyState==='complete'?schedulePreload():window.addEventListener('load',schedulePreload,{once:true});
modal.querySelector('.wb-close').addEventListener('click',closeModal);
modal.querySelector('.wb-backdrop').addEventListener('click',closeModal);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))closeModal()});
const openInModal=(button,url,title)=>button.addEventListener('click',()=>openModal(url,title));
// Formularios propios: el de confirmación ya envía a Wedibox. El de fotos está terminado, pero el almacenamiento
// de Wedibox solo acepta subidas desde wedibox.com (CORS): poner PHOTOS_READY=true cuando autoricen este dominio.
// Mientras tanto el diseño se puede ver abriendo la página con ?nuevo
const RSVP_READY=true,PHOTOS_READY=false;
const PREVIEW_OWN_FORMS=new URLSearchParams(location.search).has('nuevo');
const OWN_RSVP=RSVP_READY||PREVIEW_OWN_FORMS,OWN_PHOTOS=PHOTOS_READY||PREVIEW_OWN_FORMS;
if(!OWN_RSVP)openInModal(actionButtons[0],'https://www.wedibox.com/w/rsvp/recLJMHzNBgcsm53','Confirmación de asistencia');
openOnClick(actionButtons[1],'https://www.google.com/maps?q=-3.0708380,-79.0237660');
if(!OWN_PHOTOS)openInModal(actionButtons[2],'https://www.wedibox.com/w/share/recLJMHzNBgcsm53','Subir fotos');
// "Dejar un mensaje": formulario propio que envía el mensaje al libro de visitas de Wedibox
const WB_SHARE='https://www.wedibox.com/w/share/recLJMHzNBgcsm53';
const WB_API='https://api-v2.wedibox.com/v2/event/message/add';
const WB_KEY='qYZ23Vk9MX65GYzSTTKht9E0gqAYpa5NfqBZbs29'; // clave pública que usa la propia web de Wedibox
const WB_EVENT='93fb74f7-30a0-4b1a-9ed5-04b0f806af31';
const msg=document.createElement('div');msg.className='wb-modal msg-modal msg-note';msg.setAttribute('role','dialog');msg.setAttribute('aria-modal','true');msg.setAttribute('aria-labelledby','msg-title');
msg.innerHTML=`<div class="wb-backdrop"></div><form class="msg-box" novalidate>
<div class="wb-head msg-head"><span class="wb-title">Dejar un mensaje</span><button type="button" class="wb-close" aria-label="Cerrar">&times;</button></div>
<div class="msg-form">
<h3 id="msg-title">Dejar un Mensaje</h3><p class="msg-sub">Comparte tus pensamientos y buenos deseos</p><hr>
<p class="msg-label msg-center">¿Necesitas inspiración? Prueba una de estas:</p>
<button type="button" class="msg-prompt"><span class="msg-pencil" aria-hidden="true"></span>Compártenos tus deseos en este día especial.</button>
<label class="msg-label" for="msg-text">Mensaje</label>
<textarea id="msg-text" maxlength="2000" placeholder="Escribe tu mensaje sincero aquí..."></textarea>
<label class="msg-label" for="msg-name">Tu nombre</label>
<input id="msg-name" type="text" maxlength="100" autocomplete="name" placeholder="Ingresa tu nombre">
<p class="msg-error" role="alert" hidden></p>
<div class="msg-actions fx-single"><button type="submit" class="msg-send" disabled><span class="msg-plane" aria-hidden="true"></span>Enviar mensaje</button></div>
</div>
<div class="msg-done" hidden><div class="msg-check" aria-hidden="true">✓</div><h3>¡Gracias por tu mensaje!</h3><p class="msg-sub">María Clara y Esteban lo recibirán con mucho cariño.</p><button type="button" class="msg-cancel msg-close-done">Cerrar</button></div>
</form>`;
document.body.appendChild(msg);
const msgForm=msg.querySelector('form'),msgText=msg.querySelector('#msg-text'),msgName=msg.querySelector('#msg-name'),msgSend=msg.querySelector('.msg-send'),msgError=msg.querySelector('.msg-error');
const msgValidate=()=>{msgSend.disabled=!(msgText.value.trim()&&msgName.value.trim())};
msgText.addEventListener('input',msgValidate);msgName.addEventListener('input',msgValidate);
msg.querySelector('.msg-prompt').addEventListener('click',e=>{msgText.value=e.currentTarget.textContent.trim();msgValidate();msgText.focus()});
const closeMsg=()=>{msg.classList.remove('open');if(document.activeElement)document.activeElement.blur();unlockScroll()};
const openMsg=()=>{msgForm.reset();msgValidate();msgError.hidden=true;msg.querySelector('.msg-form').hidden=false;msg.querySelector('.msg-done').hidden=true;msg.classList.add('open');lockScroll();if(!isTouch)setTimeout(()=>msgText.focus(),350)};
msg.querySelectorAll('.msg-cancel').forEach(b=>b.addEventListener('click',closeMsg));
msg.querySelector('.wb-backdrop').addEventListener('click',closeMsg);
msg.querySelector('.wb-close').addEventListener('click',closeMsg);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&msg.classList.contains('open'))closeMsg()});
msgForm.addEventListener('submit',async e=>{
  e.preventDefault();if(msgSend.disabled)return;
  msgSend.disabled=true;msgSend.classList.add('sending');msgError.hidden=true;
  try{
    const r=await fetch(WB_API,{method:'POST',headers:{'Content-Type':'application/json','x-api-key':WB_KEY},body:JSON.stringify({eventId:WB_EVENT,message:msgText.value.trim(),owner:msgName.value.trim(),userId:null,isAnonymous:false})});
    if(!r.ok)throw new Error(r.status);
    msg.querySelector('.msg-form').hidden=true;msg.querySelector('.msg-done').hidden=false;
    // Tras enviar con éxito, la ventana se cierra sola después de unos segundos
    setTimeout(()=>{if(msg.classList.contains('open')&&!msg.querySelector('.msg-done').hidden)closeMsg()},2500);
  }catch(err){
    msgError.innerHTML=t('No pudimos enviar tu mensaje. Inténtalo de nuevo o')+' <a href="'+WB_SHARE+'" target="_blank" rel="noopener noreferrer">'+t('déjalo en Wedibox')+'</a>.';msgError.hidden=false;msgValidate();
  }finally{msgSend.classList.remove('sending')}
});
actionButtons[3].addEventListener('click',openMsg);

// ===== Piezas comunes de los formularios propios =====
const WB_V2='https://api-v2.wedibox.com/v2',WB_RSVP_PAGE='https://www.wedibox.com/w/rsvp/recLJMHzNBgcsm53';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wbPost=async(path,body,method='POST')=>{
  const r=await fetch(WB_V2+path,{method,headers:{'Content-Type':'application/json','x-api-key':WB_KEY},body:JSON.stringify(body)});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(data.message||String(r.status)),{status:r.status});
  return data;
};
// Datos del evento (preguntas del RSVP, horario, límites de fotos): se piden una vez y se reutilizan
let wbEventPromise=null;
const getWbEvent=()=>wbEventPromise||(wbEventPromise=fetch(WB_V2+'/event/slug/recLJMHzNBgcsm53',{headers:{'x-api-key':WB_KEY}})
  .then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{wbEventPromise=null;throw e}));
const fxModal=(cls,label)=>{
  const m=document.createElement('div');m.className='wb-modal msg-modal msg-note '+cls;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label',label);
  m.innerHTML='<div class="wb-backdrop"></div><div class="msg-box fx-box"><div class="wb-head msg-head"><span class="wb-title">'+label+'</span><button type="button" class="wb-close" aria-label="Cerrar">&times;</button></div><div class="fx-body"></div></div>';
  document.body.appendChild(m);return m;
};
const fxOpen=m=>{m.classList.add('open');lockScroll();m.querySelector('.msg-box').scrollTop=0};
const fxClose=m=>{m.classList.remove('open');if(document.activeElement)document.activeElement.blur();unlockScroll()};
const fxWire=(m,onClose)=>{
  const close=()=>{fxClose(m);onClose&&onClose()};
  m.querySelector('.wb-close').addEventListener('click',close);m.querySelector('.wb-backdrop').addEventListener('click',close);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open'))close()});
  return close;
};
const fxDone=(title,sub)=>`<div class="msg-done"><div class="msg-check" aria-hidden="true">✓</div><h3>${esc(t(title))}</h3><p class="msg-sub">${esc(t(sub))}</p><button type="button" class="msg-cancel fx-close-done">${esc(t('Cerrar'))}</button></div>`;
// Selector con el estilo de la página (reemplaza al <select> nativo, que en el teléfono abre la ventana del sistema)
const makeSelect=(options,placeholder,initial,onChange)=>{
  const w=document.createElement('div');w.className='fx-select';
  w.innerHTML='<button type="button" class="fx-select-btn" aria-haspopup="listbox" aria-expanded="false"><span class="fx-select-val"></span><span class="lang-caret" aria-hidden="true"></span></button><ul class="fx-select-list" role="listbox" hidden></ul>';
  const btn=w.querySelector('button'),val=w.querySelector('.fx-select-val'),list=w.querySelector('ul');let value=initial||'';
  const render=()=>{val.textContent=value?t(value):t(placeholder);w.classList.toggle('empty',!value);list.querySelectorAll('li').forEach(li=>li.setAttribute('aria-selected',String(li.dataset.value===value)))};
  const outside=e=>{if(!w.contains(e.target))close()};
  const open=()=>{list.hidden=false;btn.setAttribute('aria-expanded','true');w.classList.add('open');(list.querySelector('[aria-selected=true]')||list.firstElementChild)?.focus({preventScroll:true});document.addEventListener('pointerdown',outside,true)};
  const close=()=>{list.hidden=true;btn.setAttribute('aria-expanded','false');w.classList.remove('open');document.removeEventListener('pointerdown',outside,true)};
  options.forEach(o=>{const li=document.createElement('li');li.setAttribute('role','option');li.dataset.value=o;li.tabIndex=-1;li.innerHTML='<span>'+esc(t(o))+'</span><span class="fx-tick" aria-hidden="true">✓</span>';
    li.addEventListener('click',()=>{value=o;render();close();btn.focus({preventScroll:true});onChange(o)});list.appendChild(li)});
  btn.addEventListener('click',()=>list.hidden?open():close());
  btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&list.hidden){e.preventDefault();open()}});
  list.addEventListener('keydown',e=>{const items=[...list.children],i=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();items[Math.min(i+1,items.length-1)].focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();items[Math.max(i-1,0)].focus()}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();document.activeElement.click()}
    else if(e.key==='Escape'||e.key==='Tab'){e.stopPropagation();close();if(e.key==='Escape')btn.focus()}});
  render();return w;
};

// ===== Confirmación de asistencia: réplica del flujo de Wedibox (lista de invitados) =====
// Envío final, con el mismo formato que usa la página de Wedibox: POST la primera vez y PATCH si la invitación ya
// tenía respuesta. Si alguien asiste, van solo quienes asisten; si nadie asiste, va todo el grupo con attending=false.
const rsPayload=r=>{
  const S=rsState,p=S.prev||{},all=rsGuests(),yes=all.filter(({g})=>g.attending),attending=yes.length>0,who=attending?yes:all;
  const answer=(q,i)=>attending?S.answers[q.id+':'+i]||'':'';
  return {eventId:WB_EVENT,...(S.prev?{guestId:S.match.respondedGuestId}:{}),inviteId:S.match.inviteId,
    guests:who.map(({g})=>({firstName:g.firstName.trim(),lastName:g.lastName.trim()})),
    phone:S.phone.trim(),email:S.email.trim(),address:p.address||'',city:p.city||'',state:p.state||'',zip:p.zip||'',notes:p.notes||'',
    attending,attendingParts:attending?(r.eventSchedule||[]).map(x=>x.id):[],
    responses:(r.customQuestions||[]).map(q=>({questionId:q.id,questionTitle:q.title,answer:q.perGuest?'':answer(q,'all'),questionType:q.type,
      options:(q.options||[]).map(o=>({value:o.label,label:o.label})),perGuest:!!q.perGuest,
      guestAnswers:q.perGuest?who.map(({g,i})=>({guestName:guestName(g).trim(),answer:answer(q,i)})):[]}))};
};
// Al elegir la invitación: si ya había respondido, se cargan sus respuestas para que pueda cambiarlas
const rsPick=async m=>{const S=rsState;if(S.searching)return;
  let prev=null;
  if(m.respondedGuestId){S.searching=true;
    try{prev=await wbPost('/rsvp/submit/get',{eventId:WB_EVENT,guestId:m.respondedGuestId})}
    catch(e){if(e.status!==404){S.searching=false;if(S!==rsState)return;S.error=esc(t('No pudimos buscar tu invitación. Revisa tu conexión e inténtalo de nuevo.'));return rsRender()}}
    S.searching=false;if(S!==rsState)return}
  const key=g=>guestName(g).toLowerCase(),named=m.namedGuests||[],n=Math.max(1,m.allowedGuests||1,named.length);
  const before=prev?.guests||[],had=new Set(before.map(key));
  const list=[...before.map(g=>({...g,attending:prev.attending!==false})),...named.filter(g=>!had.has(key(g))).map(g=>({...g,attending:prev?false:null}))];
  S.match=m;S.prev=prev;S.error='';S.answers={};S.email=prev?.email||'';S.phone=prev?.phone||'';
  S.guests=Array.from({length:n},(_,i)=>({firstName:list[i]?.firstName||'',lastName:list[i]?.lastName||'',attending:list[i]?.attending??null}));
  (prev?.responses||[]).forEach(q=>{if(!q.perGuest){if(q.answer)S.answers[q.questionId+':all']=q.answer;return}
    (q.guestAnswers||[]).forEach(a=>{const i=S.guests.findIndex(g=>key(g)===String(a.guestName).trim().toLowerCase());if(i>=0&&a.answer)S.answers[q.questionId+':'+i]=a.answer})});
  rsStep='group';rsRender();
};
const rs=fxModal('fx-rsvp','Confirmación de asistencia'),rsBody=rs.querySelector('.fx-body');
let rsState=null,rsStep='search',rsTimer=null;
const rsReset=()=>{rsState={query:'',matches:null,match:null,prev:null,guests:[],email:'',phone:'',answers:{},searching:false,error:''};rsStep='search'};
const closeRs=fxWire(rs,()=>clearTimeout(rsTimer));
const guestName=g=>[g.firstName,g.lastName].filter(Boolean).join(' ').trim();
const rsSteps=ev=>{const s=['search','group'];const r=ev?.features?.rsvp||{};if(r.email!==false||r.phone!==false)s.push('contact');s.push('attend');
  if((r.customQuestions||[]).length&&rsState.guests.some(g=>g.attending===true))s.push('questions');return s};
const rsHead=(kicker,title,sub)=>`<p class="fx-kicker">${esc(t(kicker))}</p><h3>${esc(t(title))}</h3>${sub?`<p class="msg-sub">${esc(sub)}</p>`:''}<hr>`;
const rsActions=(back,next,nextDisabled)=>`<p class="msg-error" role="alert"${rsState.error?'':' hidden'}>${rsState.error}</p><div class="msg-actions"><button type="button" class="msg-cancel" data-act="${back?'back':'close'}">${esc(t(back?'Atrás':'Cancelar'))}</button><button type="button" class="msg-send" data-act="next"${nextDisabled?' disabled':''}>${esc(t(next))}</button></div>`;
const rsRender=async()=>{
  let ev=null;try{ev=await getWbEvent()}catch{}
  const r=ev?.features?.rsvp||{},S=rsState;let h='';
  if(rsStep==='search'){
    h=rsHead('RSVP','Encuentra tu invitación',t('Ingresa tu nombre para encontrar tu invitación.'))+
      `<label class="msg-label" for="rs-q">${esc(t('Tu nombre'))}</label><div class="fx-search"><input id="rs-q" type="text" autocomplete="name" maxlength="80" placeholder="${esc(t('Escribe tu nombre o apellido'))}" value="${esc(S.query)}"><button type="button" class="msg-send" data-act="search"${S.query.trim().length<2||S.searching?' disabled':''}>${esc(t(S.searching?'Buscando…':'Buscar'))}</button></div>`;
    if(S.matches&&!S.matches.length)h+=`<p class="fx-note">${esc(t('No encontramos tu invitación. Revisa cómo escribiste tu nombre o prueba solo con tu apellido.'))}</p>`;
    if(S.matches&&S.matches.length)h+='<ul class="fx-results">'+S.matches.map((m,i)=>`<li><button type="button" class="fx-match" data-match="${i}"><span class="fx-match-name">${esc(m.householdName||(m.namedGuests||[]).map(guestName).join(', '))}</span><span class="fx-match-sub">${esc(t('Hasta'))} ${m.allowedGuests} ${esc(t('invitado(s)'))}</span><span class="fx-arrow" aria-hidden="true">→</span></button></li>`).join('')+'</ul>';
    h+=`<p class="fx-note fx-privacy">${esc(t('Solo aparece tu grupo. Nadie puede ver la lista de invitados.'))}</p>`+
      `<p class="msg-error" role="alert"${S.error?'':' hidden'}>${S.error}</p><div class="msg-actions fx-single"><button type="button" class="msg-cancel" data-act="close">${esc(t('Cancelar'))}</button></div>`;
  }else if(rsStep==='group'){
    const m=S.match;
    h=rsHead('TU GRUPO','¿Quién responde?',`${t('Tu invitación permite hasta')} ${m.allowedGuests} ${t('invitado(s)')}.`)+
      (S.prev?`<p class="fx-note">${esc(t('Ya habías respondido. Puedes continuar para cambiar tu respuesta.'))}</p>`:'')+
      `<button type="button" class="fx-link" data-act="research">${esc(t('¿No eres tú? Busca de nuevo'))}</button>`+
      S.guests.map((g,i)=>`<div class="fx-guest"><p class="msg-label">${esc(t('Invitado'))} ${i+1}${i>=Math.max(1,(m.namedGuests||[]).length)?' '+esc(t('(opcional)')):''}</p><div class="fx-row"><input type="text" data-g="${i}" data-f="firstName" maxlength="60" autocomplete="${i?'off':'given-name'}" placeholder="${esc(t('Nombre'))}" value="${esc(g.firstName)}"><input type="text" data-g="${i}" data-f="lastName" maxlength="60" autocomplete="${i?'off':'family-name'}" placeholder="${esc(t('Apellido (opcional)'))}" value="${esc(g.lastName)}"></div></div>`).join('')+
      rsActions(true,'Siguiente',!S.guests[0].firstName.trim());
  }else if(rsStep==='contact'){
    h=rsHead('CONTACTO','¿Dónde podemos contactarte?','')+
      (r.email!==false?`<label class="msg-label" for="rs-email">${esc(t('Correo electrónico'))}</label><input id="rs-email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="${esc(t('tu@correo.com'))}" value="${esc(S.email)}">`:'')+
      (r.phone!==false?`<label class="msg-label" for="rs-phone">${esc(t('Teléfono'))}</label><input id="rs-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" placeholder="${esc(t('Ej. 0991234567'))}" value="${esc(S.phone)}">`:'')+
      rsActions(true,'Siguiente',!rsContactOk(r));
  }else if(rsStep==='attend'){
    const sc=(r.eventSchedule||[])[0];
    h=rsHead('ASISTENCIA','¿Nos acompañarás?','')+
      (sc?`<div class="fx-schedule"><span>${esc(rsDate(sc.date))}</span><span>${esc(sc.start)}</span><span>${esc(sc.location)}</span></div>`:'')+
      rsGuests().map(({g,i})=>`<div class="fx-attend">${rsGuests().length>1?`<p class="msg-label">${esc(guestName(g))}</p>`:''}<div class="fx-choices"><button type="button" class="fx-choice${g.attending===true?' on':''}" data-attend="${i}" data-v="1" aria-pressed="${g.attending===true}">${esc(t('Acepto con alegría'))}</button><button type="button" class="fx-choice fx-no${g.attending===false?' on':''}" data-attend="${i}" data-v="0" aria-pressed="${g.attending===false}">${esc(t('Declino con pena'))}</button></div></div>`).join('')+
      rsActions(true,rsSteps(ev).includes('questions')?'Siguiente':'Enviar confirmación',rsGuests().some(({g})=>g.attending===null));
  }else if(rsStep==='questions'){
    h=rsHead('UNAS PREGUNTAS','¿Algo más que debamos saber?','')+(r.customQuestions||[]).map(q=>`<div class="fx-question" data-q="${esc(q.id)}"><p class="fx-q-title">${esc(q.title)}</p>`+
      (q.perGuest?rsGuests().filter(({g})=>g.attending):[{g:null,i:'all'}]).map(({g,i})=>`<div class="fx-q-slot" data-slot="${i}">${g?`<p class="msg-label">${esc(guestName(g))}</p>`:''}</div>`).join('')+'</div>').join('')+
      rsActions(true,'Enviar confirmación',!rsAnswersOk(r));
  }else if(rsStep==='done'){
    const yes=S.guests.some(g=>g.attending);
    h=fxDone(yes?'¡Gracias por confirmar!':'Gracias por avisarnos',yes?'María Clara y Esteban te esperan con mucha ilusión.':'María Clara y Esteban te extrañarán.');
  }
  rsBody.innerHTML=h;
  // Selectores de preguntas (se montan después porque son componentes con eventos)
  rsBody.querySelectorAll('.fx-question').forEach(qEl=>{const q=r.customQuestions.find(x=>x.id===qEl.dataset.q);
    qEl.querySelectorAll('.fx-q-slot').forEach(slot=>{const key=q.id+':'+slot.dataset.slot;
      slot.appendChild(makeSelect((q.options||[]).map(o=>o.label),'Selecciona una opción',S.answers[key],v=>{S.answers[key]=v;rsRefreshNext(r)}))})});
  const first=rsBody.querySelector('input:not([type=hidden])');if(first&&!isTouch)setTimeout(()=>first.focus({preventScroll:true}),60);
};
// Wedibox da la fecha como MM/DD/AAAA: se muestra escrita en el idioma de la página
const rsDate=d=>{const [,m,day,y]=/^(\d+)\/(\d+)\/(\d+)$/.exec(d)||[];return y?new Date(+y,m-1,+day).toLocaleDateString(document.documentElement.lang==='en'?'en-US':'es-EC',{day:'numeric',month:'long',year:'numeric'}):d||''};
const rsGuests=()=>rsState.guests.map((g,i)=>({g,i})).filter(({g})=>g.firstName.trim());
const rsContactOk=r=>{const S=rsState;const mail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;return (r.email===false||mail.test(S.email.trim()))&&(r.phone===false||!S.phone.trim()||S.phone.replace(/\D/g,'').length>=7)};
const rsAnswersOk=r=>(r.customQuestions||[]).every(q=>(q.perGuest?rsGuests().filter(({g})=>g.attending).map(({i})=>i):['all']).every(i=>rsState.answers[q.id+':'+i]));
const rsRefreshNext=r=>{const b=rsBody.querySelector('[data-act=next]');if(!b)return;
  b.disabled=rsStep==='group'?!rsState.guests[0].firstName.trim():rsStep==='contact'?!rsContactOk(r):rsStep==='questions'?!rsAnswersOk(r):b.disabled};
const rsSearch=async()=>{const S=rsState,q=S.query.trim();if(q.length<2||S.searching)return;
  S.searching=true;S.error='';rsRender();
  try{
    // Igual que Wedibox: se busca el nombre completo y luego cada palabra, sin repetir invitaciones
    const terms=[q,...q.split(/\s+/).filter(w=>w.length>=3&&w.toLowerCase()!==q.toLowerCase())];const seen=new Map();
    for(const term of terms){const {matches=[]}=await wbPost('/rsvp/lookup',{eventId:WB_EVENT,query:term});matches.forEach(m=>seen.has(m.inviteId)||seen.set(m.inviteId,m));if(seen.size&&term===q)break}
    S.matches=[...seen.values()].slice(0,8);
  }catch(e){S.matches=null;S.error=esc(t('No pudimos buscar tu invitación. Revisa tu conexión e inténtalo de nuevo.'))}
  S.searching=false;rsRender();
};
const rsSubmit=async btn=>{const S=rsState;if(S.sending)return;S.sending=true;btn.disabled=true;btn.classList.add('sending');S.error='';
  try{
    // Sin los datos del evento no se envía: faltarían las preguntas (menú)
    const r=(await getWbEvent()).features.rsvp;
    if(rsGuests().some(({g})=>g.attending)&&!rsAnswersOk(r)){rsStep='questions';return rsRender()}
    await wbPost('/rsvp/submit',rsPayload(r),S.prev?'PATCH':'POST');
    if(S!==rsState)return;
    rsStep='done';await rsRender();rsTimer=setTimeout(()=>{if(rs.classList.contains('open')&&rsStep==='done')closeRs()},3000);
  }catch(e){
    if(S!==rsState)return;
    S.error=esc(t('No pudimos enviar tu confirmación. Inténtalo de nuevo o'))+' <a href="'+WB_RSVP_PAGE+'" target="_blank" rel="noopener noreferrer">'+esc(t('confirma en Wedibox'))+'</a>.';
    const el=rsBody.querySelector('.msg-error');el.innerHTML=S.error;el.hidden=false;btn.disabled=false;
  }finally{S.sending=false;btn.classList.remove('sending')}
};
rsBody.addEventListener('input',e=>{const el=e.target,S=rsState;
  if(el.id==='rs-q'){S.query=el.value;S.error='';const b=rsBody.querySelector('[data-act=search]');if(b)b.disabled=S.query.trim().length<2||S.searching}
  else if(el.dataset.g){S.guests[+el.dataset.g][el.dataset.f]=el.value}
  else if(el.id==='rs-email')S.email=el.value;else if(el.id==='rs-phone')S.phone=el.value;
  getWbEvent().then(ev=>rsRefreshNext(ev.features.rsvp||{})).catch(()=>{});
});
rsBody.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;e.preventDefault();
  if(e.target.id==='rs-q')rsSearch();else{const b=rsBody.querySelector('[data-act=next]');if(b&&!b.disabled)b.click()}});
rsBody.addEventListener('click',async e=>{const el=e.target.closest('button');if(!el)return;const S=rsState;
  let ev=null;try{ev=await getWbEvent()}catch{}const steps=rsSteps(ev),idx=steps.indexOf(rsStep);
  if(el.classList.contains('fx-close-done')||el.dataset.act==='close')return closeRs();
  if(el.dataset.act==='search')return rsSearch();
  if(el.dataset.act==='research'){S.error='';rsStep='search';return rsRender()}
  if(el.dataset.match!==undefined)return rsPick(S.matches[+el.dataset.match]);
  if(el.dataset.attend!==undefined){S.guests[+el.dataset.attend].attending=el.dataset.v==='1';S.error='';
    // Solo cambia el estado visual de los botones, sin redibujar todo
    rsBody.querySelectorAll(`[data-attend="${el.dataset.attend}"]`).forEach(b=>{const on=b===el;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
    const next=rsBody.querySelector('[data-act=next]');next.disabled=rsGuests().some(({g})=>g.attending===null);
    next.textContent=t(rsSteps(ev).includes('questions')?'Siguiente':'Enviar confirmación');return}
  if(el.dataset.act==='back'){if(S.sending)return;S.error='';rsStep=steps[Math.max(0,idx-1)];return rsRender()}
  if(el.dataset.act==='next'){if(el.disabled)return;S.error='';
    if(idx===steps.length-1)return rsSubmit(el);
    rsStep=steps[idx+1];rsRender();rs.querySelector('.msg-box').scrollTop=0}
});
const openRs=()=>{clearTimeout(rsTimer);rsReset();rsRender();fxOpen(rs)};
if(OWN_RSVP)actionButtons[0].addEventListener('click',openRs);

// ===== Subir fotos: réplica de la página "Compartir fotos" de Wedibox =====
// Subida igual que Wedibox: se pide un enlace firmado y el archivo se envía directo a él. Solo imágenes, porque los
// videos están desactivados en la configuración del evento (collectVideos)
const newId=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const PHOTO_UPLOAD=async(file,name,onProgress)=>{
  const album=(await getWbEvent()).albums[0].albumId,id=newId();
  const ext=(/\.([a-z0-9]{2,5})$/i.exec(file.name)||[])[1]?.toLowerCase()||file.type.split('/')[1];
  const r=await fetch('https://api-v2.wedibox.com/presigned-url-request',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':WB_KEY},
    body:JSON.stringify({uploadId:id,fileName:id+'.'+ext,contentType:file.type,folder:WB_EVENT+'/'+album+'/images/',
      metadata:{timestamp:'',caption:'No caption provided',owner:name||'Unknown',contenttype:file.type},user_id:''})});
  if(!r.ok)throw new Error(r.status);
  const {url}=await r.json();if(!url)throw new Error('sin enlace');
  // XMLHttpRequest porque fetch no informa el avance de la subida
  await new Promise((ok,fail)=>{const x=new XMLHttpRequest();x.open('PUT',url);
    x.setRequestHeader('Content-Type',file.type);x.setRequestHeader('Content-Disposition','attachment');x.setRequestHeader('ChecksumAlgorithm','SHA256');
    x.upload.onprogress=e=>{if(e.lengthComputable)onProgress(e.loaded/e.total)};
    x.onload=()=>x.status>=200&&x.status<300?ok():fail(new Error(x.status));x.onerror=()=>fail(new Error('red'));x.send(file)});
};
// Fotos HEIC de iPhone: se pasan a JPG si el navegador sabe leerlas; si no, devuelve null
const isHeic=f=>/^image\/hei[cf]/.test(f.type)||/\.hei[cf]$/i.test(f.name);
const heicToJpg=async f=>{try{const b=await createImageBitmap(f),c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));return blob&&new File([blob],f.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'})}catch{return null}};
const PH_MAX_FILES=30,PH_MAX_MB=25;
const ph=fxModal('fx-photos','Subir fotos'),phBody=ph.querySelector('.fx-body');
let phFiles=[],phBusy=false,phTimer=null;
const closePh=fxWire(ph,()=>{clearTimeout(phTimer);if(!phBusy)phClear()});
const phClear=()=>{phFiles.forEach(f=>URL.revokeObjectURL(f.url));phFiles=[]};
const phRender=(state='pick',info='')=>{
  if(state==='done'){phBody.innerHTML=fxDone('¡Gracias por compartir!','Tus fotos ya están en la colección de María Clara y Esteban.');return}
  phBody.innerHTML=`<p class="fx-kicker">${esc(t('COMPARTIR FOTOS'))}</p><h3>${esc(t('Comparte lo que capturaste'))}</h3><p class="msg-sub">${esc(t('Tus fotos van directo a la colección de la pareja.'))}</p><hr>
<label class="fx-drop${phFiles.length?' has-files':''}"><input type="file" accept="image/*" multiple hidden><span class="fx-drop-icon" aria-hidden="true"></span><span class="fx-drop-title">${esc(t(phFiles.length?'Agregar más fotos':'Elegir fotos'))}</span><span class="fx-drop-sub">${esc(t(isTouch?'Desde tu galería o la cámara':'Haz clic o arrastra tus fotos aquí'))}</span></label>
${phFiles.length?`<p class="fx-count">${phFiles.length} ${esc(t(phFiles.length===1?'foto seleccionada':'fotos seleccionadas'))}</p><ul class="fx-thumbs">${phFiles.map((f,i)=>`<li class="${f.status||''}"><img src="${f.url}" alt=""><button type="button" class="fx-remove" data-rm="${i}" aria-label="${esc(t('Quitar foto'))}"${phBusy?' disabled':''}>&times;</button>${f.status==='up'?'<span class="fx-thumb-ok" aria-hidden="true">✓</span>':''}</li>`).join('')}</ul>`:''}
<label class="msg-label" for="ph-name">${esc(t('Tu nombre (opcional)'))}</label><input id="ph-name" type="text" maxlength="100" autocomplete="name" placeholder="${esc(t('Ingresa tu nombre'))}" value="${esc(phBody.dataset.name||'')}">
${state==='busy'?`<div class="fx-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${info}"><span style="width:${info}%"></span></div>`:''}
<p class="msg-error" role="alert"${state==='error'?'':' hidden'}>${state==='error'?info:''}</p>
<div class="msg-actions"><button type="button" class="msg-cancel" data-act="close"${phBusy?' disabled':''}>${esc(t('Cancelar'))}</button><button type="button" class="msg-send" data-act="upload"${!phFiles.length||phBusy?' disabled':''}>${esc(t(phBusy?'Subiendo…':'Subir fotos'))}</button></div>`;
};
const phAdd=async list=>{let skipped=0;
  for(let file of [...list]){if(phFiles.length>=PH_MAX_FILES){skipped++;continue}
    if(isHeic(file)){file=await heicToJpg(file);if(!file){skipped++;continue}}
    if(!/^image\//.test(file.type)||file.size>PH_MAX_MB*1048576){skipped++;continue}
    if(phFiles.some(f=>f.file.name===file.name&&f.file.size===file.size))continue;
    phFiles.push({file,url:URL.createObjectURL(file)})}
  phRender(skipped?'error':'pick',skipped?esc(t('Algunos archivos no se agregaron: solo fotos JPG o PNG de hasta')+' '+PH_MAX_MB+' MB, '+t('máximo')+' '+PH_MAX_FILES+' '+t('por envío')+'.'):'');
};
const phUpload=async()=>{if(!phFiles.length||phBusy)return;
  const name=(phBody.querySelector('#ph-name')?.value||'').trim();phBody.dataset.name=name;
  phBusy=true;let done=0;const pending=phFiles.filter(f=>f.status!=='up');
  phRender('busy',0);
  try{
    for(const f of pending){await PHOTO_UPLOAD(f.file,name,p=>{const v=Math.round((done+p)/pending.length*100);const bar=phBody.querySelector('.fx-progress span');if(bar)bar.style.width=v+'%'});
      f.status='up';done++;phRender('busy',Math.round(done/pending.length*100))}
    phBusy=false;phClear();phRender('done');phTimer=setTimeout(()=>{if(ph.classList.contains('open'))closePh()},3000);
  }catch(e){phBusy=false;phRender('error',esc(t('No pudimos subir todas tus fotos. Las que tienen ✓ ya se subieron; inténtalo de nuevo o'))+' <a href="'+WB_SHARE+'" target="_blank" rel="noopener noreferrer">'+esc(t('súbelas en Wedibox'))+'</a>.')}
};
phBody.addEventListener('change',e=>{if(e.target.type==='file'){phBody.dataset.name=phBody.querySelector('#ph-name')?.value||'';phAdd(e.target.files)}});
phBody.addEventListener('input',e=>{if(e.target.id==='ph-name')phBody.dataset.name=e.target.value});
phBody.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;
  if(el.classList.contains('fx-close-done')||el.dataset.act==='close')return closePh();
  if(el.dataset.act==='upload')return phUpload();
  if(el.dataset.rm!==undefined){const [f]=phFiles.splice(+el.dataset.rm,1);URL.revokeObjectURL(f.url);phRender()}});
// Arrastrar y soltar en computador
['dragenter','dragover'].forEach(n=>phBody.addEventListener(n,e=>{if(phBusy)return;e.preventDefault();phBody.querySelector('.fx-drop')?.classList.add('over')}));
['dragleave','drop'].forEach(n=>phBody.addEventListener(n,e=>{e.preventDefault();phBody.querySelector('.fx-drop')?.classList.remove('over')}));
phBody.addEventListener('drop',e=>{if(!phBusy&&e.dataTransfer?.files?.length)phAdd(e.dataTransfer.files)});
const openPh=()=>{clearTimeout(phTimer);if(!phBusy){phClear();phBody.dataset.name='';phRender()}fxOpen(ph)};
if(OWN_PHOTOS)actionButtons[2].addEventListener('click',openPh);
// Al cambiar de idioma con una ventana abierta, se redibuja en el idioma nuevo
document.addEventListener('langchange',()=>{if(rs.classList.contains('open'))rsRender();if(ph.classList.contains('open')&&!phBusy)phRender()});
// Idioma: al cambiar se actualizan también los textos que crea el script
document.addEventListener('langchange',()=>{refreshMusicBtn();msgError.hidden=true});
initLangSwitch();
let savedLang='es';try{savedLang=localStorage.getItem('lang')||'es'}catch(e){}
applyLang(savedLang);

// Menú: fila continua que solo se mueve al arrastrarla con el dedo o el mouse. Después de la última sección sigue la primera
(()=>{
  const nav=document.getElementById('tabs'),items=[...nav.children],copies=[];
  // Copias de las secciones para que nunca quede un hueco; al tocarlas actúan como la original
  const sync=()=>copies.forEach(set=>set.forEach((c,i)=>{c.className=items[i].className;if(c.textContent!==items[i].textContent)c.textContent=items[i].textContent}));
  const addCopy=()=>{
    const set=items.map(b=>{const c=b.cloneNode(true);c.tabIndex=-1;c.setAttribute('aria-hidden','true');c.addEventListener('click',()=>b.click());return c});
    copies.push(set);nav.append(...set);
  };
  let setW=0,used=false,touching=false,drag=null,dragged=false,idle=0;
  // Lleva la posición a la copia central (se ve igual) para que haya recorrido hacia ambos lados
  const wrap=x=>setW>0?((x-setW/2)%setW+setW)%setW+setW/2:x;
  const measure=()=>{
    if(!copies.length)addCopy();
    const pad=items[0].offsetLeft;
    setW=copies[0][0].offsetLeft-pad;
    while(setW>0&&copies.length<8&&setW*(copies.length-1)<nav.clientWidth+pad)addCopy();
    // Mientras nadie lo haya movido, la primera sección queda al inicio
    if(!used&&setW>0)nav.scrollLeft=setW+Math.max(0,pad-parseFloat(getComputedStyle(items[0]).paddingLeft));
  };
  measure();
  // El idioma, las letras o el tamaño de pantalla cambian los anchos: se vuelve a medir
  const mo=new MutationObserver(()=>{sync();measure()});
  items.forEach(b=>mo.observe(b,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true}));
  window.addEventListener('resize',measure);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
  if(window.ResizeObserver){const ro=new ResizeObserver(measure);items.forEach(b=>ro.observe(b))}
  // Se recentra solo cuando ya está quieto: hacerlo al presionar cambiaría el botón bajo el dedo y el clic se perdería
  const settle=()=>{clearTimeout(idle);idle=setTimeout(()=>{
    if(touching||drag||items.some(b=>b.matches(':focus-visible')))return;
    const x=wrap(nav.scrollLeft);if(Math.abs(x-nav.scrollLeft)>1)nav.scrollLeft=x;
  },180)};
  nav.addEventListener('scroll',settle,{passive:true});
  nav.addEventListener('wheel',()=>{used=true},{passive:true});
  nav.addEventListener('keydown',()=>{used=true});
  nav.addEventListener('touchstart',()=>{touching=used=true},{passive:true});
  ['touchend','touchcancel'].forEach(n=>nav.addEventListener(n,()=>{touching=false;settle()},{passive:true}));
  // Arrastre con el mouse (con el dedo ya lo hace el navegador)
  nav.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:nav.scrollLeft,moved:false}});
  window.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)<5)return;
    drag.moved=used=true;if(Math.abs(dx)>18)drag.far=true;nav.classList.add('dragging');
    nav.scrollLeft=wrap(drag.left-dx);
  });
  const release=()=>{
    if(!drag)return;
    // El clic que llega al soltar un arrastre no debe cambiar de sección.
    // Un movimiento corto al presionar (pulso de la mano) sigue contando como clic
    if(drag.far){dragged=true;setTimeout(()=>{dragged=false})}
    drag=null;nav.classList.remove('dragging');settle();
  };
  ['pointerup','pointercancel','blur'].forEach(n=>window.addEventListener(n,release));
  nav.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopPropagation()}},true);
})();

// Clima actual de Cuenca (Open-Meteo, sin clave), se actualiza cada 15 minutos
(()=>{
  const card=document.querySelector('.weather-card');if(!card)return;
  const $=s=>card.querySelector(s);
  const URL_CLIMA='https://api.open-meteo.com/v1/forecast?latitude=-2.9001&longitude=-79.0059&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=America%2FGuayaquil';
  const cloud='<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.6 4.2 4.2 0 0 0 7 18Z"/>';
  const high='<path d="M7 15h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 6.6 4.2 4.2 0 0 0 7 15Z"/>';
  const ICONS={
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    partly:'<path d="M9 2v1.5M3 8h1.5M4.8 3.8l1 1M13.2 3.8l-1 1M6.2 10.5A3.5 3.5 0 1 1 12.4 7.6"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8.4 13 3.6 3.6 0 0 0 9 20Z"/>',
    cloud,
    fog:high+'<path d="M5 18h14M7 21h10"/>',
    rain:high+'<path d="m8 18-1 3M13 18l-1 3M18 18l-1 3"/>',
    storm:high+'<path d="m13 16-3 4h4l-2 3"/>'
  };
  const describe=(c,day)=>{
    if(c<=1)return['Despejado',day?'sun':'moon'];
    if(c===2)return['Parcialmente nublado',day?'partly':'cloud'];
    if(c===3)return['Nublado','cloud'];
    if(c<=48)return['Neblina','fog'];
    if(c<=57)return['Llovizna','rain'];
    if(c>=95)return['Tormenta','storm'];
    if((c>=71&&c<=77)||c===85||c===86)return['Nieve','rain'];
    return['Lluvia','rain'];
  };
  let data=null,failed=false;
  const render=()=>{
    const status=$('.weather-status');
    status.hidden=!!data;$('.weather-data').hidden=!data;
    if(!data){status.textContent=t(failed?'No pudimos cargar el clima.':'Cargando…');return}
    const [desc,icon]=describe(data.weather_code,data.is_day);
    $('.weather-icon').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+ICONS[icon]+'</svg>';
    $('.weather-temp').textContent=Math.round(data.temperature_2m)+'°C';
    $('.weather-desc').textContent=t(desc);
    $('.weather-feels').textContent=Math.round(data.apparent_temperature)+'°C';
    $('.weather-hum').textContent=Math.round(data.relative_humidity_2m)+'%';
    $('.weather-wind').textContent=Math.round(data.wind_speed_10m)+' km/h';
  };
  const load=async()=>{
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
    try{
      const res=await fetch(URL_CLIMA,{signal:ctrl.signal});
      if(!res.ok)throw new Error(res.status);
      const current=(await res.json()).current;
      if(!current||typeof current.temperature_2m!=='number')throw new Error('sin datos');
      data=current;failed=false;
    }catch(e){failed=true}
    finally{clearTimeout(timer)}
    render();
  };
  document.addEventListener('langchange',render);
  load();setInterval(load,15*60*1000);
})();
