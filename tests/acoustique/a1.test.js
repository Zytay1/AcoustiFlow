'use strict';

// Depuis la racine du dépôt, exécuter node --test tests/acoustique/a1.test.js
// Cas analytiques fictifs. Les tableaux contiennent des pertes en dB, jamais
// des spectres attribués à une source ou des valeurs issues d'un catalogue.
const test = require('node:test');
const assert = require('node:assert/strict');
const { propagate } = require('../../src/acoustique/a1.js');

const uniforme = valeur => Array(8).fill(valeur);
const registre = () => propagate({ added: { lwa: 55, origin: 'Registre' } }).sources;
const variable = [10, 15, 20, 25, 30, 20, 15, 10];

function verifier(resultat, statut, min = null, max = min) {
  assert.equal(resultat.status, statut);
  assert.ok(Array.isArray(resultat.sources));
  for (const [cle, attendu] of Object.entries({ min, max })) {
    const valeur = resultat[cle];
    if (attendu === null) assert.equal(valeur, null);
    else assert.ok(Number.isFinite(valeur) && Math.abs(valeur - attendu) < 1e-8,
      cle + ' attendu ' + attendu + ', obtenu ' + valeur);
  }
}

test('A1 • Le silencieux uniforme ramène la contribution du registre de 55 à 35 dB(A)', () => {
  const amont = propagate({ added: { lwa: 55, origin: 'Registre' } });
  verifier(amont, 'exact', 55);
  const aval = propagate({ sources: amont.sources, loss: uniforme(20) });
  verifier(aval, 'exact', 35);
  assert.equal(aval.sources[0].origin, 'Registre');
  assert.deepEqual(aval.sources[0].losses, uniforme(20));
});

test('Des pertes variables de 10 à 30 dB donnent les bornes 25 et 45 dB(A)', () => {
  verifier(propagate({ sources: registre(), loss: variable }), 'bounded', 25, 45);
});

test('Deux pertes complémentaires donnent 30 dB cumulés dans chaque octave', () => {
  const amont = propagate({ sources: registre(), loss: variable });
  const aval = propagate({ sources: amont.sources, loss: [20, 15, 10, 5, 0, 10, 15, 20] });
  verifier(aval, 'exact', 25);
  assert.deepEqual(aval.sources[0].losses, uniforme(30));
});

test('Les deux branches du té lisent la même entrée sans la modifier', () => {
  const sources = registre();
  const copie = JSON.parse(JSON.stringify(sources));
  const gauche = propagate({ sources, share: 0.5, loss: uniforme(20) });
  const droite = propagate({ sources, share: 0.5, loss: uniforme(0) });
  verifier(gauche, 'exact', 31.98970004336);
  verifier(droite, 'exact', 51.98970004336);
  assert.deepEqual(sources, copie);
});

test('Le bruit propre en aval échappe au partage et aux pertes de son propre tronçon', () => {
  const sortie = propagate({
    sources: registre(), share: 0.1, loss: uniforme(10),
    added: { lwa: 35, origin: 'Bruit propre' }
  });
  // Deux puissances égales à 35 dB(A) donnent ensemble 38,0103 dB(A).
  verifier(sortie, 'exact', 38.01029995664);
  assert.equal(sortie.sources.length, 2);
  verifier(propagate({ sources: sortie.sources, loss: uniforme(5) }), 'exact', 33.01029995664);
});

test('Chaque contribution garde ses pertes et les bornes s’additionnent en puissance', () => {
  const sortie = propagate({ sources: registre(), loss: variable, added: { lwa: 25 } });
  // 25 + 25 et 45 + 25 en addition énergétique.
  verifier(sortie, 'bounded', 28.01029995664, 45.04321373783);
  const aval = propagate({ sources: sortie.sources, loss: variable.map(v => 30 - v) });
  // Première source à 25 dB(A), seconde entre 5 et 25 dB(A).
  verifier(aval, 'bounded', 25.04321373783, 28.01029995664);
});

test('Un LwA de 0 dB(A) est renseigné et peut devenir négatif', () => {
  const amont = propagate({ added: { lwa: 0 } });
  verifier(amont, 'exact', 0);
  verifier(propagate({ sources: amont.sources, loss: uniforme(2) }), 'exact', -2);
});

test('Une absence de source se distingue d’un niveau inconnu', () => {
  verifier(propagate({ added: null }), 'empty');
  verifier(propagate({ added: { lwa: null } }), 'unknown');
});

test('Une perte absente, incomplète ou non numérique ne vaut pas zéro', () => {
  const trou = uniforme(0);
  delete trou[3];
  for (const loss of [undefined, null, [], Array(7).fill(0), Array(9).fill(0), trou,
    ...[null, undefined, '0', NaN, Infinity].map(v => [v, ...Array(7).fill(0)])]) {
    verifier(propagate({ sources: registre(), loss }), 'unknown');
  }
});

test('Une perte inconnue bloque aussi les résultats en aval malgré un bruit local connu', () => {
  const sortie = propagate({ sources: registre(), loss: [10, 5, 2, null, 2, 4, 6, 8] });
  verifier(sortie, 'unknown');
  const aval = propagate({ sources: sortie.sources, loss: uniforme(10), added: { lwa: 32 } });
  verifier(aval, 'unknown');
});

test('Un LwA inconnu reste inconnu après une atténuation uniforme', () => {
  const sortie = propagate({ added: { lwa: null } });
  verifier(propagate({ sources: sortie.sources, loss: uniforme(20) }), 'unknown');
});

test('Une source sans historique de pertes ne peut pas être assimilée à une source neuve', () => {
  verifier(propagate({ sources: [{ lwa: 55 }], loss: uniforme(20) }), 'unknown');
});

test('Une fraction de puissance invalide bloque le résultat', () => {
  for (const share of [-0.1, 1.1, 50, null, NaN, Infinity, '0.5']) {
    verifier(propagate({ sources: registre(), loss: uniforme(0), share }), 'unknown');
  }
});

test('Une part nulle coupe l’amont, y compris inconnu, et préserve le bruit local', () => {
  verifier(propagate({ sources: registre(), share: 0, loss: uniforme(0) }), 'empty');
  const amont = propagate({ added: { lwa: null } });
  verifier(propagate({ sources: amont.sources, share: 0, added: { lwa: 29 } }), 'exact', 29);
});
