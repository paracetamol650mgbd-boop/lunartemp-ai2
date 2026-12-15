const $=id=>document.getElementById(id);const today=new Date();$('date').value=today.toISOString().slice(0,10);
let observations=JSON.parse(localStorage.getItem('lunartemp-observations')||'[]');let last=null;
function model(lat,hour){const rad=Math.abs(lat)*Math.PI/180;const polar=Math.max(0,(Math.abs(lat)-70)/20);const dayMax= Math.max(35,Math.min(125,115-42*Math.sin(rad)-35*polar));const nightMin=Math.max(-235,Math.min(-65,-175+85*Math.sin(rad)+75*polar));const sun=Math.cos((hour-14)*Math.PI/12);const frac=(sun+1)/2;const temp=nightMin+(dayMax-nightMin)*Math.pow(frac,0.72);return {temp,dayMax,nightMin};}
function draw(lat,selected){const c=$('chart'),ctx=c.getContext('2d'),w=c.clientWidth||700,h=180,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);ctx.strokeStyle='#293a51';ctx.lineWidth=1;for(let i=0;i<4;i++){let y=15+i*(h-35)/3;ctx.beginPath();ctx.moveTo(36,y);ctx.lineTo(w-8,y);ctx.stroke()}const vals=Array.from({length:97},(_,i)=>model(lat,i/4).temp),min=Math.min(...vals)-10,max=Math.max(...vals)+10;const x=i=>36+i/96*(w-48),y=v=>15+(max-v)/(max-min)*(h-35);ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle='#69e1e7';ctx.lineWidth=2.5;ctx.stroke();const sx=selected/24*96;ctx.beginPath();ctx.moveTo(x(sx),12);ctx.lineTo(x(sx),h-18);ctx.strokeStyle='#f3bd72';ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#8b9bb2';ctx.font='10px monospace';ctx.fillText('°C',5,13);[0,6,12,18,24].forEach(v=>ctx.fillText(v+'h',x(v*4)-7,h-3));}
function predict(){const lat=Number($('lat').value),lon=Number($('lon').value),hour=Number($('hour').value);if(!Number.isFinite(lat)||lat< -90||lat>90||!Number.isFinite(lon)||lon< -180||lon>180||!Number.isFinite(hour)||hour<0||hour>24){alert('Enter latitude −90 to 90, longitude −180 to 180, and solar time 0 to 24.');return}const m=model(lat,hour);last={lat,lon,hour,date:$('date').value,...m};$('temp').textContent=m.temp.toFixed(1);$('kelvin').textContent=(m.temp+273.15).toFixed(1)+' K';$('condition').textContent=m.temp>0?'Illuminated / relatively warm surface':'Cold lunar surface conditions';$('rangeText').textContent=m.nightMin.toFixed(0)+'°C to '+m.dayMax.toFixed(0)+'°C';$('barMarker').style.left=Math.max(0,Math.min(100,(m.temp+250)/390*100))+'%';$('outLat').textContent=lat.toFixed(2)+'°';$('outLon').textContent=lon.toFixed(2)+'°';$('outHour').textContent=hour.toFixed(1)+' h';draw(lat,hour)}
document.querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>{$('lat').value=b.dataset.lat;$('lon').value=b.dataset.lon;predict()}));$('predict').addEventListener('click',predict);window.addEventListener('resize',()=>{if(last)draw(last.lat,last.hour)});
function render(){ $('count').textContent=observations.length+' rows';$('rows').innerHTML=observations.length?observations.slice(-30).reverse().map(o=>'<tr><td>'+Number(o.lat).toFixed(2)+'</td><td>'+Number(o.lon).toFixed(2)+'</td><td>'+Number(o.temp_c).toFixed(2)+'</td><td>'+String(o.source||o.date||'Imported').replace(/[<>]/g,'')+'</td></tr>').join(''):'<tr><td colspan="4" class="empty">No observations imported yet.</td></tr>';localStorage.setItem('lunartemp-observations',JSON.stringify(observations))}
$('csvFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;const lines=(await f.text()).trim().split(/\r?\n/);if(lines.length<2){alert('CSV needs a header and at least one row.');return}const headers=lines.shift().split(',').map(s=>s.trim().toLowerCase());const idx=k=>headers.indexOf(k);const latI=idx('lat'),lonI=idx('lon'),tempI=idx('temp_c');if([latI,lonI,tempI].some(i=>i<0)){alert('Required CSV headers: lat, lon, temp_c. Optional: date, source.');return}let added=0;for(const line of lines){const c=line.split(',');const lat=Number(c[latI]),lon=Number(c[lonI]),temp=Number(c[tempI]);if(Number.isFinite(lat)&&lat>=-90&&lat<=90&&Number.isFinite(lon)&&lon>=-180&&lon<=180&&Number.isFinite(temp)){observations.push({lat,lon,temp_c:temp,date:c[idx('date')]||'',source:c[idx('source')]||f.name});added++}}render();alert('Imported '+added+' valid observation rows.');e.target.value=''});
$('export').addEventListener('click',()=>{const csv='lat,lon,temp_c,date,source\n'+observations.map(o=>[o.lat,o.lon,o.temp_c,o.date||'',o.source||''].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='lunartemp-observations.csv';a.click();URL.revokeObjectURL(a.href)});$('clear').addEventListener('click',()=>{if(confirm('Delete all locally stored observations?')){observations=[];render()}});render();predict();

// NASA Image and Video Library: live, paginated lunar media search.
(()=>{
 const api='https://images-api.nasa.gov/search';
 const $id=id=>document.getElementById(id);
 const grid=$id('imageGrid'); if(!grid)return;
 let page=1,total=0,query='moon',busy=false;
 const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function setStatus(s){$id('imageStatus').textContent=s}
 function render(items){
   grid.replaceChildren();
   for(const item of items){
     const d=(item.data&&item.data[0])||{};
     const preview=(item.links||[]).find(x=>x.rel==='preview')?.href||(item.links||[])[0]?.href;
     if(!preview)continue;
     const title=d.title||'Untitled NASA image';
     const id=d.nasa_id||'';
     const date=(d.date_created||'').slice(0,10);
     const center=d.center||'NASA';
     const desc=d.description||d.description_508||'No description supplied in this record.';
     const card=document.createElement('article');card.className='nasa-image-card';
     const img=document.createElement('img');img.src=preview;img.alt=title;img.loading='lazy';img.decoding='async';
     img.onerror=()=>{img.style.display='none'};
     const info=document.createElement('div');info.className='nasa-image-info';
     const h=document.createElement('h3');h.textContent=title;
     const meta=document.createElement('div');meta.className='nasa-image-meta';meta.textContent=[center,date,id].filter(Boolean).join(' · ');
     const p=document.createElement('p');p.className='nasa-image-desc';p.textContent=desc;
     const actions=document.createElement('div');actions.className='nasa-image-actions';
     const detail=document.createElement('a');detail.href='https://images.nasa.gov/details/'+encodeURIComponent(id);detail.target='_blank';detail.rel='noopener noreferrer';detail.textContent='NASA DETAILS ↗';
     const original=document.createElement('a');original.href=item.href||detail.href;original.target='_blank';original.rel='noopener noreferrer';original.textContent='ASSET FILES ↗';
     actions.append(detail,original);info.append(h,meta,p,actions);card.append(img,info);grid.append(card);
   }
   $id('imageShown').textContent=String(grid.children.length);
 }
 async function load(){
   if(busy)return;busy=true;setStatus('Querying NASA archive…');$id('imageSearch').disabled=true;
   try{
     const url=new URL(api);url.searchParams.set('q',query);url.searchParams.set('media_type','image');url.searchParams.set('page',String(page));url.searchParams.set('page_size','100');
     const res=await fetch(url.toString());if(!res.ok)throw new Error('NASA archive returned HTTP '+res.status);
     const data=await res.json();const c=data.collection||{};const items=c.items||[];
     total=Number(c.metadata?.total_hits||0);$id('imageTotal').textContent=total.toLocaleString();
     render(items);$id('imagePage').textContent='PAGE '+page;
     $id('imagePrev').disabled=page<=1;$id('imageNext').disabled=items.length===0||page*100>=total;
     setStatus(total?('Showing page '+page+' of live NASA results for “'+query+'”. '+total.toLocaleString()+' matching image records reported by the archive.'):'No image records found. Try a broader search.');
   }catch(e){setStatus('Could not reach the NASA image archive right now. Please retry. ('+e.message+')');grid.replaceChildren();$id('imageTotal').textContent='—';$id('imageShown').textContent='0'}
   finally{busy=false;$id('imageSearch').disabled=false}
 }
 function search(q){query=q.trim()||'moon';page=1;$id('imageQuery').value=query;document.querySelectorAll('.image-topics .chip').forEach(b=>b.classList.toggle('active',b.dataset.query===query));load()}
 $id('imageSearch').addEventListener('click',()=>search($id('imageQuery').value));
 $id('imageQuery').addEventListener('keydown',e=>{if(e.key==='Enter')search($id('imageQuery').value)});
 document.querySelectorAll('.image-topics .chip').forEach(b=>b.addEventListener('click',()=>search(b.dataset.query)));
 $id('imagePrev').addEventListener('click',()=>{if(page>1){page--;load()}});
 $id('imageNext').addEventListener('click',()=>{if(page*100<total){page++;load()}});
 load();
})();
