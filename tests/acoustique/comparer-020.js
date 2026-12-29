// Exécuter avec Node sur la copie de référence, avant intégration.
// Le fichier HTML ne change jamais. Extraction réservée à l’empreinte 0.20.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '../../index.html'));
assert.equal(createHash('sha256').update(html).digest('hex'),
  '123448b20ea152593f1d04f1847e12701dd73e411829b232cd1b1ac3db534455',
  'Indiquer en argument le chemin du index.html original de la transmission 0.20.');
const lines = html.toString('utf8').split(/\r?\n/);
const section = (start, end=start) => lines.slice(start-1, end).join('\n');
const scope = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../../src/acoustique/a1.js'),'utf8'),scope);
// Calcul limité à la propagation. Pas de catalogue, de salle, ni de DOM.
const engine = [
  section(93,94),section(100),section(102),section(111,115),section(183),
  section(405,408),section(574),section(1111),section(1333,1369),
  section(1456,1501),section(1659,1660),'const products={}, corrections16={}',
  section(450,479),'return {globals,values,shares,blocked,losses,c}}',
  `function compare(p){
    for (const a of p.parts) a.regime17=regime17(a);
    const old=compute(p);
    const next=[AcoustiFlowA1.propagate()];
    for(const [i,a] of p.parts.entries()){
      const {global}=noiseInfo(a,p);
      const port=p.circuit20 && !a.parent;
      const branch=!port && old.c[a.parent].length>1;
      const share=old.blocked.has(a.parent)?null:branch?old.shares[i+1]/100:1;
      next.push(AcoustiFlowA1.propagate({
        sources:next[a.parent].sources,loss:old.losses[i+1].total,share,
        added:global==null?null:{lwa:global}
      }));
    }
    return {old,next};
  }`
].join('\n');
vm.runInContext(engine,scope);
const perBand = n => Array(8).fill(n);
const part = (parent,flow,symbol,loss,extra={}) => ({
  parent,flow,symbol,dia:160,noise:perBand(null),share:100,loss:perBand(loss),...extra
});
const reg = part(0,180,'Registre',0,{global17:55});
const run = parts => scope.compare({fan:perBand(60),parts});
const near = (x,y) => assert.ok(Math.abs(x-y)<1e-8, x+' ≠ '+y);
const simple=run([reg,part(1,180,'Silencieux',20)]);
near(simple.old.globals[2],55);
near(simple.old.values[2][0],40);
near(simple.next[2].min,35);
assert.equal(simple.next[2].status,'exact');
console.log('Registre seul, perte uniforme • 0.20 = 55 • A1 = 35 dB(A)');
const network=[reg,part(1,180,'Té',0),part(2,90,'Silencieux',20),part(2,90,'Silencieux',0)];
const tee=run(network);
const split=10*Math.log10(0.5);
near(tee.old.globals[3],55+split);
near(tee.next[3].min,35+split);
near(tee.next[4].min,55+split);
near(scope.speed(network[0]),0.05/(Math.PI*0.08**2));
near(scope.speed(network[2]),0.025/(Math.PI*0.08**2));
console.log('Té Ø160 • branches A1 = 31,99 et 51,99 dB(A)');
const invalid=run(network.map(a=>a.parent===2?{...a,share:60}:a));
assert.ok(invalid.old.blocked.has(2));
near(invalid.old.globals[3],55+10*Math.log10(0.6));
for(const j of [3,4]) assert.equal(invalid.next[j].status,'unknown');
console.log('Répartition 60 + 60 % • 0.20 conserve le global • A1 = inconnu');
