// Adaptateurs entre les états des modules A1–A3 et les vues historiques.
const A1=globalThis.AcoustiFlowA1, A23=globalThis.AcoustiFlowA23
const exactValue=s=>s?.status==='exact'?s.min:NaN
const usable=s=>s?.status==='exact'||s?.status==='bounded'
function displayState(s){
 if(s?.status==='bounded')return metres(s.min)+' à '+metres(s.max)
 if(s?.status==='exact')return fmt(s.min)
 if(s?.status==='empty')return '—'
 if(s?.status==='silent')return 'À l’arrêt'
 return 'À compléter'
}
function alphaMessage(errors){
 return errors.map(e=>e.index==null?'Vérifier la géométrie et les 8 bandes':F[e.index]+' Hz · '+(e.reason==='missing'?'α manquant':'α doit être strictement compris entre 0 et 1')).join(' / ')
}
function receiverState(spectral,state,gains){
 if(!state||!Number.isFinite(spectral)||!gains.every(Number.isFinite))return {status:'unknown'}
 const received=A1.propagate({sources:state.sources,loss:gains.map(g=>-g)})
 return A23.combine([spectral,received])
}
function exteriorPeriod(p,states,j,t,badFlow){
 const point=j?p.points[j-1]:p
 const values=p.units.map((a,i)=>a[t?'nightOff':'dayOff']?{status:'silent'}:lp(a[t?'night':'day'],j?point.dist[i]:a.r,a.q))
 if(p.include){
  const ids=p.circuit20?vents20(p).map(i=>i+1):[p.outlet]
  if(!ids.length||badFlow)values.push(null)
  else for(const n of ids){
   const a=p.parts[n-1]
   const gain=p.circuit20?lp(0,a.radii20?.[j],a.directivity):lp(0,point.r,p.q)
   const state=states[n]
   values.push(usable(state)&&Number.isFinite(gain)?{status:state.status,min:state.min+gain,max:state.max+gain}:null)
  }
 }
 return A23.period(point.bg[t],values)
}
function exteriorRows(p,r){
 return [p,...p.points].flatMap((point,j)=>[0,1].map(t=>{
  const v=r.exterior[j][t]
  return [j?point.name:p.room||'Principal',t?'Nuit':'Jour',fmt(v.residual),
   v.sources.status==='empty'?'Aucune source étudiée':displayState(v.sources),
   displayState(v.ambient),displayState(v.emergence),...(p.emerge?ceiling(v.residual,t):[])]
 }))
}
function flowErrors(p,ports=null){
 const c=topology(p),errors=[]
 p.parts.forEach((a,i)=>{
  if(ports&&!ports.includes(a.net))return
  const kids=c[i+1],tag='Tronçon '+(i+1)+' · '
  if(!Number.isFinite(a.flow)||a.flow<=0)errors.push(tag+'débit à renseigner')
  else if(!kids.length&&!terminal(a))errors.push(tag+'terminal manquant')
  else if(kids.length&&terminal(a))errors.push(tag+'terminal avec liaison aval')
  else if(kids.length&&!T02.sameFlow(kids.reduce((v,k)=>v+p.parts[k-1].flow,0),a.flow))
   errors.push(tag+'débit discontinu')
 })
 return errors
}
function periodInput(a,j,key,label){
 const off=key+'Off'
 const onOff='<label><input type=checkbox '+(a[off]?'checked':'')+' onchange="record();d.units['+j+'].'+off+'=this.checked;change()"> À l’arrêt · '+label+'</label>'
 return '<div>'+field('units.'+j+'.'+key,label).replace('<input ',a[off]?'<input disabled ':'<input ')+onOff+'</div>'
}
function flowPairBlocked(p,x,y){
 const nets=[x,y],a=flow20(p,x),b=flow20(p,y)
 return !Number.isFinite(a+b)||!T02.sameFlow(a,b)||nets.some(n=>p.parts.filter(v=>v.net===n&&!v.parent).length!==1)
  ||p.parts.some(t=>nets.includes(t.net)&&terminal(t)&&outdoor(t)!==['Rejet','Air neuf'].includes(t.net))
  ||flowErrors(p,nets).length>0
}
