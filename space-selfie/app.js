const $=id=>document.getElementById(id);
let selected=null,iss=null,map,homeMarker,issMarker,trackLayer,terminatorLayer,issTimer,weatherAbort;
const fmt=n=>Number(n).toFixed(3),rad=n=>n*Math.PI/180;
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setStatus(t){$('globalStatus').textContent=t;}
function initMap(){
 map=L.map('map',{zoomControl:true,scrollWheelZoom:false}).setView([20,0],2);
 const imagery=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri, Maxar, Earthstar Geographics'});
 const streets=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'});
 const topo=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'});
 imagery.addTo(map);L.control.layers({'Satellite imagery':imagery,'Street map':streets,'Topographic':topo},null,{position:'topright',collapsed:true}).addTo(map);
 map.on('baselayerchange',e=>$('layerName').textContent=e.name.toUpperCase());
 const homeIcon=L.divIcon({className:'',html:'<div class="home-pin"></div>',iconSize:[20,20],iconAnchor:[10,10]});
 const issIcon=L.divIcon({className:'',html:'<div class="iss-pin">✦</div>',iconSize:[26,26],iconAnchor:[13,13]});
 window.homeIcon=homeIcon;window.issIcon=issIcon;
 map.on('click',e=>setLocation(e.latlng.lat,e.latlng.lng,'Pinned map location'));
 fetchISS();
}
function setLocation(lat,lon,label){
 selected={lat,lon,label};if(homeMarker)map.removeLayer(homeMarker);
 homeMarker=L.marker([lat,lon],{icon:window.homeIcon}).addTo(map).bindPopup(safe(label));
 map.setView([lat,lon],Math.max(map.getZoom(),10));
 $('locationStatus').textContent=label+' · '+fmt(lat)+', '+fmt(lon);
 $('generateBtn').disabled=false;$('generateStatus').textContent='Coordinates locked. Your card is ready to compose.';
 $('previewLocation').textContent=label.split(',').slice(0,2).join(',');$('previewCoords').textContent='LAT '+fmt(lat)+'° / LON '+fmt(lon)+'°';
 $('weatherPlace').textContent=label.split(',')[0].toUpperCase();updateDistance();fetchWeather();updateSun();
}
async function searchPlace(){
 const q=$('placeInput').value.trim();if(!q)return;$('locationStatus').textContent='Searching…';
 try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q),{headers:{'Accept-Language':'en'}});if(!r.ok)throw Error('Place search is temporarily unavailable.');const d=await r.json();if(!d.length)throw Error('No match found. Try a nearby city or landmark.');setLocation(+d[0].lat,+d[0].lon,d[0].display_name.split(',').slice(0,3).join(','));}
 catch(e){$('locationStatus').textContent=e.message;}
}
function haversine(a,b,c,d){const R=6371,dl=rad(c-a),dn=rad(d-b),v=Math.sin(dl/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(v));}
async function fetchISS(){
 try{
  const r=await fetch('https://api.wheretheiss.at/v1/satellites/25544',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);
  iss=await r.json();
  $('issLat').textContent=fmt(iss.latitude)+'°';$('issLon').textContent=fmt(iss.longitude)+'°';
  $('issAlt').textContent=Math.round(iss.altitude)+' km';$('issVel').textContent=Math.round(iss.velocity)+' km/h';
  $('issUpdated').textContent=new Date((iss.timestamp||Date.now()/1000)*1000).toLocaleTimeString();
  if(issMarker)map.removeLayer(issMarker);issMarker=L.marker([iss.latitude,iss.longitude],{icon:window.issIcon}).addTo(map).bindPopup('ISS live reported position');
  $('issStatus').textContent='Telemetry received from Where The ISS At. Refreshes every 10 seconds.';
  setStatus('LIVE ORBIT FEED CONNECTED');updateDistance();drawOrbitPreview();
 }catch(e){$('issStatus').textContent='ISS feed unavailable. Other map features remain available.';setStatus('ORBIT FEED UNAVAILABLE');}
 clearTimeout(issTimer);issTimer=setTimeout(fetchISS,10000);
}
function updateDistance(){
 if(!selected||!iss)return;const d=haversine(selected.lat,selected.lon,iss.latitude,iss.longitude);
 $('distance').textContent=Math.round(d).toLocaleString()+' km';
 $('orbitSummary').textContent='ISS is '+Math.round(d).toLocaleString()+' km away along Earth’s surface';
}
function drawOrbitPreview(){
 if(!iss||!map)return;
 // Simplified illustrative ground-track model, not a precision ephemeris.
 const inc=rad(51.6),lat0=rad(iss.latitude),phase0=Math.asin(Math.max(-1,Math.min(1,Math.sin(lat0)/Math.sin(inc))));
 const period=92.7,dir=1,pts=[];
 for(let m=0;m<=90;m+=2){const p=phase0+dir*2*Math.PI*m/period;const lat=Math.asin(Math.sin(inc)*Math.sin(p))*180/Math.PI;let lon=iss.longitude+dir*360*m/period-360*m/(24*60);lon=((lon+540)%360)-180;pts.push([lat,lon]);}
 if(trackLayer)map.removeLayer(trackLayer);
 trackLayer=L.polyline(pts,{color:'#b69aff',weight:2.5,opacity:.85,dashArray:'7 8'}).addTo(map);
}
function updateSun(){
 if(!selected)return;
 const now=new Date(),day=now.getDate(),year=now.getFullYear(),start=new Date(year,0,0),doy=Math.floor((now-start)/86400000);
 const decl=rad(23.44)*Math.sin(rad(360*(284+doy)/365));
 const utc=now.getUTCHours()+now.getUTCMinutes()/60+now.getUTCSeconds()/3600;
 let solarTime=(utc+selected.lon/15+24)%24;const ha=rad((solarTime-12)*15);
 const elev=Math.asin(Math.sin(rad(selected.lat))*Math.sin(decl)+Math.cos(rad(selected.lat))*Math.cos(decl)*Math.cos(ha))*180/Math.PI;
 $('sunState').textContent=elev>0?'Sun is above the horizon':'It is currently night';
 $('sunDetail').textContent='Approx. solar elevation '+elev.toFixed(1)+'° at this location.';
}
async function fetchWeather(){
 if(!selected)return;if(weatherAbort)weatherAbort.abort();weatherAbort=new AbortController();
 try{
  const u='https://api.open-meteo.com/v1/forecast?latitude='+selected.lat+'&longitude='+selected.lon+'&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto';
  const r=await fetch(u,{signal:weatherAbort.signal});if(!r.ok)throw Error('Weather service unavailable');const d=await r.json(),c=d.current,day=d.daily;
  $('temperature').textContent=Math.round(c.temperature_2m)+'°';$('feelsLike').textContent=Math.round(c.apparent_temperature)+'°C';$('humidity').textContent=c.relative_humidity_2m+'%';$('wind').textContent=Math.round(c.wind_speed_10m)+' km/h';$('rain').textContent=c.precipitation+' mm';
  $('weatherText').textContent=weatherLabel(c.weather_code);$('weatherIcon').textContent=weatherEmoji(c.weather_code,c.is_day);
  if(day?.sunrise?.[0]&&day?.sunset?.[0]){$('sunrise').textContent=new Date(day.sunrise[0]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});$('sunset').textContent=new Date(day.sunset[0]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});const mins=(new Date(day.sunset[0])-new Date(day.sunrise[0]))/60000;$('dayLength').textContent=Math.floor(mins/60)+'h '+Math.round(mins%60)+'m';}
  $('forecast').innerHTML='<span>3-DAY FORECAST</span>'+day.time.map((t,i)=>'<div class="forecast-day"><b>'+new Date(t+'T12:00:00').toLocaleDateString([],{weekday:'short'})+'</b><span>'+Math.round(day.temperature_2m_max[i])+'° / '+Math.round(day.temperature_2m_min[i])+'°</span></div>').join('');
 }catch(e){if(e.name!=='AbortError'){$('weatherText').textContent='Weather unavailable';$('forecast').innerHTML='<span>3-DAY FORECAST</span><b>Could not load forecast.</b>';}}
}
function weatherLabel(c){return ({0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Dense drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Rain showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm',96:'Thunderstorm + hail',99:'Severe thunderstorm'})[c]||'Variable conditions';}
function weatherEmoji(c,day){if(c===0)return day?'☀':'☾';if(c<=3)return'⛅';if(c<=48)return'🌫';if(c>=95)return'⛈';if(c>=71)return'❄';return'🌧';}
$('searchBtn').addEventListener('click',searchPlace);$('placeInput').addEventListener('keydown',e=>{if(e.key==='Enter')searchPlace();});
$('locateBtn').addEventListener('click',()=>{if(!navigator.geolocation){$('locationStatus').textContent='Location is not supported.';return;}$('locationStatus').textContent='Requesting permission…';navigator.geolocation.getCurrentPosition(p=>setLocation(p.coords.latitude,p.coords.longitude,'Your current location'),()=>$('locationStatus').textContent='Permission unavailable. Search a place instead.',{enableHighAccuracy:true,timeout:12000});});
$('resetMapBtn').addEventListener('click',()=>map.setView([20,0],2));$('centerIssBtn').addEventListener('click',()=>{if(iss)map.setView([iss.latitude,iss.longitude],5);});
async function generate(){
 if(!selected)return;const btn=$('generateBtn');btn.disabled=true;btn.textContent='COMPOSING…';$('generateStatus').textContent='Capturing satellite map and latest telemetry…';
 let card;
 try{
  card=document.createElement('div');card.style.cssText='position:fixed;left:-12000px;top:0;width:1200px;padding:42px;background:linear-gradient(145deg,#071321,#102a43 55%,#050a14);color:#f1f8ff;font-family:Arial,sans-serif;z-index:-1;';
  const dist=iss?Math.round(haversine(selected.lat,selected.lon,iss.latitude,iss.longitude)).toLocaleString()+' km':'Unavailable';
  const title=selected.label.split(',').slice(0,2).join(',');
  card.innerHTML='<div style="display:flex;justify-content:space-between;font:14px monospace;letter-spacing:3px;color:#8cecf4"><b>◉ SPACE SELFIE</b><span>EARTH / PERSONAL EDITION</span></div><div style="margin-top:28px;font:13px monospace;color:#9bb6ce">A DATA-INSPIRED PORTRAIT OF YOUR PLACE ON EARTH</div><div id="captureMap" style="height:560px;margin-top:20px;border:2px solid #4a9cb4;border-radius:16px;overflow:hidden;background:#0a1c2c"></div><div style="display:flex;justify-content:space-between;align-items:end;margin-top:26px"><div><div style="font:13px monospace;color:#72e7f5">YOUR PLACE ON EARTH</div><div style="font-size:38px;font-weight:bold;margin-top:8px">'+safe(title)+'</div><div style="font:14px monospace;color:#a8c1d6;margin-top:8px">'+fmt(selected.lat)+'° / '+fmt(selected.lon)+'°</div></div><div style="text-align:right;font:14px monospace;color:#b5c9dc;line-height:1.9">ISS ALTITUDE · '+(iss?Math.round(iss.altitude)+' KM':'—')+'<br>ISS SURFACE DISTANCE · '+dist+'<br>'+new Date().toLocaleString()+'</div></div><div style="border-top:1px solid #45647d;margin-top:24px;padding-top:15px;font:11px monospace;color:#8ea8bf;letter-spacing:1px">ESRI WORLD IMAGERY · ISS TELEMETRY: WHERE THE ISS AT · ILLUSTRATIVE COMPOSITE, NOT AN ACTUAL ISS PHOTOGRAPH</div>';
  document.body.appendChild(card);const mapCanvas=await html2canvas($('map'),{useCORS:true,scale:1.5,backgroundColor:'#0a1c2c'});const img=document.createElement('img');img.src=mapCanvas.toDataURL('image/png');img.style.cssText='width:100%;height:100%;object-fit:cover';card.querySelector('#captureMap').appendChild(img);
  const canvas=await html2canvas(card,{scale:1.5,useCORS:true,backgroundColor:null});$('resultImage').src=canvas.toDataURL('image/png');
  $('resultMeta').innerHTML='<b>LOCATION</b><br>'+safe(selected.label)+'<br><br><b>COORDINATES</b><br>'+fmt(selected.lat)+', '+fmt(selected.lon)+'<br><br><b>ISS POSITION AT CARD CREATION</b><br>'+(iss?fmt(iss.latitude)+'°, '+fmt(iss.longitude)+'°':'Unavailable')+'<br><br><b>IMPORTANT</b><br>Satellite-map composite, not a real ISS camera image. Surface distance is not visibility distance.';
  $('resultSection').classList.remove('hidden');$('resultSection').scrollIntoView({behavior:'smooth'});$('generateStatus').textContent='Your Space Selfie card is ready.';
 }catch(e){$('generateStatus').textContent='Could not compose image. Please try again after map tiles load.';console.error(e);}
 finally{if(card)card.remove();btn.disabled=false;btn.textContent='✦ GENERATE SPACE CARD';}
}
$('generateBtn').addEventListener('click',generate);$('downloadBtn').addEventListener('click',()=>{const a=document.createElement('a');a.href=$('resultImage').src;a.download='space-selfie-earth-card.png';a.click();});
function clock(){ $('footerClock').textContent=new Date().toLocaleString();}clock();setInterval(clock,1000);initMap();
