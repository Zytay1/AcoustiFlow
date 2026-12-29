// Adaptation de l'affaire aux modules de la campagne 02.
const R02=globalThis.AcoustiFlowRegimes, T02=globalThis.AcoustiFlowTrajets
const montage02=a=>(a.mounting??'').trim()
function series02(p,a){
 return R02.inspectPoints(a,products[a.model],silencerPoints(p,a))
}
function conflict02(r){
 return 'Spectres contradictoires à '+r.flow+' m³/h · '+r.refs.join(' / ')+' · vérifier les fiches et retirer le point erroné'
}
function audit02(p){
 const groups=new Map()
 for(const t of p.soundPoints||[]){
  const key=JSON.stringify([t.model,t.net,montage02(t),t.flow])
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(t)
 }
 const warnings=[]
 for(const points of groups.values()){
  const a=points[0],m=products[a.model]
  const r=R02.inspectPoints({...a,dia:m.dia},m,points)
  if(!r.ok)warnings.push([m.brand,m.line,'Ø'+m.dia,'L'+m.len,a.net,montage02(a),r.reason==='conflict'?conflict02(r):'Point à vérifier'].join(' '))
 }
 return warnings
}
function bracketKey02(a,r){
 const m=products[a.model]
 return JSON.stringify([m.brand,m.line,m.len,m.th,a.dia,a.net,montage02(a),r.bracket])
}
function silence02(a,p,m){
 const r=m?series02(p,a):null
 const stop=label=>({blocked:true,bands:emptyBands(),label})
 const pass=(bands,label)=>({blocked:false,bands,label})
 if(r?.reason==='conflict')return stop(conflict02(r))
 if(a.noise.some(Number.isFinite)){
  const fixed=R02.checkFixed(a,m,a.fixed02)
  return fixed.ok?pass(fixed.bands,'Spectre confirmé · '+a.ref):stop({
   incomplete:'Compléter les huit octaves, la référence, le débit, le réseau et le diamètre circulaire. Hors catalogue, préciser le montage.',
   stale:'Régime ou spectre modifié · vérifier puis confirmer les données',
   unconfirmed:'Spectre fixe à confirmer au débit actuel'
  }[fixed.reason])
 }
 if(r?.ok)return pass(r.bands,'Point fabricant · '+r.refs.join(' / '))
 if(r?.bracket){
  const [lo,hi]=r.bracket
  const label=lo.flow+' à '+hi.flow+' m³/h · '+[...lo.refs,...hi.refs].join(' / ')
  if(a.bracket02!==bracketKey02(a,r))return stop('Confirmer la compatibilité des montages · '+label)
  const f=Math.log(a.flow/lo.flow)/Math.log(hi.flow/lo.flow)
  return pass(lo.bands.map((v,i)=>v+f*(hi.bands[i]-v)),'Interpolation logarithmique · '+label)
 }
 return stop(({'out-of-range':'Débit hors des points enregistrés','invalid-input':'Vérifier le modèle, le réseau, le diamètre et le débit'})[r?.reason]||'Bruit propre du silencieux à renseigner')
}
function approveSound02(interpolate){
 const a=d.parts[selected-1],m=products[a.model]
 if(interpolate){
  const r=series02(d,a)
  if(!r.bracket||a.noise.some(Number.isFinite))return alert('Sélectionner deux points compatibles sans spectre fixe prioritaire.')
  record();a.bracket02=bracketKey02(a,r)
 }else{
  const stamp=R02.confirmFixed(a,m)
  if(!stamp)return alert('Vérifier le spectre, la référence, le montage et le régime.')
  record();a.fixed02=stamp
 }
 change();resolveIssue(selected,'sound')
}
function soundControls02(a,k){
 return '<label>Montage (obligatoire hors catalogue)<input maxlength="80" data-k="'+k+'.mounting" value="'+esc(a.mounting??'')+'"></label>'+
 btn('Confirmer le spectre fixe au régime actuel','approveSound02(false)')+
 (products[a.model]?.len?btn('Confirmer les montages compatibles pour interpoler','approveSound02(true)'):'')
}

const modes02=['auto','totals','common','split']
function teeInput02(j,children,confirming=false){
 const a=d.parts[j-1],kids=children[j],side=a.side20??1
 const branchId=kids[side],branch=d.parts[branchId-1],straight=d.parts[kids[1-side]-1]
 const input={net:a.net,density:d.density,common:a,straight,branch}
 const mode=modes02[a.mode02??0],loss={mode}
 const legacy=[a.drop,a.zeta,a.byK||null,...[straight,branch].flatMap(v=>[v?.extra,v?.step?.drop])]
 const ambiguous=legacy.some(v=>v!=null)
 const legacyText=ambiguous?'Anciennes saisies (Pa, ζ, mode ζ, complément et transition droite puis latérale) : '+legacy.map(v=>v??'—').join(' / '):''
 if(mode!=='auto'){
  loss.origin=a.source02
  if(mode!=='totals')loss.commonPa=a.common02
  if(mode!=='common'){loss.straightPa=a.straight02;loss.branchPa=a.branch02}
 }
 const stamp=JSON.stringify([loss,legacy,side])
 if(mode!=='auto'&&straight&&branch)loss.point=confirming?T02.point(input):a.approval02===stamp?a.point02:null
 if(ambiguous&&(mode==='auto'||!confirming&&a.approval02!==stamp))loss.mode=null
 return {...input,loss,branchId,stamp,legacyText}
}
const why02={
 'straight-section':'Passage droit réduit · saisir les pertes documentées par voie',
 'outside-table':'Té hors table · documenter les pertes',
 'geometry-or-flow':'Renseigner les trois débits et diamètres circulaires',
 'loss-mode':'Anciennes pertes à répartir et confirmer',
 'stale-point':'Confirmer les pertes au régime actuel',
 'common-loss':'Compléter la perte commune',
 'path-loss':'Compléter les deux pertes de voie',
 origin:'Indiquer la référence des pertes',continuity:'Vérifier la continuité des débits',
 'branch-id':'Raccorder deux branches au té','base-loss':'Compléter les pertes hors té',
 'terminal-or-topology':'Vérifier le terminal ou ajouter un té','pair-balance':'Vérifier le bilan des débits',
 root:'Prévoir un départ unique', 'port-balance':'Vérifier le débit total', 'path-total':'Trajet incomplet',
 'pair-pressure':'Pression totale invalide',unreachable:'Tronçon non raccordé',parent:'Vérifier le raccordement amont'
}
function approveTee02(){
 const a=d.parts[selected-1],input=teeInput02(selected,topology(d),true)
 const r=T02.tee(input)
 if(r.status!=='ok')return alert(why02[r.reason]||'Vérifier les données du té.')
 if(input.legacyText&&!confirm(input.legacyText+'\nLes montants saisis remplacent ces pertes sans les additionner. Confirmer ?'))return
 record();a.point02=input.loss.point;a.approval02=input.stamp
 change();resolveIssue(selected,'tee02')
}
function teeUI02(a,k){
 const mode=a.mode02??0
 const {legacyText}=teeInput02(selected,topology(d))
 return '<div id="tee02" tabindex="-1">'+(legacyText?'<p>'+esc(legacyText)+'. Les montants confirmés remplacent ces anciennes pertes.</p>':'')+
 select20(k+'.mode02','Pertes du té',[[0,'Tables automatiques'],[1,'Totaux par voie'],[2,'Commune seule'],[3,'Commune + compléments par voie']],mode)+
 (mode?'<label>Justification au régime étudié<input maxlength="80" data-k="'+k+'.source02" value="'+esc(a.source02??'')+'"></label>'+
 (mode!==1?field(k+'.common02','Commune (Pa)',0,1e5):'')+
 (mode!==2?field(k+'.straight02','Passage droit (Pa)',-1e5,1e5)+field(k+'.branch02','Piquage latéral (Pa)',-1e5,1e5):'')+
 btn('Confirmer les pertes au régime actuel','approveTee02()'):'')+
 '<small>Les trois diamètres sont ceux des cols du té. Pour une réduction séparée, dessiner un tronçon distinct après le col.</small></div>'
}
function validTee02(a){
 return modes02[a.mode02??0]!==undefined&&Number.isInteger(a.mode02??0)&&
 [a.common02,a.straight02,a.branch02].every(v=>v==null||Number.isFinite(v)&&Math.abs(v)<=1e5)&&
 (a.source02===undefined||typeof a.source02==='string'&&a.source02.length<=80)&&
 (a.approval02===undefined||typeof a.approval02==='string'&&a.approval02.length<2048)&&
 (a.point02===undefined||Array.isArray(a.point02)&&a.point02.length===8&&typeof a.point02[0]==='string'&&a.point02.slice(1).every(Number.isFinite))
}
function pressure02(nodes){
 const r=T02.evaluate({nodes,circuit20:d.circuit20,density:d.density})
 const pairs=r.pairs.map(({ports:[x,y],status,totalPa})=>{
  const a=r.ports[x].critical,b=r.ports[y].critical
  return x+' + '+y+' · '+(flowPairBlocked(d,x,y)?'bilan à vérifier':status==='ok'?'<b>'+fmt(totalPa)+' Pa</b> (chemin '+a.terminal+' + '+b.terminal+')':'compléter les pertes')
 })
 const paths=Object.entries(r.ports).flatMap(([net,v])=>v.paths.map(p=>[net,p.terminal,
  p.steps.map(s=>'N°'+s.id+' · '+metres(s.basePa)+(s.role?' + commune '+metres(s.commonPa)+' + '+(s.role==='branch'?'latérale ':'droite ')+metres(s.viaPa)+' ('+esc(s.origin||'à vérifier')+')':'')).join(' → '),
  Number.isFinite(p.totalPa)?fmt(p.totalPa)+(v.critical===p?' · critique':''):'—']))
 const warnings=r.issues.map(i=>{
  const msg=esc((i.net||'Réseau')+' · '+(i.id?'N°'+i.id+' · ':'')+(why02[i.reason]||'Vérifier les données du circuit'))
  return i.id&&nodes[i.id-1].kind==='tee'?issueBtn(i.id,'tee02',msg):msg
 })
 return '<aside>'+pairs.join('　')+' · hors pertes internes du caisson</aside>'+warnings.join('<br>')+
 '<details><summary>Pressions par trajet</summary>'+table(['Circuit','Terminal','Détail (Pa)','Total (Pa)'],paths)+'</details>'
}
