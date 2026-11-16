export const STORAGE_KEY = 'anniversary_v1';
export const normalizeAnswer = value => String(value ?? '').trim().toLocaleLowerCase('ru').replaceAll('ё','е').replace(/\s+/g,' ');
export function createProgress() {
  return { version:1, unlocked:false, solved:[], found:[], journeyCompleted:false, kissed:false, revealed:[], claimed:[], ticketCount:0, invitationAccepted:false };
}
export const allGiftsClaimed = (s,c) => c.gifts.every(g=>s.claimed.includes(g.id));
export const giftAvailable = (s,c,id) => s.kissed && (id!==c.gifts[2].id || c.gifts.slice(0,2).every(g=>s.claimed.includes(g.id)));
export function reduceProgress(state,action,config) {
  const s=structuredClone(state), {type,id}=action;
  const add=(key,value)=>{if(!s[key].includes(value))s[key].push(value);};
  if(type==='unlock')s.unlocked=true;
  if(type==='solve' && s.unlocked && config.questions[s.solved.length]?.id===id) {
    add('solved',id);if(s.solved.length===config.questions.length)s.journeyCompleted=true;
  }
  if(type==='find' && s.unlocked && config.memories.some(m=>m.id===id))add('found',id);
  if(type==='kiss' && s.unlocked && s.journeyCompleted)s.kissed=true;
  if(type==='reveal' && config.gifts.some(g=>g.id===id) && giftAvailable(s,config,id))add('revealed',id);
  if(type==='claim' && s.revealed.includes(id) && giftAvailable(s,config,id))add('claimed',id);
  if(type==='ticket' && allGiftsClaimed(s,config))s.ticketCount=Math.min(config.tickets.length,s.ticketCount+1);
  if(type==='accept-invitation' && allGiftsClaimed(s,config) && s.ticketCount===config.tickets.length)s.invitationAccepted=true;
  if(type==='restart') {s.solved=[];s.found=[];}
  return s;
}
function sanitize(raw,c) {
  if(!raw || raw.version!==1)return createProgress();
  let s=createProgress();
  if(raw.unlocked===true)s=reduceProgress(s,{type:'unlock'},c);
  for(const q of c.questions) {
    if(!Array.isArray(raw.solved)||!raw.solved.includes(q.id))break;
    s=reduceProgress(s,{type:'solve',id:q.id},c);
  }
  // This milestone survives replay; current solved questions intentionally do not.
  s.journeyCompleted=s.unlocked && (s.journeyCompleted || raw.journeyCompleted===true);
  if(raw.kissed===true)s=reduceProgress(s,{type:'kiss'},c);
  for(const m of c.memories)if(Array.isArray(raw.found)&&raw.found.includes(m.id))s=reduceProgress(s,{type:'find',id:m.id},c);
  for(const g of c.gifts) {
    if(Array.isArray(raw.revealed)&&raw.revealed.includes(g.id))s=reduceProgress(s,{type:'reveal',id:g.id},c);
    if(Array.isArray(raw.claimed)&&raw.claimed.includes(g.id))s=reduceProgress(s,{type:'claim',id:g.id},c);
  }
  if(allGiftsClaimed(s,c))s.ticketCount=Math.min(c.tickets.length,Math.max(0,Number.isInteger(raw.ticketCount)?raw.ticketCount:0));
  if(raw.invitationAccepted===true)s=reduceProgress(s,{type:'accept-invitation'},c);
  return s;
}
export function createStore(config,storageProvider=()=>globalThis.localStorage) {
  let state=createProgress(), storage, persistent=true;
  try {storage=storageProvider();const raw=storage.getItem(STORAGE_KEY);if(raw) {try{state=sanitize(JSON.parse(raw),config);}catch{state=createProgress();}}}
  catch {persistent=false;}
  return {
    get:()=>structuredClone(state),
    get persistent(){return persistent;},
    dispatch(action) {
      state=reduceProgress(state,action,config);
      if(persistent)try{storage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{persistent=false;}
      return structuredClone(state);
    }
  };
}
