const $=s=>document.querySelector(s);
const API='https://api.reclaim.city/transit/v1';
const SYSTEM='rjrtc';
const today=new Date();
$('#date').value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
$('#swap').addEventListener('click',()=>{const a=$('#from').value;$('#from').value=$('#to').value;$('#to').value=a});
document.querySelectorAll('.quick-routes button').forEach(b=>b.addEventListener('click',()=>{$('#from').value=b.dataset.from;$('#to').value=b.dataset.to;searchRoute()}));
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function pretty(k){return String(k).replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}
function localTime(){return new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'}).format(new Date())}
async function api(path){
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),16000);
 try{const res=await fetch(API+path,{headers:{Accept:'application/json'},signal:controller.signal,cache:'no-store'});const data=await res.json();if(!res.ok)throw new Error(data.error||('HTTP '+res.status));return data}
 finally{clearTimeout(timer)}
}
function rowsFrom(value,prefix='',out=[],depth=0){
 if(out.length>32||depth>5||value==null)return out;
 if(Array.isArray(value)){value.slice(0,8).forEach((v,i)=>rowsFrom(v,prefix?prefix+' '+(i+1):'Item '+(i+1),out,depth+1));return out}
 if(typeof value==='object'){for(const [k,v] of Object.entries(value)){if(['url','map_url','link','geometry','shape','polyline'].includes(k))continue;rowsFrom(v,prefix?prefix+' · '+pretty(k):pretty(k),out,depth+1)}return out}
 if(typeof value==='string'||typeof value==='number'||typeof value==='boolean')out.push([prefix||'Value',String(value)]);
 return out;
}
function renderPayload(data,kind){
 if(data?.error)throw new Error(data.error);
 const rows=rowsFrom(data);
 const unique=rows.slice(0,28);
 const headline=kind==='route'?'PUBLIC ROUTE-PLANNER RESPONSE':'PUBLIC VEHICLE-FEED RESPONSE';
 const content=unique.length?'<div class="api-grid">'+unique.map(([k,v])=>'<div class="api-cell"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>':'<p>No matching records were returned by the source for this query.</p>';
 return '<div class="result-head"><div><span class="card-kicker">'+headline+'</span><h3>'+ (kind==='route'?'Journey information':'Vehicle information')+'</h3><p>Source response received at '+esc(localTime())+' IST</p></div><span class="tag">THIRD-PARTY · PUBLIC</span></div>'+content+'<p class="source-caveat">Data provider: <a href="https://api.reclaim.city/docs/" target="_blank" rel="noopener">reclaim.city public transit API</a>. RSRTC data is reconstructed from public tracker information; this portal is independent and not RSRTC-certified.</p><details class="raw-data"><summary>Inspect original source response</summary><pre>'+esc(JSON.stringify(data,null,2))+'</pre></details><div class="result-meta"><span>Network: <b>RSRTC / rjrtc</b></span><span>Data class: <b>Unofficial, tracker-derived</b></span><span>Source time: <b>See response fields</b></span></div>';
}
async function searchRoute(){
 const from=$('#from').value.trim(),to=$('#to').value.trim(),date=$('#date').value;
 if(!from||!to){$('#results').innerHTML='<div class="status-card warn"><b>Enter both cities</b><p>Please select an origin and destination.</p></div>';return}
 if(from.toLowerCase()===to.toLowerCase()){$('#results').innerHTML='<div class="status-card warn"><b>Choose two different cities</b><p>Origin and destination cannot be the same.</p></div>';return}
 $('#results').innerHTML='<div class="status-card"><div class="status-dot"></div><div><b>Searching public RSRTC-derived route data…</b><p>Resolving '+esc(from)+' → '+esc(to)+' using the read-only transit planner.</p></div></div>';
 try{
  const time=localTime();
  const qs=new URLSearchParams({system:SYSTEM,from,to,time});
  const data=await api('/plan?'+qs.toString());
  $('#results').innerHTML=renderPayload(data,'route')+'<p class="source-caveat">Important: the independent feed describes weekday timetable information and observed runs. It is not an RSRTC-certified departure guarantee. Confirm critical journeys with the depot.</p>';
 }catch(e){$('#results').innerHTML='<div class="status-card warn"><b>Public route data temporarily unavailable</b><p>'+esc(e.name==='AbortError'?'The source took too long to respond.':e.message)+'</p><small>Try again later. No schedule has been fabricated.</small></div>'}
}
$('#search').addEventListener('click',searchRoute);
let lastBus='';
async function trackBus(id,quiet=false){
 if(!id){$('#track-result').innerHTML='<div class="status-card warn"><b>Enter a bus or vehicle number</b><p>Then check its status without leaving this page.</p></div>';return}
 if(!quiet)$('#track-result').innerHTML='<div class="status-card"><div class="status-dot"></div><div><b>Checking public vehicle feed…</b><p>Looking up '+esc(id)+'</p></div></div>';
 try{
  const data=await api('/buses?'+new URLSearchParams({system:SYSTEM,bus:id}).toString());
  const body=renderPayload(data,'bus');
  $('#track-result').innerHTML=body+'<p class="source-caveat">GPS freshness depends on the source vehicle fix. Check the fix timestamp/age above; an old fix is not a live position.</p>';
 }catch(e){$('#track-result').innerHTML='<div class="status-card warn"><b>Vehicle feed temporarily unavailable</b><p>'+esc(e.name==='AbortError'?'The source timed out.':e.message)+'</p><small>Try again. Missing data is not treated as a stopped bus.</small></div>'}
}
$('#track-search').addEventListener('click',()=>{lastBus=$('#bus-id').value.trim();trackBus(lastBus)});
$('#bus-id').addEventListener('keydown',e=>{if(e.key==='Enter')$('#track-search').click()});
setInterval(()=>{if(lastBus&&document.visibilityState==='visible')trackBus(lastBus,true)},30000);
