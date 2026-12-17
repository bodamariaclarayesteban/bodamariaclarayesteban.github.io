const tabs=document.querySelectorAll('#tabs button');tabs.forEach(button=>button.addEventListener('click',()=>{tabs.forEach(x=>x.classList.remove('active'));document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));button.classList.add('active');document.getElementById(button.dataset.tab).classList.add('active');const nav=document.getElementById('tabs');nav.scrollTo({left:button.offsetLeft-(nav.clientWidth-button.offsetWidth)/2,behavior:'smooth'});
// Si el contenido de la pestaña queda fuera de la vista (p. ej. en celular), se lleva justo debajo del menú
const mainEl=document.querySelector('main'),target=mainEl.getBoundingClientRect().top+window.scrollY-nav.offsetHeight;
const navTop=nav.getBoundingClientRect().top;if(Math.abs(window.scrollY-target)>4&&(navTop>window.innerHeight*.35||window.scrollY>target))window.scrollTo({top:target,behavior:'smooth'});}));function update(){const diff=Math.max(0,new Date('2027-04-24T16:30:00-05:00')-new Date());const seconds=Math.floor(diff/1000);document.getElementById('days').textContent=Math.floor(seconds/86400);document.getElementById('hours').textContent=Math.floor(seconds/3600)%24;document.getElementById('minutes').textContent=Math.floor(seconds/60)%60;document.getElementById('seconds').textContent=seconds%60}update();setInterval(update,1000);
const setNavH=()=>document.documentElement.style.setProperty('--nav-h',document.getElementById('tabs').offsetHeight+'px');setNavH();window.addEventListener('resize',setNavH);
// Bloqueo de scroll del fondo al abrir ventanas (overflow:hidden no basta en iPhone)
let lockY=0;
const lockScroll=()=>{if(document.body.classList.contains('modal-lock'))return;lockY=window.scrollY||window.pageYOffset;document.body.style.top=-lockY+'px';document.body.classList.add('modal-lock')};
const unlockScroll=()=>{if(!document.body.classList.contains('modal-lock'))return;document.body.classList.remove('modal-lock');document.body.style.top='';window.scrollTo(0,lockY)};
const isTouch=window.matchMedia('(hover:none)').matches;
const music=new Audio('cancion.mp3');music.loop=true;music.preload='auto';music.setAttribute('playsinline','');
const startMusic=e=>{if(e&&e.target===musicBtn)return;music.play().catch(()=>{})};
music.addEventListener('play',()=>['click','pointerdown','keydown','touchend','scroll'].forEach(e=>document.removeEventListener(e,startMusic)),{once:true});
music.play().catch(()=>{});
['click','pointerdown','keydown','touchend','scroll'].forEach(e=>document.addEventListener(e,startMusic));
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
modal.innerHTML='<div class="wb-backdrop"></div><div class="wb-box"><button type="button" class="wb-close" aria-label="Cerrar">&times;</button><div class="wb-loading">Cargando…</div></div>';
document.body.appendChild(modal);
const wbBox=modal.querySelector('.wb-box'),loading=modal.querySelector('.wb-loading');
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
const openModal=url=>{const f=getFrame(url);activeFrame=f;Object.values(frames).forEach(x=>x.classList.toggle('active',x===f));loading.hidden=f.dataset.loaded==='1';modal.classList.add('open');lockScroll();modal.querySelector('.wb-close').focus({preventScroll:true})};
const preloadWedibox=()=>['https://www.wedibox.com/w/rsvp/recLJMHzNBgcsm53','https://www.wedibox.com/w/share/recLJMHzNBgcsm53'].forEach(getFrame);
const schedulePreload=()=>setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(preloadWedibox,{timeout:3000}):preloadWedibox()),800);
document.readyState==='complete'?schedulePreload():window.addEventListener('load',schedulePreload,{once:true});
modal.querySelector('.wb-close').addEventListener('click',closeModal);
modal.querySelector('.wb-backdrop').addEventListener('click',closeModal);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))closeModal()});
const openInModal=(button,url)=>button.addEventListener('click',()=>openModal(url));
openInModal(actionButtons[0],'https://www.wedibox.com/w/rsvp/recLJMHzNBgcsm53');
openOnClick(actionButtons[1],'https://www.google.com/maps?q=-3.0708380,-79.0237660');
openInModal(actionButtons[2],'https://www.wedibox.com/w/share/recLJMHzNBgcsm53');
// "Dejar un mensaje": formulario propio que envía el mensaje al libro de visitas de Wedibox
const WB_SHARE='https://www.wedibox.com/w/share/recLJMHzNBgcsm53';
const WB_API='https://api-v2.wedibox.com/v2/event/message/add';
const WB_KEY='qYZ23Vk9MX65GYzSTTKht9E0gqAYpa5NfqBZbs29'; // clave pública que usa la propia web de Wedibox
const WB_EVENT='93fb74f7-30a0-4b1a-9ed5-04b0f806af31';
const msg=document.createElement('div');msg.className='wb-modal msg-modal';msg.setAttribute('role','dialog');msg.setAttribute('aria-modal','true');msg.setAttribute('aria-labelledby','msg-title');
msg.innerHTML=`<div class="wb-backdrop"></div><form class="msg-box" novalidate>
<div class="msg-form">
<h3 id="msg-title">Dejar un Mensaje</h3><p class="msg-sub">Comparte tus pensamientos y buenos deseos</p><hr>
<p class="msg-label msg-center">¿Necesitas inspiración? Prueba una de estas:</p>
<button type="button" class="msg-prompt"><span class="msg-pencil" aria-hidden="true"></span>Compártenos tus deseos en este día especial.</button>
<label class="msg-label" for="msg-text">Mensaje</label>
<textarea id="msg-text" maxlength="2000" placeholder="Escribe tu mensaje sincero aquí..."></textarea>
<label class="msg-label" for="msg-name">Tu nombre</label>
<input id="msg-name" type="text" maxlength="100" autocomplete="name" placeholder="Ingresa tu nombre">
<p class="msg-error" role="alert" hidden></p>
<div class="msg-actions"><button type="button" class="msg-cancel">Cancelar</button><button type="submit" class="msg-send" disabled><span class="msg-plane" aria-hidden="true"></span>Enviar mensaje</button></div>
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&msg.classList.contains('open'))closeMsg()});
msgForm.addEventListener('submit',async e=>{
  e.preventDefault();if(msgSend.disabled)return;
  msgSend.disabled=true;msgSend.classList.add('sending');msgError.hidden=true;
  try{
    const r=await fetch(WB_API,{method:'POST',headers:{'Content-Type':'application/json','x-api-key':WB_KEY},body:JSON.stringify({eventId:WB_EVENT,message:msgText.value.trim(),owner:msgName.value.trim(),userId:null,isAnonymous:false})});
    if(!r.ok)throw new Error(r.status);
    msg.querySelector('.msg-form').hidden=true;msg.querySelector('.msg-done').hidden=false;
  }catch(err){
    msgError.innerHTML=t('No pudimos enviar tu mensaje. Inténtalo de nuevo o')+' <a href="'+WB_SHARE+'" target="_blank" rel="noopener noreferrer">'+t('déjalo en Wedibox')+'</a>.';msgError.hidden=false;msgValidate();
  }finally{msgSend.classList.remove('sending')}
});
actionButtons[3].addEventListener('click',openMsg);
// Idioma: al cambiar se actualizan también los textos que crea el script
document.addEventListener('langchange',()=>{refreshMusicBtn();msgError.hidden=true});
initLangSwitch();
let savedLang='es';try{savedLang=localStorage.getItem('lang')||'es'}catch(e){}
applyLang(savedLang);
