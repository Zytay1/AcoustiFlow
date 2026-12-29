'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {confirmFixed,checkFixed,inspectPoints}=require('../../src/acoustique/regimes.js');
const m={id:37,brand:'VIM',line:'SIL VMC',len:600,dia:160};
const a={model:m.id,net:'Extraction',flow:180,dia:160,noise:Array(8).fill(34),ref:'Essai A'};
const point=(flow,n,ref)=>({flow,model:m.id,net:a.net,bands:Array(8).fill(n),ref});
const stamp=confirmFixed(a,m);
test('S08 • garder le spectre mais suspendre son emploi si le régime change',()=>{
  assert.equal(checkFixed(a,m,stamp).ok,true);
  for(const edit of [{flow:360},{net:'Rejet'},{dia:125},{mounting:'nouveau montage'},{noise:Array(8).fill(15)}])
    assert.equal(checkFixed({...a,...edit},m,stamp).ok,false);
  assert.equal(checkFixed(a,{...m,line:'SIL VMC AL'},stamp).reason,'stale');
  assert.equal(checkFixed(a,m,null).reason,'unconfirmed');
  assert.equal(a.noise[0],34);
});
test('S09 • blocage indépendant de l’ordre des points, références préservées',()=>{
  const p=[point(180,20,'B'),point(180,40,'A')];
  for(const s of [p,p.slice().reverse()])assert.deepEqual(inspectPoints(a,m,s),
    {ok:false,reason:'conflict',flow:180,refs:['A','B']});
});
test('Doublons identiques, autre réseau ignoré et 0 dB reconnu',()=>{
  const r=inspectPoints(a,m,[point(180,0,'A'),point(180,0,'B'),{...point(180,20,'C'),net:'Rejet'}]);
  assert.equal(r.ok,true);assert.equal(r.bands[0],0);assert.deepEqual(r.refs,['A','B']);
});
test('Pas d’extrapolation, ni interpolation automatique sans vérification',()=>{
  const p=[point(120,20,'A'),point(270,40,'B')];
  assert.equal(inspectPoints(a,m,p).reason,'verify-mounting');
  for(const flow of [119,271])assert.equal(inspectPoints({...a,flow},m,p).reason,'out-of-range');
  assert.equal(inspectPoints(a,m,[point(180,null,'A')]).reason,'invalid-point');
});
