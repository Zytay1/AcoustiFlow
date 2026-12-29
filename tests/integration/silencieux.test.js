'use strict';
// Recette intégrée adaptée des diagnostics de l’équipe technique.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const read = p => fs.readFileSync(path.resolve(__dirname, '../..', p),'utf8');
const lines = read('index.html').split(/\r?\n/);
// Extraire les fonctions du fichier reçu, sans DOM et sans recopier la méthode.
function block(start,end) {
  const i = lines.findIndex(s=>s.startsWith(start));
  const j = end ? lines.findIndex((s,n)=>n>i && s.startsWith(end)) : i+1;
  assert.ok(i>=0 && j>i, 'Revoir le périmètre de chargement : '+start);
  return lines.slice(i,j).join('\n');
}
const m = vm.createContext({});
vm.runInContext([
  read('src/acoustique/a1.js'), read('src/acoustique/a2-a3.js'),
  read('src/acoustique/regimes.js'),read('src/aeraulique/trajets.js'),
  read('src/integration/campagne02.js'),read('src/integration/resultats.js'),
  block('const el=id',';[[125,21'), block('function regime17('),
  block('function splitMode(', 'function splitControls('),
  block('function compute(', 'function record('),
  ...['const outdoor=', 'const terminal=', 'const kind20=', 'const ports20=', 'const fanKey20=',
     'const roomKeys=', 'function area(', 'function speed('].map(x=>block(x)),
  block('function flow20(', 'function portTable20('),
  block('function acousticLoss(', 'function lossBands('),
  block('function absorption(', 'function finishesUI('),
  block('const corrections16=', 'function generatedNoise('),
  block('function curveNoise(', 'function toggleCurve('),
  block('function roomLevels(', 'function roomEditor('),
  block('function rooms19(', 'function node19('),
  block('function vents20(', 'function outsideLevels20('),
  'Object.assign(globalThis,{products,noiseInfo,compute,speed,regime17})'
].join('\n;\n'),m);
const eight=x=>Array(8).fill(x);
const near=(x,y)=>assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-8, x+' ≠ '+y);
const sum=(...v)=>10*Math.log10(v.reduce((a,b)=>a+10**(b/10),0));
const aWeight=[-26.2,-16.1,-8.6,-3.2,0,1.2,1,-1.1];
const vim=m.products.find(x=>x.line==='SIL VMC'&&x.dia===160);
const model=(symbol,parent,net='Extraction')=>({
  symbol,parent,net,flow:180,dia:160,noise:eight(0),loss:eight(0),
  share:100,roomId:'A',distance:2,directivity:2,radii20:[10,20]
});
const point=(flow,n)=>({model:vim.id,net:'Extraction',flow,ref:'Synthèse '+flow,bands:eight(n)});
function project(){
  return {fan:eight(60),parts:[
    {...model('Silencieux',0),model:vim.id,loss:vim.loss.slice(),noise:eight(null)},
    model('Bouche',1)
  ],soundPoints:[],units:[],points:[],bg:[40,30],rooms:[{id:'A',longueur:5,largeur:4,hauteur:3,alpha:.2}]};
}

test('S01 • 58 variantes et 464 pertes, comparaison aux empreintes des tableaux fabricants',()=>{
  // SHA-256 du JSON compact des lignes extraites indépendamment des PDF.
  const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
  const sl=m.products.filter(p=>p.brand==='Lindab'&&p.len);
  const vi=m.products.filter(p=>p.brand==='VIM'&&p.len);
  assert.equal(sl.length,36); assert.equal(vi.length,22);
  for(const p of [...sl,...vi]){
    assert.equal(p.loss.length,8);
    assert.ok(p.loss.every(Number.isFinite));
    assert.equal(p.lwa,undefined);
  }
  assert.equal(hash(sl.map(p=>[p.dia,p.len,p.th,p.loss])),
    'dc6ae013092200626ce82d46a825cc271f930b41f21fd6bb399a48b36ed0c780');
  assert.equal(hash(vi.map(p=>[p.dia,p.len,p.line,p.loss])),
    '7e75f40d8eae164082cd97123c9e6ccf54c0bf620cad51faf91acddecf84b559');
});
test('S02 • Ø160 à 180 m³/h, huit pertes connues et bruit propre absent ou partiel',()=>{
  const p=project();
  near(m.speed(p.parts[0]),180/3600/(Math.PI*.08**2));
  for(const noise of [eight(null),[null,...Array(7).fill(0)]]){
    p.parts[0].noise=noise;
    const r=m.compute(p);
    for(const s of [r.states[1],r.states[2],r.rooms[0].state])assert.equal(s.status,'unknown');
  }
});
test('S03 • bruit propre synthétique ajouté après atténuation, zéro fini compris',()=>{
  const p=project();
  p.soundPoints=[point(180,34)];
  const r=m.compute(p);
  assert.equal(r.states[1].status,'exact');
  near(r.values[1][4],37.01029995663981);
  near(r.values[1][0],sum(58,34));
  near(r.values[2][4],sum(34,34,0));
});
test('S04 • extrémités, interpolation logarithmique et absence d’extrapolation',()=>{
  const p=project(), a=p.parts[0];
  p.soundPoints=[point(270,40),point(120,20)];
  assert.equal(m.noiseInfo(a,p).blocked,true);
  a.bracket02=m.bracketKey02(a,m.series02(p,a));
  for(const [flow,target] of [[120,20],[180,30],[270,40]]){
    a.flow=flow;
    m.noiseInfo(a,p).bands.forEach(v=>near(v,target));
  }
  for(const flow of [119.99,270.01]){
    a.flow=p.parts[1].flow=flow;
    assert.equal(m.compute(p).states[1].status,'unknown');
  }
});
test('S05 • les points restent attachés au modèle et au réseau de mesure',()=>{
  const p=project();
  for(const changes of [{net:'Rejet'},{model:vim.id+1}]){
    p.soundPoints=[{...point(180,40),...changes}];
    assert.equal(m.compute(p).states[1].status,'unknown');
  }
});
test('S06 • en salle, borne indépendante de la somme des contributions spectrales et globales',()=>{
  const p=project(), reg={...model('Registre',0),noise:eight(null),global17:55};
  reg.regime17=m.regime17(reg);
  p.parts[0].parent=1; p.parts[1].parent=2; p.parts.unshift(reg);
  p.soundPoints=[point(180,15)];
  const alpha=p.rooms[0].absBands=[.8,.7,.6,.5,.4,.3,.2,.1];
  const r=m.compute(p), s=r.rooms[0].state;
  assert.equal(s.status,'bounded'); assert.equal(r.propagated[2].min,29); assert.equal(r.propagated[2].max,53);
  const G=alpha.map(a=>10*Math.log10(2/(16*Math.PI)+4*(1-a)/(94*a)));
  const spectral=sum(...vim.loss.map((l,i)=>sum(60-l,15,0)+G[i]+aWeight[i]));
  const cases=vim.loss.map((l,i)=>sum(spectral,55-l+G[i]));
  near(s.min,Math.min(...cases)); near(s.max,Math.max(...cases));
});
test('S07 • double flux, prise et rejet distincts à deux récepteurs, distance manquante locale',()=>{
  const p=project();
  Object.assign(p,{circuit20:2,include:true,fanOut20:eight(65),fanFresh20:eight(55),fanIn20:eight(90),
    parts:[model('Bouche',0), model('Grille extérieure',0,'Rejet'), model('Diffuseur',0,'Soufflage'),
      {...model('Grille extérieure',0,'Air neuf'),radii20:[20,10]}],points:[{bg:[35,30]}]});
  const contribution=(L,r)=>sum(...aWeight.map(A=>sum(L,0)+A))+10*Math.log10(2/(4*Math.PI*r**2));
  const r=m.compute(p);
  for(const t of [0,1]){
    near(r.exterior[0][t].sources.min,sum(contribution(65,10),contribution(55,20)));
    near(r.exterior[1][t].sources.min,sum(contribution(65,20),contribution(55,10)));
  }
  p.parts[3].radii20[1]=null;
  const x=m.compute(p);
  assert.equal(x.exterior[0][0].sources.status,'exact');
  assert.equal(x.exterior[1][0].sources.status,'unknown');
});
test('S08 • validation explicite, puis blocage après changement de débit',()=>{
  const p=project(), a=p.parts[0];
  a.ref='Référence essai';a.noise=eight(34);
  assert.equal(m.compute(p).states[1].status,'unknown');
  a.fixed02=m.AcoustiFlowRegimes.confirmFixed(a,vim);
  assert.equal(m.compute(p).states[1].status,'exact');
  for(const node of p.parts)node.flow=360;
  assert.equal(m.compute(p).states[1].status,'unknown');
  assert.deepEqual(a.noise,eight(34));
});
test('S09 • blocage indépendant de l’ordre, montages et doublons',()=>{
  const p=project(),a=p.parts[0];
  p.soundPoints=[{...point(180,20),ref:'A'},{...point(180,40),ref:'B'}];
  for(let i=0;i<2;i++){
    p.soundPoints.reverse();
    assert.equal(m.compute(p).states[1].status,'unknown');
    assert.match(m.noiseInfo(a,p).label,/A . B/);
  }
  p.soundPoints[1].mounting='Variante';
  assert.equal(m.noiseInfo(a,p).bands[0],20);
  p.soundPoints[1].mounting='';p.soundPoints[1].bands=eight(20);
  assert.match(m.noiseInfo(a,p).label,/A . B/);
  assert.equal(p.soundPoints.length,2);
});
