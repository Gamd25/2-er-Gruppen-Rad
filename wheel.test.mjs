import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ORIGINAL_WHEEL_SETTINGS, chooseVisualTurns, planStoredLanding, easeOutCubic} from '../web/wheel-motion.js';
import {resolveStoredAssignment} from '../web/episode-result.js';
import {canSpinStoredWheel} from '../web/wheel-spin-guard.js';
import {GROUPS} from '../web/shared-logic.js';
const TAU=Math.PI*2;
const mod=(n,m)=>((n%m)+m)%m;
test('Glücksrad dreht 4,3 Sekunden und 6 bis 10 optische Umdrehungen',()=>{
 assert.equal(ORIGINAL_WHEEL_SETTINGS.durationMs,4300);
 for(let i=0;i<200;i++){
  const t=chooseVisualTurns();assert.ok(t>=6&&t<=10);
 }
});
test('Beide festen Gruppen exakt am oberen Zeiger',()=>{
 for(const index of [0,1]) for(const initial of [-19.2,0,9.3,423.3]) for(const turns of [6,7,10]){
  const {target}=planStoredLanding({index,episodeCount:2,currentRotation:initial,turns});
  const sectorMiddle=-Math.PI/2+(index+.5)*Math.PI;
  const finalAngle=mod(sectorMiddle+target,TAU);
  assert.ok(Math.abs(finalAngle-3*Math.PI/2)<1e-8, `${index} ${initial} ${turns}`);
 }
});
test('Ergebnis muss zur anonymen Firebase-Identitaet passen',()=>{
 const result={authUid:'abc',episodeId:'gruppe-2',episodeLabel:'Gruppe 2'};
 const resolved=resolveStoredAssignment(result,GROUPS,'abc');
 assert.equal(resolved.label,'Gruppe 2');
 assert.equal(resolved.index,1);
 assert.throws(()=>resolveStoredAssignment(result,GROUPS,'andere'));
 assert.throws(()=>resolveStoredAssignment({...result,episodeId:'illegal'},GROUPS,'abc'));
});
test('Vor Lehrerfreigabe / fremde UID / bereits drehend kein gueltiges Rad',()=>{
 const target={uid:'a',roundId:'r',episodeId:'gruppe-1',index:0};
 const valid={published:true,target,uid:'a',roundId:'r',spinning:false,episodes:GROUPS};
 assert.equal(canSpinStoredWheel(valid),true);
 for(const patch of [{published:false},{uid:'b'},{roundId:'s'},{spinning:true},{episodes:[]},{target:{...target,index:1}}]){
  assert.equal(canSpinStoredWheel({...valid,...patch}),false);
 }
});
test('Drehkurve bremst ab und ist begrenzt',()=>{
 assert.equal(easeOutCubic(0),0);assert.equal(easeOutCubic(1),1);
 assert.equal(easeOutCubic(2),1);assert.equal(easeOutCubic(-1),0);
 assert.ok(easeOutCubic(.75)>easeOutCubic(.5));
});
