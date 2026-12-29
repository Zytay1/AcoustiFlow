'use strict';
// Révision locale ade2271. Lancer à la racine avec node --test tests/acoustique/diagnostic-revue.js
// Un test « constat » reproduit un écart du logiciel livré et ne valide pas ce comportement.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const fichier = nom => fs.readFileSync(path.join(__dirname, '../..', nom), 'utf8');
const html = fichier('index.html');
assert.equal(createHash('sha256').update(html).digest('hex'),
  'fb19c79fd0b648222fc4ffdb3a3ca0fc5cf57be151a22254adb1567c4102e4d3',
  'Utiliser le index.html intégré du retour 02. Revoir les constats avant de changer de version.');
const script = html.split('<script>')[1].split('</script>')[0];

function ouvrir(donnees) {
  const erreurs = [];
  const c = vm.createContext({
    document:{getElementById:()=>({}),addEventListener(){}},
    window:{addEventListener(){}},setInterval(){},structuredClone,confirm:()=>true,
    alert:message=>erreurs.push(message)
  });
  const exec = code => vm.runInContext(code,c);
  for (const nom of ['acoustique/a1','acoustique/a2-a3','integration/resultats']) {
    exec(fichier('src/'+nom+'.js'));
  }
  // Seul le démarrage de l'affichage est remplacé. Les fonctions de lecture,
  // de dimensionnement, de calcul et d'encodage du CSV restent celles livrées.
  assert.match(script,/else show\(\)\s*$/);
  exec(script.replace(/else show\(\)\s*$/,'else {show=()=>{}}'));
  exec('let csv=null;downloadText=(nom,type,texte)=>{csv=texte}');
  c.read(JSON.stringify(donnees));
  assert.deepEqual(erreurs,[]);
  exec('dimensionNetwork()');
  return {
    c, erreurs, p:exec('d'), calcul:()=>exec('compute(d)'),
    csv:()=>exec('csv=null; exportCSV(); csv'),
    note:()=>exec('studyHTML()')
  };
}

const huit = x=>Array(8).fill(x);
const projet = () => ({
  name:'Recette fictive',rev:'A',room:'Cour',fan:huit(50),parts:[],units:[],lib:[],
  bg:[40,30],include:false,r:null,q:null
});
const local = () => ({id:'B',label:'Bureau',use:'Local',longueur:5,largeur:4,hauteur:3,alpha:0.2});
const terminal = (net,name,flow,radii20) => ({
  name,net,flow,radii20,parent:0,loss:huit(0),noise:huit(10),
  distance:2,directivity:2,dia:160,roomId:'B',manualM:1
});
function doubleFlux(){
  return {
    ...projet(),circuit20:2,include:true,rooms:[local()],fanOut20:huit(60),
    fanIn20:huit(45),fanFresh20:huit(55),
    parts:[terminal('Extraction','Bouche',180),terminal('Rejet','Grille extérieure',180,[10,20,30]),
      terminal('Soufflage','Diffuseur',90),terminal('Air neuf','Grille extérieure',90,[25,15,5])],
    units:[{name:'Groupe',day:72,night:null,nightOff:true,r:12,q:1}],
    points:[{name:'Façade A',bg:[44,34],r:null,dist:[10]},
      {name:'Façade B',bg:[47,37],r:null,dist:[8]}]
  };
}
// Références en puissances linéaires. Les niveaux des huit bandes fictives sont uniformes.
const energie = db => 10**(db/10);
const niveau = w => 10*Math.log10(w);
const poidsA = [-26.2,-16.1,-8.6,-3.2,0,1.2,1,-1.1].reduce((s,k)=>s+energie(k),0);
const sortie = db => poidsA*(energie(db)+energie(10));
const direct = (r,q) => q/(4*Math.PI*r*r);
const pres = (x,y) => assert.ok(Number.isFinite(x)&&Math.abs(x-y)<1e-8, x+' ≠ '+y);
const texte = x=>x.toFixed(1).replace('.',',');
const ligne = valeurs=>valeurs.map(x=>'"'+x+'"').join(';');

test('Ancien JSON sans champs facultatifs, géométrie et dérogations conservées',()=>{
  const p = projet();
  p.units.push({name:'Groupe ancien',day:60,night:0,q:2,r:5});
  const bouche = terminal('Extraction','Bouche',90);
  Object.assign(bouche,{xy:[420,260],via:[[80,120]],z19:0});
  delete bouche.parent;
  p.parts.push(bouche);
  p.rooms=[local()];
  const a=ouvrir(p), avant=JSON.stringify(a.p);
  assert.equal(a.p.parts[0].parent,0);
  assert.equal(a.p.parts[0].share,100);
  assert.equal(a.p.parts[0].z19,0);
  assert.equal(a.p.parts[0].manualM,1);
  assert.deepEqual(Array.from(a.p.parts[0].xy),[420,260]);
  assert.deepEqual(Array.from(a.p.parts[0].via[0]),[80,120]);
  assert.equal(a.p.points.length,0);
  pres(a.calcul().exterior[0][1].sources.min,niveau(direct(5,2)));
  assert.equal(JSON.stringify(a.p),avant);
  const b=ouvrir(JSON.parse(avant));
  assert.equal(JSON.stringify(b.p),avant);
});

test('Ancien α = 1 conservé, calcul suspendu puis rétabli par huit dérogations',()=>{
  const p=doubleFlux();
  p.rooms[0].alpha=1;
  p.solo={...local(),alpha:1,sources:[]};
  const a=ouvrir(p);
  assert.equal(a.p.rooms[0].alpha,1);
  assert.equal(a.calcul().rooms[0].state.status,'unknown');
  assert.equal(a.c.soloCalc(a.p.solo).ready,false);
  a.p.rooms[0].absBands=huit(0.2);
  assert.equal(a.calcul().rooms[0].state.status,'exact');
  assert.equal(a.p.rooms[0].alpha,1);
});

test('Double flux simultané, deux terminaux dans la même salle, quatre spectres séparés',()=>{
  const a=ouvrir(doubleFlux()), r=a.calcul();
  assert.equal(r.warnings.length,0);
  [50,60,45,55].forEach((db,i)=>pres(r.levels[i+1],niveau(sortie(db))));
  pres(r.rooms[0].level,niveau((sortie(50)+sortie(45))*(direct(2,2)+4/23.5)));
});

test('Trois récepteurs × deux périodes, prise et rejet avec groupe arrêté la nuit, CSV et note',()=>{
  const a=ouvrir(doubleFlux()), r=a.calcul(), csv=a.csv(), note=a.note();
  const lignes=csv.split('\r\n').slice(-6);
  for(const [j,nom] of ['Cour','Façade A','Façade B'].entries()){
    const vmc=sortie(60)*direct([10,20,30][j],2)+sortie(55)*direct([25,15,5][j],2);
    for(const t of [0,1]){
      const fond=[40,44,47][j]-10*t;
      const w=vmc+(t===0?energie(72)*direct([12,10,8][j],1):0);
      const amb=niveau(w+energie(fond));
      const v=r.exterior[j][t];
      pres(v.sources.min,niveau(w)); pres(v.ambient.min,amb); pres(v.emergence.min,amb-fond);
      const cellules=[nom,t?'Nuit':'Jour',...[fond,niveau(w),amb,amb-fond].map(texte)];
      assert.equal(lignes[2*j+t],ligne(cellules));
      assert.ok(note.includes('<td>'+cellules.join('</td><td>')+'</td>'));
    }
  }
});

test('Une distance extérieure absente ne bloque que le récepteur concerné',()=>{
  const p=doubleFlux();
  p.parts[1].radii20[1]=null;
  const a=ouvrir(p),r=a.calcul();
  for(const j of [0,1,2]) for(const v of r.exterior[j]){
    assert.equal(v.sources.status,j===1?'unknown':'exact');
  }
  assert.ok(a.csv().includes(ligne(['Façade A','Jour','44,0','À compléter','À compléter','À compléter'])));
});

test('Suppression du récepteur intermédiaire, distances de la dernière façade conservées',()=>{
  const a=ouvrir(doubleFlux());
  const avant=a.calcul().exterior[2];
  a.c.removeItem(3,0);
  assert.equal(a.p.points[0].name,'Façade B');
  assert.equal(a.p.parts[1].radii20[1],30);
  assert.equal(a.p.parts[3].radii20[1],5);
  assert.deepEqual(a.calcul().exterior[1],avant);
});

test('Un écart de débit de 1 m³/h invalide la paire concernée et le cumul extérieur',()=>{
  const p=doubleFlux();
  p.parts[3].flow=91;
  const a=ouvrir(p),r=a.calcul();
  assert.deepEqual(Array.from(r.states.slice(1),s=>s.status),['exact','exact','unknown','unknown']);
  assert.equal(r.exterior[0][0].sources.status,'unknown');
  assert.equal(a.csv(),null);
  assert.equal(a.erreurs.length,1);
});

test('Constat Q1 • à la tolérance de 0,01 m³/h, la décision dépend du débit initial',()=>{
  const p=doubleFlux();
  p.parts[1].flow=180.01;
  p.parts[3].flow=90.01;
  const a=ouvrir(p),r=a.calcul();
  assert.deepEqual(Array.from(r.states.slice(1),s=>s.status),['exact','exact','unknown','unknown']);
  assert.ok(r.warnings.some(x=>x.includes('Soufflage / Air neuf')));
});

test('Constat Q2 • l’intitulé de longueur du CSV indique 2D pour un trajet avec dénivelé',()=>{
  const p=doubleFlux();
  p.mpp=0.1; p.xy=[0,0]; p.axis20=2.5;
  Object.assign(p.parts[0],{xy:[30,40],z19:0});
  delete p.parts[0].manualM;
  const a=ouvrir(p),csv=a.csv().split('\r\n');
  pres(a.c.lengthM(a.p,1),9.5);
  assert.equal(csv[1].split(';')[5],'"Longueur 2D m"');
  assert.equal(csv[3].split(';')[5],'"9,50"');
});
