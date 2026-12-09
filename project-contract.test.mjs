import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const app=read('web/app.js');
const html=read('web/index.html');
const back=read('web/shared-backend.js');
const rules=read('firestore.rules');
const config=read('web/config.js');
const deploy=read('.github/workflows/pages.yml');

test('Isoliertes, korrektes Firebase-Projekt',()=>{
 assert.match(config,/projectId: 'er-gruppen-rad'/);
 assert.match(config,/authDomain: 'er-gruppen-rad.firebaseapp.com'/);
 assert.doesNotMatch(config,/episoden-gluecksrad/);
 assert.doesNotMatch(config,/SERVICE_ACCOUNT|PRIVATE_KEY/);
});
test('Neue GitHub-Pages-Webapp ohne alte Root-Dateien',()=>{
 assert.match(deploy,/path: web/);
 assert.match(deploy,/main/);
 assert.match(deploy,/2-er-Gruppen-Rad/);
 assert.equal(existsSync(resolve(root,'web/index.html')),true);
 assert.equal(existsSync(resolve(root,'index.html')),false);
});
test('Keine variable Episoden-/Gruppen-Eingabe',()=>{
 assert.match(html,/GRUPPEN/);
 assert.match(html,/Gruppe 1/);
 assert.match(html,/Gruppe 2/);
 assert.doesNotMatch(html,/id="episodesInput"|id="editEpisodes"|id="saveEpisodes"/);
 assert.doesNotMatch(app,/sparkChangeEpisodes|case 'changeEpisodes'|\$\('saveEpisodes'\)/);
 assert.match(back,/const ep=GROUPS\.map/);
 assert.match(back,/verifyGroups\(round\.episodes\)/);
});
test('Kein Ergebnis vor dem gemeinsamen Lehrerabschluss',()=>{
 const phase1=back.indexOf("state:'closing'");
 const peopleQuery=back.indexOf('getDocsFromServer(collection');
 const draw=back.indexOf('balancedDraw(people,round.episodes)');
 const published=back.indexOf("state:'published',episodes:round.episodes");
 assert.ok(phase1>=0 && peopleQuery>phase1 && draw>peopleQuery && published>draw);
 assert.match(app,/if\(data\.state==='published'\)/);
 assert.match(app,/hide\('myGroup'\)/);
 assert.match(html,/id="myGroup" class="result-box hidden"/);
});
test('Nur bereits Eingecheckte sehen gemeinsame Namensliste',()=>{
 assert.match(rules,/allow get, list: if sOwner\(rid\) \|\| sMember\(rid\);/);
 assert.match(app,/onSnapshot\(collection\(roundRef,'presence'\)/);
 assert.match(html,/id="studentCount"/);
 assert.match(html,/id="studentNames"/);
});
test('Feste Gruppen serverseitig durch Firestore-Regeln gesperrt',()=>{
 assert.match(rules,/episodes\.size\(\) == 2/);
 for(const term of ['gruppe-1','gruppe-2','Gruppe 1','Gruppe 2'])assert.ok(rules.includes(term));
 assert.match(rules,/request\.resource\.data\.episodes == resource\.data\.episodes/);
 assert.doesNotMatch(rules,/match \/rounds\/\{rid\}/);
});
test('Ergebnisse nur nach published Gate lesbar',()=>{
 assert.match(rules,/get\(sGate\(rid\)\)\.data\.state == 'published'/);
 assert.match(rules,/sMember\(rid\)/);
 assert.match(rules,/allow create: if sOwnerAfter\(rid\)/);
});
test('Anzeige- und Event-IDs in app.js existieren im HTML',()=>{
 const ids=new Set([...html.matchAll(/\bid="([a-zA-Z0-9_-]+)"/g)].map(m=>m[1]));
 const referenced=[...app.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1]);
 assert.ok(referenced.length>25);
 assert.deepEqual(referenced.filter(id=>!ids.has(id)),[]);
 assert.equal(new Set([...html.matchAll(/\bid="([a-zA-Z0-9_-]+)"/g)].map(m=>m[1])).size,ids.size);
});
test('Mehrfachdrehung kann nur gespeichertes Gruppenresultat animieren',()=>{
 const spin=app.slice(app.indexOf('function spinWheelAgain'),app.indexOf('function renderWheel'));
 assert.match(spin,/canSpinStoredWheel/);
 assert.doesNotMatch(spin,/balancedDraw|runTransaction|setDoc/);
 assert.match(app,/resolveStoredAssignment\(snap\.data\(\),wheelEpisodes,subscribedUid\)/);
});
test('Getrennte CSV-Ergebnisdatei und gemeinsamer Klassenlink',()=>{
 assert.match(app,/gruppen-ergebnisse\.csv/);
 assert.match(app,/function studentUrl\(roundId\)/);
 assert.match(html,/id="sharedLink"/);
 assert.match(html,/id="studentNameInput"/);
});
