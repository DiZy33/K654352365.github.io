import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgress, reduceProgress, createStore, normalizeAnswer } from '../anniversary/state.mjs';

const config = { questions: Array.from({length:5},(_,i)=>({id:`q${i}`})), memories:[{id:'m0'}], gifts:[{id:'g0'},{id:'g1'},{id:'g2'}], tickets:[{id:'t0'},{id:'t1'},{id:'t2'}] };
const apply=(s,type,id)=>reduceProgress(s,{type,id},config);
const complete=()=>config.questions.reduce((s,q)=>apply(s,'solve',q.id),apply(createProgress(),'unlock'));

test('personal answers ignore case, whitespace and ё',()=>{
  assert.equal(normalizeAnswer('  Ещё   Вместе  '),'еще вместе');
});
test('questions cannot be skipped or solved before entrance',()=>{
  const s=createProgress();
  assert.deepEqual(apply(s,'solve','q0'),s);
  assert.deepEqual(apply(apply(s,'unlock'),'solve','q2').solved,[]);
});
test('third gift requires both first claims, even after reveal attempt',()=>{
  let s=apply(complete(),'kiss');
  assert.equal(apply(s,'reveal','g2').revealed.includes('g2'),false);
  s=apply(apply(s,'reveal','g1'),'claim','g1');
  assert.equal(apply(s,'reveal','g2').revealed.includes('g2'),false);
  s=apply(apply(s,'reveal','g0'),'claim','g0');
  s=apply(apply(s,'reveal','g2'),'claim','g2');
  assert.deepEqual(s.claimed,['g1','g0','g2']);
});
test('gift claims need kisses and actual reveal; repeated claims are idempotent',()=>{
  let s=complete();
  assert.deepEqual(apply(s,'reveal','g0').revealed,[]);
  s=apply(s,'kiss');
  assert.deepEqual(apply(s,'claim','g0').claimed,[]);
  s=apply(apply(s,'reveal','g0'),'claim','g0');
  assert.deepEqual(apply(s,'claim','g0').claimed,['g0']);
});
test('cannot complete kisses before the five gates',()=>{
  assert.equal(apply(apply(createProgress(),'unlock'),'kiss').kissed,false);
});
test('tickets unlock only after all gifts and then one by one',()=>{
  let s=apply(complete(),'kiss');
  assert.equal(apply(s,'ticket').ticketCount,0);
  for(const g of config.gifts) s=apply(apply(s,'reveal',g.id),'claim',g.id);
  assert.equal(apply(s,'ticket').ticketCount,1);
  s=apply(apply(apply(apply(s,'ticket'),'ticket'),'ticket'),'ticket');
  assert.equal(s.ticketCount,3);
});
test('replay preserves rewards, entrance and tickets but resets journey',()=>{
  let s=apply(complete(),'kiss');
  for(const g of config.gifts) s=apply(apply(s,'reveal',g.id),'claim',g.id);
  s=apply(apply(s,'ticket'),'find','m0');
  const r=apply(s,'restart');
  assert.equal(r.unlocked,true);assert.equal(r.kissed,true);
  assert.deepEqual(r.claimed,s.claimed);assert.equal(r.ticketCount,1);
  assert.deepEqual(r.solved,[]);assert.deepEqual(r.found,[]);
});
test('unknown events and IDs cannot corrupt progress',()=>{
  let s=apply(createProgress(),'unlock');
  assert.deepEqual(apply(s,'solve','unknown'),s);
  assert.deepEqual(apply(s,'find','unknown'),s);
  assert.deepEqual(apply(s,'unknown'),s);
});
test('storage survives reload and never touches legacy keys',()=>{
  const data=new Map([['ls_unlocked','1']]);
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const a=createStore(config,()=>storage);a.dispatch({type:'unlock'});a.dispatch({type:'solve',id:'q0'});
  const b=createStore(config,()=>storage);
  assert.deepEqual(b.get().solved,['q0']);assert.equal(data.get('ls_unlocked'),'1');
});
test('corrupt JSON resets safely and unavailable storage falls back to memory',()=>{
  const broken=createStore(config,()=>({getItem:()=>'{broken',setItem:()=>{throw Error();}}));
  assert.deepEqual(broken.get(),createProgress());
  broken.dispatch({type:'unlock'});assert.equal(broken.get().unlocked,true);assert.equal(broken.persistent,false);
  const denied=createStore(config,()=>{throw Error('denied');});
  denied.dispatch({type:'unlock'});assert.equal(denied.get().unlocked,true);assert.equal(denied.persistent,false);
});
test('malformed storage cannot unlock third gift or skip gates',()=>{
  const raw={...createProgress(),unlocked:true,solved:['q0','q3'],kissed:true,claimed:['g2'],revealed:['g2'],ticketCount:999};
  const store=createStore(config,()=>({getItem:()=>JSON.stringify(raw),setItem:()=>{}}));
  assert.deepEqual(store.get().solved,['q0']);assert.equal(store.get().kissed,false);
  assert.deepEqual(store.get().claimed,[]);assert.equal(store.get().ticketCount,0);
});
test('valid rewards remain valid after restart and reload',()=>{
  let s=apply(complete(),'kiss');for(const g of config.gifts) s=apply(apply(s,'reveal',g.id),'claim',g.id);
  s=apply(apply(s,'ticket'),'restart');
  const store=createStore(config,()=>({getItem:()=>JSON.stringify(s),setItem:()=>{}}));
  assert.equal(store.get().claimed.length,3);assert.equal(store.get().ticketCount,1);
});

test('invitation acceptance requires the complete plan and survives replay and reload',()=>{
  assert.equal(apply(createProgress(),'accept-invitation').invitationAccepted,false);
  let s=apply(complete(),'kiss');
  for(const g of config.gifts)s=apply(apply(s,'reveal',g.id),'claim',g.id);
  s=apply(s,'ticket');
  assert.equal(apply(s,'accept-invitation').invitationAccepted,false);
  s=apply(apply(s,'ticket'),'ticket');
  s=apply(s,'accept-invitation');
  assert.equal(s.invitationAccepted,true);
  assert.deepEqual(apply(s,'accept-invitation'),s);
  s=apply(s,'restart');
  const store=createStore(config,()=>({getItem:()=>JSON.stringify(s),setItem:()=>{}}));
  assert.equal(store.get().invitationAccepted,true);
});
