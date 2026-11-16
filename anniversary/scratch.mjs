// Adapted from legacy paintCover / armTopCard: same opaque cover, interpolation,
// destination-out eraser and sampled alpha threshold. No gift pixels enter canvas.
export function mountScratch(canvas,onReveal,threshold=.68) {
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let drawing=null,last=null,done=false,checkTimer=0;
  const abort=new AbortController(), options={signal:abort.signal};
  const finish=()=>{if(done)return;done=true;clearTimeout(checkTimer);observer.disconnect();canvas.classList.add('is-revealed');canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');onReveal();};
  const paint=()=>{
    if(done)return;
    const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
    const previous=document.createElement('canvas');previous.width=canvas.width;previous.height=canvas.height;
    if(canvas.dataset.painted)previous.getContext('2d').drawImage(canvas,0,0);
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);
    if(canvas.dataset.painted){ctx.drawImage(previous,0,0,canvas.width,canvas.height);return;}
    ctx.globalCompositeOperation='source-over';
    const g=ctx.createLinearGradient(0,0,canvas.width,canvas.height);
    g.addColorStop(0,'#c58b93');g.addColorStop(.48,'#efd3cd');g.addColorStop(1,'#ba7d88');
    ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<350;i++){ctx.fillStyle='rgba(255,250,235,.2)';ctx.fillRect(Math.random()*canvas.width,Math.random()*canvas.height,2,2);}
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#542638';
    ctx.font=`italic ${Math.round(canvas.width*.12)}px Georgia`;
    ctx.fillText('Сотри меня',canvas.width/2,canvas.height/2);
    ctx.font=`${Math.round(canvas.width*.14)}px Georgia`;ctx.fillText('♡',canvas.width/2,canvas.height*.32);
    canvas.dataset.painted='true';
    canvas.parentElement.classList.add('cover-ready');
  };
  const measure=()=>{
    checkTimer=0;if(done)return;
    const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let clear=0,total=0;for(let i=3;i<data.length;i+=4*17){total++;if(data[i]<60)clear++;}
    if(total&&clear/total>=threshold)finish();
  };
  const erase=e=>{
    const r=canvas.getBoundingClientRect();
    const p={x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};
    ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=canvas.width*.19;
    if(last){ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();}
    ctx.beginPath();ctx.arc(p.x,p.y,canvas.width*.095,0,Math.PI*2);ctx.fill();last=p;
    if(!checkTimer)checkTimer=setTimeout(measure,130);
  };
  canvas.addEventListener('pointerdown',e=>{if(drawing!==null||done)return;drawing=e.pointerId;last=null;canvas.setPointerCapture(e.pointerId);erase(e);},options);
  canvas.addEventListener('pointermove',e=>{if(drawing===e.pointerId)erase(e);},options);
  const release=()=>{drawing=null;last=null;if(!done)measure();};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release,options);
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish();}},options);
  const observer=new ResizeObserver(paint);observer.observe(canvas);paint();
  return ()=>{done=true;clearTimeout(checkTimer);abort.abort();observer.disconnect();};
}
