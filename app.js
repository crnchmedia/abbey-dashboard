
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const ic=k=>`<svg class="ic" aria-hidden="true"><use href="#ic-${k}"/></svg>`,CI=['doc','id','scroll','lock','zap','flame','leaf','badge','bell','map','insp','inv','drop','umb','cover','phone'];
// name, category, guidance, needs an expiry date
const CH=[['Signed tenancy agreement','Tenancy','Upon new tenancy'],['Right to Rent checks (all adult occupiers)','Letting','Before occupation; repeat if applicable'],['Required tenancy written information','Letting','Before new tenancy'],['Deposit protection + prescribed information','Deposit','Within 30 days of receipt'],['Electrical installation condition report (EICR)','Safety','Generally 5 years, or sooner if report says',1],['Gas safety record (if gas)','Safety','Every 12 months',1],['Energy Performance Certificate (EPC)','Safety','Usually 10 years; check rating',1],['Selective / HMO / additional licence','Licensing','Check council scheme and licence expiry',1],['Smoke & carbon monoxide alarms check','Fire','Test at tenancy start and review'],['Fire escape plan / block requirements','Fire','Review if building/layout changes'],['Health & safety property inspection','Inspection','Regular internal schedule'],['Inventory & condition report','Tenancy','At move-in and move-out'],['Legionella risk assessment','Safety','Review when circumstances change'],['Landlord insurance / lease permission','Insurance','At each policy renewal',1],['British Gas HomeCare cover','Maintenance','Check renewal and exclusions',1],['Repair contacts and emergency access','Maintenance','Review at least annually']];
const TK=[['Before advertising','Check selective/additional/HMO licence requirements'],['Before advertising','Confirm EPC rating and property fit for habitation'],['Before advertising','Confirm landlord insurance, mortgage/lease permission'],['Before letting',"Check all adult occupants' Right to Rent"],['Before letting','Arrange EICR and gas certificate (where relevant)'],['Before letting','Test smoke/CO alarms and check escape arrangements'],['Before letting','Complete property condition / safety and Legionella assessment'],['Before signing','Prepare current legally compliant tenancy terms / written information'],['Move-in','Record inventory with dated photos and meter readings'],['Move-in','Provide required certificates and contact/emergency details'],['Deposit','Protect deposit and serve required prescribed information within deadline'],['Monthly','Check bank for rent receipt and chase missing payments promptly'],['Monthly','Update repairs log and keep receipts'],['Quarterly','Review expiry dates, outstanding risks and property condition'],['Move-out','Complete checkout, reconcile rent and manage deposit appropriately']];
const F={
flats:[['name','Property name'],['address','Full address'],['tenant','Tenant name(s)'],['contact','Tenant contact'],['rent','Monthly rent £','number'],['dueDay','Rent due day (1-28)','number'],['deposit','Deposit £','number'],['start','Tenancy start','date'],['occupancy','Occupancy',['Unknown','Occupied','Vacant','Under refurbishment']],['method','Payment method'],['homecare','HomeCare policy / phone'],['contractor','Preferred contractor'],['notes','Notes','area']],
checks:[['status','Verification',['Not checked','Valid','Missing','Action needed','Not applicable']],['expiry','Expiry / next check','date'],['location','File link / location'],['owner','Owner / contractor'],['notes','Notes','area']],
rent:[['received','Received £','number'],['paid','Date paid','date'],['notes','Follow-up / notes','area']],
repairs:[['flat','Property',[]],['problem','Problem','area'],['priority','Priority',['Normal','Emergency','Urgent','Low']],['status','Status',['Open','Booked','Waiting parts','Completed','Cancelled']],['reported','Reported date','date'],['by','Reported by'],['contractor','Assigned contractor'],['ref','Contact / policy ref'],['appt','Appointment date','date'],['est','Estimated £','number'],['actual','Actual £','number'],['completed','Completed date','date'],['notes','Notes','area']],
tasks:[['status','Status',['Not started','In progress','Done','N/A']],['notes','Evidence / notes','area']]};
const D={flats:{},checks:{},rent:{},repairs:{},tasks:{}},got=new Set;let db=null,cur=null,pend=null;
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),add=(s,n)=>{const[a,b,c]=s.split('-').map(Number);return iso(new Date(a,b-1,c+n))};
const today=()=>iso(new Date),nice=s=>{if(!s)return'';const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c||1).toLocaleDateString('en-GB',c?{day:'numeric',month:'short',year:'numeric'}:{month:'short',year:'numeric'})};
const gbp=n=>'£'+Number(n||0).toLocaleString('en-GB',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}),num=v=>v!==''&&v!=null&&!isNaN(v),pl=(n,w)=>n+' '+w+(n===1?'':'s');
const flats=()=>Object.entries(D.flats).map(([id,f])=>({id,...f})).sort((a,b)=>(a.order||0)-(b.order||0));
const reps=()=>Object.entries(D.repairs).map(([id,r])=>({id,...r})),isOpen=r=>!['Completed','Cancelled'].includes(r.status);
function chk(f,i){const c=D.checks[f+'_'+i]||{},s=c.status||'Not checked',e=c.expiry,t=today();
 if(s==='Not applicable')return['N/A','off',0];if(s==='Not checked')return[s,'off',1];if(s!=='Valid')return[s,'red',4,e];
 if(e&&e<t)return['Expired','red',4,e];if(e&&e<=add(t,30))return['Due soon','amb',3,e];if(!e&&CH[i][3])return['Valid, no date','amb',2];return['Valid','ok',0,e]}
function months(){const o=[],n=new Date;let y=2026,m=11;const end=Math.max(2027*12+10,n.getFullYear()*12+n.getMonth()+3);while(y*12+m<=end){o.push(y+'-'+p2(m));if(++m>12){m=1;y++}}return o}
function rnt(f,m){const r=D.rent[f.id+'_'+m]||{},exp=num(r.expected)?+r.expected:f.rent;if(!num(exp)||!num(f.dueDay))return{s:'Set up',c:'off',k:1};
 const due=m+'-'+p2(f.dueDay);if(f.start&&due<f.start&&!num(r.received))return{s:'Before tenancy',c:'off',due};
 const got=+r.received||0,bal=Math.max(0,exp-got),t=today();
 if(!bal)return{s:'Paid',c:'ok',due,exp,bal,got};
 if(t>due&&!num(r.received))return{s:'Not confirmed',c:'amb',due,exp,unc:1};
 if(t>due)return{s:got?'Part paid, late':'Overdue',c:'red',late:1,due,exp,bal,got};
 return{s:got?'Part paid':'Awaiting',c:got?'amb':'off',due,exp,bal,got}}
const cell=(k,id,a,s)=>`<td><button class="${a[1]}" data-k="${k}" data-id="${esc(id)}" aria-label="${esc(s+': '+a[0])}">${ic(a[1])}${esc(a[0])}${a[2]?`<small>${esc(a[2])}</small>`:''}</button></td>`;
const grid=(el,fs,rows)=>{el.style.minWidth=fs.length>3?(150+fs.length*96)+'px':'';el.innerHTML='<thead><tr><th></th>'+fs.map(f=>`<th scope="col">${esc(f.name)}</th>`).join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody>'};
function render(){
 const fs=flats(),t=today(),todo=[];$('day').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 let need=0,out=0,late=0,unc=0;const ms=months();
 $('prog').innerHTML=fs.map(f=>{let bad=0,un=0;CH.forEach((c,i)=>{const s=chk(f.id,i);if(s[2])bad++;if(s[2]===1)un++;if(s[2]>1)todo.push([s[2],s[1],s[0],f.name+': '+c[0]+(s[3]?', '+nice(s[3]):''),'checks',f.id+'_'+i])});need+=bad;
  if(un)todo.push([1,'off','Not checked',f.name+': '+pl(un,'compliance check')+' to verify','go','compliance']);
  const empty=/Vacant|Under/.test(f.occupancy),miss=[['address','address'],...(empty?[]:[['tenant','tenant'],['rent','rent'],['dueDay','due day']])].filter(x=>!num(f[x[0]])&&!f[x[0]]).map(x=>x[1]);
  if(miss.length)todo.push([1.5,'amb','Set up',f.name+': add '+miss.join(', '),'flats',f.id]);
  const cf=[];ms.forEach(m=>{const r=rnt(f,m);if(r.unc){unc++;cf.push(m)}if(r.due&&r.due<=t)out+=r.bal||0;if(r.late){late++;todo.push([5,'red',r.s,f.name+': '+gbp(r.bal)+' rent due '+nice(r.due),'rent',f.id+'_'+m])}});
  if(cf.length)todo.push([3.5,'amb','Confirm rent',f.name+': did rent come in for '+cf.map(nice).join(', ')+'?','rent',f.id+'_'+cf[0]]);
  const ok=CH.length-bad;return`<div class="pr"><span>${esc(f.name)}</span><i><b style="width:${ok/CH.length*100}%"></b></i><span>${ok} of ${CH.length}</span></div>`}).join('');
 const total=fs.length*CH.length;$('n').textContent=need;$('nt').textContent=!fs.length?'No properties yet. Add one below.':need?`of ${total} compliance checks still need you`:`checks outstanding. All ${total} are in order.`;
 const nm=id=>D.flats[id]?.name||'Removed property',rs=reps(),op=rs.filter(isOpen);
 op.forEach(r=>{const u=/Emergency|Urgent/.test(r.priority),past=r.appt&&r.appt<t;if(u||past||r.status==='Open')todo.push([r.priority==='Emergency'?6:u?4.5:2.5,u?'red':'amb',u?r.priority:past?'Visit passed':'Repair',nm(r.flat)+': '+r.problem,'repairs',r.id])});
 const kp=[[gbp(out),'Outstanding rent','pound'],[late,'Rent payments overdue'+(unc?', '+unc+' not confirmed':''),'late'],[op.length,'Open repairs','repairs'],[fs.filter(f=>f.occupancy==='Occupied').length+' of '+fs.length,'Properties occupied','door']];
 $('kp').innerHTML=kp.map(k=>`<div>${ic(k[2])}<strong>${k[0]}</strong><span>${k[1]}</span></div>`).join('');
 $('list').innerHTML=todo.sort((a,b)=>b[0]-a[0]).map(x=>`<button class="li" data-k="${x[4]}" data-id="${esc(x[5])}"><span class="tag ${x[1]}">${ic(x[1])}${esc(x[2])}</span><span>${esc(x[3])}</span></button>`).join('')||'<p class="empty">Nothing needs you right now.</p>';
 $('fl').innerHTML=fs.map(f=>`<article><div class="fh"><h3>${esc(f.name)}</h3><span class="tag ${f.occupancy==='Occupied'?'ok':'off'}">${esc(f.occupancy||'Unknown')}</span></div><dl>${[['Address',f.address],['Tenant',f.tenant],['Contact',f.contact],['Rent',num(f.rent)?gbp(f.rent)+' a month'+(num(f.dueDay)?', due day '+f.dueDay:''):''],['Deposit',num(f.deposit)?gbp(f.deposit):''],['Started',nice(f.start)],['Pays by',f.method],['HomeCare',f.homecare],['Contractor',f.contractor],['Notes',f.notes]].map(r=>`<dt>${ic({Address:'pin',Tenant:'user',Contact:'mail',Rent:'rent',Deposit:'lock',Started:'cal','Pays by':'card',HomeCare:'cover',Contractor:'hat',Notes:'note'}[r[0]])}${r[0]}</dt><dd${r[1]?'':' class="nil"'}>${r[1]?esc(r[1]):'Not added'}</dd>`).join('')}</dl><button class="btn" data-k="flats" data-id="${esc(f.id)}" aria-label="Edit details for ${esc(f.name)}">${ic('pen')}Edit details</button></article>`).join('');
 grid($('cg'),fs,CH.map((c,i)=>`<tr><th scope="row"><div class="rh">${ic(CI[i])}<div>${esc(c[0])}<small>${esc(c[2])}</small></div></div></th>${fs.map(f=>{const s=chk(f.id,i);return cell('checks',f.id+'_'+i,[s[0],s[1],nice(s[3])],f.name+' '+c[0])}).join('')}</tr>`));
 grid($('rg'),fs,ms.map(m=>`<tr${m===t.slice(0,7)?' class="now"':''}><th scope="row">${nice(m)}${m===t.slice(0,7)?'<small>This month</small>':''}</th>${fs.map(f=>{const r=rnt(f,m);return cell('rent',f.id+'_'+m,[r.s,r.c,r.s==='Paid'?gbp(r.got):r.bal||r.unc?gbp(r.unc?r.exp:r.bal)+' due '+nice(r.due).replace(/ \d{4}$/,''):''],f.name+' '+nice(m))}).join('')}</tr>`));
 grid($('mg'),fs,TK.map((c,i)=>`<tr><th scope="row">${esc(c[1])}<small>${c[0]}</small></th>${fs.map(f=>{const x=D.tasks[f.id+'_'+i]||{},s=x.status||'Not started';return cell('tasks',f.id+'_'+i,[s,s==='Done'?'ok':s==='In progress'?'amb':'off',x.notes?'Has notes':''],f.name+' '+c[1])}).join('')}</tr>`));
 const spent=rs.reduce((a,r)=>a+(+r.actual||0),0),est=op.reduce((a,r)=>a+(+r.est||0),0);$('rs').textContent=rs.length?`${op.length} open, ${gbp(est)} estimated on open jobs, ${gbp(spent)} spent so far.`:'Faults, contractor visits and costs.';
 $('rl').innerHTML=rs.sort((a,b)=>isOpen(b)-isOpen(a)||(b.reported||'').localeCompare(a.reported||'')).map(r=>`<button class="rp" data-k="repairs" data-id="${esc(r.id)}"><b>${esc(nm(r.flat))}</b><span>${esc(r.problem)}<small>${esc([r.priority,r.contractor,r.appt&&'visit '+nice(r.appt),num(r.actual)?gbp(r.actual):num(r.est)?'est. '+gbp(r.est):''].filter(Boolean).join(', '))}</small></span><span class="tag ${isOpen(r)?/Emergency|Urgent/.test(r.priority)?'red':'amb':'ok'}">${esc(r.status)}</span></button>`).join('')||'<p class="empty">No repairs logged yet.</p>';drawMap(fs)}
let map=null,pins=null,seen='';
const pc=s=>(/([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b(?!.*[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b)/i.exec(s||'')||[]).slice(1).join(' ').toUpperCase();
async function place(v,old){const c=pc(v.address);if(!c)return;if(old&&old.pc===c&&num(old.lat)){Object.assign(v,{pc:c,lat:old.lat,lng:old.lng});return}
 try{const r=await(await fetch('https://api.postcodes.io/postcodes/'+encodeURIComponent(c),{signal:AbortSignal.timeout(6000)})).json();if(num(r.result?.latitude))Object.assign(v,{pc:c,lat:r.result.latitude,lng:r.result.longitude})}catch{}}
function untangle(){const b=[];[...document.querySelectorAll('.pin')].forEach(p=>{const hit=()=>{const r=p.firstChild.getBoundingClientRect();return b.some(q=>r.left<q.right+2&&r.right>q.left-2&&r.top<q.bottom+2&&r.bottom>q.top-2)};p.classList.remove('dn');if(hit()){p.classList.add('dn');if(hit())p.classList.remove('dn')}b.push(p.firstChild.getBoundingClientRect())})}
function drawMap(fs){
 const on=fs.filter(f=>num(f.lat)&&num(f.lng)),off=fs.filter(f=>!on.includes(f));
 $('ms').textContent=(on.length?'Pins are placed by postcode, so they can be a few doors out.':'')+(off.length?' Not on the map: '+off.map(f=>f.name).join(', ')+'. Add the full address with its postcode, then save.':'');
 $('mapbox').hidden=!on.length;if(!on.length||!window.L)return;
 const key=JSON.stringify(on.map(f=>[f.id,f.name,f.address,f.tenant,f.lat,f.lng]));if(key===seen)return;seen=key;
 if(!map){map=L.map('mapbox',{scrollWheelZoom:false,dragging:!matchMedia('(pointer:coarse)').matches});map.attributionControl.setPrefix(false);map.zoomControl.setPosition('bottomleft');
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,referrerPolicy:'origin',attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);pins=L.layerGroup().addTo(map);map.on('zoomend resize',()=>setTimeout(untangle,60));
  new ResizeObserver(()=>map.invalidateSize()).observe($('mapbox'))}
 pins.clearLayers();on.forEach(f=>L.marker([f.lat,f.lng],{title:f.name,alt:f.name,icon:L.divIcon({className:'pin',iconSize:[0,0],html:'<span>'+esc(f.name)+'</span>'})}).bindPopup(`<div class="pop"><b>${esc(f.name)}</b>${esc(f.address)}${f.tenant?'<br>'+esc(f.tenant):''}<div><button class="btn" data-k="flats" data-id="${esc(f.id)}">Details</button><a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(f.pc||f.lat+','+f.lng)}">Directions</a></div></div>`,{offset:[0,-34],minWidth:210}).addTo(pins));
 map.fitBounds(L.latLngBounds(on.map(f=>[f.lat,f.lng])),{padding:[60,60],maxZoom:16,animate:false});setTimeout(untangle,60)}
function open(k,id,vals){
 if(!db)return;
 const cut=id?id.lastIndexOf('_'):-1,fid=id?.slice(0,cut),sfx=id?.slice(cut+1),fl=D.flats[fid];let title,sub='';
 if(k==='rent'){const r=rnt({id:fid,...fl},sfx);if(r.k){k='flats';id=fid;sub='Add the monthly rent and due day first, then the rent grid switches on.'}else{title=fl.name+' rent, '+nice(sfx);sub=r.exp!=null?`${gbp(r.exp)} expected on ${nice(r.due)}`:`${gbp(fl.rent)} a month, before the tenancy start`}}
 if(k==='flats')title=id?D.flats[id].name:'Add a property';if(k==='checks'){title=fl.name+': '+CH[sfx][0];sub=CH[sfx][2]}if(k==='tasks'){title=fl.name+': '+TK[sfx][1];sub=TK[sfx][0]}if(k==='repairs')title=id?'Update repair':'Log a repair';
 cur={k,id};const d=vals||D[k][id]||(k==='repairs'?{reported:today()}:{});$('dt').innerHTML=ic(k==='checks'?CI[sfx]:{flats:'flats',rent:'rent',repairs:'repairs',tasks:'movein'}[k])+`<span>${esc(title)}</span>`;$('ds').textContent=sub;$('err').textContent='';
 $('ff').innerHTML=F[k].map(([n,l,t])=>{const v=esc(d[n]);let c;if(Array.isArray(t)){const o=n==='flat'?flats().map(f=>[f.id,f.name]):t.map(x=>[x,x]);c=`<select id="i-${n}">${o.map(x=>`<option value="${esc(x[0])}"${x[0]===d[n]?' selected':''}>${esc(x[1])}</option>`).join('')}</select>`}
  else c=t==='area'?`<textarea id="i-${n}">${v}</textarea>`:`<input id="i-${n}" type="${t||'text'}" value="${v}"${t==='number'?` inputmode="decimal" step="${n==='dueDay'?1:'0.01'}" min="${n==='dueDay'?1:0}"${n==='dueDay'?' max="28"':''}`:''}${n==='name'?' required':''}>`;return`<label>${l}${c}</label>`}).join('');
 if($('i-problem'))$('i-problem').required=true;$('full').hidden=$('none').hidden=k!=='rent';$('del').hidden=!(id&&(k==='flats'||k==='repairs'));$('del').textContent='Delete';if(AH.role!=='editor'){$('ff').querySelectorAll('input,select,textarea').forEach(e=>e.disabled=true);['save','full','none','del'].forEach(i=>$(i).hidden=true);$('cancel').textContent='Close'}if(!$('dlg').open)$('dlg').showModal()}
const read=()=>Object.fromEntries(F[cur.k].map(([n,,t])=>{const v=$('i-'+n).value.trim();return[n,t==='number'&&v!==''?+v:v]}));
const close=()=>{const c=cur;cur=null;$('dlg').close();if(c)[...document.querySelectorAll('[data-k]')].find(b=>b.dataset.k===c.k&&b.dataset.id===c.id)?.focus({preventScroll:true})};
async function run(fn){$('save').disabled=true;$('err').textContent='';try{await fn();close()}catch(e){$('err').textContent="That didn't save. Check your connection and try again."}$('save').disabled=false}
async function save(){const{k}=cur;let{id}=cur;const v=read();
 if(k==='flats'){v.order=id?D.flats[id].order||0:Math.max(0,...flats().map(f=>f.order||0))+1;await place(v,id&&D.flats[id]);id=id||'f'+Date.now().toString(36)}
 if(k==='repairs')id=id||'r'+Date.now().toString(36);
 if(k==='rent'){const f=id.slice(0,id.lastIndexOf('_')),o=D.rent[id]?.expected;v.expected=v.received===''?'':num(o)?o:D.flats[f].rent}
 await db.doc(k+'/'+id).set(v);cur.id=id}
$('f').onsubmit=e=>{e.preventDefault();run(save)};$('cancel').onclick=close;$('dlg').addEventListener('cancel',()=>{cur=null});
$('full').onclick=()=>{const c=cur.id.lastIndexOf('_'),f=D.flats[cur.id.slice(0,c)],o=D.rent[cur.id]?.expected;$('i-received').value=num(o)?o:f.rent;if(!$('i-paid').value)$('i-paid').value=today();run(save)};
$('none').onclick=()=>{$('i-received').value=0;$('i-paid').value='';run(save)};
$('del').onclick=()=>{if($('del').textContent==='Delete'){$('del').textContent='Tap again to delete';return}run(()=>db.doc(cur.k+'/'+cur.id).delete())};
$('addflat').onclick=()=>open('flats');$('addrep').onclick=()=>open('repairs');
document.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;if(b.dataset.k==='go')$(b.dataset.id).scrollIntoView();else open(b.dataset.k,b.dataset.id)});
const fail=m=>{$('n').textContent='–';$('nt').textContent=$('sm').textContent=m};
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-30% 0px -65%'});document.querySelectorAll('section[id]').forEach(s=>spy.observe(s));
async function start(st){pend=st?.k?st:null;const tm=setTimeout(()=>{if(got.size<5)fail('Still loading. Check your connection, then reload.')},10000);
 db=window.AH.db||null;if(!db){clearTimeout(tm);fail('Please log in.');return}
 for(const k in D)db.collection(k).onSnapshot(s=>{D[k]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));got.add(k);if(got.size===5){clearTimeout(tm);render();$('splash').hidden=true;if(pend){const x=pend;pend=null;if(!x.id||D[x.k][x.id]||x.k!=='flats'&&x.k!=='repairs')open(x.k,x.id,x.v)}}},()=>{clearTimeout(tm);fail("Couldn't load your properties. Reopen the page to try again.")})}
window.AH.start=()=>start();
}
