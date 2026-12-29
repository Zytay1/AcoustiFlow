'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {propagate} = require('../../src/acoustique/a1.js');
const {combine,period,absorptionStatus,sabine} = require('../../src/acoustique/a2-a3.js');
const near = (x,y) => assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-8);
const eight = x => Array(8).fill(x);
test('A2 • aucune source étudiée, garder le résiduel seul',()=>{
  const p=period(40,[]);
  assert.equal(p.residual,40);
  for(const x of [p.sources,p.ambient,p.emergence])
    assert.deepEqual(x,{status:'empty',min:null,max:null});
});
test('A2 • source explicitement silencieuse, émergence nulle',()=>{
  const p=period(40,[{status:'silent'}]);
  assert.equal(p.sources.status,'silent');
  assert.equal(p.ambient.min,40);
  assert.equal(p.emergence.max,0);
});
test('A2 • 0 dB(A) est une valeur et les sources sont sommées en énergie',()=>{
  const p=period(0,[0,0]);
  near(p.sources.min,3.01029995664);
  near(p.ambient.min,4.7712125472);
  near(p.emergence.max,4.7712125472);
});
test('A2 • une contribution inconnue rend l’ambiant indisponible',()=>{
  for(const x of [undefined,NaN,null,'0',Infinity,-Infinity,{}, {status:'bounded',min:50,max:10}]) {
    const p=period(40,[50,x]);
    for(const k of ['sources','ambient','emergence'])assert.equal(p[k].status,'unknown');
  }
});
test('A2 • résiduel inconnu, contribution disponible',()=>{
  const p=period(null,[40]);
  assert.equal(p.sources.min,40);
  assert.equal(p.ambient.status,'unknown');
  assert.equal(p.emergence.status,'unknown');
});
test('A2 • les bornes au récepteur restent distinctes',()=>{
  const p=period(40,[{status:'bounded',min:40,max:50}]);
  assert.equal(p.ambient.status,'bounded');
  near(p.emergence.min,3.01029995664);
  near(p.emergence.max,10.41392685158);
});
test('A1 • combiner un LwA issu du spectre et une contribution globale distincte',()=>{
  const a=propagate({added:{lwa:55}});
  const b=propagate({sources:a.sources,loss:eight(20)});
  near(combine([35,b]).min,38.01029995664);
  assert.equal(combine([35,propagate()]).min,35);
  assert.equal(combine([35,propagate({added:{lwa:null}})]).status,'unknown');
});
test('A3 • α nul, unitaire ou hors domaine, même blocage et données conservées',()=>{
  for (const v of [0,1,-1,1.1,null,NaN,'0.5',Infinity]) {
    const a=eight(.2); a[4]=v;
    const before=a.slice();
    assert.equal(absorptionStatus(a).errors[0].index,4);
    assert.equal(sabine(60,94,a).rt,null);
    assert.deepEqual(a,before);
  }
});
test('A3 • huit octaves exigées, y compris les cases vides',()=>{
  for (const a of [null,[],Array(8),Array(7).fill(.5),Array(9).fill(.5)])
    assert.equal(absorptionStatus(a).ok,false);
});
test('A3 • proximité des bornes sans écrêtage',()=>{
  for (const v of [.0001,.001,.999,.9999]) {
    const s=sabine(60,94,eight(v));
    assert.equal(s.ok,true);
    near(s.rt[0],9.66/(94*v));
  }
});
test('A3 • local 5 × 4 × 3 m, α = 0,20',()=>{
  const s=sabine(60,94,eight(.2));
  near(s.rt[3],.513829787234);
  assert.equal(s.rt.length,8);
});
test('A3 • géométrie invalide',()=>{
  for(const v of [0,-5,undefined,null,Infinity]){
    assert.equal(sabine(v,94,eight(.2)).ok,false);
    assert.equal(sabine(60,v,eight(.2)).ok,false);
  }
});
