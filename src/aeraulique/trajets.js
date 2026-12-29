// AcoustiFlow • Chemins de pression externe. Unités : m³/h, mm, kg/m³, Pa.
// Les diamètres au té sont ceux des trois cols du raccord.
(function () {
  'use strict';
  const ports = ['Extraction', 'Rejet', 'Air neuf', 'Soufflage'];
  const positive = n => Number.isFinite(n) && n > 0;
  const idOK = id => Number.isSafeInteger(id) && id > 0;
  const validPa = n => Number.isFinite(n) && n >= 0;
  const object = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const sameFlow = (a,b) => Number.isFinite(a) && Number.isFinite(b) && a>=0 && b>=0 &&
    Math.abs(a-b) <= .01 + 4*Number.EPSILON*Math.max(a,b);
  const velocity = a => a.flow / 3600 / (Math.PI * (a.dia / 2000) ** 2);
  const grid = (x, xs, ys) => {
    if (!Number.isFinite(x) || x < xs[0] || x > xs.at(-1)) return NaN;
    const i = xs.findIndex(v => x <= v);
    if (!i || xs[i] === x) return ys[i];
    return ys[i-1] + (ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);
  };

  // Reprise des deux domaines de tee20 de la base revue. Aucun prolongement.
  function coefficients(net,c,s,b) {
    if (net === 'Extraction' || net === 'Air neuf') {
      const area = (b.dia/c.dia)**2, f = b.flow/c.flow;
      const x = [.1,.2,.3,.4,.6,.8,1], y = [.1,.2,.3,.4,.5,.6,.7,.8,.9];
      const table = [
        [.4,-.37,-.51,-.46,-.5,-.51,-.52],[3.8,.72,.17,-.02,-.14,-.18,-.24],
        [9.2,2.3,1,.44,.21,.11,-.08],[16,4.3,2.1,.94,.54,.4,.32],
        [26,6.8,3.2,1.1,.66,.49,.42],[37,9.7,4.7,1.6,.92,.69,.57],
        [43,13,6.3,2.1,1.2,.88,.72],[65,17,7.9,2.7,1.5,1.1,.86],
        [82,21,9.7,3.4,1.8,1.2,.99]
      ];
      return [grid(f,y,[.16,.27,.38,.46,.53,.57,.59,.6,.59]),
        grid(f,y,table.map(row=>grid(area,x,row)))];
    }
    const ratio = velocity(b)/velocity(s);
    return [grid(velocity(s)/velocity(c),[0,.1,.2,.3,.4,.5,.6,.8,1],[.4,.32,.26,.2,.14,.1,.06,.02,0]),
      grid(ratio,[0,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8,2],[1,.85,.74,.62,.52,.42,.36,.32,.32,.37,.52])];
  }

  // Point à mémoriser uniquement lors de la saisie ou de sa confirmation.
  function point({net,density,common,straight,branch}) {
    return [net,density,...[common,straight,branch].flatMap(a=>[a.flow,a.dia])];
  }

  function tee(input) {
    const {net,density,common:c,straight:s,branch:b,loss} = input || {};
    const fail = reason => ({status:'unknown', reason, commonPa:null, straightPa:null, branchPa:null});
    if (!ports.includes(net) || !positive(density)) return fail('port-or-density');
    if (![c,s,b].every(a=>positive(a?.flow) && positive(a.dia) && !a.rect)) return fail('geometry-or-flow');
    if (!sameFlow(c.flow,s.flow+b.flow) || !Number.isFinite(s.flow+b.flow)) return fail('continuity');
    if (!object(loss)) return fail('loss-mode');
    const mode = loss.mode;
    const fields = ['mode'];
    let commonPa=0, straightPa=0, branchPa=0;
    if (mode === 'auto') {
      if (s.dia !== c.dia) return fail('straight-section');
      const [ks,kb] = coefficients(net,c,s,b);
      const q = density*velocity(c)**2/2;
      if (!Number.isFinite(ks+kb) || !positive(q)) return fail('outside-table');
      straightPa=ks*q;
      branchPa=kb*q;
    } else {
      if (!['totals','common','split'].includes(mode)) return fail('loss-mode');
      fields.push('point','origin');
      if (typeof loss.origin !== 'string' || !loss.origin.trim()) return fail('origin');
      const p=point(input);
      if (!Array.isArray(loss.point) || loss.point.length!==p.length ||
          !p.every((v,i)=>v===loss.point[i])) return fail('stale-point');
      if (mode !== 'totals') {
        fields.push('commonPa');
        commonPa=loss.commonPa;
        if (!validPa(commonPa)) return fail('common-loss');
      }
      if (mode !== 'common') {
        fields.push('straightPa','branchPa');
        straightPa=loss.straightPa;
        branchPa=loss.branchPa;
        if (![straightPa,branchPa].every(Number.isFinite)) return fail('path-loss');
      }
    }
    if (Object.keys(loss).some(k=>!fields.includes(k))) return fail('ambiguous-loss');
    if (![commonPa+straightPa,commonPa+branchPa].every(Number.isFinite)) return fail('overflow');
    return {status:'ok',mode,commonPa,straightPa,branchPa,origin:loss.origin ?? 'tee20'};
  }

  function evaluate(input) {
    const {circuit20,density,nodes} = input || {};
    const out = {status:'unknown',ports:{},pairs:[],issues:[]};
    const issue = (reason,net=null,id=null) => out.issues.push({reason,net,id});
    if (![1,2].includes(circuit20) || !positive(density) || !Array.isArray(nodes)) {
      issue('input'); return out;
    }
    const nets = ports.slice(0,circuit20*2);
    const byId = new Map(), children = new Map();
    for (const n of nodes) {
      if (!idOK(n?.id) || byId.has(n.id) || !nets.includes(n.net)) {
        issue('identity-or-port'); return out;
      }
      byId.set(n.id,n);
      children.set(n.id,[]);
    }
    for (const n of nodes) {
      if (n.parent===0) continue;
      const parent=byId.get(n.parent);
      if (!parent || parent.net!==n.net) issue('parent',n.net,n.id);
      else children.get(parent.id).push(n);
    }
    for (const net of nets) {
      const group=nodes.filter(n=>n.net===net);
      const roots=group.filter(n=>n.parent===0);
      const port=out.ports[net]={status:'unknown',flow:null,paths:[],critical:null,totalPa:null};
      if (roots.length!==1) {issue('root',net);continue}
      const seen=new Set(), stack=[{n:roots[0],steps:[],pa:0}];
      let flow=0;
      while(stack.length) {
        const {n,steps,pa}=stack.pop(), kids=children.get(n.id);
        const error=reason=>issue(reason,net,n.id);
        seen.add(n.id);
        if (!positive(n.flow)) error('flow');
        if (kids.length && !sameFlow(n.flow,kids.reduce((v,k)=>v+k.flow,0))) error('continuity');
        // Une seule perte hors té, sans import implicite des anciens champs.
        if (!validPa(n.basePa) || ['drop','extra','step','zeta'].some(k=>n[k]!=null)) error('base-loss');
        if (n.kind!=='tee' && (n.loss!=null || n.branchId!=null)) error('misplaced-tee');
        const base=validPa(n.basePa) && Number.isFinite(pa) ? pa+n.basePa : null;
        const path=steps.concat({id:n.id,basePa:n.basePa});
        if (n.kind==='tee') {
          const b=kids.find(k=>k.id===n.branchId),s=kids.find(k=>k.id!==n.branchId);
          if (kids.length!==2 || !b || !s) {error('branch-id');continue}
          const r=tee({net,density,common:n,straight:s,branch:b,loss:n.loss});
          if (r.status!=='ok') error(r.reason);
          for (const [k,role] of [[b,'branch'],[s,'straight']]) {
            const viaPa=r[role+'Pa'];
            stack.push({n:k,pa:r.status==='ok' && base!==null ? base+r.commonPa+viaPa : null,
              steps:steps.concat({id:n.id,basePa:n.basePa,role,mode:r.mode,
                commonPa:r.commonPa,viaPa,origin:r.origin})});
          }
        } else if (n.kind==='segment' && kids.length===1) {
          stack.push({n:kids[0],steps:path,pa:base});
        } else if (!kids.length && n.kind===(['Rejet','Air neuf'].includes(net)?'outdoor':'indoor')) {
          if (!Number.isFinite(base)) error('path-total');
          flow+=n.flow;
          port.paths.push({terminal:n.id,steps:path,totalPa:base});
        } else error('terminal-or-topology');
      }
      if (seen.size!==group.length) issue('unreachable',net);
      if (!positive(flow) || !sameFlow(flow,roots[0].flow)) issue('port-balance',net);
      if (out.issues.some(e=>e.net===net)) {
        for(const p of port.paths) p.totalPa=null;
        continue;
      }
      port.paths.sort((a,b)=>a.terminal-b.terminal);
      port.critical=port.paths.reduce((a,b)=>a.totalPa>=b.totalPa?a:b);
      port.totalPa=port.critical.totalPa;
      port.flow=flow;port.status='ok';
    }
    for (let i=0;i<nets.length;i+=2) {
      const names=nets.slice(i,i+2), [a,b]=names.map(n=>out.ports[n]);
      let totalPa=null;
      if (a.status==='ok' && b.status==='ok') {
        if (!sameFlow(a.flow,b.flow)) issue('pair-balance',names.join(' / '));
        else if (!validPa(a.totalPa+b.totalPa)) issue('pair-pressure',names.join(' / '));
        else totalPa=a.totalPa+b.totalPa;
      }
      out.pairs.push({ports:names,status:totalPa===null?'unknown':'ok',totalPa});
    }
    if (!out.issues.length) out.status='ok';
    return out;
  }

  const api=Object.freeze({evaluate,tee,point,sameFlow});
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else globalThis.AcoustiFlowTrajets=api;
})();
