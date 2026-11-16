import { ANNIVERSARY_CONFIG as config } from './config.mjs';
import { createStore, normalizeAnswer, giftAvailable, allGiftsClaimed } from './state.mjs';
import { createScene } from './scene.mjs';
import { mountScratch } from './scratch.mjs';
import { createAudio } from './audio.mjs';

const $=s=>document.querySelector(s),root=$('#anniversary'),content=$('#ann-content'),dialog=$('#ann-dialog');
const header=$('.ann-top');
const store=createStore(config),audio=createAudio(config.audio.music);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escape;
let scene=null,cleanups=[],transitioning=false,modalDismiss=null,lastFocus=null,generation=0;
const state=()=>store.get();
const sleep=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));
function save(type,id){const s=store.dispatch({type,id});$('#ann-storage-notice').hidden=store.persistent;return s;}
function clearView(){scene?.destroy();scene=null;cleanups.forEach(fn=>fn());cleanups=[];}
function page(html,name){const scroll=root.dataset.view===name?content.scrollTop:0;clearView();content.innerHTML=html;root.dataset.view=name;content.scrollTop=scroll;content.querySelector('h1,h2')?.setAttribute('tabindex','-1');content.querySelector('h1,h2')?.focus({preventScroll:true});}
function soundState(){const b=$('#ann-sound');b.setAttribute('aria-pressed',String(audio.enabled));b.setAttribute('aria-label',audio.enabled?'Выключить звук':'Включить звук');b.textContent=audio.enabled?'♫':'♪';b.classList.toggle('is-muted',!audio.enabled);}
$('#ann-sound').addEventListener('click',()=>{audio.toggle();soundState();});soundState();
document.addEventListener('visibilitychange',()=>audio.visibility());
$('#ann-back').addEventListener('click',leave);
$('#ann-update').addEventListener('click',enter);
root.addEventListener('error',event=>{if(event.target.tagName==='IMG'){event.target.classList.add('ann-image-error');event.target.alt='Изображение не загрузилось';}},true);

async function preload(paths,onProgress) {
  let loaded=0,failed=[];
  await Promise.all([...new Set(paths)].map(src=>new Promise(resolve=>{
    const image=new Image();let done=false;
    const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(!ok)failed.push(src);onProgress(++loaded/[...new Set(paths)].length);resolve();};
    const timer=setTimeout(()=>finish(false),12000);image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=src;
  })));
  return failed;
}
async function enter() {
  if(transitioning)return;transitioning=true;const token=++generation;
  $('#ann-update').disabled=true;audio.activate();
  document.body.classList.add('ann-entering');$('#ann-transition').hidden=false;
  $('#ann-loading-label').textContent='Открываем новую главу…';$('#ann-loading').value=0;
  const critical=[config.scene.background,config.scene.welcome];
  const [failed]=await Promise.all([preload(critical,p=>$('#ann-loading').value=p*100),sleep(1100)]);
  if(token!==generation)return;
  window.LegacySite.suspend();document.body.classList.add('ann-active');root.hidden=false;
  $('#ann-storage-notice').hidden=store.persistent;welcome(failed.length>0);
  document.body.classList.remove('ann-entering');$('#ann-transition').classList.add('is-opening');
  await sleep(650);$('#ann-transition').hidden=true;$('#ann-transition').classList.remove('is-opening');transitioning=false;$('#ann-update').disabled=false;
  // Later material is deferred; entering never waits for all personal photos.
  preload([config.scene.idle,config.scene.walk,config.scene.walkCycle,config.scene.jump,config.scene.chest,config.scene.closedChest,config.scene.seated,...config.questions.map(q=>q.image),...config.gifts.map(g=>g.image)],()=>{});
}
async function leave(){
  if(transitioning)return;transitioning=true;++generation;$('#ann-update').disabled=true;
  closeModal(false);clearView();audio.pause();
  $('#ann-transition').hidden=false;$('#ann-loading-label').textContent='Сохраняем эту главу…';$('#ann-loading').value=100;
  await sleep(450);root.hidden=true;document.body.classList.remove('ann-active');window.LegacySite.resume();
  $('#ann-transition').classList.add('is-opening');await sleep(500);$('#ann-transition').hidden=true;$('#ann-transition').classList.remove('is-opening');transitioning=false;$('#ann-update').disabled=false;$('#ann-update').focus();
}
function welcome(assetWarning=false) {
  const s=state();
  const ready=s.unlocked;
  page(`<section class="ann-welcome"><div class="ann-welcome-copy"><h1>${e(config.welcome.title)}</h1><div class="ann-flourish" aria-hidden="true">── ♡ ──</div><p class="ann-intro">${e(config.welcome.text)}</p>
    ${!ready?`<form id="ann-login" class="ann-paper"><label for="ann-answer">${e(config.welcome.question)}</label><input id="ann-answer" autocomplete="off" placeholder="Твой ответ…" required><details><summary>Подсказка</summary><p>${e(config.welcome.hint)}</p></details><p id="ann-login-error" class="ann-feedback" role="status"></p><button class="ann-btn" type="submit">Начать путешествие <span>→</span></button></form>`:
      `<div class="ann-paper ann-welcome-actions"><p>${s.solved.length||s.journeyCompleted?'Наша история ждёт тебя там, где мы остановились.':'Твоя галерея уже открыта.'}</p><button class="ann-btn" id="ann-continue">${allGiftsClaimed(s,config)&&s.solved.length===5?'Наши планы →':s.solved.length||s.journeyCompleted?'Продолжить →':'Начать путешествие →'}</button>${allGiftsClaimed(s,config)&&s.solved.length<5?'<button class="ann-link" id="ann-saved-plans">Наши планы</button>':''}${s.solved.length||s.journeyCompleted?'<button class="ann-link" id="ann-restart">Начать прогулку заново</button>':''}</div>`}
    ${assetWarning?'<p class="ann-small" role="status">Часть иллюстраций не загрузилась. Можно продолжить или обновить страницу.</p>':''}
    <span class="ann-date">${e(config.date)}</span></div><div class="ann-welcome-art" aria-hidden="true"><div class="ann-arch"></div><img src="${e(config.scene.welcome)}" alt=""></div></section>`,'welcome');
  $('#ann-login')?.addEventListener('submit',event=>{
    event.preventDefault();
    if(config.welcome.answers.some(a=>normalizeAnswer(a)===normalizeAnswer($('#ann-answer').value))){save('unlock');audio.chime();startGame();}
    else {$('#ann-login-error').textContent=config.welcome.wrong;$('#ann-answer').setAttribute('aria-invalid','true');audio.chime(false);}
  });
  $('#ann-continue')?.addEventListener('click',()=>{audio.activate();state().solved.length===5?rewards():startGame();});
  $('#ann-restart')?.addEventListener('click',()=>{save('restart');startGame();});
  $('#ann-saved-plans')?.addEventListener('click',invitation);
}
function startGame() {
  page(`<section class="ann-game"><div class="ann-game-heading"><h1>Галерея наших открытий</h1><div id="ann-progress" class="ann-dots" aria-live="polite"></div></div><div id="ann-playfield" class="ann-playfield" aria-label="Игровая галерея"></div><div id="ann-controls" class="ann-controls"><div class="ann-direction"><button type="button" data-control="left" aria-label="Идти влево">‹</button><button type="button" data-control="right" aria-label="Идти вправо">›</button></div><div class="ann-context"><p id="ann-game-hint">Иди вперёд — здесь всё для тебя</p><button id="ann-interact" class="ann-btn ann-btn-small" type="button" hidden>Рассмотреть · E</button><span class="ann-keyboard-hint">A / D — идти · W / пробел — прыгнуть · E — открыть</span></div><button type="button" data-control="jump" aria-label="Прыгнуть">↗</button></div></section>`,'game');
  updateProgress();audio.activate();
  scene=createScene({host:$('#ann-playfield'),config,store,onQuestion:question,onMemory:memory,onFinish:rewards});
}
function updateProgress(){const node=$('#ann-progress');if(node){node.innerHTML=config.questions.map(q=>`<span class="${state().solved.includes(q.id)?'is-done':''}"></span>`).join('');node.setAttribute('aria-label',`Пройдено ${state().solved.length} из 5 экспонатов`);}}
function openModal(html,dismiss,canEscape=true) {
  scene?.pause();lastFocus=document.activeElement;modalDismiss=canEscape?dismiss:null;
  dialog.innerHTML=html;
  // Keep the one persistent header interactive in the native dialog's top layer.
  dialog.prepend(header);
  const title=dialog.querySelector('h2');if(title)title.tabIndex=-1;
  dialog.showModal();(title||dialog).focus({preventScroll:true});
}
function closeModal(resume=true) {if(dialog.open)dialog.close();if(header.parentElement!==root)root.prepend(header);modalDismiss=null;if(resume)scene?.resume();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});}
dialog.addEventListener('cancel',event=>{event.preventDefault();if(modalDismiss)modalDismiss();});
function question(i) {
  const q=config.questions[i],solved=state().solved.includes(q.id);
  openModal(`<div class="ann-question"><div class="ann-question-art ann-frame"><img src="${e(q.image)}" alt="Экспонат ${i+1}"></div><div class="ann-question-copy"><p class="ann-small">${String(i+1).padStart(2,'0')} / 05 · ${e(q.label)}</p><h2 id="ann-dialog-title">${e(q.question)}</h2><div class="ann-answers">${q.answers.map((a,j)=>`<button type="button" data-answer="${j}" ${solved?'disabled':''} class="${solved&&j===q.correct?'is-correct':''}"><span>${['А','Б','В'][j]}</span>${e(a)}</button>`).join('')}</div><p class="ann-feedback" id="ann-question-feedback" role="status">${solved?e(q.explanation):''}</p><button type="button" class="ann-btn" id="ann-next" ${solved?'':'hidden'}>Далее →</button></div></div>`,()=>closeModal(),solved);
  for(const button of dialog.querySelectorAll('[data-answer]'))button.addEventListener('click',()=>{
    const index=Number(button.dataset.answer);
    if(index!==q.correct){button.classList.add('is-wrong');button.disabled=true;$('#ann-question-feedback').textContent=`Ещё чуть-чуть ♡ ${q.hint}`;audio.chime(false);return;}
    save('solve',q.id);audio.chime();button.classList.add('is-correct');
    dialog.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);$('#ann-question-feedback').textContent=q.explanation;$('#ann-next').hidden=false;modalDismiss=()=>closeModal();updateProgress();
  });
  $('#ann-next').addEventListener('click',()=>closeModal());
}
function memory(i) {
  const m=config.memories[i];save('find',m.id);
  openModal(`<div class="ann-memory-view"><img src="${e(m.image)}" alt="${e(m.title)}"><div><span class="ann-small">одно наше мгновение</span><h2 id="ann-dialog-title">${e(m.title)}</h2><p>${e(m.text)}</p><button type="button" class="ann-btn" id="ann-memory-close">Продолжить прогулку →</button></div></div>`,()=>closeModal());
  $('#ann-memory-close').addEventListener('click',()=>closeModal());
}
function chestMarkup(closed=false){return `<img class="ann-chest" src="${e(closed?config.scene.closedChest:config.scene.chest)}" alt="Сундук с сокровищами">`;}
function rewards() {
  if(allGiftsClaimed(state(),config)){invitation();return;}
  if(state().kissed){gifts();return;}
  page(`<section class="ann-rewards ann-last-action"><h1>Ключ уже у тебя</h1><p>${e(config.finale.lastAction)}</p><div class="ann-key" aria-hidden="true"><svg viewBox="0 0 64 32"><circle cx="15" cy="16" r="11"/><path d="M26 16h34m-8 0v9m-8-9v6"/></svg></div><div class="ann-paper ann-kiss-paper"><button id="ann-secret" class="ann-secret" type="button" aria-expanded="false">Нажми, чтобы узнать ♡</button><button id="ann-kiss-done" class="ann-btn" disabled>Выполнено</button></div>${chestMarkup(true)}</section>`,'kisses');
  $('#ann-secret').addEventListener('click',()=>{const b=$('#ann-secret');b.textContent=config.finale.secret;b.setAttribute('aria-expanded','true');b.classList.add('is-open');$('#ann-kiss-done').disabled=false;audio.chime();});
  $('#ann-kiss-done').addEventListener('click',async()=>{save('kiss');audio.chime();$('#ann-kiss-done').disabled=true;$('.ann-kiss-paper').classList.add('is-flying-away');const token=generation;await sleep(550);if(token===generation&&!transitioning&&!root.hidden&&root.dataset.view==='kisses')gifts(false,true);});
}
function gifts(review=false,animate=false) {
  const s=state();
  page(`<section class="ann-rewards"><h1>${e(config.finale.title)}</h1><p>${e(config.finale.text)}</p><div class="ann-gift-deck ${animate?'is-arriving':''}">${config.gifts.map((g,i)=>{
    const available=giftAvailable(s,config,g.id),revealed=s.revealed.includes(g.id),claimed=s.claimed.includes(g.id);
    return `<article class="ann-gift ${available?'':'is-locked'} ${claimed?'is-claimed':''}" data-gift="${g.id}" style="--card-index:${i}"><div class="ann-gift-flourish" aria-hidden="true">❦</div><div class="ann-scratch ${revealed?'is-open':''}"><img src="${e(g.image)}" alt="${revealed?e(g.description):'Подарок пока скрыт'}" ${revealed?'':'aria-hidden="true"'}>${!available?'<div class="ann-gift-lock"><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span><p>После первых двух</p></div>':!revealed?`<canvas tabindex="0" role="button" aria-label="Стереть покрытие подарка ${i+1}. Можно нажать Enter для открытия с клавиатуры."></canvas>`:''}</div><h2>${revealed?e(g.title):`Подарок ${i+1}`}</h2><p class="ann-gift-caption">${revealed?e(g.description):available?'Маленький секрет под пыльцой':'Его время ещё придёт'}</p><button type="button" class="ann-btn ann-claim" ${!revealed||claimed?'disabled':''}>${claimed?'Получено ♡':'Получить'}</button></article>`;
  }).join('')}</div>${chestMarkup()}${review?'<button type="button" class="ann-btn ann-rewards-back" id="ann-to-invitation">К нашим планам →</button>':''}<span class="ann-scratch-note">${review?'Все три — твои ♡':'Сотри покрытие пальцем или мышью'}</span></section>`,'gifts');
  config.gifts.forEach(g=>{
    const card=content.querySelector(`[data-gift="${g.id}"]`),canvas=card.querySelector('canvas');
    if(canvas)cleanups.push(mountScratch(canvas,()=>{
      save('reveal',g.id);card.querySelector('.ann-scratch').classList.add('is-open');const img=card.querySelector('img');img.removeAttribute('aria-hidden');img.alt=g.description;
      card.querySelector('h2').textContent=g.title;card.querySelector('.ann-gift-caption').textContent=g.description;card.querySelector('.ann-claim').disabled=false;audio.chime();
    },config.scratchThreshold));
    card.querySelector('.ann-claim').addEventListener('click',()=>{
      if(!giftAvailable(state(),config,g.id)||!state().revealed.includes(g.id))return;
      save('claim',g.id);audio.chime();
      if(allGiftsClaimed(state(),config))retract();else gifts();
    });
  });
  $('#ann-to-invitation')?.addEventListener('click',retract);
}
async function retract() {
  const view=content.firstElementChild;
  if(view.dataset.retracting)return;view.dataset.retracting='true';
  cleanups.forEach(fn=>fn());cleanups=[];
  content.querySelectorAll('button').forEach(b=>b.disabled=true);
  content.querySelectorAll('.ann-claim').forEach(b=>b.textContent='Получено ♡');
  const chest=view.querySelector('.ann-chest'),box=chest.getBoundingClientRect();
  const animations=[...view.querySelectorAll('.ann-gift')].map((card,i)=>{
    const r=card.getBoundingClientRect();
    return card.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translate(${box.x+box.width/2-r.x-r.width/2}px,${box.y+box.height*.5-r.y-r.height/2}px) scale(.06) rotate(${(i-1)*12}deg)`}],{duration:reduced?0:700,delay:reduced?0:i*170,easing:'cubic-bezier(.55,.05,.75,.5)',fill:'forwards'});
  });
  cleanups.push(()=>animations.forEach(a=>a.cancel()));
  await Promise.all(animations.map(a=>a.finished.catch(()=>{})));
  if(!view.isConnected||root.hidden||transitioning)return;
  const origin=chest.getBoundingClientRect();
  invitation();
  const target=content.querySelector('.ann-invitation-chest .ann-chest');
  const destination=target.getBoundingClientRect();
  const flying=target.cloneNode();flying.className='ann-chest-flight';flying.alt='';flying.setAttribute('aria-hidden','true');
  Object.assign(flying.style,{left:`${destination.x}px`,top:`${destination.y}px`,width:`${destination.width}px`,height:`${destination.height}px`});
  document.body.append(flying);target.style.visibility='hidden';
  const flight=flying.animate([{transform:`translate(${origin.x-destination.x}px,${origin.y-destination.y}px) scale(${origin.width/destination.width}) rotate(-5deg)`},{transform:'none'}],{duration:reduced?0:950,easing:'cubic-bezier(.22,.7,.25,1)',fill:'both'});
  const copy=content.querySelector('.ann-invitation-copy').animate([{opacity:0,transform:'translateX(-35px)'},{opacity:1,transform:'none'}],{duration:reduced?0:700,delay:reduced?0:350,fill:'both'});
  const dispose=()=>{flight.cancel();copy.cancel();flying.remove();target.style.visibility='';};
  cleanups.push(dispose);
  await Promise.all([flight.finished.catch(()=>{}),copy.finished.catch(()=>{})]);dispose();
}
function invitation() {
  page(`<section class="ann-invitation"><div class="ann-invitation-copy"><span class="ann-small">это только начало</span><h1>${e(config.finale.invitation)}</h1><p>Наш следующий день уже ждёт нас. Откроем его по одному маленькому обещанию?</p><button type="button" id="ann-open-tickets" class="ann-btn">Открыть приглашение →</button><button type="button" id="ann-my-gifts" class="ann-link">Мои подарки</button><button type="button" id="ann-replay" class="ann-link">Прогуляться ещё раз</button></div><div class="ann-invitation-chest">${chestMarkup(true)}<span class="ann-envelope" aria-hidden="true">♡</span></div></section>`,'invitation');
  $('#ann-open-tickets').addEventListener('click',()=>{if(!state().ticketCount)save('ticket');tickets(null,state().invitationAccepted);audio.chime();});
  $('#ann-my-gifts').addEventListener('click',()=>gifts(true));
  $('#ann-replay').addEventListener('click',()=>{save('restart');startGame();});
}
const icons={camera:'◎',dinner:'♧',heart:'♡'};
function tickets(selected=null,showAll=false) {
  const count=state().ticketCount,index=selected??Math.max(0,count-1),t=config.tickets[index];
  page(`<section class="ann-tickets"><h1>${e(config.finale.invitation)}</h1><div class="ann-ticket-layout"><div class="ann-ticket-hero" aria-hidden="true"><img src="${e(config.scene.seated)}" alt=""></div><div class="ann-ticket-area"><div class="ann-ticket-stack">${config.tickets.slice(0,count).map((ticket,i)=>`<button type="button" class="ann-ticket-tab ${i===index?'is-selected':''}" data-ticket="${i}" aria-label="Открытый билет ${i+1}">${String(i+1).padStart(2,'0')} · ${e(ticket.title)}</button>`).join('')}</div><article class="ann-ticket"><div class="ann-ticket-stub"><span>${String(index+1).padStart(2,'0')}</span><small>для нас двоих</small></div><div class="ann-ticket-copy"><p class="ann-ticket-time">${e(t.date)} · ${e(t.time)}</p><h2>${e(t.title)}</h2><p>${e(t.text)}</p><span class="ann-ticket-place">⌖ ${e(t.place)}</span>${t.url?`<a class="ann-link" href="${e(t.url)}" target="_blank" rel="noopener noreferrer">О месте ↗</a>`:''}</div><span class="ann-ticket-icon" aria-hidden="true">${icons[t.icon]||'♡'}</span></article><div class="ann-ticket-actions">${count<config.tickets.length?'<button type="button" class="ann-btn" id="ann-next-ticket">Следующий билет →</button>':showAll?'':'<button type="button" class="ann-btn" id="ann-all-tickets">Весь наш день ♡</button>'}</div>${showAll?`<ol class="ann-day-plan">${config.tickets.map(ticket=>`<li><strong>${e(ticket.time)} · ${e(ticket.title)}</strong><span>${e(ticket.place)}</span><p>${e(ticket.text)}</p></li>`).join('')}</ol><button type="button" class="ann-btn ann-accept" id="ann-accept">${state().invitationAccepted?'Свидание запланировано ♡':'Принять приглашение ♡'}</button>`:''}</div></div></section>`,'tickets');
  content.querySelectorAll('[data-ticket]').forEach(b=>b.addEventListener('click',()=>tickets(Number(b.dataset.ticket))));
  $('#ann-next-ticket')?.addEventListener('click',()=>{save('ticket');audio.chime();tickets();});
  $('#ann-all-tickets')?.addEventListener('click',()=>tickets(index,!showAll));
  $('#ann-accept')?.addEventListener('click',()=>{const first=!state().invitationAccepted;save('accept-invitation');audio.chime();accepted(first);});
}

function accepted(celebrate=false) {
  page(`<section class="ann-accepted"><span class="ann-small">29 ноября · для нас двоих</span><h1>Свидание запланировано</h1><div class="ann-flourish" aria-hidden="true">── ♡ ──</div><p>Ещё один день в нашей истории. Уже жду его с тобой.</p><button type="button" class="ann-link" id="ann-accepted-back">Назад к приглашению</button><div class="ann-fireworks" aria-hidden="true"></div></section>`,'accepted');
  $('#ann-accepted-back').addEventListener('click',invitation);
  if(!celebrate||reduced)return;
  const sky=content.querySelector('.ann-fireworks');
  for(let burst=0;burst<5;burst++)for(let i=0;i<28;i++){
    const spark=document.createElement('i'),angle=i/28*Math.PI*2,distance=100+(i%4)*25;
    spark.style.cssText=`left:${[22,76,48,14,85][burst]}%;top:${[35,29,18,65,64][burst]}%;--dx:${Math.cos(angle)*distance}px;--dy:${Math.sin(angle)*distance}px;--delay:${burst*.24}s;--spark:${['#c49a56','#9e3e62','#e9bc78','#75835e'][i%4]}`;
    sky.append(spark);
  }
  const timer=setTimeout(()=>sky.remove(),3200);cleanups.push(()=>clearTimeout(timer));
}
