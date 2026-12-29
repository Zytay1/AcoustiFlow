// AcoustiFlow A1 • Contributions de puissance LwA globales sans spectre.
// Hypothèses : sources indépendantes, énergie A dans les huit octaves
// de 63 à 8 000 Hz, même fraction de puissance à toutes les fréquences.
(function () {
  'use strict';

  const octaves = 8;
  const finite = Number.isFinite;
  const numberOrNull = n => finite(n) ? n : null;
  const eight = array => Array.isArray(array) && array.length === octaves;

  function source(input, lwa, losses) {
    const result = { lwa: numberOrNull(lwa), losses };
    if (input?.origin !== undefined) result.origin = input.origin;
    return result;
  }

  // Somme énergétique stable, même pour des niveaux très différents.
  function sumDb(a, b) {
    const high = Math.max(a, b);
    return high + 10 * Math.log10(1 + 10 ** ((Math.min(a, b) - high) / 10));
  }

  function summarize(sources) {
    const absent = status => ({ sources, status, min: null, max: null });
    if (!sources.length) return absent('empty');

    let min = -Infinity, max = -Infinity, status = 'exact';
    for (const { lwa, losses } of sources) {
      if (!finite(lwa) || !losses.every(finite)) return absent('unknown');
      // La transmission globale est une moyenne pondérée des transmissions
      // énergétiques par bande. Ses extrêmes bornent chaque source.
      const lowLoss = Math.min(...losses), highLoss = Math.max(...losses);
      if (lowLoss !== highLoss) status = 'bounded';
      min = sumDb(min, lwa - highLoss);
      max = sumDb(max, lwa - lowLoss);
    }
    if (!finite(min) || !finite(max)) return absent('unknown');
    return { sources, status, min, max };
  }

  /**
   * Transmettre le tableau sources retourné au tronçon suivant.
   * lwa (dB(A)) inclut les partages. losses (dB) cumule les pertes par
   * octave depuis l'émission, de sorte que deux pertes complémentaires
   * puissent donner une atténuation totale uniforme.
   * share est une fraction de 0 à 1. Seule la valeur 0 coupe l'amont.
   * added = null signifie absence de source globale locale. Pour un niveau
   * manquant, fournir { lwa: null, origin: ... }. Les inconnues persistent
   * sous forme de null, y compris après sérialisation JSON.
   */
  function propagate(options = {}) {
    const { sources = [], loss, share = 1, added = null } =
      options && typeof options === 'object' && !Array.isArray(options)
        ? options : { sources: null };
    const next = [];
    if (share !== 0) {
      const split = finite(share) && share > 0 && share <= 1
        ? 10 * Math.log10(share) : NaN;
      for (const upstream of Array.isArray(sources) ? sources : [null]) {
        const lwa = finite(upstream?.lwa) ? upstream.lwa + split : null;
        const prior = upstream?.losses;
        const losses = Array.from({ length: octaves }, (_, i) =>
          eight(prior) && eight(loss) && finite(prior[i]) && finite(loss[i])
            ? numberOrNull(prior[i] + loss[i]) : null
        );
        next.push(source(upstream, lwa, losses));
      }
    }
    // Le bruit propre naît en aval de la perte et du partage du tronçon.
    if (added !== null) next.push(source(added, added.lwa, Array(octaves).fill(0)));
    return summarize(next);
  }

  const api = Object.freeze({ propagate });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AcoustiFlowA1 = api;
})();
