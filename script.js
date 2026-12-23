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
// Sobre de bienvenida: al abrirlo suena la canción y se muestra la página
const envIntro=document.getElementById('envIntro');
if(envIntro){
  const envBtn=document.getElementById('envBtn');
  lockScroll();
  const lite=isTouch||window.innerWidth<=600; // celular: menos pétalos y menos franjas en la solapa
  const petals=envIntro.querySelector('.env-petals');
  const kinds=['','','leaf','gold','','leaf','leaf2',''];
  for(let i=0;i<(lite?18:40);i++){const p=document.createElement('span');const k=kinds[i%kinds.length];p.className='env-petal'+(k?' '+k:'');p.style.scale=(.7+Math.random()*.6).toFixed(2);p.style.left=Math.random()*100+'%';p.style.animationDuration=(9+Math.random()*9)+'s';p.style.animationDelay=(-Math.random()*16)+'s';p.style.setProperty('--dx',(Math.random()*160-80)+'px');p.style.setProperty('--r',(Math.random()*720-360)+'deg');petals.appendChild(p)}
  // Apertura controlada fotograma a fotograma: aunque el teléfono se salte cuadros o el navegador
  // no pinte una transición, cada pieza se calcula según el tiempo transcurrido y siempre llega a su sitio.
  const $=sel=>envIntro.querySelector(sel);
  const envEl=$('.env'),stage=$('.env-stage'),art=$('.env-art'),scene=$('.env-scene'),canvas=$('.env-flap-canvas'),closedFlap=$('.env-closed-flap'),
        letter=$('.env-card'),body=$('.env-open-body'),pocket=$('.env-open-pocket'),seal=$('.env-seal'),
        sealL=$('.seal-half.l'),sealR=$('.seal-half.r');
  const clamp=v=>v<0?0:v>1?1:v,prog=(t,a,d)=>clamp((t-a)/d);
  const easeIO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,easeOut=x=>1-Math.pow(1-x,3),easeSine=x=>.5-.5*Math.cos(Math.PI*x);

  // ---- Solapa de papel ----
  // Medidas en píxeles del arte (ancho 1152): la bisagra está en y=530 y la solapa mide 517 de largo
  const AW=1152,HINGE=530,LEN=517;
  // Contorno de la solapa cerrada (en % de SOBRE CERRADO.png)
  const SHAPE=[[0,0],[100,0],[100,.94],[99.21,.94],[98.6,5.18],[97.9,9.65],[97.2,13.06],[96.42,15.29],[95.28,16.71],[93.01,18.94],[52.45,59.65],[51.31,60.59],[50,61.18],[48.69,60.59],[47.55,59.65],[6.99,18.94],[4.72,16.71],[3.58,15.29],[2.8,13.06],[2.1,9.65],[1.4,5.18],[.79,.94],[0,.94]];
  const sheet=()=>{const c=document.createElement('canvas');c.width=AW;c.height=LEN;return c};
  const silhouette=src=>{const c=sheet(),g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1d1c0e';g.fillRect(0,0,AW,LEN);return c};
  // Sombra de la solapa ya difuminada: se dibuja estirada, sin calcular desenfoques en cada cuadro
  const PAD=60,softShadow=src=>{
    const c=document.createElement('canvas');c.width=(AW+PAD*2)/4;c.height=(LEN+PAD*2)/4;
    const g=c.getContext('2d');g.shadowColor='rgba(48,45,25,1)';g.shadowBlur=11;g.shadowOffsetX=2000;
    g.drawImage(src,PAD/4-2000,PAD/4,AW/4,LEN/4);return c;
  };
  let faces=null,angle=0,unit=0,dpr=1;
  const buildFaces=()=>{
    const closedImg=$('.env-closed'),openImg=$('.env-open-body');
    if(faces||!closedImg.naturalWidth||!openImg.naturalWidth)return;
    // Cara exterior (verde). Las dos texturas empiezan en la bisagra (fila 0) y terminan en la punta
    const out=sheet(),o=out.getContext('2d');
    o.beginPath();SHAPE.forEach(([x,y],i)=>o[i?'lineTo':'moveTo'](4+x*11.44,y*8.5-3));o.closePath();o.clip();
    o.drawImage(closedImg,4,-3,1144,850);
    // Refuerzo del canto de la bisagra para que no asome el forro con el sobre cerrado
    o.drawImage(closedImg,0,14,1144,8,4,0,1144,12);
    // Cara interior (el forro con el paisaje)
    const ins=sheet(),n=ins.getContext('2d');
    n.setTransform(1,0,0,-1,0,HINGE);n.drawImage(openImg,0,0,AW,1377);
    faces={out,ins,outDark:silhouette(out),insDark:silhouette(ins),shadow:softShadow(out)};
    closedFlap.style.visibility='hidden';drawFlap(angle);
  };
  // angle: 0 = cerrada, PI = completamente abierta
  const drawFlap=a=>{
    angle=a;if(!faces||!unit)return;
    const g=canvas.getContext('2d'),W=unit,px=W/AW,L=LEN*px;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);g.setTransform(dpr,0,0,dpr,0,0);
    const cx=W*.75,hy=W*.72,vy=hy+W*.22,cam=W*2.6;
    const N=lite?48:72,ds=L/N,bend=.75*Math.sin(a),strips=[];
    let y=0,z=0;
    const project=(py,pz)=>{const k=cam/(cam-pz);return{k,y:vy+(hy+py-vy)*k}};
    for(let i=0;i<N;i++){
      // La punta va un poco rezagada respecto a la bisagra: así se curva como el papel
      const phi=a-bend*Math.pow((i+.5)/N,1.4),y1=y+Math.cos(phi)*ds,z1=z+Math.sin(phi)*ds;
      strips.push({i,phi,z:(z+z1)/2,p0:project(y,z),p1:project(y1,z1)});
      y=y1;z=z1;
    }
    const tip=strips[N-1].p1,lift=Math.sin(a),sh0=.34*Math.max(0,Math.cos(a)),sy=W*(.011+.05*lift);
    if(sh0>.01){
      const len=tip.y-hy,sc=len/LEN,kw=(1+tip.k)/2;
      g.save();g.globalAlpha=sh0;g.translate(cx,hy+sy);g.scale(px*kw,sc);
      g.drawImage(faces.shadow,-AW/2-PAD,-PAD,AW+PAD*2,LEN+PAD*2);g.restore();
    }
    strips.sort((m,n)=>m.z-n.z);
    const sh=LEN/N;
    for(const s of strips){
      const front=Math.cos(s.phi)>0,k=(s.p0.k+s.p1.k)/2,w=W*k,x=cx-w/2;
      // Cada franja se ajusta a píxeles enteros de pantalla para que no queden rayas entre ellas
      const y0=Math.round(Math.min(s.p0.y,s.p1.y)*dpr),y1=Math.max(Math.round(Math.max(s.p0.y,s.p1.y)*dpr),y0+1);
      const top=y0/dpr,h=(y1-y0)/dpr,flip=s.p1.y<s.p0.y;
      // Luz desde arriba: la cara exterior se oscurece al levantarse y el forro se aclara al recostarse
      const dark=front?.3*Math.sin(s.phi):.34*(1-Math.abs(Math.cos(s.phi)));
      const paint=(img,alpha)=>{
        g.save();g.globalAlpha=alpha;
        g.translate(x,flip?top+h:top);if(flip)g.scale(1,-1);
        g.drawImage(img,0,s.i*sh,AW,sh,0,0,w,h);g.restore();
      };
      paint(front?faces.out:faces.ins,1);
      if(dark>.01)paint(front?faces.outDark:faces.insDark,dark);
    }
    // Con el sobre cerrado se recorta el borde superior del cuerpo para que no se vea el forro por el canto
    const edge=a<.05?'inset(39.2% -20% -20% -20%)':'';
    // Abierta del todo se usa la imagen del sobre abierto, que ya trae la solapa, y el lienzo se retira
    const opened=a>=Math.PI;canvas.style.visibility=opened?'hidden':'';
    body.style.clipPath=opened?'none':a<.05?'inset(39.2% 0 0 0)':'';pocket.style.clipPath=edge;
    // Pasada la vertical queda detrás de la tarjeta y del bolsillo
    canvas.style.zIndex=a>Math.PI*.56?1:4;
  };
  const sizeFlap=(max=2)=>{
    unit=art.offsetWidth;dpr=Math.min(window.devicePixelRatio||1,max);
    canvas.style.width=unit*1.5+'px';canvas.style.height=unit*1.44+'px';
    canvas.style.left=-unit*.25+'px';canvas.style.top=(unit*HINGE/AW-unit*.72)+'px';
    canvas.width=Math.round(unit*1.5*dpr);canvas.height=Math.round(unit*1.44*dpr);
    drawFlap(angle);
  };
  sizeFlap();buildFaces();
  [$('.env-closed'),$('.env-open-body')].forEach(img=>img.addEventListener('load',buildFaces));
  window.addEventListener('resize',()=>{if(envIntro.isConnected&&!envIntro.classList.contains('is-open'))sizeFlap()});

  // Tiempos (ms desde el toque). La foto sale (letA + letD), se queda quieta medio segundo,
  // se disuelve en una luz marfil (veil) y de esa luz aparece la página (reveal)
  // La canción arranca 0,3 s antes que la página (music) para que la primera nota suene justo cuando esta aparece
  const T={flapA:175,flapD:1265,letA:1090,letD:1520,envA:1230,envD:1345,veil:3130,veilD:900,music:3530,reveal:3830,fadeD:1300,end:5130};
  let t0=0,clock=0,travel=51.48235,k=1.7,veiled=false,revealed=false,finished=false,raf=0,cam={x:0,y:0,s:1};
  let songOn=false;
  const startSong=()=>{
    if(songOn)return;songOn=true;
    if(music.currentTime>.05)try{music.currentTime=0}catch(e){}
    music.play().catch(musicFallback);
  };
  const reveal=()=>{
    if(revealed)return;revealed=true;
    unlockScroll();window.scrollTo(0,0);
    document.body.classList.remove('env-showing');
    startSong();
  };
  const finish=()=>{
    if(finished)return;finished=true;cancelAnimationFrame(raf);reveal();
    envIntro.classList.add('is-gone');envIntro.remove();
  };
  // Encuadre: para que la tarjeta salga entera por la boca del sobre, ella sube (up) y el sobre baja (dip);
  // la escena se reduce lo necesario para que las dos cosas quepan en pantalla y se centren
  const measure=()=>{
    const H=art.offsetHeight,r=art.getBoundingClientRect(),vw=envIntro.clientWidth,vh=envIntro.clientHeight;
    const s=Math.min(1,vh*.96/(H*1.545));
    cam={s,x:vw/2-(r.left+r.width/2),y:vh/2-(r.top+r.height/2),up:H*.22,dip:H*.22,shift:H*.0525*s};
    // Se escala respecto al centro del arte (sobre + solapa abierta)
    envEl.style.transformOrigin='50% '+(envEl.offsetHeight-H/2)+'px';
  };
  const frame=t=>{
    // Sello: se hunde, se parte y los trozos caen
    const press=Math.sin(prog(t,0,245)*Math.PI),fall=prog(t,165,925),split=easeOut(prog(t,105,420)),so=1-prog(t,585,420);
    seal.style.transform='translate(-50%,-50%) scale('+(1-.07*press)+')';
    [[sealL,-1],[sealR,1]].forEach(([el,d])=>{
      el.style.transform='translate3d('+(d*(9*split+22*fall))+'%,'+(75*fall*fall)+'%,0) rotate('+(d*(7*split+26*fall))+'deg)';
      el.style.opacity=so;
    });
    // La tarjeta sube por la boca del sobre mientras el sobre baja
    const rise=easeSine(prog(t,T.letA,T.letD)),pd=easeSine(prog(t,T.envA,T.envD));
    // Encuadre: el sobre se centra mientras se abre
    const pc=easeIO(prog(t,T.flapA,T.flapD));
    envEl.style.transform='translate3d('+(cam.x*pc)+'px,'+(cam.y*pc+cam.shift*pd)+'px,0) scale('+(1+(cam.s-1)*pc)+')';
    // Solapa: gira 180 grados sobre la bisagra
    const flap=Math.PI*easeSine(prog(t,T.flapA,T.flapD));
    // Ya abierta no se vuelve a dibujar, para no quitarle fluidez a la tarjeta
    if(flap!==angle){
      // En celular se dibuja más ligera mientras gira; al quedar abierta la reemplaza la imagen
      if(lite&&dpr>1.25&&flap>0&&flap<Math.PI)sizeFlap(1.25);
      drawFlap(flap);
    }
    const dip='translate3d(0,'+cam.dip*pd+'px,0)';
    [body,pocket,canvas].forEach(el=>{el.style.transform=dip});
    letter.style.transform='translate3d(0,calc('+(travel*(1-rise))+'% + '+-cam.up*rise+'px),0) scale('+1/k+')';
    // Luz marfil que cubre la foto mientras se acerca apenas
    if(t>=T.veil&&!veiled){
      veiled=true;
      if(envIntro.animate){
        $('.env-veil').animate([{opacity:0},{opacity:1}],{duration:T.veilD,easing:'ease-in-out',fill:'forwards'});
        stage.animate([{transform:'scale(1)'},{transform:'scale(1.05)'}],{duration:T.veilD+300,easing:'ease-in-out',fill:'forwards'});
      }
    }
    // Fundido hacia la página: la página ya está dibujada debajo y solo se desvanece el sobre.
    // Lo hace el navegador por su cuenta (animate), así no se traba aunque la página esté ocupada
    if(t>=T.music)startSong();
    if(t>=T.reveal&&!revealed){
      reveal();
      if(envIntro.animate)envIntro.animate([{opacity:1},{opacity:0}],{duration:T.fadeD,easing:'ease-in-out',fill:'forwards'}).onfinish=finish;
      else finish();
    }
    // Si el teléfono se traba un instante, la animación sigue donde iba en lugar de dar un salto
    raf=requestAnimationFrame(now=>{clock+=Math.min(Math.max(now-t0,0),100);t0=now;frame(clock)});
  };
  // Las imágenes se descargan y decodifican antes de abrir; la canción se descarga después para no competir con ellas
  const imgs=[...envIntro.querySelectorAll('img')];
  let ready=false,opening=false;
  const assets=Promise.all(imgs.map(i=>i.decode?i.decode().catch(()=>{}):null)).then(()=>{ready=true;buildFaces();if(!revealed){music.preload='auto';music.load()}});
  const openEnvelope=()=>{
    if(opening)return;opening=true;
    // iPhone solo deja sonar audio que se inició en un toque: se inicia y se pausa al instante (sin sonido)
    // para desbloquearlo, y suena de verdad cuando aparece la página
    music.play().catch(()=>{});music.pause();
    if(ready)startOpening();else Promise.race([assets,new Promise(r=>setTimeout(r,1500))]).then(startOpening);
  };
  const startOpening=()=>{
    if(envIntro.classList.contains('is-open'))return;
    envIntro.classList.add('is-open');envBtn.setAttribute('aria-expanded','true');
    envIntro.style.transition='none';
    travel=parseFloat(getComputedStyle(letter).getPropertyValue('--travel'))||51.48;
    k=parseFloat(getComputedStyle(letter).getPropertyValue('--k'))||1.7;
    // Se detienen las animaciones de reposo antes de medir
    stage.style.animation=envEl.style.animation=seal.style.animation='none';
    sizeFlap();buildFaces();measure();
    t0=performance.now();frame(0);
    // Respaldo: si el navegador deja de dibujar (pestaña oculta, ahorro de energía) igual se muestra la página
    setTimeout(reveal,T.reveal+2000);
    setTimeout(finish,T.end+2500);
  };
  // En pantallas táctiles se abre al levantar el dedo (touchend) y no se espera al "click": algunos teléfonos
  // no generan el click después de haber deslizado el dedo por la pantalla, y el sobre no se abría
  let tx=0,ty=0,moved=false;
  envIntro.addEventListener('touchstart',e=>{const p=e.touches[0];tx=p.clientX;ty=p.clientY;moved=false},{passive:true});
  envIntro.addEventListener('touchmove',e=>{const p=e.touches[0];if(Math.abs(p.clientX-tx)+Math.abs(p.clientY-ty)>14)moved=true},{passive:true});
  envIntro.addEventListener('touchend',e=>{if(moved||e.touches.length)return;e.preventDefault();openEnvelope()});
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
