const SHIPS=['Norderaue','Nordfriesland','Uthlande','Schleswig-Holstein'];
const empty=()=>({configured:false,ships:SHIPS.map(name=>({name,status:'fehlt',updatedAt:null,abfahrten:[]})),abfahrten:[],error:'Der WDR-Abrufdienst ist noch nicht verbunden. Es liegen keine bestätigten Live-Daten vor.'});
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname.startsWith('/api/')){
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  if(!['/api/ladeliste','/api/refresh'].includes(url.pathname))return new Response('Not found',{status:404});
  if(request.method!==(url.pathname==='/api/refresh'?'POST':'GET'))return new Response('Method not allowed',{status:405});
  if(request.method==='POST'&&request.headers.get('Origin')!==url.origin)return new Response('Forbidden',{status:403});
  if(!env.WDR_WORKER_URL||!env.WDR_WORKER_TOKEN||!env.LADELISTE_WORKER)return Response.json(empty(),{headers});
  try{
   const base=new URL(env.WDR_WORKER_URL);if(base.protocol!=='https:')throw Error();
   const res=await env.LADELISTE_WORKER.fetch(new URL(url.pathname,base),{method:request.method,headers:{Authorization:'Bearer '+env.WDR_WORKER_TOKEN},signal:AbortSignal.timeout(60000)});
   if(!res.ok)throw Error();const data=await res.json();if(!Array.isArray(data.ships)||data.ships.length!==4||!Array.isArray(data.abfahrten))throw Error();
   return Response.json({...data,configured:true},{headers});
  }catch{return Response.json({...empty(),configured:true,error:'Abrufdienst antwortet nicht oder liefert ungültige Daten. Verbindung und Freigabe prüfen.'},{status:502,headers})}
 }
 if(url.pathname!=='/')return new Response('Not found',{status:404});
 return new Response(HTML,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'self'"}});
}};
const HTML=String.raw`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#112e3a"><title>Dienstplan · Ladelisten</title><style>
:root{font-family:system-ui,-apple-system,Arial,sans-serif;color:#19313c;background:#f3f5f4;font-synthesis:none}*{box-sizing:border-box}body{margin:0}button,a{touch-action:manipulation}button{font:inherit;cursor:pointer;min-height:46px;border:1px solid #becbcf;border-radius:6px;padding:10px 16px;background:white;color:#19313c}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #17877f;outline-offset:3px}button:disabled{opacity:.55;cursor:wait}header{background:#112e3a;color:white;padding:19px max(20px,calc((100vw - 1200px)/2));display:flex;align-items:center;justify-content:space-between;gap:12px}header b{font-size:18px}header small{color:#b2c4ca}header a{color:#d4e2e5;font-size:13px;text-decoration:none}.brand{display:flex;gap:12px;align-items:center}.mark{border:1px solid #819ca6;width:34px;height:34px;display:grid;place-items:center;font-weight:700;font-size:16px}.action-bar{position:sticky;top:0;z-index:20;background:#f3f5f4;border-bottom:1px solid #cdd8dc;padding:8px max(20px,calc((100vw - 1200px)/2));display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.action-bar .actions button{min-height:34px;padding:6px 14px;font-size:14px}
#lastFetch{display:block;margin-top:2px;opacity:.75}html,body{max-width:100%;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:32px 20px 60px}.eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:11px;color:#5c747e;font-weight:750}h1{font-size:clamp(28px,5vw,40px);letter-spacing:-.04em;margin:6px 0 8px}h2{font-size:20px;letter-spacing:-.02em;margin:0}.muted{color:#5c707a;font-size:14px;line-height:1.6}.heading{margin-bottom:4px}.actions{display:flex;gap:8px;flex-wrap:wrap}.primary{background:#126c66;border-color:#126c66;color:white;font-weight:650}.meta{font-size:12px;color:#627780}#alert{border:1px solid #dfc89e;border-left:4px solid #b47a21;background:#fff9ed;padding:16px 18px;margin:26px 0 18px;line-height:1.5}#alert strong{display:block;font-size:15px}#alert p{font-size:13px;margin:4px 0 0}.fleet{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:32px}.ship{padding:18px;background:white;border:1px solid #dbe2e4;border-top:4px solid var(--ship);border-radius:5px}.ship h3{font-size:15px;margin:0 0 14px}.tag{display:inline-block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;font-weight:750;padding:5px 7px;border-radius:3px;background:#f4e9db;color:#865515}.tag.good{background:#dfefea;color:#1a6154}.tag.bad{background:#fae6e1;color:#9b3827}.ship p{font-size:12px;color:#5c707a;margin:10px 0 0;line-height:1.5}.ship time{font-size:14px;display:block;font-weight:650;color:#19313c;margin-top:3px}.toolbar{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-bottom:1px solid #cdd8dc;padding-bottom:16px}.filter-groups{display:flex;flex-direction:column;gap:8px;align-items:flex-end}.filter-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}.filter-tag{font-size:11px;color:#5c707a;text-transform:uppercase;letter-spacing:.04em;font-weight:700}.filters{display:flex;gap:6px;flex-wrap:wrap}.filters button{font-size:12px;min-height:36px;padding:7px 10px}.filters button[aria-pressed=true]{background:#193b48;border-color:#193b48;color:white}.filters button.ship-filter{width:40px;height:40px;min-height:0;padding:0;border-radius:50%;border:2px solid var(--c);color:var(--c);background:#fff;font-weight:800;font-size:13px}.filters button.ship-filter[aria-pressed=true]{background:var(--c);border-color:var(--c);color:#fff}.filters button.port-filter{width:40px;height:40px;min-height:0;padding:0;border-radius:50%;font-weight:800;font-size:13px}.filters button.full{font-size:9px;letter-spacing:-.02em}.list{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:16px}
.departure{box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere}
.departure .route-row>*,.departure .total-bar>*,.departure .next-leg>*{min-width:0}
.departure .total-bar .label{white-space:normal}
.departure .route-row .tide{white-space:normal}
.ladung,.ladung>summary,.ladung-body{box-sizing:border-box;max-width:100%}
.ladung>summary{min-width:0}
.departure{border:1px solid rgba(0,0,0,.08);background:var(--ship);border-radius:9px;padding:14px 16px;scroll-margin-top:66px}
.ship-label{font-size:12px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;color:rgba(25,49,60,.6);margin-bottom:4px}
.route-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.route-row .time{font-size:27px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.route-row .route{font-size:17px;font-weight:700}
.pegel{font-size:12px;color:rgba(25,49,60,.62);margin-top:4px}
.departure.past{opacity:.6}
#toTop{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:30;width:50px;height:50px;min-height:50px;padding:0;border-radius:50%;background:#126c66;border:2px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.3);display:grid;place-items:center;opacity:0;visibility:hidden;transform:translateY(12px);transition:opacity .2s,transform .2s,visibility .2s}
#toTop.show{opacity:1;visibility:visible;transform:none}
#toTop::before{content:'';width:12px;height:12px;margin-top:5px;border-left:3px solid #fff;border-top:3px solid #fff;transform:rotate(45deg)}
@media (prefers-reduced-motion:reduce){#toTop{transition:none}}
.ladung{margin-top:12px}
.ladung>summary{cursor:pointer;display:flex;align-items:center;gap:10px;min-height:46px;padding:0 14px;background:rgba(255,255,255,.75);border:1px solid rgba(10,122,104,.4);border-radius:9px;font-size:14px;font-weight:700;color:#0a5f55;list-style:none;-webkit-tap-highlight-color:transparent}
.ladung>summary::-webkit-details-marker{display:none}
.ladung>summary::after{content:'';flex-shrink:0;width:11px;height:11px;margin:-5px 4px 0 auto;border-right:3px solid #0a7a68;border-bottom:3px solid #0a7a68;transform:rotate(45deg);transition:transform .15s}
.ladung[open]>summary::after{margin-top:4px;transform:rotate(-135deg)}
.ladung>summary:hover{background:#fff}
.ladung-body{margin-top:2px}
.ladung .stand{font-size:11px;color:rgba(25,49,60,.6);margin-top:6px}
.route-row .tide{font-size:12px;color:rgba(25,49,60,.62);white-space:nowrap;margin-left:auto}
.route .arrow{color:#0a7a68;font-weight:400}
.stats{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.stat{background:rgba(255,255,255,.55);border-radius:7px;padding:8px 6px;text-align:center;flex:1 1 68px;min-width:68px}
.stat.gefahrgut{border:2px solid #c0392b}
.stat b{font-size:20px;display:block;font-variant-numeric:tabular-nums}
.stat b small{font-size:12px;font-weight:700;opacity:.7}
.stat span{font-size:10px;color:rgba(25,49,60,.65);text-transform:uppercase;font-weight:700;letter-spacing:.02em;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.total-bar{margin-top:8px;background:rgba(255,255,255,.55);border-radius:7px;padding:9px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.total-bar .label{font-size:13px;color:rgba(25,49,60,.75);font-weight:650;white-space:nowrap;flex-shrink:0}
.total-bar .zahlen{display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.total-bar .val{font-family:ui-monospace,monospace;font-size:19px;font-weight:800;color:#0a7a68;white-space:nowrap;line-height:1.1}
.total-bar .nebenan{font-family:ui-monospace,monospace;font-size:11px;font-weight:600;color:rgba(25,49,60,.55);white-space:nowrap;line-height:1.1}
.next-leg{margin-top:6px;background:rgba(255,255,255,.4);border:1px dashed rgba(74,90,155,.45);border-radius:7px;padding:7px 12px;display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.next-leg .label{font-size:12px;color:rgba(25,49,60,.7);font-weight:600}
.next-leg .val{font-family:ui-monospace,monospace;font-size:15px;font-weight:800;color:#4a5a9b;white-space:nowrap}
.special-head{margin-top:12px;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:rgba(25,49,60,.6);font-weight:750}
.group-label{font-size:12px;font-weight:750;letter-spacing:.02em;color:#0a7a68;padding-top:8px;margin-top:4px;border-top:1px solid rgba(0,0,0,.08)}
.special-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0 6px 10px;border-left:3px solid rgba(0,0,0,.15)}
.special-row.gefahrgut{border-left:3px solid #c0392b;background:rgba(192,57,43,.08)}
.special-row .info{display:flex;flex-direction:column;gap:1px;min-width:0}
.special-row .kind{font-size:13px;color:rgba(25,49,60,.78);overflow-wrap:anywhere}
.special-row .check{color:#0a7a68;font-weight:800;margin-left:5px}
.special-row .plate{font-family:ui-monospace,monospace;font-weight:800;font-size:13px;color:rgba(25,49,60,.78)}
.special-row .len{font-family:ui-monospace,monospace;font-size:14px;font-weight:750;white-space:nowrap}
.empty{padding:50px 18px;text-align:center;border:1px dashed #bacbd1;border-radius:6px;background:#f9fbfa}.empty b{display:block;font-size:18px;margin:12px 0 8px}.empty p{max-width:480px;margin:0 auto;color:#5c707a;line-height:1.7;font-size:14px}.empty svg{width:46px;color:#7b939d}.foot{margin-top:28px;border-top:1px solid #d4dfe2;padding-top:18px;font-size:12px;line-height:1.7;color:#5a737d}details{margin-top:20px;font-size:13px;line-height:1.8}summary{cursor:pointer;font-weight:650}code{font-family:ui-monospace,monospace;font-size:12px}.offline{color:#9b3827!important}@media(max-width:800px){.fleet{grid-template-columns:repeat(2,minmax(0,1fr))}.toolbar{align-items:flex-start;flex-direction:column}.filter-groups{align-items:flex-start}.filter-row{justify-content:flex-start}main{padding-top:24px}}@media(max-width:430px){header small,header a{display:none}.action-bar{flex-direction:column;align-items:stretch;padding:10px 16px}.action-bar .meta{text-align:center}.fleet{gap:8px}.ship{padding:13px}.ship h3{font-size:13px}.actions{width:100%}.actions button{flex:1;padding:10px}.route-row .route{font-size:16px}.departure{padding:13px 14px}.stats{gap:6px}.stat{flex-basis:60px;min-width:60px}.stat b{font-size:18px}}
</style></head><body><header><div class="brand"><div class="mark" aria-hidden="true">D</div><div><b>Dienstplan</b> <small> / Schiffsverkehr</small></div></div><a href="https://github.com/joergroeloffs-coder/dienstplan/pull/14" target="_blank" rel="noopener">Projekt auf GitHub ↗</a></header><div class="action-bar"><div class="actions"><button id="jump">Nächste Abfahrt</button><button id="sync" title="Zeigt nur den zuletzt gespeicherten Stand an, ohne neuen Quellenabruf">Auffrischen</button><button class="primary" id="refresh" title="Ruft die WDR-Quelle neu ab">Neu laden</button></div></div><main><div class="heading"><div class="eyebrow">WDR · Föhr und Amrum</div><h1>Ladelisten im Überblick</h1><div class="muted" id="date">Alle vier Schiffe. Nach Abfahrtszeit sortiert.</div></div><section aria-labelledby="departures"><div class="toolbar"><div><h2 id="departures">Alle Abfahrten des Tages</h2><div class="meta" id="total">Heutiger Betriebstag · Europe/Berlin</div></div><div class="filter-groups"><div class="filter-row"><span class="filter-tag">Schiff</span><div class="filters" id="filters" aria-label="Nach Schiff filtern"></div></div><div class="filter-row"><span class="filter-tag">Hafen</span><div class="filters" id="harborFilters" aria-label="Nach Abfahrtshafen filtern"></div></div></div></div><div class="list" id="list"></div></section><div id="alert" role="status" aria-live="polite"><strong>Verbindung wird geprüft</strong><p>Aktuelle Ladelisten werden angefordert.</p></div><div class="fleet" id="fleet"></div><div class="foot">Jede Fahrzeugkategorie bekommt ein eigenes Feld, direkt aus den Buchungen gezählt (nicht aus einer vorgegebenen Summe). Die Klammerzahl zeigt, wie viele davon am Abfahrtshafen bereits eingecheckt (Boarding) sind. Durchgangsbuchungen behalten ihr Ziel; Zwischenhalte erscheinen als eigene Etappen. Rechts neben Zeit und Route steht, falls bekannt, die Tide davor und danach (HW = Hochwasser, NW = Niedrigwasser), aus dem offiziellen Fahrplan-PDF. Nur Abfahrten mit vorliegenden Buchungsdaten werden angezeigt – die Quelle liefert ohnehin nur die nächsten Abfahrten im Voraus. Bereits abgefahrene Verbindungen bleiben so lange sichtbar, wie die Quelle sie noch listet.</div><details><summary>Abruf und Datenprüfung</summary><p>Es gibt keinen automatischen Hintergrundabruf mehr. Beim ersten Öffnen dieser Seite wird einmal automatisch bei der Quelle abgerufen; danach nur noch durch Klick auf „Neu laden“ – beliebig oft, aber nicht fortlaufend im Hintergrund. So bleibt das knappe kostenlose Cloudflare-Kontingent für den ganzen Betriebstag erhalten. Die Zahl im Button zeigt dabei, wie lange der letzte echte Quellenabruf (auch durch andere) zurückliegt. „Auffrischen“ fragt dagegen nur den zuletzt gespeicherten Stand ab (ohne neuen Quellenabruf, Zahl = Countdown bis zum nächsten automatischen Abgleich) – sinnvoll, wenn „Neu laden“ zeigt, dass gerade jemand anders aktualisiert hat.</p><p>Erfolgreicher Abruf und Erstellungszeit der WDR-Quelle werden getrennt geprüft. Daten gelten nach einer Stunde ohne neuen Abruf oder bei einem anderen Betriebstag als veraltet. Ohne bestätigte Erstellungszeit wird die Quellenfrische ausdrücklich als unbestätigt angezeigt. Fehlgeschlagene Abrufe behalten den letzten erfolgreichen Stand je Schiff.</p><p>Die geöffnete Seite gleicht alle zwei Minuten sowie beim Wiederverbinden und Zurückkehren nur die Anzeige mit dem zuletzt abgerufenen Stand ab (kein neuer Quellenabruf) – praktisch, wenn mehrere Personen die Seite gleichzeitig offen haben.</p><p id="setup">Verbindung wird geprüft.</p></details></main><button type="button" id="toTop" aria-label="Nach ganz oben" title="Nach ganz oben"></button><script>
const names=['Norderaue','Nordfriesland','Uthlande','Schleswig-Holstein'],accent=['#8a969c','#c5a34f','#bc7379','#6a91b6'],kuerzel=['NA','NF','U','S'],shipBg=['#e3e3e3','#f7eec9','#f6dcdc','#dce7f5'],PORTS=['AMRUM','FÖHR','DAGEBÜLL'],PORT_KUERZEL={AMRUM:'A',FÖHR:'F',DAGEBÜLL:'D'};let didScroll=false;const openSet=new Set();const hatLadung=r=>Object.keys(r.kategorien||{}).length>0||(r.lademeter||0)>0||(r.sonderfahrzeuge||[]).length>0||(r.zuladungNaechsteEtappe?.lademeter||0)>0;let data=null,selected='Alle',selectedHarbor='Alle',busy=false,failed=false,next=Date.now()+120000;const $=s=>document.getElementById(s),today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date()),clock=()=>new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()),stamp=t=>t&&Number.isFinite(Date.parse(t))?new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',dateStyle:'short',timeStyle:'medium'})+' Uhr':'Noch kein erfolgreicher Abruf';
function lastFetchText(){const times=(data?.ships||[]).map(s=>Date.parse(s.updatedAt)).filter(Number.isFinite);if(!times.length)return'–';const ageS=Math.round((Date.now()-Math.max(...times))/1000);return ageS<5?'gerade eben':'vor '+(ageS<60?ageS+' s':ageS<3600?Math.round(ageS/60)+' Min.':Math.round(ageS/3600)+' Std.')}
function tickTexts(){if(busy)return;$('sync').textContent='Auffrischen · '+(!navigator.onLine?'offline':'in '+Math.max(0,Math.ceil((next-Date.now())/1000))+' s');$('refresh').textContent='Neu laden · '+lastFetchText()}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}function status(s){return s?.status||'fehlt'}
function tideText(tide){if(!tide)return'';const v=tide.vorherige,n=tide.naechste,ziel=n?n.typ:(v.typ==='HW'?'NW':'HW'),pfeil=ziel==='HW'?'↗':'↘';if(v&&n)return v.typ+' '+v.zeit+' '+pfeil+' '+n.typ+' '+n.zeit;if(n)return pfeil+' '+n.typ+' '+n.zeit;return v.typ+' '+v.zeit+' '+pfeil}
function kategorienSortiert(kategorien){return Object.keys(kategorien||{}).sort((a,b)=>a==='PKW'?-1:b==='PKW'?1:a.localeCompare(b,'de'))}
function render(){const ships=names.map(name=>data?.ships?.find(s=>s.name===name)||{name});$('fleet').replaceChildren();for(const s of ships){const st=status(s),n=el('article','ship');n.style.setProperty('--ship',accent[names.indexOf(s.name)]);n.append(el('h3','',s.name),el('span','tag '+(st==='abgerufen'?'good':st==='fehler'?'bad':''),{fehlt:'Daten fehlen',veraltet:'Veraltet',fehler:'Abruffehler',abgerufen:'Abruf erfolgreich'}[st]));const p=el('p','','Letzter erfolgreicher Abruf');p.append(el('time','',stamp(s.updatedAt)));n.append(p);if(s.updatedAt){n.append(el('p','',s.sourceModified?'Quellenstand: '+stamp(s.sourceModified):'Quellenfrische unbestätigt'));if(s.fahrplanOk===false)n.append(el('p','','Fahrplan für heute fehlt'));}if(s.error)n.append(el('p','',s.error));$('fleet').append(n)}
$('alert').replaceChildren();const all=ships.every(s=>status(s)==='abgerufen'),title=failed?'Verbindung unterbrochen':data?.error?'Live-Verbindung noch nicht verfügbar':all?'Alle vier Quellen erfolgreich abgerufen':'Ladelisten sind nicht vollständig aktuell';$('alert').append(el('strong','',title),el('p','',failed?'Letzte geladene Daten bleiben sichtbar. „Jetzt aktualisieren“ klicken, um es erneut zu versuchen.':data?.error|| (all?'Quellenzeit und Abrufzeit je Schiff beachten.':'Fehlende oder veraltete Daten sind je Schiff gekennzeichnet. Bei Bedarf „Jetzt aktualisieren“ klicken.')));$('alert').style.borderLeftColor=all&&!failed?'#126c66':'#b47a21';
const withData=[...(data?.abfahrten||[])];
const shipFiltered=withData.filter(r=>selected==='Alle'||r.schiff===selected);
$('harborFilters').replaceChildren();
for(const name of ['Alle',...PORTS]){const isAlle=name==='Alle',b=el('button','port-filter'+(isAlle?' full':''),isAlle?'Alle':PORT_KUERZEL[name]);b.title=isAlle?'Alle Häfen':name;b.setAttribute('aria-pressed',String(name===selectedHarbor));b.onclick=()=>{selectedHarbor=name;render()};$('harborFilters').append(b)}
const rows=shipFiltered.filter(r=>selectedHarbor==='Alle'||r.von===selectedHarbor).sort((a,b)=>a.abfahrt.localeCompare(b.abfahrt)||a.schiff.localeCompare(b.schiff));$('total').textContent=rows.length+' Abfahrten · '+rows.filter(hatLadung).length+' mit Ladung · '+(data?.datum||today())+' · Ortszeit Berlin';$('list').replaceChildren();
for(const f of rows){
  const n=el('article','departure');n.dataset.time=f.abfahrt;n.style.setProperty('--ship',shipBg[names.indexOf(f.schiff)]||'#eee');
  n.append(el('div','ship-label',f.schiff));
  const rr=el('div','route-row');rr.append(el('div','time',f.abfahrt));const route=el('div','route');route.append(f.von+' ',el('span','arrow','→'),' '+f.nach);rr.append(route);if(f.tide)rr.append(el('div','tide',tideText(f.tide)));n.append(rr);n.append(el('div','pegel',data?.pegel?.anzeige||'Pegel nicht verfügbar'));
  const body=el('div','ladung-body'),ladung=hatLadung(f),key=f.schiff+'|'+f.abfahrt+'|'+f.von+'|'+f.nach;if(data?.datum===today()&&f.abfahrt<clock())n.classList.add('past');
  const sonder=(f.sonderfahrzeuge||[]);
  const kategorien=f.kategorien||{};
  const stats=el('div','stats');
  for(const kategorie of kategorienSortiert(kategorien)){
    const val=kategorien[kategorie],checked=f.checkedIn?.[kategorie];
    const v=el('div','stat'+(/gefahrgut/i.test(kategorie)?' gefahrgut':'')),b=el('b');
    b.append(String(val)+' ');if(checked!==undefined&&checked!==null){const small=el('small','','('+checked+')');b.append(small)}
    v.append(b,el('span','',kategorie));stats.append(v);
  }
  body.append(stats);
  if(f.lademeter!==null&&f.lademeter!==undefined){const tb=el('div','total-bar'),zahlen=el('div','zahlen');zahlen.append(el('span','val',f.lademeter+' m'));if(f.zuladungAndereRichtung)zahlen.append(el('span','nebenan','+'+f.zuladungAndereRichtung.lademeter+' m nach '+f.zuladungAndereRichtung.ziel));tb.append(el('span','label','Gesamt nach '+f.nach),zahlen);body.append(tb)}
  if(f.zuladungNaechsteEtappe){const nb=el('div','next-leg');nb.append(el('span','label','Bereits gebucht ab '+f.zuladungNaechsteEtappe.hafen),el('span','val',f.zuladungNaechsteEtappe.lademeter+' m'));body.append(nb)}
  const s=ships.find(s=>s.name===f.schiff);if(status(s)!=='abgerufen')n.append(el('p','note','Stand prüfen: '+status(s)));
  if(f.hinweis&&!/^Noch keine eigene Buchung/.test(f.hinweis))n.append(el('p','note',f.hinweis));
  if(sonder.length){
    body.append(el('div','special-head','Sonderfahrzeuge — nach Art, je Länge absteigend'));
    const groups={};for(const v of sonder)(groups[v.art]=groups[v.art]||[]).push(v);
    for(const g of Object.values(groups))g.sort((a,b)=>(b.laenge_m||0)-(a.laenge_m||0));
    for(const cat of Object.keys(groups).sort((a,b)=>a.localeCompare(b,'de'))){
      const checkedCat=f.checkedIn?.[cat];
      body.append(el('div','group-label',cat+(checkedCat!==undefined&&checkedCat!==null?' ('+checkedCat+' von '+groups[cat].length+' eingecheckt)':'')));
      for(const v of groups[cat]){
        const row=el('div','special-row'+(/gefahrgut/i.test(v.art)?' gefahrgut':'')),info=el('div','info');
        const kind=el('div','kind',v.kunde||'—');
        if(v.eingecheckt)kind.append(el('span','check','✓'));
        info.append(kind);
        if(v.kennzeichen)info.append(el('div','plate',v.kennzeichen));
        row.append(info,el('div','len',v.laenge_m===null?'–':v.laenge_m+' m'));
        body.append(row);
      }
    }
  }
  if(ladung){
    if(f.abgefahren)body.append(el('div','stand','Stand des letzten Abrufs vor der Abfahrt'));
    const veh=Object.values(kategorien).reduce((a,b)=>a+(Number(b)||0),0),det=el('details','ladung'),sum=el('summary','','Ladung'+(veh?' · '+veh+' Fahrzeuge':'')+(f.lademeter?' · '+String(f.lademeter).replace('.',',')+' m':''));
    det.open=openSet.has(key);det.addEventListener('toggle',()=>{det.open?openSet.add(key):openSet.delete(key)});det.append(sum,body);n.append(det);
  }
  $('list').append(n);
}
if(!rows.length){const n=el('div','empty');n.innerHTML='<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 18h30v23H9zM16 10V5m16 5V5M9 25h30M16 10h16" stroke="currentColor" stroke-width="2"/><path d="M19 32h10" stroke="currentColor" stroke-width="2"/></svg>';n.append(el('b','',data?.configured?'Keine Abfahrten für heute':'Warten auf die Live-Anbindung'),el('p','',data?.configured?'Sobald ein Fahrplan für heute vorliegt, erscheinen die Abfahrten automatisch.':'Die vier Schiffe sind vorbereitet. Nach Verbindung des Abrufdienstes erscheinen Abfahrten mit Buchungsdaten hier automatisch.'));$('list').append(n)}
if(!didScroll&&rows.length&&data?.datum===today()){didScroll=true;setTimeout(()=>$('jump').click(),50)}
$('setup').textContent=data?.configured?'Der Abrufdienst ist verbunden. Bei Fehlern Zugang, Quelle und Worker-Speicher prüfen.':'Für die Inbetriebnahme müssen der vorhandene Cloudflare-Worker mit KV-Speicher bereitgestellt sowie WDR_USER, WDR_PASS und API_TOKEN als Secrets hinterlegt werden. Die Sites-Verbindung verwendet serverseitig WDR_WORKER_URL und WDR_WORKER_TOKEN. Keine Zugangsdaten im Browser eingeben.';
}
async function reload(manual=false){if(busy)return;busy=true;$('refresh').disabled=true;$('sync').disabled=true;$(manual?'refresh':'sync').textContent=manual?'Wird aktualisiert …':'Wird abgeglichen …';try{const r=await fetch(manual?'/api/refresh':'/api/ladeliste',{method:manual?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(65000)}),d=await r.json();if(!r.ok)throw Error();data=d;failed=false;}catch{failed=true;}finally{busy=false;next=Date.now()+120000;$('refresh').disabled=false;$('sync').disabled=false;tickTexts();render()}}
for(const name of ['Alle',...names]){const isAlle=name==='Alle',b=el('button','ship-filter'+(isAlle?' full':''),isAlle?'Alle':kuerzel[names.indexOf(name)]);b.style.setProperty('--c',isAlle?'#193b48':accent[names.indexOf(name)]);b.title=isAlle?'Alle Schiffe':name;b.setAttribute('aria-pressed',String(name===selected));b.onclick=()=>{selected=name;for(const x of $('filters').children)x.setAttribute('aria-pressed',String(x===b));render()};$('filters').append(b)}$('refresh').onclick=()=>reload(true);{const tt=$('toTop'),bar=document.querySelector('.toolbar');if(tt&&bar&&'IntersectionObserver' in window){new IntersectionObserver(([e])=>{tt.classList.toggle('show',!e.isIntersecting&&e.boundingClientRect.bottom<=60)},{rootMargin:'-56px 0px 0px 0px'}).observe(bar);tt.onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}$('sync').onclick=()=>reload();$('jump').onclick=()=>{const rows=[...document.querySelectorAll('.departure')],now=clock(),near=rows.filter(n=>n.dataset.time<=now).at(-1),m=t=>Number(t.slice(0,2))*60+Number(t.slice(3));const target=near&&m(now)-m(near.dataset.time)<=5?near:rows.find(n=>n.dataset.time>=now)||rows.at(-1);target?.scrollIntoView({behavior:'smooth',block:'start'})};setInterval(()=>{if(!busy&&Date.now()>=next)reload();tickTexts();if(data&&Math.floor(Date.now()/1000)%10===0)render()},1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)reload()});window.addEventListener('online',()=>reload());$('date').textContent=new Date().toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · Alle vier Schiffe';render();reload(true);
</script></body></html>`;
