// Mitgliederkarte: Liste links (folgt dem Kartenausschnitt), Karte rechts mit blauen Markern, Detail mit CTA.
(function(){
const LOGO_BASE='https://www.swissmem.ch/fileadmin/';
const KT_NAME={AG:'Aargau',AI:'Appenzell Innerrhoden',AR:'Appenzell Ausserrhoden',BE:'Bern',BL:'Basel-Landschaft',BS:'Basel-Stadt',FR:'Freiburg',GE:'Genf',GL:'Glarus',GR:'Graubünden',JU:'Jura',LU:'Luzern',NE:'Neuenburg',NW:'Nidwalden',OW:'Obwalden',SG:'St. Gallen',SH:'Schaffhausen',SO:'Solothurn',SZ:'Schwyz',TI:'Tessin',TG:'Thurgau',UR:'Uri',VD:'Waadt',VS:'Wallis',ZG:'Zug',ZH:'Zürich',FL:'Liechtenstein'};
const ICO=id=>`<svg class="ic"><use href="#i-${id}"/></svg>`;
const ICS=id=>`<svg class="ic-s"><use href="#i-${id}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const initials=n=>(n.replace(/[^A-ZÄÖÜ0-9]/g,'').slice(0,2)||n.slice(0,2)).toUpperCase();
const logoHTML=(m,cls='mlogo')=>m.logo?`<span class="${cls}"><img src="${LOGO_BASE+m.logo.slice(1)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('mono');this.parentNode.textContent='${esc(initials(m.name))}'"></span>`:`<span class="${cls} mono">${esc(initials(m.name))}</span>`;
const host=u=>u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,'');

function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s);});}
function loadCss(href){const l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.append(l);}
let dataP=null, libP=null;
window.loadMembers=()=>dataP||(dataP=(window.MEMBERS_MAP?Promise.resolve():loadScript('mitglieder-daten.js')).then(()=>
  window.MEMBERS_MAP.map((r,i)=>({id:i,name:r[0],street:r[1],zip:r[2],city:r[3],kt:r[4],url:r[5],logo:r[6],asm:!!r[7],lat:r[8],lon:r[9],key:(r[0]+' '+r[2]+' '+r[3]).toLowerCase()}))));
const loadLib=()=>libP||(libP=(loadCss('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'),loadCss('https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css'),
  loadCss('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css'),
  Promise.all([loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'),loadScript('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js')])
  .then(()=>Promise.all([loadScript('https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js'),loadScript('https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js')]))));

const css=`
.mmap{position:fixed;inset:0;z-index:50;display:grid;grid-template-columns:440px 1fr;background:#fff;font-family:"Meta Pro",system-ui,sans-serif;color:var(--ink);opacity:0;transition:opacity .25s}
.mmap.on{opacity:1}
.mm-side{position:relative;display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--line);background:#fff;z-index:2}
.mm-mapwrap{position:relative;z-index:1}
.mm-head{padding:24px 24px 16px;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:14px}
.mm-title{font-size:22px;font-weight:700;line-height:1.2}
.mm-search{display:flex;align-items:center;gap:10px;height:48px;padding:0 8px 0 16px;border-radius:999px;background:var(--subtle);border:1px solid transparent}
.mm-search:focus-within{border-color:var(--brand);background:#fff}
.mm-search input{flex:1;border:0;background:none;font:inherit;font-size:16px;outline:none;min-width:0}
.mm-search .ic{color:var(--muted);flex:none}
.mm-x{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:var(--muted)}
.mm-x:hover{background:var(--line)}
.mm-x[hidden]{display:none}
.mm-search input::-webkit-search-cancel-button,.mm-search input::-webkit-search-decoration{-webkit-appearance:none;appearance:none;display:none}
.mm-detail[hidden],.mm-list[hidden],.mm-count[hidden]{display:none}
.mm-count{font-size:14px;color:var(--muted)}
.mm-count b{color:var(--ink)}
.mm-list{flex:1;overflow-y:auto;padding:8px 12px 24px;margin:0;list-style:none}
.mm-item{display:flex;align-items:center;gap:16px;padding:12px;border-radius:16px;cursor:pointer;text-align:left;width:100%}
.mm-item{position:relative;isolation:isolate;transition:none}
.mm-item::before{content:"";position:absolute;inset:2px;z-index:-1;border-radius:inherit;background:var(--subtle);opacity:0;transition:opacity .2s ease-in-out,inset .2s ease-in-out}
.mm-item:hover::before,.mm-item:focus-visible::before,.mm-item.hl::before{opacity:1;inset:0}
.mm-item:focus-visible{outline:none}
.mlogo{flex:none;width:64px;height:64px;border-radius:12px;border:1px solid var(--line);background:#fff;display:grid;place-items:center;overflow:hidden;padding:8px}
.mlogo img{max-width:100%;max-height:100%;object-fit:contain}
.mlogo.mono,.mlogo-lg.mono{background:var(--brand-subtle);color:var(--brand);font-weight:700;font-size:18px;border:0}
.mm-item .t{display:flex;flex-direction:column;gap:2px;min-width:0}
.mm-item b{font-size:17px;font-weight:700;line-height:1.25}
.mm-item span.s{font-size:15px;color:var(--muted)}
.mm-asm{display:inline-block;margin-left:6px;font-size:11px;font-weight:500;padding:1px 6px;border-radius:4px;background:#E6E9EE;color:var(--muted);vertical-align:2px}
.mm-more{padding:12px;font-size:14px;color:var(--muted)}
.mm-empty{padding:24px 12px;color:var(--muted);font-size:15px;line-height:1.5}
.mm-detail{flex:1;overflow-y:auto;padding:20px 24px 32px;display:flex;flex-direction:column;gap:20px}
.mm-back{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:15px;font-weight:500;color:var(--brand);padding:6px 10px 6px 4px;border-radius:999px}
.mm-back:hover{background:var(--subtle)}
.mlogo-lg{width:120px;height:120px;border-radius:16px;border:1px solid var(--line);display:grid;place-items:center;padding:14px;background:#fff}
.mlogo-lg img{max-width:100%;max-height:100%;object-fit:contain}
.mm-pre{display:flex;align-items:center;gap:8px;color:var(--brand);font-weight:500;font-size:15px}
.mm-pre .tag{font-size:12px;padding:3px 8px;border-radius:4px;background:#EFF2F5;color:var(--deep);font-weight:400;line-height:1.3}
.mm-detail h2{font-size:28px;line-height:1.15;font-weight:700;margin:-8px 0 0}
.mm-rows{display:flex;flex-direction:column;gap:12px;padding:16px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.mm-row{display:flex;gap:12px;font-size:16px;line-height:1.4}
.mm-row .ic{color:var(--muted);flex:none;width:22px;height:22px}
.mm-row a{color:var(--ink)}
.mm-cta{display:flex;flex-direction:column;gap:10px}
.mm-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:52px;border-radius:999px;font-size:16px;font-weight:500;text-decoration:none;border:1px solid var(--line2);color:var(--ink);background:#fff}
.mm-btn.pri{background:var(--brand);border-color:var(--brand);color:#fff}
.mm-btn.pri:hover{background:var(--brand-strong)}
.mm-btn:not(.pri):hover{background:var(--subtle)}
.mm-note{font-size:13px;color:var(--muted);line-height:1.5}
.mm-mapwrap{position:relative;min-height:0}
.mm-map{position:absolute;inset:0;background:#EEF0F2}
.mm-map .leaflet-control-attribution{font-size:11px}
.mm-close{position:absolute;top:24px;right:24px;z-index:500;width:56px;height:56px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 4px 16px rgba(10,18,51,.15)}
.mm-close,.mm-all,.mm-btn{transition:background .2s ease-in-out,scale .2s ease-in-out}
.mm-close>*,.mm-all>*,.mm-btn>*{transition:scale .2s ease-in-out}
.mm-close:hover,.mm-all:hover,.mm-btn:hover{scale:1.05}
.mm-close:hover>*,.mm-all:hover>*,.mm-btn:hover>*{scale:.9524}
.mm-close:hover{background:var(--subtle)}
.mm-zoom{position:absolute;right:24px;bottom:32px;z-index:500;display:flex;background:#fff;border-radius:999px;box-shadow:0 4px 16px rgba(10,18,51,.15);overflow:hidden}
.mm-zoom button{width:52px;height:52px;display:grid;place-items:center;font-size:26px;line-height:1;color:var(--ink)}
.mm-zoom button+button{border-left:1px solid var(--line)}
.mm-zoom button:hover{background:var(--subtle)}
.mm-all{position:absolute;left:24px;bottom:32px;z-index:500;display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 20px;border-radius:999px;background:#fff;box-shadow:0 4px 16px rgba(10,18,51,.15);font-size:16px;font-weight:500}
.mm-all:hover{background:var(--subtle)}
.mm-pin{width:30px;height:40px}
.mm-pin svg{display:block;width:30px;height:40px;filter:drop-shadow(0 2px 3px rgba(10,18,51,.3));transition:transform .15s;transform-origin:50% 100%}
.mm-pin.hl svg,.mm-pin:hover svg{transform:scale(1.2)}
.mm-pin.sel svg{transform:scale(1.35)}
.mm-pin.sel path.b{fill:var(--brand-strong)}
.mm-cl{width:44px;height:44px;border-radius:50%;background:var(--brand);color:#fff;display:grid;place-items:center;font-weight:700;font-size:15px;box-shadow:0 0 0 6px rgba(0,114,186,.22),0 2px 6px rgba(10,18,51,.25);border:2px solid #fff}
.mm-cl.m{width:52px;height:52px;font-size:16px}.mm-cl.l{width:60px;height:60px;font-size:17px}
.leaflet-container{font-family:inherit}
@media (max-width:760px){
 .mmap{grid-template-columns:1fr;grid-template-rows:46vh 1fr}
 .mm-mapwrap{grid-row:1}.mm-side{grid-row:2;border-right:0;border-top:1px solid var(--line);border-radius:20px 20px 0 0;margin-top:-20px;box-shadow:0 -6px 20px rgba(10,18,51,.08)}
 .mm-head{padding:24px 16px 12px}.mm-title{font-size:19px}.mm-mapwrap .leaflet-bottom{bottom:20px}.mm-list{padding:4px 4px 24px}.mm-detail{padding:16px}
 .mm-close{top:16px;right:16px;width:48px;height:48px}.mm-zoom{display:none}.mm-all{left:16px;bottom:36px;height:44px;font-size:14px;padding:0 14px}
 .mlogo{width:56px;height:56px}
}`;

let root, map, cluster, members, markers=new Map(), sel=null, query='', shown=[], page=0, built=false;
const PIN=`<svg viewBox="0 0 30 40"><path class="b" d="M15 1C7.3 1 1 7.2 1 14.9 1 25.3 15 39 15 39s14-13.7 14-24.1C29 7.2 22.7 1 15 1z" fill="#0072BA" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="5.2" fill="#fff"/></svg>`;

function build(){
 ensureCss();
 root=document.createElement('div');root.className='mmap';root.setAttribute('role','dialog');root.setAttribute('aria-label','Mitgliederverzeichnis auf der Karte');
 root.innerHTML=`<aside class="mm-side">
   <div class="mm-head"><div class="mm-title">Mitgliederverzeichnis</div>
    <label class="mm-search"><svg class="ic" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></g></svg><input type="search" placeholder="Firma, Ort oder PLZ" aria-label="Mitglieder suchen"><button class="mm-x" type="button" aria-label="Suche löschen" hidden>${ICS('close')}</button></label>
    <div class="mm-count" aria-live="polite"></div></div>
   <ul class="mm-list"></ul><div class="mm-detail" hidden></div></aside>
  <div class="mm-mapwrap"><div class="mm-map"></div>
   <button class="mm-close" type="button" aria-label="Karte schliessen" title="Schliessen">${ICO('close')}</button>
   <button class="mm-all" type="button">${ICO('globe')}<span>Ganze Schweiz</span></button>
   <div class="mm-zoom"><button type="button" aria-label="Herauszoomen">−</button><button type="button" aria-label="Hineinzoomen">+</button></div></div>`;
 document.body.append(root);
 const inp=root.querySelector('input'), x=root.querySelector('.mm-x');
 let tm; inp.addEventListener('input',()=>{x.hidden=!inp.value;clearTimeout(tm);tm=setTimeout(()=>{setQuery(inp.value,true)},180)});
 x.onclick=()=>{inp.value='';x.hidden=true;setQuery('',false);inp.focus()};
 root.querySelector('.mm-close').onclick=close;
 root.querySelector('.mm-all').onclick=()=>{closeDetail();map.flyToBounds(boundsOf(filtered()),{padding:[40,40],duration:.6})};
 const [zo,zi]=root.querySelectorAll('.mm-zoom button'); zo.onclick=()=>map.zoomOut(); zi.onclick=()=>map.zoomIn();
 document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&root.classList.contains('on')){ if(sel) closeDetail(); else close(); }});
 const list=root.querySelector('.mm-list');
 list.addEventListener('scroll',()=>{ if(list.scrollTop+list.clientHeight>list.scrollHeight-200) renderMore(); });
 map=L.map(root.querySelector('.mm-map'),{zoomControl:false,minZoom:7,maxZoom:18,maxBounds:[[45.3,5.2],[48.4,11.2]]});
 L.maplibreGL({style:'https://vectortiles.geo.admin.ch/styles/ch.swisstopo.lightbasemap.vt/style.json',attribution:'© swisstopo · Daten: Swissmem Mitgliederverzeichnis'}).addTo(map);
 cluster=L.markerClusterGroup({showCoverageOnHover:false,spiderfyOnMaxZoom:true,maxClusterRadius:48,
  iconCreateFunction:c=>{const n=c.getChildCount();return L.divIcon({html:`<div class="mm-cl ${n>=100?'l':n>=20?'m':''}">${n}</div>`,className:'',iconSize:[60,60]})}});
 map.addLayer(cluster); window._mmMap=map;
 members.forEach(m=>{ const mk=L.marker([m.lat,m.lon],{icon:L.divIcon({html:PIN,className:'mm-pin',iconSize:[30,40],iconAnchor:[15,39]}),title:m.name,keyboard:true});
  mk.on('click',()=>openDetail(m,false)); markers.set(m.id,mk); });
 map.on('moveend',()=>{ if(!sel) renderList(); });
 built=true;
}
function filtered(){ if(!query) return members; const q=query.toLowerCase().trim(); return members.filter(m=>m.key.includes(q)||(KT_NAME[m.kt]||'').toLowerCase()===q); }
function boundsOf(list){ return L.latLngBounds((list.length?list:members).map(m=>[m.lat,m.lon])); }
function syncMarkers(){ cluster.clearLayers(); cluster.addLayers(filtered().map(m=>markers.get(m.id))); }
function setQuery(v,fly){ query=v; closeDetail(true); syncMarkers(); const f=filtered(); if(fly&&f.length&&query) map.flyToBounds(boundsOf(f),{padding:[60,60],maxZoom:14,duration:.6}); else renderList(); }
function renderList(){
 const b=map.getBounds(); shown=filtered().filter(m=>b.contains([m.lat,m.lon])).sort((a,c)=>a.name.localeCompare(c.name,'de'));
 const total=filtered().length;
 root.querySelector('.mm-count').innerHTML=shown.length===total?`<b>${total}</b> ${total===1?'Mitglied':'Mitglieder'}${query?' gefunden':''}`:`<b>${shown.length}</b> von ${total} ${query?'Treffern':'Mitgliedern'} im Kartenausschnitt`;
 const list=root.querySelector('.mm-list'); list.innerHTML=''; list.scrollTop=0; page=0;
 if(!shown.length){ list.innerHTML=`<li class="mm-empty">${total?'Im Kartenausschnitt ist kein Mitglied. Zoomen Sie heraus oder verschieben Sie die Karte.':'Keine Mitglieder gefunden. Versuchen Sie einen anderen Firmennamen, Ort oder eine PLZ.'}</li>`; return; }
 renderMore();
}
function renderMore(){
 const list=root.querySelector('.mm-list'); const from=page*40, part=shown.slice(from,from+40); if(!part.length) return; page++;
 list.querySelector('.mm-more')?.remove();
 for(const m of part){ const li=document.createElement('li');
  li.innerHTML=`<button class="mm-item" type="button">${logoHTML(m)}<span class="t"><b>${esc(m.name)}${m.asm?'<span class="mm-asm">ASM</span>':''}</b><span class="s">${esc(m.zip+' '+m.city)}</span></span></button>`;
  const bt=li.firstChild; bt.onclick=()=>openDetail(m,true);
  bt.onmouseenter=()=>hl(m,true); bt.onmouseleave=()=>hl(m,false); bt.onfocus=()=>hl(m,true); bt.onblur=()=>hl(m,false);
  list.append(li); }
 if(shown.length>page*40){ const li=document.createElement('li'); li.className='mm-more'; li.textContent=`Weitere ${shown.length-page*40} beim Scrollen …`; list.append(li); }
}
function pinEl(m){ const mk=markers.get(m.id); return mk&&mk._icon; }
function hl(m,on){ const e=pinEl(m); if(e) e.classList.toggle('hl',on); }
function openDetail(m,fly){
 if(sel){ const e=pinEl(sel); if(e) e.classList.remove('sel'); }
 sel=m; const mk=markers.get(m.id);
 const mark=()=>{ const e=pinEl(m); if(e) e.classList.add('sel'); };
 if(fly) cluster.zoomToShowLayer(mk,()=>{ map.panTo([m.lat,m.lon],{animate:true}); mark(); }); else mark();
 const d=root.querySelector('.mm-detail'); root.querySelector('.mm-list').hidden=true; root.querySelector('.mm-count').hidden=true;
 const ch=`https://www.swissmem.ch/de/mehrwert-fuer-ihr-unternehmen/mitgliederverzeichnis.html`;
 d.innerHTML=`<button class="mm-back" type="button">${ICS('left')}Zurück zur Liste</button>
  ${logoHTML(m,'mlogo-lg')}
  <div class="mm-pre">${ICS('case')}Mitglied${m.asm?'<span class="tag">ASM</span>':''}</div>
  <h2>${esc(m.name)}</h2>
  <div class="mm-rows">
   <div class="mm-row">${ICO('pin')}<span>${m.street?esc(m.street)+'<br>':''}${esc(m.zip+' '+m.city)}<br><span style="color:var(--muted)">${m.kt==='FL'?'Fürstentum Liechtenstein':'Kanton '+KT_NAME[m.kt]}</span></span></div>
   ${m.url?`<div class="mm-row">${ICO('globe')}<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(host(m.url))}</a></div>`:''}
   ${m.asm?`<div class="mm-row">${ICO('scales')}<span>Auch Mitglied beim Arbeitgeberverband ASM und damit dem GAV der MEM-Industrie unterstellt.</span></div>`:''}
  </div>
  <div class="mm-cta">
   ${m.url?`<a class="mm-btn pri" href="${esc(m.url)}" target="_blank" rel="noopener"><span>Zur Website von ${esc(m.name.length>26?'der Firma':m.name)}</span>${ICS('arrow-ru')}</a>`:''}
   <a class="mm-btn" href="${ch}" target="_blank" rel="noopener"><span>Im Mitgliederverzeichnis ansehen</span>${ICS('arrow-r')}</a>
  </div>
  <p class="mm-note">Angaben aus dem öffentlichen Mitgliederverzeichnis von Swissmem.</p>`;
 d.hidden=false; d.scrollTop=0;
 d.querySelector('.mm-back').onclick=()=>closeDetail();
 d.querySelector('.mm-back').focus({preventScroll:true});
}
function closeDetail(silent){
 if(!sel) return; const e=pinEl(sel); if(e) e.classList.remove('sel'); sel=null;
 root.querySelector('.mm-detail').hidden=true; root.querySelector('.mm-list').hidden=false; root.querySelector('.mm-count').hidden=false;
 if(!silent) renderList();
}
let lastFocus=null;
function close(){ root.classList.remove('on'); setTimeout(()=>{root.hidden=true},250); if(location.hash==='#karte') history.replaceState(null,'',location.pathname+location.search); lastFocus&&lastFocus.focus&&lastFocus.focus(); }

// opts: {kt:'AG'} | {q:'Olten'} | {}
let cssDone=false;
function ensureCss(){ if(cssDone) return; cssDone=true; const st=document.createElement('style');st.textContent=css;document.head.append(st); }
const clIcon=c=>{const n=c.getChildCount();return L.divIcon({html:`<div class="mm-cl ${n>=100?'l':n>=20?'m':''}">${n}</div>`,className:'',iconSize:[60,60]})};
/* Kartenvorschau in einer Antwort: ruhig, ohne eigene Bedienung, Klick öffnet die grosse Karte */
window.memberMapPreview=async function(el,opts={}){
 const [ms]=await Promise.all([loadMembers(),loadLib()]); ensureCss();
 const q=(opts.q||'').toLowerCase().trim();
 const focus=opts.kt?ms.filter(x=>x.kt===opts.kt):q?ms.filter(x=>x.key.includes(q)):ms;
 const list=ms; // alle Mitglieder zeigen, damit auch die Umgebung sichtbar ist
 const m=L.map(el,{zoomControl:false,attributionControl:true,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false,tap:false,zoomSnap:.25,minZoom:6,maxZoom:18});
 L.maplibreGL({style:'https://vectortiles.geo.admin.ch/styles/ch.swisstopo.lightbasemap.vt/style.json',attribution:'© swisstopo'}).addTo(m);
 const cl=L.markerClusterGroup({showCoverageOnHover:false,zoomToBoundsOnClick:false,maxClusterRadius:60,iconCreateFunction:clIcon});
 cl.addLayers(list.map(x=>L.marker([x.lat,x.lon],{icon:L.divIcon({html:PIN,className:'mm-pin',iconSize:[30,40],iconAnchor:[15,39]}),interactive:false,keyboard:false})));
 const bounds=L.latLngBounds((focus.length?focus:ms).map(x=>[x.lat,x.lon]));
 const fit=()=>{ m.invalidateSize(); m.fitBounds(bounds,{padding:[28,28],maxZoom:12,animate:false}); };
 fit(); m.addLayer(cl);
 let lw=el.clientWidth; new ResizeObserver(()=>{ if(el.clientWidth&&el.clientWidth!==lw){ lw=el.clientWidth; fit(); } }).observe(el);
 return {count:focus.length};
};
window.openMemberMap=async function(opts={}){
 lastFocus=document.activeElement;
 const [ms]=await Promise.all([loadMembers(),loadLib()]); members=ms;
 if(!built) build();
 root.hidden=false; requestAnimationFrame(()=>root.classList.add('on'));
 map.invalidateSize();
 const inp=root.querySelector('input');
 if(opts.q){ inp.value=opts.q; root.querySelector('.mm-x').hidden=false; } else { inp.value=''; root.querySelector('.mm-x').hidden=true; }
 query=opts.q||''; closeDetail(true); syncMarkers();
 let target=filtered(); if(opts.kt){ target=members.filter(m=>m.kt===opts.kt); }
 map.fitBounds(boundsOf(target),{padding:[50,50],maxZoom:13,animate:false});
 renderList();
 setTimeout(()=>map.invalidateSize(),260);
};
if(location.hash==='#karte') addEventListener('load',()=>openMemberMap());
})();
