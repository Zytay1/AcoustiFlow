// Validation des spectres fixes et des points de bruit propre de silencieux.
// Les objets du projet ne sont jamais modifiés.
(function () {
  'use strict';
  const text=x=>typeof x==='string' && x.trim().length>0;
  const pos=x=>Number.isFinite(x) && x>0;
  const spectrum=x=>Array.isArray(x)&&x.length===8&&Array.from(x).every(Number.isFinite);
  const refuse=(reason,refs=[])=>({ok:false,reason,refs});
  const validNet=n=>['Extraction','Rejet','Air neuf','Soufflage','Reprise','Climatisation'].includes(n);
  // Clé stable hors indice de catalogue. Les modèles sans fiche doivent avoir
  // une référence propre et une description de montage saisies par le BE.
  function key(a,m) {
    if (!a || !validNet(a.net) || !pos(a.flow) || !pos(a.dia) || a.rect) return null;
    if (m) {
      if (!Number.isInteger(a.model)||a.model!==m.id||m.dia!==a.dia||
          !text(m.brand)||!text(m.line)||!pos(m.len)||(m.net && m.net!==a.net)) return null;
      return [m.brand,m.line,m.len,m.th??null,a.dia,a.net,a.mounting??null];
    }
    if (a.model!=null || !text(a.ref) || !text(a.mounting)) return null;
    return ['manuel',a.ref,a.mounting,a.dia,a.net];
  }
  // Appeler uniquement à la confirmation explicite du spectre.
  function confirmFixed(a,m) {
    const k=key(a,m);
    if (!k || !spectrum(a.noise) || !text(a.ref)) return null;
    return JSON.stringify([k,a.flow,a.ref,a.noise]);
  }
  function checkFixed(a,m,stamp) {
    const current=confirmFixed(a,m);
    if (!current) return refuse('incomplete');
    if (!text(stamp)) return refuse('unconfirmed');
    if (stamp!==current) return refuse('stale');
    return {ok:true,bands:a.noise.slice(),refs:[a.ref]};
  }
  // Filtrer avant sélection. Une incohérence sur un autre réseau n'affecte pas celui-ci.
  // Une référence n'identifie pas nécessairement les conditions de montage.
  function inspectPoints(a,m,points) {
    if (!m || !key(a,m) || !Array.isArray(points)) return refuse('invalid-input');
    const series=new Map();
    for (const p of points) {
      if (p?.model!==m.id || p.net!==a.net) continue;
      if (!pos(p.flow)||!spectrum(p.bands)||!text(p.ref)) return refuse('invalid-point');
      const group=series.get(p.flow)||[];
      group.push(p);
      series.set(p.flow,group);
    }
    const items=[];
    for (const [flow,group] of [...series].sort((a,b)=>a[0]-b[0])) {
      const refs=[...new Set(group.map(p=>p.ref))].sort();
      const bands=group[0].bands;
      if (group.some(p=>p.bands.some((v,i)=>v!==bands[i])))
        return {...refuse('conflict',refs),flow};
      items.push({flow,bands:bands.slice(),refs});
    }
    if (!items.length) return refuse('missing');
    const i=items.findIndex(p=>p.flow>=a.flow);
    if (i>=0 && items[i].flow===a.flow) return {ok:true,mode:'point',...items[i]};
    if (i<=0) return refuse('out-of-range');
    // La compatibilité des deux régimes doit être établie avant interpolation.
    return {ok:false,reason:'verify-mounting',bracket:items.slice(i-1,i+1)};
  }
  const api=Object.freeze({confirmFixed,checkFixed,inspectPoints});
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else globalThis.AcoustiFlowRegimes=api;
})();
