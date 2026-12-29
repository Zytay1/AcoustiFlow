/* Contrôle indépendant de la copie 0.20, Node.js >=18, sans dépendance.
   Exécuter depuis la racine du dépôt avec node tests/acoustique/aeraulique-020.js
   Une autre copie 0.20 peut être indiquée en premier argument. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const file = process.argv[2] || path.join(__dirname, '../../index.html');
const html = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
assert.equal(createHash('sha256').update(html).digest('hex'),
  '123448b20ea152593f1d04f1847e12701dd73e411829b232cd1b1ac3db534455',
  "Cet essai par plages de lignes nécessite index.html 0.20 d’origine.");
const lines = html.split('\n');
// Extraction bornée à la révision identifiée. Aucun calcul de produits ou de dessin.
const ranges = [[93,115],[118],[238,254],[387,403],[495],[532,533],[536],[564],
  [573,630],[905,907],[918,924],[944,1051],[1110,1111],[1140,1160],[1302,1311],[1659,1660]];
const code = ranges.map(([a,b=a]) => lines.slice(a-1,b).join('\n')).join('\n');
const ctx = vm.createContext({});
const api = vm.runInContext(code + `
const products={}, setup19=()=>{}, issueBtn=(_n,_k,why)=>why;
let rows;
function table(_headers,t){ rows=t;return '' }
({set(p){d=normal(p)}, run:dimensionNetwork, issues:()=>circuitIssues20(d),
  paths(){const html=hydraulics();return {html,rows}},
  tee:()=>tee20(1,topology(d)), cone:cone20, curve:curvePa20, speed,
  elbow:(a,q)=>devicePa20(a,1,[[],[]],q)[0]})
`,ctx,{timeout:1000});
let n=0;
function check(name,run){run();console.log('OK', ++n, name)}
function near(x,y,eps=1e-8){assert.ok(Math.abs(x-y)<eps, x+' ≠ '+y)}
const num=s=>Number(s.replace(',','.'));
const part=(name,flow,opts={})=>({name,net:'Extraction',flow,dia:160,parent:0,manualM:0,...opts});
const set=(parts,opts={})=>{api.set({parts,...opts}); api.run()};
const pressure=(q,d=160)=>.6*(q/3600/(Math.PI*(d/1000)**2/4))**2;
function linear(q,S,D,eps){
  const v=q/(3600*S), re=v*D/(15e-6);
  // Résolution par dichotomie en 1/racine(lambda), distincte des itérations du site.
  let lo=1, hi=30;
  for(let i=0;i<80;i++){
    const x=(lo+hi)/2;
    if(x+2*Math.log10(eps/1000/(3.7*D)+2.51*x/re)>0) hi=x;
    else lo=x;
  }
  return .6*v*v/(D*lo*lo);
}
check('Colebrook, 10 m de galva Ø160 et surcharge locale 0,00 mm',()=>{
  const a=part('Gaine',180,{manualM:10});set([a]);
  near(api.speed(a),2.486795985810865);
  for(const eps of [.09,0]){
    if(eps===0)a.rough=0;
    const r=api.paths().rows[0], k=linear(180,Math.PI*.08**2,.16,eps);
    near(num(r[3]),k,.0051);near(num(r[7]),10*k,.051);
  }
});
check('Colebrook, 300 × 150 mm, 500 m³/h, rugosité réseau',()=>{
  set([part('Gaine',500,{manualM:20,rect:true,w:300,h:150})],{rough:.25});
  near(num(api.paths().rows[0][7]),20*linear(500,.045,.2,.25),.051);
});
check('Re trop faible et rugosité hors domaine',()=>{
  for(const a of [part('Gaine',1),part('Gaine',180,{rough:10})]){
    set([a]);assert.equal(api.paths().rows[0][7],'—');
  }
});
check('Coude lisse, R/D 1,5 à 90° et à 45°',()=>{
  const a=part('Coude',180);near(api.elbow(a,10),1.5);
  a.bend20=45;near(api.elbow(a,10),.9);
});
function tee(net='Extraction'){
  return [part('Té',null,{net}),part('Bouche',90,{net,parent:1,drop:10}),
    part('Bouche',90,{net,parent:1,drop:20})];
}
check('Té convergent, pression dynamique commune et permutation du piquage',()=>{
  const a=tee();set(a,{sumFlows:true});assert.equal(a[0].flow,180);
  const pd=pressure(180); near(api.tee()[2],.53*pd);near(api.tee()[3],.42*pd);
  near(num(api.paths().rows[2][7]),20+.42*pd,.051);
  a[0].side20=0;near(api.tee()[2],.42*pd);
});
check('Té divergent, valeurs codées et pression dynamique commune',()=>{
  set(tee('Soufflage'),{sumFlows:true});
  near(api.tee()[2],.10*pressure(180)); near(api.tee()[3],.42*pressure(180));
});
check('Cône 30°, rapport de section 1/4, extraction et soufflage',()=>{
  const a=part('Gaine',180,{dia:250}), b=part('Gaine',180,{dia:125});
  near(api.cone(a,b,{}),.46*pressure(180,125));
  b.net='Soufflage';near(api.cone(a,b,{}),.04*pressure(180,125));
});
check('Courbe Pa interpolée, sans extrapolation ni changement de section',()=>{
  const a=part('Silencieux',150,{flow201:100,flow202:200,pa201:2,pa202:8,curveSize20:'Ø 160'});
  near(api.curve(a),5);a.flow=201;assert.ok(Number.isNaN(api.curve(a)));
  a.flow=150;a.dia=125;assert.ok(Number.isNaN(api.curve(a)));
});
check('Sections à 4 m/s, sections circulaires et rectangulaires',()=>{
  for(const [flow,dia] of [[90,125],[180,160],[300,200]]){
    const a=part('Gaine',null);
    set([a,part('Bouche',flow,{parent:1})],{auto:true});
    assert.equal(a.dia,dia);assert.ok(api.speed(a)<=4);
  }
  const b=part('Gaine',null,{rect:true});
  set([b,part('Bouche',180,{parent:1})],{auto:true});
  assert.equal(b.w,125);assert.equal(b.h,100);
});
const sf=()=>[part('Bouche',180,{drop:33}),part('Grille extérieure',null,{net:'Rejet',drop:12})];
check('Simple flux, rejet automatique et contrôle de déséquilibre',()=>{
  const a=sf(); set(a,{sumFlows:true,circuit20:1});
  assert.equal(a[1].flow,180);assert.equal(api.issues().length,0);
  assert.match(api.paths().html,/Extraction \+ Rejet · <b>45,0 Pa/);
  a[1].flow=170;delete a[1].linkFlow20;api.run();assert.ok(api.issues().length>0);
});
check('Double flux, deux bilans et deux pressions indépendantes',()=>{
  const a=[...sf(),part('Diffuseur',250,{net:'Soufflage',drop:51}),
    part('Grille extérieure',null,{net:'Air neuf',drop:20})];
  set(a,{sumFlows:true,circuit20:2});
  assert.equal(a[3].flow,250);assert.equal(a[1].flow,180);assert.equal(api.issues().length,0);
  const {html}=api.paths();assert.match(html,/45,0 Pa/);assert.match(html,/71,0 Pa/);
});
console.log(n,'groupes de contrôles numériques réussis. Constats distincts sur 0.20 :');
const report=(tag,condition,msg)=>console.log(tag,condition?'REPRODUIT':'NON REPRODUIT',msg);
{
  const a=tee();a[1].dia=a[2].dia=null;
  set(a,{auto:true});
  report('R1',a[0].dia===160&&a[1].dia===125&&api.tee()===null,
    'Té auto 160/125/125 hors modèle à 4 m/s.');
}
{
  const a=sf();a[0].flow=null;
  set(a,{sumFlows:true,circuit20:1});
  report('R2',api.issues().length===0,'Débits absents sans alerte spécifique de bilan.');
}
{
  const a=sf();a[1].flow=180;
  // Respecter la numérotation topologique en insérant une gaine en tête.
  const g=part('Gaine',120,{manualM:10});a[0].parent=1;
  set([g,...a],{circuit20:1});
  const html=api.paths().html;
  report('R3',api.issues().length===0&&html.includes(' Pa</b>'),
    '120 m³/h dans la gaine et 180 à la bouche, pression affichée : '+html);
}
{
  const a=tee();a[0].drop=2;set(a,{sumFlows:true});
  report('R4',api.paths().rows[1][7]==='—','Té avec perte commune imposée, compléments manuels attendus.');
}
