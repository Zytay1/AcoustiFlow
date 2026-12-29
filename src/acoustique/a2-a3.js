// AcoustiFlow • règles de calcul communes à la préétude, sans dépendance au DOM.
(function () {
  'use strict';
  const finite = Number.isFinite;
  const exact = x => ({ status: 'exact', min: x, max: x });
  const unavailable = status => ({ status, min: null, max: null });
  const unknown = () => unavailable('unknown');
  const silent = () => unavailable('silent');

  function range(value) {
    if (finite(value)) return exact(value);
    if (value?.status === 'silent') return silent();
    if (value?.status === 'empty') return unavailable('empty');
    if (!finite(value?.min) || !finite(value?.max)) return unknown();
    if (value.status === 'exact' && value.min === value.max) return exact(value.min);
    if (value.status === 'bounded' && value.min <= value.max)
      return { status: 'bounded', min: value.min, max: value.max };
    return unknown();
  }

  function add(a, b) {
    const hi = Math.max(a, b);
    return hi + 10 * Math.log10(1 + 10 ** ((Math.min(a,b) - hi) / 10));
  }

  // Les entrées représentent le même indicateur au même point et à la même période.
  // Une liste vide signifie aucune contribution étudiée. Un niveau 0 reste un niveau.
  function combine(values) {
    if (!Array.isArray(values)) return unknown();
    let result = unavailable('empty');
    for (const value of values) {
      const current = range(value);
      if (current.status === 'unknown') return unknown();
      if (current.status === 'empty') continue;
      if (result.status === 'empty' || result.status === 'silent') result = current;
      else if (current.status !== 'silent') {
        result = range({
          status: result.status === 'exact' && current.status === 'exact' ? 'exact' : 'bounded',
          min: add(result.min, current.min), max: add(result.max, current.max)
        });
        if (result.status === 'unknown') return result;
      }
    }
    return result;
  }

  // A2 • sources déjà converties en LpA au récepteur. Sorties en dB(A), émergence en dB.
  function period(background, values) {
    const residual = finite(background) ? background : null;
    const sources = combine(values);
    let ambient = unknown(), emergence = unknown();
    if (sources.status === 'empty') {
      ambient = unavailable('empty');
      emergence = unavailable('empty');
    } else if (residual !== null) {
      ambient = combine([residual, sources]);
      if (finite(ambient.min) && finite(ambient.max)) {
        emergence = range({ status: ambient.status,
          min: ambient.min - residual, max: ambient.max - residual });
      }
    }
    return { residual, sources, ambient, emergence };
  }

  // A3 • choix de domaine du calcul, indépendant de la validation des fichiers hérités.
  function absorptionStatus(alpha) {
    if (!Array.isArray(alpha) || alpha.length !== 8)
      return { ok:false, errors:[{ index:null, reason:'length' }] };
    const errors = [];
    for (let i=0; i<8; i++) {
      const x = alpha[i];
      if (!finite(x)) errors.push({index:i,reason:'missing'});
      else if (!(x > 0 && x < 1)) errors.push({index:i,reason:'domain'});
    }
    return { ok: !errors.length, errors };
  }

  // V en m³, S en m², T60 en s. Échec explicite sans modification des saisies.
  function sabine(volume, surface, alpha) {
    const { errors } = absorptionStatus(alpha);
    for (const [field,x] of [['volume',volume],['surface',surface]]) {
      if (!finite(x) || x <= 0) errors.push({field,reason:'geometry'});
    }
    if (errors.length) return {ok:false, errors, rt:null};
    const rt = alpha.map(x => 0.161 * volume / (surface * x));
    if (!rt.every(t => finite(t) && t>0))
      return {ok:false, errors:[{reason:'numeric'}], rt:null};
    return {ok:true, errors, rt};
  }

  const api = Object.freeze({ combine, period, absorptionStatus, sabine });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AcoustiFlowA23 = api;
})();
