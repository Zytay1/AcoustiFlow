'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluate,tee,point}=require('../../src/aeraulique/trajets.js');
const near=(x,y)=>assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-8,x+' ≠ '+y);
function fixture(){
  return {circuit20:1,density:1.2,nodes:[
    {id:1,parent:0,net:'Extraction',kind:'tee',flow:180,dia:160,basePa:4,branchId:3,loss:{mode:'auto'}},
    {id:2,parent:1,net:'Extraction',kind:'indoor',flow:90,dia:160,basePa:10},
    {id:3,parent:1,net:'Extraction',kind:'indoor',flow:90,dia:160,basePa:20},
    {id:4,parent:0,net:'Rejet',kind:'outdoor',flow:180,dia:160,basePa:12}
  ]};
}
function junction(){
  const {density,nodes:[common,straight,branch]}=fixture();
  return {net:common.net,density,common,straight,branch,loss:common.loss};
}
function reduced(){
  const a=fixture();
  const [c,s,b]=a.nodes;
  s.dia=b.dia=125;
  c.loss={mode:'totals',origin:'Essai fictif',point:['Extraction',1.2,180,160,90,125,90,125],
    straightPa:3,branchPa:8};
  return a;
}
const problem=(a,reason)=>{
  const r=evaluate(a);
  assert.equal(r.status,'unknown');
  assert.equal(r.pairs[0].totalPa,null);
  assert.ok(r.issues.some(e=>e.reason===reason),JSON.stringify(r.issues));
};
test('Trajets • té convergent, deux voies puis maximum et somme des piquages',()=>{
  const a=fixture(), before=JSON.stringify(a), r=evaluate(a);
  assert.equal(JSON.stringify(a),before);
  assert.equal(r.status,'ok');
  const p=r.ports.Extraction;
  near(p.paths[0].totalPa,14+1.96656105946432);
  near(p.paths[1].totalPa,24+1.5584068773113477);
  assert.equal(p.critical.terminal,3);
  near(r.pairs[0].totalPa,36+1.5584068773113477);
});
test('Trajets • position stable malgré un autre ordre, inversion explicite du piquage',()=>{
  const a=fixture(), r=evaluate(a);
  a.nodes.reverse();
  assert.deepEqual(evaluate(a),r);
  a.nodes[3].branchId=2;
  const p=evaluate(a).ports.Extraction;
  near(p.paths[0].totalPa,14+1.5584068773113477);
  near(p.paths[1].totalPa,24+1.96656105946432);
});
test('Trajets • rejet divergent à section droite constante',()=>{
  const t=junction();t.net='Rejet';
  near(tee(t).straightPa,.1*3.7104925650270184);
  near(tee(t).branchPa,.42*3.7104925650270184);
});
test('Trajets • limites de table, interpolation et coefficient signé',()=>{
  const t=junction();t.branch.flow=18;t.straight.flow=162;
  near(tee(t).branchPa,-.52*3.7104925650270184);
  t.branch.flow=17;t.straight.flow=163;
  assert.equal(tee(t).reason,'outside-table');
  t.branch.flow=81;t.straight.flow=99;
  near(tee(t).branchPa,.37*3.7104925650270184);
  t.branch.dia=40;assert.equal(tee(t).reason,'outside-table');
  t.net='Soufflage';assert.equal(tee(t).reason,'outside-table');
});
test('Trajets • 160/125/125 hors table, documenté par voie ou décomposé',()=>{
  const a=reduced(), c=a.nodes[0], saved=c.loss;
  c.loss={mode:'auto'};problem(a,'straight-section');
  c.loss=saved;
  const p=evaluate(a);
  assert.deepEqual(p.ports.Extraction.paths.map(v=>v.totalPa),[17,32]);
  assert.equal(p.pairs[0].totalPa,44);
  c.loss={...saved,mode:'split',commonPa:2,straightPa:1,branchPa:6};
  assert.equal(evaluate(a).pairs[0].totalPa,44);
  c.branchId=2;assert.equal(evaluate(a).pairs[0].totalPa,39);
});
test('Trajets • perte commune seule documentée, zéro explicite et absence distincts',()=>{
  const a=reduced(), c=a.nodes[0];
  c.loss={mode:'common',origin:'Cas fictif',point:c.loss.point,commonPa:0};
  assert.equal(evaluate(a).pairs[0].totalPa,36);
  c.loss.commonPa=2;
  assert.equal(evaluate(a).pairs[0].totalPa,38);
  c.loss.commonPa=null;problem(a,'common-loss');
});
test('Trajets • double compte, référence absente et saisie incomplète refusés',()=>{
  const a=reduced(), c=a.nodes[0];
  c.loss.commonPa=0; problem(a,'ambiguous-loss');
  delete c.loss.commonPa;
  c.loss.origin=' ';problem(a,'origin');c.loss.origin='Test';
  c.loss.branchPa=null;problem(a,'path-loss');c.loss.branchPa=8;
  a.nodes[1].step={drop:2};problem(a,'base-loss');
});
test('Trajets • saisie périmée après changement de débit, de diamètre ou de sens',()=>{
  const t=junction();
  t.loss={mode:'totals',origin:'Fictif',point:point(t),straightPa:1,branchPa:3};
  assert.equal(tee(t).status,'ok');
  t.net='Soufflage';assert.equal(tee(t).reason,'stale-point');
  t.net='Extraction';t.branch.dia=125;assert.equal(tee(t).reason,'stale-point');
  t.branch.dia=160;t.branch.flow=89;t.straight.flow=91;
  assert.equal(tee(t).reason,'stale-point');
});
test('Trajets • débit manquant, discontinuité, défaut de bilan, seuil de 0,01 m³/h',()=>{
  const a=fixture();a.nodes[1].flow=null;problem(a,'flow');
  a.nodes[1].flow=90.01;assert.equal(evaluate(a).status,'ok');
  a.nodes[1].flow=90.02;problem(a,'continuity');
  a.nodes[1].flow=90;a.nodes[3].flow=170;problem(a,'pair-balance');
});
test('Trajets • graphe invalide, voie latérale absente et terminal erroné',()=>{
  const a=fixture();a.nodes[0].branchId=7;problem(a,'branch-id');
  a.nodes[0].branchId=3;a.nodes[3].kind='indoor';problem(a,'terminal-or-topology');
  a.nodes[3].kind='outdoor';
  a.nodes.push({id:5,parent:5,net:'Extraction',kind:'segment',basePa:0,flow:1});
  problem(a,'unreachable');
});
test('Trajets • plusieurs tés et un tronçon commun, somme de chaque chemin une seule fois',()=>{
  const a=fixture(), [top,left]=a.nodes;
  left.kind='tee';left.branchId=6;left.loss={mode:'auto'};
  a.nodes.push({...a.nodes[2],id:5,parent:2,flow:45,basePa:30},
    {...a.nodes[2],id:6,parent:2,flow:45,basePa:40},
    {id:7,parent:0,net:'Extraction',kind:'segment',basePa:7,flow:180});
  top.parent=7;
  const p=evaluate(a).ports.Extraction;
  assert.equal(p.paths.length,3);assert.equal(p.critical.terminal,6);
  near(p.totalPa,7+4+1.96656105946432+10+1.5584068773113477/4+40);
});
test('Trajets • une paire défectueuse ne suspend pas l’autre ventilateur',()=>{
  const a=fixture();a.circuit20=2;
  a.nodes.push({...a.nodes[3],id:5,net:'Air neuf',basePa:13},
    {...a.nodes[3],id:6,net:'Soufflage',kind:'indoor',basePa:42});
  a.nodes[0].flow=120;
  const r=evaluate(a);
  assert.equal(r.pairs[0].totalPa,null);assert.equal(r.pairs[1].totalPa,55);
});
test('Q1 • tolérance inclusive de 0,01 m³/h sur les deux paires et dans les deux sens',()=>{
  const {sameFlow}=require('../../src/aeraulique/trajets.js');
  for(const x of [90,180,90+90,333.33+333.33+333.34]){
    for(const sign of [-1,1]){
      for(const delta of [.0099,.01,.0101]){
        const v=x+sign*delta;
        assert.equal(sameFlow(x,v),delta<=.01);
        assert.equal(sameFlow(v,x),delta<=.01);
      }
    }
  }
  for(const v of [null,NaN,Infinity,'90',-1])assert.equal(sameFlow(v,v),false);
  const a=fixture();
  a.nodes[3].flow=180.01;
  assert.equal(evaluate(a).status,'ok');
  a.nodes[3].flow=180.0101;
  problem(a,'pair-balance');
});
