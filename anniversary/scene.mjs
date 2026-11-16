export function createScene({host,config,store,onQuestion,onMemory,onFinish}) {
  const abort=new AbortController(), opts={signal:abort.signal};
  const keys=new Set(),pointers=new Map();
  const gates=config.questions.map((q,i)=>({x:620+i*900,...q}));
  const memories=config.memories.map((m,i)=>({x:[1040,2840,3920][i],...m}));
  let walkTime=0;
  let x=100,y=0,vy=0,facing=1,paused=false,raf=0,last=0,scale=1,near=null,finished=false;
  const state=store.get();
  if(state.solved.length)x=state.solved.length<5?gates[state.solved.length].x-300:gates[4].x+160;
  host.innerHTML='<div class="ann-scenery"></div><div class="ann-world"></div><div class="ann-foreground" aria-hidden="true"></div>';
  const backdrop=host.querySelector('.ann-scenery'),world=host.querySelector('.ann-world');
  for(const [i,g] of gates.entries()) {
    const exhibit=document.createElement('button');exhibit.className='ann-exhibit';exhibit.type='button';exhibit.tabIndex=-1;exhibit.style.left=`${g.x}px`;
    exhibit.setAttribute('aria-label',`Рассмотреть экспонат ${i+1}`);
    const frame=document.createElement('div');frame.className='ann-frame';
    const img=document.createElement('img');img.src=g.image;img.alt=`Экспонат ${i+1}`;img.loading='lazy';frame.append(img);
    const label=document.createElement('span');label.textContent=`0${i+1} · ${g.label}`;
    exhibit.append(frame,label);world.append(exhibit);
    exhibit.addEventListener('click',()=>{if(Math.abs(x-g.x)<230){pause();onQuestion(i);}},opts);
  }
  for(const [i,m] of memories.entries()) {
    const b=document.createElement('button');b.className='ann-memory-object';b.type='button';b.tabIndex=-1;b.style.left=`${m.x}px`;
    b.setAttribute('aria-label',`Воспоминание ${i+1}`);b.textContent='✉';world.append(b);
    b.addEventListener('click',()=>{if(Math.abs(x-m.x)<200){pause();onMemory(i);}},opts);
  }
  const goal=document.createElement('div');goal.className='ann-goal';goal.style.left='4800px';
  const chest=document.createElement('img');chest.src=config.scene.closedChest;chest.alt='Сундук с сокровищами';goal.append(chest);world.append(goal);
  const heroine=document.createElement('div');heroine.className='ann-hero';
  const sprite=document.createElement('img');sprite.src=config.scene.idle;sprite.alt='Героиня с тёмно-рыжими кудрями в бургунди кофте';heroine.append(sprite);
  const gait=document.createElement('span');gait.className='ann-walk-cycle';gait.setAttribute('aria-hidden','true');heroine.append(gait);
  const atlas=new Image();atlas.addEventListener('load',()=>heroine.classList.add('has-walk-cycle'),opts);atlas.src=config.scene.walkCycle;
  const shadow=document.createElement('div');shadow.className='ann-foot-shadow';world.append(shadow);
  world.append(heroine);
  const controls=document.querySelector('#ann-controls'),interact=document.querySelector('#ann-interact'),hint=document.querySelector('#ann-game-hint');
  const clear=()=>{keys.clear();pointers.clear();controls.querySelectorAll('button').forEach(b=>b.classList.remove('is-held'));};
  const jump=()=>{if(!paused&&y===0){vy=470;y=.01;}};
  const interaction=()=>{if(paused||!near)return;pause();if(near.kind==='memory')onMemory(near.i);else onQuestion(near.i);};
  const keydown=e=>{
    if(paused||document.hidden||e.target.closest('input,textarea,dialog'))return;
    const k=e.code;
    // Preserve native keyboard activation of menus and the on-screen controls.
    if(e.target.closest('button')&&['Space','Enter'].includes(k))return;
    if(['KeyA','KeyD','ArrowLeft','ArrowRight','KeyW','ArrowUp','Space','KeyE'].includes(k))e.preventDefault();
    if(['KeyW','ArrowUp','Space'].includes(k)&&!e.repeat)jump();
    if(k==='KeyE'&&!e.repeat)interaction();keys.add(k);
  };
  window.addEventListener('keydown',keydown,opts);window.addEventListener('keyup',e=>keys.delete(e.code),opts);
  window.addEventListener('blur',clear,opts);document.addEventListener('visibilitychange',()=>{clear();last=0;},opts);
  for(const b of controls.querySelectorAll('[data-control]')) {
    b.addEventListener('pointerdown',e=>{
      if(paused)return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.control);b.classList.add('is-held');
      if(b.dataset.control==='jump')jump();
    },opts);
    const release=e=>{pointers.delete(e.pointerId);b.classList.remove('is-held');};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,release,opts);
    b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){if(b.dataset.control==='jump')jump();else keys.add(b.dataset.control==='left'?'KeyA':'KeyD');}},opts);
    b.addEventListener('keyup',()=>{keys.delete('KeyA');keys.delete('KeyD');},opts);
  }
  interact.addEventListener('click',interaction,opts);
  function pause(){paused=true;clear();sprite.src=config.scene.idle;heroine.classList.remove('is-walking');}
  const resize=()=>{scale=host.clientHeight/720;};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  function draw() {
    const width=host.clientWidth/scale,camera=Math.max(0,Math.min(5000-width,x-width*.36));
    world.style.transform=`translateX(${-camera*scale}px) scale(${scale})`;
    backdrop.style.backgroundPosition=`${-camera*scale*.52}px bottom`;
    heroine.style.left=`${x}px`;heroine.style.bottom=`${72+y}px`;heroine.style.setProperty('--facing',facing);
    shadow.style.left=`${x}px`;shadow.style.opacity=String(.26*(1-Math.min(y/220,.8)));shadow.style.transform=`translateX(-50%) scale(${1+y/400})`;
  }
  function frame(now) {
    raf=0;const dt=last?Math.min((now-last)/1000,.05):0;last=now;
    if(!paused&&!document.hidden) {
      const held=[...pointers.values()];
      const dir=(keys.has('KeyD')||keys.has('ArrowRight')||held.includes('right')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')||held.includes('left')?1:0);
      x=Math.max(80,Math.min(4840,x+dir*78*dt));if(dir)facing=dir;
      if(y>0||vy){vy-=1250*dt;y=Math.max(0,y+vy*dt);if(!y)vy=0;}
      const next=store.get().solved.length,g=gates[next];
      if(g&&x>=g.x-190){x=g.x-190;pause();onQuestion(next);}
      const walking=!!dir&&!paused&&y===0;
      if(walking)walkTime+=dt;
      // Atlas poses share a floor baseline; centers account for differing stride widths.
      gait.style.backgroundPosition=`${[9,-137,-304,-464][Math.floor(walkTime/.14)%4]}px 0px`;
      const desired=y>0?config.scene.jump:dir?config.scene.walk:config.scene.idle;
      if(!sprite.src.endsWith(desired))sprite.src=desired;
      heroine.classList.toggle('is-walking',walking);
      near=null;
      for(const [i,m] of memories.entries())if(Math.abs(x-m.x)<180)near={kind:'memory',i};
      if(!near)for(const [i,q] of gates.entries())if(i<next&&Math.abs(x-q.x)<200)near={kind:'art',i};
      interact.hidden=!near;hint.textContent=near?(near.kind==='memory'?'Здесь живёт одно наше воспоминание':'Можно рассмотреть ещё раз'):'Не спеши. Здесь всё — для тебя.';
      if(next===gates.length&&x>=4770&&!finished){finished=true;pause();onFinish();return;}
    }
    draw();raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return {pause,resume(){paused=false;last=0;},destroy(){cancelAnimationFrame(raf);abort.abort();observer.disconnect();clear();host.innerHTML='';}};
}
