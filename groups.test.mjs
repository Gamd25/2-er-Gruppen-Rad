import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GROUPS, verifyGroups, normalizeName} from '../web/shared-logic.js';
import {balancedDraw,randomIndex} from '../web/draw-logic.js';

const people = n => Array.from({length:n}, (_,i)=>({studentId:`s${i}`,authUid:`a${i}`,name:`Test ${i}`}));
test('GENAU zwei nicht aenderbare Gruppen mit stabilen Kennungen',()=>{
  assert.deepEqual(GROUPS,[{id:'gruppe-1',label:'Gruppe 1'},{id:'gruppe-2',label:'Gruppe 2'}]);
  assert.throws(()=>GROUPS.push('x'));
  assert.throws(()=>{GROUPS[0].label='Hacked';});
  assert.equal(verifyGroups(GROUPS),GROUPS);
});
test('Keine 0, 1, 3 Gruppen und keine anderen Namen',()=>{
  for(const fake of [[],[GROUPS[0]],[...GROUPS,GROUPS[0]], [{...GROUPS[0],label:'Team A'},GROUPS[1]], [GROUPS[1],GROUPS[0]],null]) {
    assert.throws(()=>verifyGroups(fake));
    assert.throws(()=>balancedDraw(people(7),fake));
  }
});
test('1 bis 160 Teilnehmende ergeben immer moeglichst gleiche Gruppen',()=>{
 for(let n=1;n<=160;n++){
   const drawn=balancedDraw(people(n),GROUPS);
   assert.equal(drawn.length,n);
   assert.equal(new Set(drawn.map(p=>p.studentId)).size,n);
   assert.deepEqual(new Set(drawn.map(p=>p.episode.id)).size,n===1?1:2);
   const counts=GROUPS.map(g=>drawn.filter(p=>p.episode.id===g.id).length);
   assert.ok(Math.abs(counts[0]-counts[1])<=1,`n=${n}`);
   assert.equal(counts[0]+counts[1],n);
 }
});
test('Ungera­de Runde: beide Gruppen koennen den zusaetzlichen Platz erhalten',()=>{
 const winners=new Set();
 for(let i=0;i<80;i++){
   const drawn=balancedDraw(people(7),GROUPS);
   winners.add(drawn.filter(d=>d.episode.id==='gruppe-1').length===4?1:2);
 }
 assert.deepEqual(winners,new Set([1,2]));
});
test('Selbe Teilnehmerreihenfolge ist keine feste Gruppenzuteilung',()=>{
 const results=new Set();
 for(let i=0;i<20;i++) results.add(balancedDraw(people(20),GROUPS).map(p=>p.studentId).join('|'));
 assert.ok(results.size>1);
});
test('Leere oder ueberfuellte Runde muss scheitern',()=>{
 assert.throws(()=>balancedDraw(people(0),GROUPS));
 assert.throws(()=>balancedDraw(people(161),GROUPS));
});
test('Kryptographische Ziehung hat gueltigen Wertebereich',()=>{
 for(const n of [1,2,3,100,4294967296]){
  for(let i=0;i<10;i++) {const index=randomIndex(n); assert.ok(index>=0&&index<n);}
 }
 assert.throws(()=>randomIndex(0));
 assert.throws(()=>randomIndex(4294967297));
});
test('Name wird normalisiert; einfache Doppel-Namen werden nicht als neue Identitaet behandelt',()=>{
 assert.deepEqual(normalizeName('  Anna   Muster  '),{name:'Anna Muster',nameKey:'anna muster'});
 assert.deepEqual(normalizeName('ANNA muster').nameKey,'anna muster');
 assert.throws(()=>normalizeName('../bad'));
});
