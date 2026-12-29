'use strict';
// Diagnostic de la copie 0.20. Les assertions « constat » reproduisent un
// écart connu. Leur succès ne vaut ni validation ni correction de cet écart.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '../../index.html'));
assert.equal(createHash('sha256').update(html).digest('hex'),
  '123448b20ea152593f1d04f1847e12701dd73e411829b232cd1b1ac3db534455',
  'Ce diagnostic nécessite le index.html original de la transmission 0.20.');
const lines = html.toString('utf8').split(/\r?\n/);
const L = (a,b=a) => lines.slice(a-1,b).join('\n');
const moteur = vm.createContext({});
// Charger les fonctions originales utiles aux scénarios, sans lancer le site.
// Le test du CSV est limité à la condition qui autorise la suite de l’export.
vm.runInContext([
  L(93,100), L(102), L(111,115), L(183), L(274,320), L(405,408), L(450,488), L(495),
  L(573,574), L(1110,1111), L(1140,1143), L(1148,1160), L(1223,1241), L(1302,1371),
  L(1381,1390), L(1419,1437), L(1456,1501), L(1621,1639), L(1659,1660),
  L(1933,1942), L(1957,1966), L(1977), L(2037), L(2047,2050), L(2057,2069), L(2144,2153),
  'const products={},corrections16={},planStore=null,alert=()=>false;',
  L(2275,2310), 'return {valid,geometry}})();',
  L(2644,2646), 'return true}',
  'Object.assign(globalThis,{sum,lp})',
  'function etudier(p){d=p;return compute(p)}',
  'function studio(s){return {valide:Studio.valid([s]), ...Studio.geometry(s)}}',
].join('\n'),moteur);

const huit = v => Array(8).fill(v);
const projet = () => ({fan:huit(60), parts:[], units:[], points:[], bg:[40,35], include:false});
const salle = mean => ({uid:'s',building:'B',floor:'RDC',name:'Salle',points:[[0,0],[5,0],[5,4],[0,4]],
  height:3,closed:true,slope:false,uniform:true,mean,alpha:huit(null)});
const piece = {longueur:5,largeur:4,hauteur:3,alpha:0.2,sources:[]};
const element = (symbol, net='Extraction') => ({
  symbol, name:symbol, net, parent:0, flow:180, dia:160, loss:huit(0), noise:huit(null),
  share:100, roomId:'s', distance:2, directivity:2, radii20:[10], level19:'s'
});
const pres = (x,y) => assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-8, x+' ≠ '+y);
function cas(titre, verifier) { verifier(); console.log(titre); }

cas('Référence • deux sources de 50 dB et décroissance de 6,02 dB à distance double', () => {
  pres(moteur.sum([50,50]),53.01029995664);
  pres(moteur.lp(75,10,2)-moteur.lp(75,20,2),6.02059991328);
});
cas('Référence • récepteur principal et secondaire, régimes jour et nuit', () => {
  const p = projet();
  p.units.push({day:75,night:65,r:10,q:2});
  p.points.push({name:'Limite',dist:[20],bg:[40,35]});
  const r = moteur.etudier(p);
  const recu = 75 - 10*Math.log10(200*Math.PI);
  const ambiant = 10*Math.log10(1e4+10**(recu/10));
  pres(r.periods[0][1],recu);
  pres(r.periods[1][1],recu-10);
  pres(r.periods[0][2],ambiant);
  pres(r.periods[0][3],ambiant-40);
  assert.ok(moteur.outside(r).includes('<td>Limite</td><td>Nuit</td><td>35,0</td><td>31,0</td>'));
});
cas('Constat A2 • sans source le moteur renvoie 40 et 0, le tableau affiche des tirets', () => {
  const r = moteur.etudier(projet());
  assert.deepEqual([...r.periods[0]],[40,-Infinity,40,0]);
  assert.ok(moteur.outside(r).includes('<td>Jour</td><td>40,0</td><td>—</td><td>—</td><td>—</td>'));
});
cas('Référence • une source incomplète ne disparaît pas dans une somme', () => {
  const p = projet();
  p.units.push({day:60,night:null,r:10,q:2},{day:70,night:65,r:12,q:2});
  const r = moteur.etudier(p);
  assert.ok(Number.isFinite(r.periods[0][2]) && Number.isNaN(r.periods[1][2]));
});
cas('Référence • local de 60 m³, surface 94 m², Sabine et champ direct + diffus', () => {
  const g = moteur.studio(salle(0.2));
  pres(g.volume,60); pres(g.surface,94);
  const r = moteur.soloCalc({...piece,sources:[{lwa:55,distance:2,directivity:2}]});
  pres(r.rt[3],9.66/18.8);
  pres(r.level,55+10*Math.log10(1/(8*Math.PI)+4/23.5));
});
cas('Référence • plafond de 3 à 5 m, contour inversé et détection de murs croisés', () => {
  const s = {...salle(0.2),slope:true,end:5};
  for (const points of [s.points,[...s.points].reverse()]) {
    const g = moteur.studio({...s,points});
    pres(g.volume,80); pres(g.surface,20+4*Math.sqrt(29)+72);
  }
  assert.ok(moteur.studio({...s,points:[[0,0],[5,4],[0,4],[5,0]]}).error);
});
cas('Référence • α nul refusé, α de 0,001 à 0,999 accepté aux valeurs testées', () => {
  assert.equal(moteur.studio(salle(0)).valide,false);
  for (const alpha of [0.001,0.2,0.999]) {
    const p = {...projet(),integrated:true,studio:[salle(alpha)],parts:[element('Bouche')]};
    const t = moteur.etudier(p).rooms[0];
    assert.equal(t.missing.length,0);
    pres(t.bands[0],60+10*Math.log10(1/(8*Math.PI)+4*(1-alpha)/(94*alpha)));
  }
});
cas('Constat A3 • α = 1 accepté par Studio.valid mais manquant dans roomLevels', () => {
  const p = {...projet(),integrated:true,studio:[salle(1)],parts:[element('Bouche')]};
  assert.equal(moteur.studio(p.studio[0]).valide,true);
  const t = moteur.etudier(p).rooms[0];
  assert.deepEqual([...t.missing],['alpha']);
  assert.ok(Number.isNaN(t.level));
});
cas('Référence • quatre spectres indépendants et rejet déséquilibré détecté', () => {
  const p = {...projet(),circuit20:2,fanOut20:huit(52),fanIn20:huit(47),fanFresh20:huit(38),
    parts:[element('Bouche'),element('Grille extérieure','Rejet'),
      element('Diffuseur','Soufflage'),element('Grille extérieure','Air neuf')]};
  const r = moteur.etudier(p);
  assert.equal(r.warnings.length,0);
  assert.deepEqual(Array.from(r.values.slice(1),v=>v[0]),[60,52,47,38]);
  p.parts[1].flow=90;
  assert.ok(moteur.circuitIssues20(p).some(x=>x.includes('débits différents')));
});
cas('Constat • sans terminal d’extraction, bilan indéfini mais rejet encore calculé', () => {
  const p = {...projet(),include:true,circuit20:1,fanOut20:huit(50),
    parts:[element('Coude'),element('Grille extérieure','Rejet')]};
  const r = moteur.etudier(p);
  assert.ok(Number.isNaN(moteur.flow20(p,'Extraction')));
  assert.equal(moteur.circuitIssues20(p).length,0);
  assert.ok(Number.isFinite(r.periods[0][1]));
  assert.ok(moteur.checks(r).some(x=>x.includes('raccorder une bouche')));
});
cas('Constat • bruit propre absent signalé par checks mais accepté par le filtre CSV', () => {
  const p = {...projet(),rooms:[{...piece,id:'s'}],parts:[element('Bouche')]};
  const r = moteur.etudier(p);
  assert.ok(moteur.checks(r).some(x=>x.includes('bruit négligé')));
  assert.equal(moteur.exportCSV(),true);
  p.parts[0].noise[0]=45;
  assert.ok(Number.isNaN(moteur.etudier(p).levels[1]));
  assert.equal(moteur.exportCSV(),false);
});
cas('Référence • hauteur imposée à zéro et longueur totale imposée conservées', () => {
  const p = {...projet(),axis20:2.5,mpp:0.1,xy:[0,0],parts:[{...element('Gaine'),xy:[30,40],z19:0}]};
  pres(moteur.lengthM(p,1),9.5);
  p.parts[0].manualM=8;
  pres(moteur.lengthM(p,1),8);
});
console.log('Diagnostic terminé. Les quatre constats reproduits restent à traiter.');
