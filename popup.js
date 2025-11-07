// Air Quality Badge v2 — Open-Meteo (no key)
const citySel = document.getElementById('city');
const latInput = document.getElementById('lat');
const lonInput = document.getElementById('lon');
const fetchBtn = document.getElementById('fetchBtn');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const testBtn = document.getElementById('testBtn');
const geoBtn = document.getElementById('geoBtn');
const autoRefreshChk = document.getElementById('autoRefresh');
const footerName = document.getElementById('footerName');

const loading = document.getElementById('loading');
const errors = document.getElementById('errors');
const results = document.getElementById('results');
const loc = document.getElementById('loc');
const pm25El = document.getElementById('pm25');

let timer = null;

function setLoading(v){ loading.classList.toggle('hidden', !v); }
function setError(msg){
  if(!msg){ errors.classList.add('hidden'); errors.textContent=''; }
  else { errors.classList.remove('hidden'); errors.textContent = msg; }
}
function setResults(v){ results.classList.toggle('hidden', !v); }

function parseCity(){
  const v = citySel.value;
  if(!v) return null;
  const [lat, lon] = v.split(',').map(Number);
  return { lat, lon };
}

function colorForPM25(pm){
  if(pm <= 12) return '#2AA364';
  if(pm <= 35.4) return '#F5EB4D';
  if(pm <= 55.4) return '#F39C12';
  if(pm <= 150.4) return '#E74C3C';
  if(pm <= 250.4) return '#9B59B6';
  return '#7F0000';
}

async function updateBadge(pm){
  const color = colorForPM25(pm);
  chrome.runtime.sendMessage({ action:'updateIcon', value:{ color } });
  chrome.runtime.sendMessage({ action:'updateBadge', value:{ text: String(Math.round(pm)), backgroundColor: color }});
}

async function fetchPM25(lat, lon){
  const url = new URL('https://api.open-meteo.com/v1/air-quality');
  url.searchParams.set('latitude', lat);
  url.searchParams.set('longitude', lon);
  url.searchParams.set('hourly', 'pm2_5');
  const res = await fetch(url.toString());
  if(!res.ok) throw new Error('API error: '+res.status);
  const json = await res.json();
  const arr = json?.hourly?.pm2_5;
  if(!Array.isArray(arr) || !arr.length) throw new Error('No PM2.5 data');
  return Number(arr[arr.length-1]);
}

async function doFetch(){
  setError(null); setLoading(true); setResults(false);
  try{
    const preset = parseCity();
    const lat = preset ? preset.lat : Number(latInput.value);
    const lon = preset ? preset.lon : Number(lonInput.value);
    if(Number.isNaN(lat) || Number.isNaN(lon)){ setError('Latitude/Longitude required.'); setLoading(false); return; }
    const pm = await fetchPM25(lat, lon);
    loc.textContent = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    pm25El.textContent = pm.toFixed(1);
    await updateBadge(pm);
    setLoading(false); setResults(true);
  }catch(err){
    console.error(err);
    setLoading(false); setResults(false);
    setError(err.message || 'Failed to fetch.');
    chrome.runtime.sendMessage({ action:'updateIcon', value:{ color:'gray' }});
    chrome.runtime.sendMessage({ action:'updateBadge', value:{ text:'', backgroundColor:'#777' }});
  }
}

function applyAutoRefresh(on){
  clearInterval(timer); timer = null;
  if(on){
    timer = setInterval(()=>{
      doFetch();
    }, 5*60*1000);
  }
}

async function init(){
  chrome.runtime.sendMessage({ action:'updateIcon', value:{ color:'green' }});
  chrome.runtime.sendMessage({ action:'updateBadge', value:{ text:'', backgroundColor:'#777' }});
  const { lat, lon, auto, footer } = await chrome.storage.local.get(['lat','lon','auto','footer']);
  if(typeof lat === 'number') latInput.value = String(lat);
  if(typeof lon === 'number') lonInput.value = String(lon);
  if(typeof auto === 'boolean') autoRefreshChk.checked = auto;
  if(footer) footerName.textContent = footer;
  applyAutoRefresh(autoRefreshChk.checked);
}

fetchBtn.addEventListener('click', doFetch);
saveBtn.addEventListener('click', async ()=>{
  const preset = parseCity();
  const lat = preset ? preset.lat : Number(latInput.value);
  const lon = preset ? preset.lon : Number(lonInput.value);
  if(Number.isNaN(lat) || Number.isNaN(lon)){ setError('Latitude/Longitude required.'); return; }
  await chrome.storage.local.set({ lat, lon, auto: autoRefreshChk.checked });
  setError('Saved!'); setTimeout(()=> setError(null), 1200);
  applyAutoRefresh(autoRefreshChk.checked);
});
resetBtn.addEventListener('click', async ()=>{
  await chrome.storage.local.remove(['lat','lon','auto','footer']);
  citySel.value=''; latInput.value=''; lonInput.value=''; autoRefreshChk.checked=false;
  setError(null); setResults(false);
  chrome.runtime.sendMessage({ action:'updateIcon', value:{ color:'green' }});
  chrome.runtime.sendMessage({ action:'updateBadge', value:{ text:'', backgroundColor:'#777' }});
  applyAutoRefresh(false);
});

testBtn.addEventListener('click', async ()=>{
  const preset = parseCity();
  const lat = preset ? preset.lat : (Number(latInput.value)||37.5665);
  const lon = preset ? preset.lon : (Number(lonInput.value)||126.9780);
  const pm = 42.3;
  loc.textContent = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  pm25El.textContent = pm.toFixed(1)+' (mock)';
  await updateBadge(pm);
  setResults(true);
});

geoBtn.addEventListener('click', ()=>{
  if(!navigator.geolocation){ setError('Geolocation not supported'); return; }
  setError(null);
  navigator.geolocation.getCurrentPosition((pos)=>{
    latInput.value = String(pos.coords.latitude.toFixed(4));
    lonInput.value = String(pos.coords.longitude.toFixed(4));
  }, (e)=> setError(e.message));
});

// allow user to set footer via console: chrome.storage.local.set({footer:'Name / ID / Course'})
init();
