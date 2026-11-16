import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ANNIVERSARY_CONFIG as c} from '../anniversary/config.mjs';
test('five complete questions have exactly three distinct answers and a valid correct index',()=>{
  assert.equal(c.questions.length,5);
  for(const q of c.questions){assert.equal(q.answers.length,3);assert.equal(new Set(q.answers).size,3);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3);assert.ok(q.hint&&q.explanation&&q.question);}
});
test('all runtime art, memories, gifts, scene and audio files exist locally',()=>{
  const paths=[...c.questions.map(q=>q.image),...c.memories.map(q=>q.image),...c.gifts.map(q=>q.image),...Object.values(c.scene),...Object.values(c.audio)];
  for(const path of paths){assert.ok(!/^https?:/.test(path));assert.ok(existsSync(new URL('../'+path,import.meta.url)),path);}
});
test('corrected art chronology and confirmed date remain consistent',()=>{
  const rossetti=c.questions.find(q=>q.id==='rossetti');assert.match(rossetti.answers[rossetti.correct],/XIX/);
  const florence=c.questions.find(q=>q.id==='florence');assert.equal(florence.answers[florence.correct],'XIII век');
  assert.match(c.tickets[0].date,/29 ноября 2026 · воскресенье/);assert.equal(new Date('2026-11-29T12:00:00+03:00').getUTCDay(),0);
  assert.match(c.tickets[1].place,/Шереметьевская/);assert.equal(c.tickets[1].time,'13:00');
});
