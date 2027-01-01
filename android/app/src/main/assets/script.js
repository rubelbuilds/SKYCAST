'use strict';
const $ = id => document.getElementById(id);
const CODES = {
 0:['Clear sky','☀️','🌙','clear'],1:['Mostly clear','🌤️','🌙','clear'],2:['Partly cloudy','⛅','☁️','cloud'],
 3:['Overcast','☁️','☁️','cloud'],45:['Fog','🌫️','🌫️','cloud'],48:['Fog','🌫️','🌫️','cloud'],
 51:['Light drizzle','🌦️','🌧️','rain'],53:['Drizzle','🌦️','🌧️','rain'],55:['Heavy drizzle','🌧️','🌧️','rain'],
 56:['Freezing drizzle','🌧️','🌧️','rain'],57:['Freezing drizzle','🌧️','🌧️','rain'],
 61:['Light rain','🌦️','🌧️','rain'],63:['Rain','🌧️','🌧️','rain'],65:['Heavy rain','🌧️','🌧️','rain'],
 66:['Freezing rain','🌧️','🌧️','rain'],67:['Freezing rain','🌧️','🌧️','rain'],
 71:['Light snow','🌨️','🌨️','snow'],73:['Snow','❄️','❄️','snow'],75:['Heavy snow','❄️','❄️','snow'],77:['Snow grains','🌨️','🌨️','snow'],
 80:['Light showers','🌦️','🌧️','rain'],81:['Showers','🌧️','🌧️','rain'],82:['Heavy showers','⛈️','⛈️','rain'],
 85:['Snow showers','🌨️','🌨️','snow'],86:['Snow showers','❄️','❄️','snow'],
 95:['Thunderstorm','⛈️','⛈️','rain'],96:['Thunderstorm, hail','⛈️','⛈️','rain'],99:['Thunderstorm, hail','⛈️','⛈️','rain']
};
const info = (code,isDay=1) => { const c=CODES[code]||['Unknown','🌤️','🌙','cloud']; return {label:c[0],icon:isDay?c[1]:c[2],kind:c[3]}; };
let unit = localStorage.getItem('skycast-unit') || 'c';
let currentPlace = null, lastData = null;
const QUICK = [['Dhaka',23.8103,90.4125,'Bangladesh'],['Riyadh',24.7136,46.6753,'Saudi Arabia'],['Chattogram',22.3569,91.7832,'Bangladesh'],['Madaripur',23.1641,90.1897,'Bangladesh'],['London',51.5074,-0.1278,'United Kingdom'],['Dubai',25.2048,55.2708,'UAE']];
const temp = c => Math.round(unit==='f' ? c*9/5+32 : c) + '°' + (unit==='f'?'F':'C');
const compass = d => ['N','NE','E','SE','S','SW','W','NW'][Math.round(d/45)%8];
function fmtTime(iso){ if(!iso) return '—'; const d=new Date(iso); return d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}); }
function setStatus(msg,err){ const s=$('status'); s.textContent=msg||''; s.className='status'+(err?' error':''); }

function animateSky(kind,isDay){
  const sky=$('sky'); sky.innerHTML='';
  const add=(cls,txt,left,dur,delay,size)=>{const e=document.createElement('span');e.className=cls;e.textContent=txt||'';e.style.left=left+'%';e.style.animationDuration=dur+'s';e.style.animationDelay=delay+'s';if(size)e.style.fontSize=size+'px';sky.appendChild(e);};
  if(kind==='rain') for(let i=0;i<55;i++) add('drop','',Math.random()*100,.65+Math.random()*.6,-Math.random()*2);
  else if(kind==='snow') for(let i=0;i<45;i++) add('flake','❄',Math.random()*100,5+Math.random()*6,-Math.random()*8,11+Math.random()*13);
  else if(kind==='cloud') for(let i=0;i<6;i++){const e=document.createElement('span');e.className='cloud';e.textContent='☁️';e.style.top=(4+i*13)+'%';e.style.animationDuration=(55+i*14)+'s';e.style.animationDelay=(-i*17)+'s';sky.appendChild(e);}
  else if(isDay){const r=document.createElement('span');r.className='ray';sky.appendChild(r);}
}

async function loadWeather(place){
  currentPlace=place; setStatus('Loading weather for '+place.name+'…');
  const p=new URLSearchParams({latitude:place.lat,longitude:place.lon,timezone:'auto',forecast_days:'7',
    current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl',
    hourly:'temperature_2m,weather_code,precipitation_probability,is_day',
    daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max,uv_index_max'});
  try{
    const r=await fetch('https://api.open-meteo.com/v1/forecast?'+p);
    if(!r.ok) throw new Error('Weather service error ('+r.status+')');
    lastData=await r.json(); render();
    localStorage.setItem('skycast-place',JSON.stringify(place));
    setStatus('');
  }catch(e){ setStatus('⚠️ '+e.message+'. Check internet and try again.',true); }
}

function render(){
  if(!lastData||!currentPlace) return;
  const d=lastData, c=d.current, day=d.daily, w=info(c.weather_code,c.is_day);
  $('hero').hidden=$('hourlyCard').hidden=$('dailyCard').hidden=false;
  $('placeName').textContent=currentPlace.name;
  $('placeSub').textContent=[currentPlace.admin,currentPlace.country].filter(Boolean).join(', ')||d.timezone.replace(/_/g,' ');
  $('condLabel').textContent=w.label;
  $('updatedAt').textContent='Updated '+fmtTime(c.time)+' · '+d.timezone.replace(/_/g,' ');
  $('bigIcon').textContent=w.icon;
  $('bigTemp').textContent=temp(c.temperature_2m);
  $('feelsLike').textContent='Feels like '+temp(c.apparent_temperature);
  $('hiLo').textContent='H '+temp(day.temperature_2m_max[0])+'  ·  L '+temp(day.temperature_2m_min[0]);
  $('stHumidity').textContent=c.relative_humidity_2m+'%';
  $('stWind').textContent=Math.round(c.wind_speed_10m)+' km/h '+compass(c.wind_direction_10m);
  $('stRain').textContent=(day.precipitation_probability_max[0]??'—')+'%';
  $('stUv').textContent=day.uv_index_max[0]!=null?Math.round(day.uv_index_max[0]):'—';
  $('stPressure').textContent=Math.round(c.pressure_msl)+' hPa';
  $('stSunrise').textContent=fmtTime(day.sunrise[0]);
  $('stSunset').textContent=fmtTime(day.sunset[0]);
  $('stTime').textContent=fmtTime(c.time);
  animateSky(w.kind,c.is_day);
  // Hourly: next 24 from current hour
  const nowIdx=Math.max(0,d.hourly.time.findIndex(t=>t>=c.time.slice(0,13)+':00'));
  $('hourly').innerHTML=d.hourly.time.slice(nowIdx,nowIdx+24).map((t,i)=>{
    const j=nowIdx+i, hw=info(d.hourly.weather_code[j],d.hourly.is_day[j]);
    return `<div class="hour"><div class="t">${i===0?'Now':fmtTime(t)}</div><div class="i">${hw.icon}</div><div class="v">${temp(d.hourly.temperature_2m[j])}</div><div class="r">💧 ${d.hourly.precipitation_probability[j]??0}%</div></div>`;
  }).join('');
  $('daily').innerHTML=day.time.map((t,i)=>{
    const dw=info(day.weather_code[i],1), date=new Date(t+'T12:00:00');
    return `<div class="day${i===0?' today':''}"><div class="d">${i===0?'Today':date.toLocaleDateString([],{weekday:'short'})}</div><div class="date">${date.toLocaleDateString([],{day:'numeric',month:'short'})}</div><div class="i">${dw.icon}</div><div class="c">${dw.label}</div><div class="hl">${temp(day.temperature_2m_max[i])} <span>${temp(day.temperature_2m_min[i])}</span></div><div class="meta">💧 ${day.precipitation_probability_max[i]??0}% rain<br>🌬️ ${Math.round(day.wind_speed_10m_max[i])} km/h<br>🌅 ${fmtTime(day.sunrise[i])} · 🌇 ${fmtTime(day.sunset[i])}</div></div>`;
  }).join('');
}

// Search with suggestions
let searchTimer=null;
async function searchCities(q){
  const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:q,count:'6',language:'en',format:'json'}));
  const j=await r.json(); return j.results||[];
}
function hideSuggestions(){$('suggestions').hidden=true;}
$('searchInput').addEventListener('input',e=>{
  clearTimeout(searchTimer); const q=e.target.value.trim();
  if(q.length<2){hideSuggestions();return;}
  searchTimer=setTimeout(async()=>{
    try{ const res=await searchCities(q), box=$('suggestions');
      if(!res.length){box.innerHTML='<button disabled>No city found</button>';box.hidden=false;return;}
      box.innerHTML=''; res.forEach(c=>{
        const b=document.createElement('button');
        b.innerHTML=`📍 ${c.name} <small>${[c.admin1,c.country].filter(Boolean).join(', ')}</small>`;
        b.onclick=()=>{hideSuggestions();$('searchInput').value='';loadWeather({name:c.name,admin:c.admin1,country:c.country,lat:c.latitude,lon:c.longitude});};
        box.appendChild(b);
      }); box.hidden=false;
    }catch(err){ setStatus('⚠️ Search failed. Check internet.',true); }
  },350);
});
document.addEventListener('click',e=>{ if(!e.target.closest('.search-box')) hideSuggestions(); });
async function doSearch(){
  const q=$('searchInput').value.trim(); if(!q) return;
  setStatus('Searching '+q+'…');
  try{ const res=await searchCities(q);
    if(!res.length){setStatus('⚠️ No city found for "'+q+'".',true);return;}
    const c=res[0]; hideSuggestions(); $('searchInput').value='';
    loadWeather({name:c.name,admin:c.admin1,country:c.country,lat:c.latitude,lon:c.longitude});
  }catch(e){ setStatus('⚠️ Search failed. Check internet.',true); }
}
$('searchBtn').onclick=doSearch;
$('searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch();});

// Current location
async function locate(){
  if(!navigator.geolocation){ setStatus('⚠️ Location not supported. Search a city instead.',true); fallback(); return; }
  setStatus('Finding your location… allow location permission 📍');
  navigator.geolocation.getCurrentPosition(async pos=>{
    const {latitude:lat,longitude:lon}=pos.coords;
    let name='My Location',admin='',country='';
    try{ const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      const j=await r.json(); name=j.city||j.locality||name; admin=j.principalSubdivision||''; country=j.countryName||'';
    }catch(e){}
    loadWeather({name,admin,country,lat,lon});
  },()=>{ setStatus('Location permission off — showing saved/default city. Search or tap My Location to allow.',true); fallback(); },
  {timeout:10000,maximumAge:600000});
}
function fallback(){
  try{ const saved=JSON.parse(localStorage.getItem('skycast-place')); if(saved&&saved.lat){loadWeather(saved);return;} }catch(e){}
  loadWeather({name:'Dhaka',admin:'Dhaka Division',country:'Bangladesh',lat:23.8103,lon:90.4125});
}
$('locateBtn').onclick=locate;

// Quick cities
QUICK.forEach(([name,lat,lon,country])=>{
  const b=document.createElement('button'); b.textContent=name;
  b.onclick=()=>loadWeather({name,country,lat,lon}); $('quickCities').appendChild(b);
});

// Unit + theme
function syncUnit(){$('unitBtn').textContent=unit==='f'?'°F':'°C';}
$('unitBtn').onclick=()=>{unit=unit==='c'?'f':'c';localStorage.setItem('skycast-unit',unit);syncUnit();render();};
function syncTheme(){$('themeBtn').textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';}
$('themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.setItem('skycast-theme',t);syncTheme();};
syncUnit(); syncTheme(); locate();
