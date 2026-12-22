const results = [{"missed":391,"seed":8,"policy":"Separate","orders":2444,"trips":2444,"batches":0,"km":5659.4369542,"liters":565.9436954,"saved_pct":0,"avg_min":32.3359247,"delay":0,"median":0,"p90":0,"paired_delay":0,"late":502,"overdue":7},{"missed":391,"seed":8,"policy":"Proximity","orders":2444,"trips":2425,"batches":19,"km":5627.2927183,"liters":562.7292718,"saved_pct":0.5679759,"avg_min":32.3907529,"delay":0.0548282,"median":0,"p90":0,"paired_delay":3.5263158,"late":503,"overdue":7},{"missed":391,"seed":8,"policy":"Optimized","orders":2444,"trips":2382,"batches":62,"km":5577.0252859,"liters":557.7025286,"saved_pct":1.4561814,"avg_min":32.5204583,"delay":0.1845336,"median":0,"p90":0,"paired_delay":3.6370968,"late":511,"overdue":7},{"missed":391,"seed":8,"policy":"ML assisted","orders":2444,"trips":2411,"batches":33,"km":5607.9835002,"liters":560.79835,"saved_pct":0.9091621,"avg_min":32.4283961,"delay":0.0924714,"median":0,"p90":0,"paired_delay":3.4242424,"late":505,"overdue":7},{"missed":285,"seed":9,"policy":"Separate","orders":1746,"trips":1746,"batches":0,"km":4577.7540006,"liters":457.7754001,"saved_pct":0,"avg_min":33.6351661,"delay":0,"median":0,"p90":0,"paired_delay":0,"late":419,"overdue":0},{"missed":285,"seed":9,"policy":"Proximity","orders":1746,"trips":1745,"batches":1,"km":4575.7209684,"liters":457.5720968,"saved_pct":0.0444111,"avg_min":33.6391753,"delay":0.0040092,"median":0,"p90":0,"paired_delay":3.5,"late":419,"overdue":0},{"missed":285,"seed":9,"policy":"Optimized","orders":1746,"trips":1726,"batches":20,"km":4557.7487201,"liters":455.774872,"saved_pct":0.4370108,"avg_min":33.7153494,"delay":0.0801833,"median":0,"p90":0,"paired_delay":3.5,"late":421,"overdue":0},{"missed":285,"seed":9,"policy":"ML assisted","orders":1746,"trips":1738,"batches":8,"km":4565.6506587,"liters":456.5650659,"saved_pct":0.2643948,"avg_min":33.6643757,"delay":0.0292096,"median":0,"p90":0,"paired_delay":3.1875,"late":419,"overdue":0}]
const $=id=>document.getElementById(id)
const examples=[
 ['Nearby customers',720,732,2.4,723,734,3.6,1.2],
 ['Late pickup',720,732,2.4,723,746,3.6,1.2],
 ['Layan first',780,795,3.6,782,795,2.4,1.2],
 ['Small saving',840,852,0.5,842,853,4.2,3.7],
 ['Opposite directions',960,972,2.4,962,973,3.6,5.1]]
let current=0,group=0
const clock=t=>[Math.floor(t/60)%24,t%60].map(v=>String(v).padStart(2,'0')).join(':')
const time=t=>'<bdi>'+clock(t)+'</bdi>'+(t>=1440?' next day':'')
function solve([name,a,ra,da,b,rb,db,c]){
 const travel=km=>Math.ceil(km/.32-1e-9),ta=travel(da),tb=travel(db),tc=travel(c)
 const solo=[ra+8+ta,rb+8+tb],leave=Math.max(ra,rb)+4
 const due=[a,b].map((start,i)=>start+Math.min(90,5*Math.ceil((31+[ta,tb][i])/5)))
 const slack=due.map((t,i)=>t-solo[i])
 const allowed=slack.map(v=>Math.max(0,Math.min(8,v-2)))
 const reasons=[]
 if(Math.abs(a-b)>5)reasons.push('The orders were placed more than five minutes apart.')
 if(Math.min(ra,rb)<Math.max(a,b))reasons.push('Pickup started before the other order was placed.')
 const ways=[[leave+ta+4,leave+ta+8+tc,da+c],[leave+tb+8+tc,leave+tb+4,db+c]].map(([x,y,d],first)=>{
   const eta=[x,y],delta=eta.map((e,i)=>e-solo[i]),saving=da+db-d,why=[...reasons]
   if(saving<1e-9)why.push('This route saves no distance.')
   for(let i=0;i<2;i++){
     const who=i?'Layan':'Omar',start=i?b:a
     if(delta[i]>8)why.push('Extra wait for '+who+' would be '+delta[i]+' min, above the 8-minute limit.')
     if(eta[i]-start>90)why.push('Delivery for '+who+' would exceed 90 minutes.')
     else if(eta[i]>due[i]-2)why.push(who+' would arrive at '+clock(eta[i])+', too close to or past the '+clock(due[i])+' promise. Keep 2 min in reserve.')
   }
   return {first,eta,delta,saving,d,why,ok:!why.length}
 })
 ways.sort((u,v)=>Number(v.ok)-Number(u.ok)||u.d-v.d||Math.max(...u.delta)-Math.max(...v.delta))
 return {due,slack,allowed,solo,leave,ways,best:ways[0],total:da+db}
}
const art=(kind)=>'<svg viewBox="0 0 88 88" aria-hidden="true">'+[
 '<rect width="88" height="88" rx="25" fill="#fff0d8"/><g stroke="#522d1c" stroke-width="2.6" stroke-linejoin="round"><path fill="#ffb447" d="M15 39Q16 16 44 16T73 39Z"/><rect x="14" y="49" width="60" height="17" rx="8" fill="#ffa733"/><rect x="13" y="41" width="62" height="14" rx="7" fill="#8d4126"/><path fill="#ffda56" d="M17 42l23 11 27-11"/><path d="M13 39q7 10 15 3t16 0t15 0t16-3" fill="#78b54d"/></g><path d="M32 28l4-2m15 0 4 2m-13 4 4-1" stroke="#fff6ce" stroke-width="3" stroke-linecap="round"/>',
 '<rect width="88" height="88" rx="25" fill="#fce7de"/><g transform="rotate(16 44 44)" stroke="#703420" stroke-width="2.5" stroke-linejoin="round"><path d="M15 27Q44 8 73 27L44 75Z" fill="#ffd46b"/><path d="M15 29Q44 10 73 29L77 20Q44 0 11 20Z" fill="#ef983b"/><g fill="#e85c3d"><circle cx="34" cy="34" r="6"/><circle cx="54" cy="31" r="6"/><circle cx="45" cy="52" r="6"/></g></g>',
 '<g stroke="#134338" stroke-width="3" stroke-linejoin="round"><circle cx="20" cy="65" r="11" fill="white"/><circle cx="68" cy="65" r="11" fill="white"/><path fill="#ffad47" d="M4 58Q8 37 33 42L44 57H51L60 28H68L77 52Q54 48 51 63H5Z"/><path fill="none" d="M62 29L54 19H44M61 30L68 65"/><rect x="5" y="17" rx="4" width="29" height="25" fill="#30b68b"/><path d="M20 17V29M11 41H38" stroke-width="5"/></g>'
][kind]+'</svg>'
function tabs(report){
 $('story').className=report?'':'on';$('report').className=report?'on':''
}
const names=['Omar','Layan']
const diff=d=>d?'+'+d+' min':'No delay'
function render(view){
 if(cityMap){cityMap.remove();cityMap=null}
 if(!view){preview="recommended";movePin=-1}
 tabs(false)
 const scenario=examples[current], [title,a,ra,da,b,rb,db,c]=scenario
 const {due,slack,allowed,solo,leave,ways,best,total}=solve(scenario)
 const {eta,delta,first,ok,saving}=best
 const stat=(label,t,cls='')=>'<div class="stat '+cls+'"><small>'+label+'</small><strong>'+time(t)+'</strong></div>'
 function order(i,start,ready,km){
  return '<div class="order"><div class="who">'+art(i)+'<div><b>'+names[i]+'</b><small>'+(i?'Pizza':'Burger')+' · '+km.toFixed(2)+' km</small></div></div>'+stat('Ordered',start)+stat('Ready',ready,'ready')+stat('Solo arrival',solo[i])+stat('Shared arrival',eta[i],'eta')+stat('Promised by',due[i],'promise')+'<div class="delta '+(delta[i]>8||due[i]-eta[i]<2?'bad':'')+'">'+diff(delta[i])+'<small>'+(due[i]>=eta[i]?(due[i]-eta[i])+' min left':(eta[i]-due[i])+' min late')+'</small></div></div>'
 }
 const step=(t,label)=>'<div class="step"><span>'+time(t)+'</span><b>'+label+'</b></div>'
 const line='<div class="line"></div>'
 const journey=ok?[step(Math.max(ra,rb),'Both ready'),step(leave,'Pickup complete'),step(eta[first],'Deliver to '+names[first]),step(eta[1-first],'Deliver to '+names[1-first])].join(line):''
 const why=ok?'First stop is '+names[first]+', then '+names[1-first]+'. The longest extra wait is '+Math.max(...delta)+' min.':best.why[0]+' Each order leaves after its own pickup.'
 $('main').innerHTML=`<div class="row"><div><h1>One trip or two?</h1><p>Compare arrival times for two orders from the same restaurant.</p></div><div class="actions"><button id="edit">Edit orders</button><button class="primary" id="create">＋ New scenario</button></div></div>
 <div class="chips">${examples.map((x,i)=>'<button data-case="'+i+'" class="'+(current===i?'on':'')+'">'+x[0]+'</button>').join('')}</div>
 <div class="fade"><div class="panel"><div class="section row"><h2>Will both orders arrive on time?</h2><span class="tag">2 min safety buffer</span></div>${order(0,a,ra,da)}${order(1,b,rb,db)}
 <details class="timing"><summary>How much extra time can each customer allow?</summary>
 <p>We keep 2 minutes in reserve and limit additional waiting to 8 minutes. Time left is measured from the shared arrival to the promised time.</p>
 ${names.map((name,i)=>'<p><b>'+name+'</b> · '+(slack[i]<0?'Solo arrival is already '+(-slack[i])+' min late.':slack[i]+' min between solo arrival and promise.')+' <b>'+(slack[i]<2?'No safe shared trip':allowed[i]+' min maximum extra wait')+'</b></p>').join('')}
 <p>Simulated promises use the time ordered plus 15 minutes of estimated preparation, direct travel, 8 minutes of service and 8 minutes of padding. We round the duration up to five minutes and cap it at 90. Changing readiness keeps the promise fixed. Moving a stop recalculates the example as a new order.</p></details></div>
 <div class="decision ${ok?'':'stop'}">${art(2)}<div><h2>${ok?'Send both orders together':'Send separate couriers'}</h2><p>${why}</p></div><div class="gain"><small>${ok?'Distance saved':'Total distance'}</small><strong>${(ok?saving:total).toFixed(2)} km</strong><small>${ok?'≈ '+(saving/10).toFixed(2)+' L saved':'Two direct trips'}</small></div></div>
 <section class="panel city"><div class="row section"><h2>Jerusalem</h2><div class="modes"><button data-mode="recommended">Recommended</button><button data-mode="combined">Combined</button><button data-mode="separate">Separate</button></div></div>
 <div id="map" aria-label="Interactive Jerusalem delivery map"></div>
 <div class="row section"><div><strong id="summary"></strong><p class="sub">Drag a pin or choose a stop and tap the map. Pins are examples. Lines show direct distances, not driving routes.</p><p id="notice" role="status"></p></div><div class="actions"><select id="place" aria-label="Move a stop"><option value="-1">Move a stop…</option><option value="0">Restaurant</option><option value="1">Omar</option><option value="2">Layan</option></select><button id="fit">Fit route</button></div></div></section>
 <div class="panel"><div class="section row"><h2>${ok?'Courier timeline':'Separate timelines'}</h2><small>24-hour clock</small></div>
 ${ok?'<div class="steps">'+journey+'</div>':[0,1].map(i=>'<div class="steps">'+step(i?rb:ra,'Ready · '+names[i])+line+step((i?rb:ra)+4,'Depart')+line+step(solo[i],'Deliver to '+names[i])+'</div>').join('')}
 <details><summary>How was this route chosen?</summary><p>The customers are ${c.toFixed(2)} km apart. We check both sequences and choose the shortest eligible trip, even for a small saving.</p>
 <div class="scroll"><table><thead><tr><th>Sequence</th><th>Distance</th><th>Omar ETA</th><th>Layan ETA</th><th>Decision</th></tr></thead><tbody><tr><td>Separate</td><td>${total.toFixed(2)} km</td><td>${time(solo[0])}</td><td>${time(solo[1])}</td><td>Baseline</td></tr>${ways.map(w=>'<tr><td>'+names[w.first]+' then '+names[1-w.first]+'</td><td>'+w.d.toFixed(2)+' km</td><td>'+time(w.eta[0])+'</td><td>'+time(w.eta[1])+'</td><td>'+(w.ok?'Eligible':w.why[0])+'</td></tr>').join('')}</tbody></table></div>
 <p>We consider orders placed within five minutes before either pickup starts. A shared trip must save distance, add at most eight minutes per customer and arrive at least two minutes before each individual promise. The maximum is 90 minutes. We assume available couriers, four minutes per stop, 320 m/min rounded up per leg and 10 km per liter.</p></details></div>
 <p class="foot">Example orders only. Choose New scenario to compare your own times and distances.</p></div>`
 mountMap(view)
 $('create').onclick=()=>editor(true);$('edit').onclick=()=>editor(false)
 document.querySelectorAll('[data-case]').forEach(el=>el.onclick=()=>{current=+el.dataset.case;render()})
}
function editor(blank){
 const d=$('editor'),row=examples[current]
 function field(index,label,isTime){
  const val=blank?'':isTime?clock(row[index]):(Math.round(row[index]*100)/100)
  return '<label>'+label+'<input required name="v'+index+'" value="'+val+'" type="'+(isTime?'time':'number')+'" '+(isTime?'':'min="'+(index===7?0:0.01)+'" max="100" step="0.01"')+'></label>'
 }
 d.innerHTML='<form id="form"><div class="row"><h2 id="title">'+(blank?'New scenario':'Edit orders')+'</h2><button type="button" id="close" aria-label="Close">×</button></div><p>Enter order and ready times for the same day.</p>'+[0,1].map(i=>'<fieldset><legend>Order for '+names[i]+'</legend>'+field(1+i*3,'Ordered at',true)+field(2+i*3,'Ready at',true)+field(3+i*3,'From restaurant (km)',false)+'</fieldset>').join('')+field(7,'Distance between customers (km)',false)+'<p id="error" role="alert"></p><button class="primary">Compare deliveries</button></form>'
 $('close').onclick=()=>d.close()
 $('form').onsubmit=e=>{
  e.preventDefault()
  const v=[...new FormData(e.target).values()].map(x=>x.includes(':')?Number(x.slice(0,2))*60+Number(x.slice(3,5)):Number(x))
  const unchanged=!blank&&current===5&&customPoints&&[3,6,7].every(k=>v[k]===Math.round(row[k]*100)/100)
  if(unchanged)for(const k of [3,6,7])v[k]=row[k]
  const [a,ra,da,b,rb,db,c]=v
  if(ra<a||rb<b){$('error').textContent='Ready time cannot precede order time.';return}
  if(c>da+db+1e-8||c<Math.abs(da-db)-1e-8){$('error').textContent='The distance between customers must be between '+Math.abs(da-db).toFixed(2)+' and '+(da+db).toFixed(2)+' km.';return}
  if(!unchanged)customPoints=null
  current=5;examples[5]=['My scenario',...v];remember();d.close();render()
 }
 d.showModal()
}
function report(){
 if(cityMap){cityMap.remove();cityMap=null}
 tabs(true)
 const set=results.filter(r=>!group||r.seed===group)
 const rows=[...new Set(set.map(r=>r.policy))].map(policy=>{
  const chosen=set.filter(r=>r.policy===policy),sum=k=>chosen.reduce((s,r)=>s+r[k],0)
  return {policy,orders:sum('orders'),trips:sum('trips'),km:sum('km'),fuel:sum('liters'),missed:sum('missed'),late:sum('late'),over:sum('overdue'),delay:chosen.reduce((s,r)=>s+r.paired_delay*r.batches,0)/(sum('batches')||1)}
 })
 const [base,,opt]=rows
 const titles=['Separate trips','Proximity','Optimized','ML assisted']
 $('main').innerHTML=`<div class="row"><div><h1>Simulation results</h1><p>Shared vs separate deliveries across ${base.orders.toLocaleString('en-US')} Grubhub orders.</p></div><div class="actions"><select aria-label="Test group" id="group"><option value="0">All orders</option><option value="8">Scenario 8</option><option value="9">Scenario 9</option></select><button id="export">Export CSV</button></div></div>
 <div class="metrics">${[['Trips avoided',base.trips-opt.trips],['Distance saved',(base.km-opt.km).toFixed(2)+' km'],['Estimated fuel saved',(base.fuel-opt.fuel).toFixed(2)+' L'],['Extra orders over 40 min',opt.late-base.late]].map(([label,val])=>'<div class="metric"><small>'+label+'</small><strong>'+val+'</strong></div>').join('')}</div>
 <div class="panel"><div class="section"><h2>Same orders, four strategies</h2></div><div class="scroll"><table><thead><tr><th>Strategy</th><th>Trips</th><th>Distance (km)</th><th>Fuel (L)</th><th>Extra wait (min)</th><th>Missed promises</th><th>Over 40 min</th><th>Over 90 min</th></tr></thead><tbody>${rows.map((r,i)=>'<tr class="'+(i===2?'win':'')+'">'+[titles[i],r.trips,r.km.toFixed(2),r.fuel.toFixed(2),r.delay.toFixed(2),r.missed,r.late,r.over].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <div class="section"><p>Extra wait is averaged over customers on shared trips. ${base.late} orders already exceeded 40 minutes on separate trips. Optimized batching added ${opt.late-base.late} more over 40 minutes. Missed individual promises stayed at ${opt.missed} in both strategies. Promises are simulated, with a 2-minute reserve and 8-minute maximum added wait.</p><p>Fixed results from held-out Grubhub data, independent of the Jerusalem examples. Couriers start at the restaurant. Fuel estimates assume 10 km/L and exclude returns. ML assisted uses the earlier XGBoost screen trained with a 15% threshold.</p></div></div>`
 $('group').value=group;$('group').onchange=e=>{group=+e.target.value;report()}
 $('export').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([[Object.keys(rows[0]),...rows.map(r=>Object.values(r))].join('\n')],{type:'text/csv'}));link.download='batchroute-'+group+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
}
let cityMap,customPoints=null,preview='recommended',movePin=-1
const radians=Math.PI/180
function geoDistance([lat,lng],[lat2,lng2]){
 const s=Math.sin((lat2-lat)*radians/2)**2+Math.cos(lat*radians)*Math.cos(lat2*radians)*Math.sin((lng2-lng)*radians/2)**2
 return 12742*Math.asin(Math.min(1,Math.sqrt(s)))
}
function project([lat,lon],km,bearing){
 const a=lat*radians,b=km/6371
 const y=Math.asin(Math.sin(a)*Math.cos(b)+Math.cos(a)*Math.sin(b)*Math.cos(bearing))
 return [y/radians,lon+Math.atan2(Math.sin(bearing)*Math.sin(b)*Math.cos(a),Math.cos(b)-Math.sin(a)*Math.sin(y))/radians]
}
function pointsFor(row){
 const a=row[3],b=row[6],c=row[7],start=[31.7774,35.2014]
 const angle=Math.acos(Math.min(1,Math.max(-1,(a*a+b*b-c*c)/(2*a*b))))
 return [start,project(start,a,1.23),project(start,b,1.23+angle)]
}
function mountMap(view){
 const row=examples[current],points=current===5&&customPoints?customPoints:pointsFor(row)
 const {best}=solve(row)
 if(typeof L==='undefined'){ $('map').textContent='Map unavailable. Check your connection and refresh.';return }
 const map=cityMap=L.map('map',{scrollWheelZoom:false,zoomSnap:.25,maxZoom:18,attributionControl:true})
 const bounds=L.latLngBounds(points)
 const fit=()=>map.fitBounds(bounds,{padding:[48,48],maxZoom:16,animate:false})
 if(view)map.setView(view[0],view[1]);else fit()
 $('fit').onclick=fit
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'})
 let loaded=0
 tiles.on('tileload',()=>{loaded++;$('notice').textContent=''}).on('tileerror',()=>{if(!loaded)$('notice').textContent='Street tiles unavailable. Straight-line comparison still works.'}).addTo(map)
 const lines=L.layerGroup().addTo(map)
 const labels=['Restaurant','Omar','Layan'],colors=['#123f37','#0067b3','#bf4a18']
 function paint(){
   lines.clearLayers()
   const together=preview==='recommended'?best.ok:preview==='combined'
   const seq=[0,1+best.first,2-best.first]
   const legs=together?[[0,seq[1]],[seq[1],seq[2]]]:[[0,1],[0,2]].sort((a,b)=>row[b[1]*3]-row[a[1]*3])
   legs.forEach(([from,to],i)=>{
     const path=[points[from],points[to]]
     const stroke=together?'#007a59':colors[to]
     const dashed=!together&&i===1
     L.polyline(path,{color:'white',weight:9,interactive:false,dashArray:dashed?'10 12':null}).addTo(lines)
     L.polyline(path,{color:stroke,weight:5,dashArray:dashed?'10 12':null}).bindTooltip(labels[from]+' → '+labels[to]+' · '+geoDistance(...path).toFixed(2)+' km').addTo(lines)
   })
   $('summary').textContent=(together?seq.map(i=>labels[i]).join(' → '):'Two direct trips')+' · '+(together?best.d:row[3]+row[6]).toFixed(2)+' km'
   document.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===preview)))
 }
 function relocate(index,latlng){
   const list=points.map(p=>p.slice())
   list[index]=[latlng.lat,latlng.lng]
   const ds=[[0,1],[0,2],[1,2]].map(([a,b])=>geoDistance(list[a],list[b]))
   if(ds.some(d=>d>100||d<.01)){
     render([map.getCenter(),map.getZoom()])
     $('notice').textContent='Keep pins at least 10 m apart and within 100 km.'
     return
   }
   const updated=row.slice()
   updated[0]='My scenario'
   ;[3,6,7].forEach((k,i)=>updated[k]=ds[i])
   customPoints=list;examples[5]=updated;current=5;preview='recommended';movePin=-1
   remember()
   render([map.getCenter(),map.getZoom()])
 }
 points.forEach((p,i)=>{
   const marker=L.marker(p,{title:labels[i],alt:labels[i],draggable:true,autoPan:true,icon:L.divIcon({className:'pin',iconSize:[34,34],iconAnchor:[17,17],html:'<div style="background:'+colors[i]+'">'+labels[i][0]+'</div>'})}).addTo(map)
   marker.bindTooltip(labels[i],{permanent:true,direction:i===1?'bottom':'top',offset:[0,i===1?18:-18],opacity:1})
   marker.on('dragend',()=>relocate(i,marker.getLatLng()))
 })
 map.on('click',e=>{if(movePin>=0)relocate(movePin,e.latlng)})
 $('place').value=movePin
 $('place').onchange=e=>{movePin=Number(e.target.value);$('map').classList.toggle('placing',movePin>=0);$('notice').textContent=movePin>=0?'Tap the map to move '+labels[movePin]+'.':''}
 document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{preview=btn.dataset.mode;paint()})
 paint()
}
function remember(){
 try{sessionStorage.setItem('jerusalem-pair',JSON.stringify({data:examples[5],points:customPoints}))}catch{}
}
try{
 const {data,points}=JSON.parse(sessionStorage.getItem('jerusalem-pair'))
 if(data?.length===8&&data.slice(1).every(Number.isFinite)){examples[5]=['My scenario',...data.slice(1)];customPoints=points}
}catch{}
$('story').onclick=()=>render();$('report').onclick=report;render()

