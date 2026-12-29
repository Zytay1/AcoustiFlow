'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {propagate}=require('../../src/acoustique/a1.js');
const {combine,period}=require('../../src/acoustique/a2-a3.js');
const all=x=>Array(8).fill(x);
const amont=propagate({added:{lwa:55}});
const near=(x,y)=>assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-8);

test('Salle • appliquer le gain de chaque octave avant de borner la contribution',()=>{
  const alphas=[.1,.2,.3,.4,.5,.6,.7,.8];
  // S = 100 m², distance 2 m, Q = 2.
  const factors=alphas.map(a=>2/(16*Math.PI)+4*(1-a)/(100*a));
  const losses=factors.map(x=>-10*Math.log10(x));
  const r=propagate({sources:amont.sources,loss:losses});
  assert.equal(r.status,'bounded');
  near(r.min,55+10*Math.log10(2/(16*Math.PI)+.01));
  near(r.max,55+10*Math.log10(2/(16*Math.PI)+.36));
});

test('Extérieur • conversion en LpA avant le calcul des émergences',()=>{
  const duct=propagate({sources:amont.sources,loss:[2,4,8,16,26,26,23,10]});
  const at=r=>propagate({sources:duct.sources,loss:all(10*Math.log10(4*Math.PI*r*r/2))});
  const a=period(40,[at(5)]), b=period(40,[at(10)]);
  near(a.sources.max-b.sources.max,6.02059991328);
  near(a.sources.min-b.sources.min,6.02059991328);
  assert.equal(b.emergence.status,'bounded');
  assert.ok(a.emergence.max>b.emergence.max && b.emergence.min>0);
});

test('Comparaison indépendante • 256 distributions synthétiques en énergie A, 2 composants',()=>{
  const one=[4,8,9,23,32,14,8,6], two=[9,2,5,8,1,7,9,10];
  const a=propagate({sources:amont.sources,loss:one,share:.3});
  const b=propagate({sources:a.sources,loss:two});
  const gains=one.map((x,i)=>10**(-x/10) * 10**(-two[i]/10));
  let seed=123;
  for(let k=0;k<256;k++){
    const weights=gains.map((_,i)=>k<8?Number(i===k):(seed=(48271*seed)%2147483647)/2147483647);
    const total=weights.reduce((x,y)=>x+y);
    const power=weights.reduce((s,w,i)=>s+w*gains[i],0)/total;
    const value=10*Math.log10(10**5.5*.3*power);
    assert.ok(value>=b.min-1e-9 && value<=b.max+1e-9);
  }
  assert.equal(combine([b,NaN]).status,'unknown');
});
