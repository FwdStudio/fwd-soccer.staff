(()=>{

const GG=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
let S={rows:[],view:'stagioni',active:null,sel:null,cat:null,pending:null};
try{S.active=localStorage.getItem('attiva')}catch(e){}

const DB={async all(){return[...Store.get('stagioni',[])]},async put(v){await Store.set('stagioni',[...Store.get('stagioni',[]).filter(x=>x.key!==v.key),v])},async del(k){await Store.set('stagioni',Store.get('stagioni',[]).filter(x=>x.key!==k))}};
function act(){return S.rows.find(r=>r.key===S.active)||S.rows[0]||null}
const isoD=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const mondayIso=s=>{const[y,m,d]=s.split('-').map(Number);const x=new Date(y,m-1,d);x.setDate(x.getDate()-((x.getDay()+6)%7));return isoD(x)};
// Giorni di allenamento fissi (si impostano in Impostazioni e valgono per tutte le stagioni).
// Regola di adattamento automatico alle sedute di una settimana (n = numero di sedute del blocco):
// - se n <= giorni fissi: si usano i primi n giorni fissi (in ordine);
// - se n > giorni fissi: si aggiungono giorni liberi in questo ordine: prima il giorno subito prima
//   del primo giorno fisso, poi il giorno subito dopo l'ultimo giorno fisso, poi gli altri giorni
//   liberi in ordine crescente (lun-sab prima, domenica solo se serve ancora).
// Esempi con fissi [2,4] (mar, gio): n=2 -> [2,4]; n=3 -> [1,2,4]; n=4 -> [1,2,4,5].
// Le sedute del template vengono assegnate in ordine ai giorni finali ordinati in modo crescente.
function giorniFissi(){
 const g=(Store.get('settings',{})||{}).giorni_allenamento;
 const a=Array.isArray(g)?g.filter(x=>x>=1&&x<=7):[];
 return a.length?[...new Set(a)].sort((x,y)=>x-y):[2,4];
}
function giorniSettimana(n){
 const f=giorniFissi();
 if(n<=f.length)return f.slice(0,n);
 const out=[...f],liberi=[];
 if(f[0]>1)liberi.push(f[0]-1);
 if(f[f.length-1]<7)liberi.push(f[f.length-1]+1);
 for(let d=1;d<=7;d++)if(!out.includes(d)&&!liberi.includes(d))liberi.push(d);
 for(const d of liberi){if(out.length>=n)break;out.push(d)}
 return out.sort((a,b)=>a-b);
}
function plan(r){
 const s=r.season,[y,m,d]=r.start.split('-').map(Number);
 const mon=new Date(y,m-1,d);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
 const ps=new Set(r.pause||[]);
 let w=0,cal=0;const out=[];
 for(const b of s.blocchi){for(let i=0;i<b.settimane;i++,w++){
  let wk;for(;;){wk=new Date(mon);wk.setDate(mon.getDate()+7*cal);if(!ps.has(isoD(wk)))break;cal++}
  cal++;
  const wdSet=giorniSettimana(b.sedute.length);
  b.sedute.forEach((se,si)=>{
   const wd=wdSet[si];if(wd==null)return;
   const dt=new Date(wk);dt.setDate(wk.getDate()+wd-1);
   out.push({w:w+1,b,se,dt,i:i+1})})}}
 for(const e of r.extra||[]){
  const[a,bm,c]=e.date.split('-').map(Number);
  out.push({ex:e,dt:new Date(a,bm-1,c),se:{giorno_tipo:'Extra',durata_min:e.durata,intensita:'',
   esercizi:e.esercizi.map(id=>{const L=window.Esercizi?Esercizi.lista():[],z=L.find(q=>q.id===id)||L.find(q=>q.id==='s:'+s.id+':'+id),sd=s.esercizi.find(q=>q.id===id);return{rif:id,durata_min:+(z&&z.duration)||(sd&&sd.durata_tipica_min)||0}})}})}
 return out.sort((a,b)=>a.dt-b.dt);
}
const fd=d=>d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'});
const tags=t=>Object.values(t||{}).flat().map(x=>`<span class="chip">${esc(x)}</span>`).join('');

function vStagioni(m){
 let h='<h2>Le mie stagioni</h2><p class="sub">Puoi caricare una sola stagione alla volta: il catalogo resta disponibile, ma sul telefono ne è attiva una sola.</p>';
 if(!S.rows.length)h+='<div class="card"><p>Nessuna stagione. Aggiungine una dal catalogo o importa un file.</p></div>';
 const a=act();
 for(const r of S.rows){const s=r.season;
  h+=`<div class="card"><b>${esc(s.nome)}</b> ${a&&a.key===r.key?'<span class="chip on-tag">attiva</span>':''}
  <p>${esc(s.descrizione)}</p><div>${tags(s.tag)}</div>
  <p style="margin-top:6px">Inizio ${esc(r.start)} · ${s.settimane_totali||''} settimane</p>
  <div class="row"><button class="p" data-a="apri" data-k="${esc(r.key)}">Apri piano</button>
  <button data-a="exp" data-k="${esc(r.key)}">Esporta</button>
  <button class="d" data-a="del" data-k="${esc(r.key)}">Elimina</button></div></div>`}
 h+='<h2>Catalogo</h2>';
 if(S.cat===null)h+='<div class="card"><p>Caricamento…</p></div>';
 else if(S.cat==='err')h+='<div class="card"><p>Catalogo non raggiungibile. Serve la connessione, oppure usa Importa da file.</p></div>';
 else if(!S.cat.length)h+='<div class="card"><p>Il catalogo è vuoto.</p></div>';
 else S.cat.forEach((c,i)=>{h+=`<div class="card"><b>${esc(c.nome)}</b><p>${esc(c.descrizione)}</p><div>${tags(c.tag)}</div>
  <div class="row"><button class="p" data-a="add" data-i="${i}">Aggiungi</button></div></div>`});
 h+=`<h2>Da file</h2><div class="card"><p>Carica un file stagione (.json) dal telefono.</p>
 <div class="row"><label class="btn p" style="margin:0;color:var(--gi)">Importa da file<input type="file" id="fi" accept=".json,application/json" hidden></label></div></div>`;
 m.innerHTML=h;
 $('#fi').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{ask(JSON.parse(await f.text()))}catch(x){toast('Il file non è un JSON valido.')}};
}
function vPiano(m){
 const r=act();
 if(!r){m.innerHTML='<div class="card"><p>Scegli prima una stagione dalla scheda Stagioni.</p></div>';return}
 const p=plan(r),t0=new Date();t0.setHours(0,0,0,0);
 const nx=p.findIndex(x=>x.dt>=t0);
 const nm=x=>x.b?esc(x.b.nome):esc(x.ex.nota||'Allenamento extra');
 const np=(r.pause||[]).length;
 let h=`<h2>${esc(r.season.nome)}</h2><div class="row" style="margin-top:0"><button data-a="xnew">+ Allenamento extra</button><button data-a="pnew">Pause${np?' ('+np+')':''}</button></div>`;
 if(nx>=0){const x=p[nx];h+=`<div class="card next"><p>Prossima seduta</p><b>${fd(x.dt)} · ${esc(x.se.giorno_tipo)}</b>
  <p>${nm(x)}</p><div class="row"><button class="p" data-a="sed" data-i="${nx}">Apri seduta</button></div></div>`}
 const ex=p.map((x,i)=>[x,i]).filter(([x])=>x.ex);
 if(ex.length)h+='<h2>Allenamenti extra</h2><div class="list">'+ex.map(([x,i])=>`<button class="it" data-a="sed" data-i="${i}"><span class="dt">${fd(x.dt)}</span><span style="flex:1"><b>${esc(x.ex.nota||'Extra')}</b><span class="sub"> · ${x.se.durata_min} min</span></span></button>`).join('')+'</div>';
 let last=0;
 p.forEach((x,i)=>{
  if(x.ex)return;
  if(x.w!==last){if(last)h+='</div>';last=x.w;
   h+=`<h2>Settimana ${x.w} · Blocco ${x.b.numero}: ${esc(x.b.nome)}</h2><div class="list">`}
  h+=`<button class="it" data-a="sed" data-i="${i}"><span class="dt">${fd(x.dt)}</span><span style="flex:1"><b>${esc(x.se.giorno_tipo)}</b><span class="sub"> · ${x.se.durata_min} min · ${esc(x.se.intensita)}</span></span></button>`});
 if(last)h+='</div>';
 m.innerHTML=h;
}
function vSeduta(m){
 const r=act(),p=r&&plan(r),x=p&&p[S.sel];
 if(!x){S.view='piano';return render()}
 const mp=Object.fromEntries(r.season.esercizi.map(e=>[e.id,e]));
 let h=`<div class="row" style="margin:14px 0 0"><button data-a="back">‹ Piano</button><button data-a="prt" data-m="c">Stampa compatta</button><button data-a="prt" data-m="f">Stampa completa</button></div>
 <h2 style="color:var(--ink);font-size:22px">${fd(x.dt)} · ${esc(x.se.giorno_tipo)}</h2>
 <p class="sub">${x.b?esc(x.b.nome)+' · settimana '+x.w+' · ':esc(x.ex.nota||'')+(x.ex.nota?' · ':'')}${x.se.durata_min} min</p>
 ${x.b?`<div class="card"><p>Principio del blocco</p><b>${esc(x.b.principio)}</b></div>`:''}<div class="list" style="margin-top:12px">`;
 if(window.Esercizi)Esercizi.importa(r.season);
 const L=window.Esercizi?Esercizi.lista():[],fl=rif=>L.find(q=>q.id===rif)||L.find(q=>q.id==='s:'+r.season.id+':'+rif);
 for(const l of x.se.esercizi){const e=mp[l.rif],z=fl(l.rif);
  if(!e&&!z){h+=`<details><summary>${esc(l.rif)} · ${l.durata_min} min</summary><p>Esercizio non trovato.</p></details>`;continue}
  const dis=z&&(((z.field||{}).symbols||[]).length+((z.field||{}).strokes||[]).length)>0;
  const body=z?`<p style="white-space:pre-line">${esc(z.description)}</p>${z.notes?`<p class="sub" style="white-space:pre-line">${esc(z.notes)}</p>`:''}`
   :`<p>${esc(e.descrizione)}</p><p class="sub">${esc(e.spazio)} · ${esc(e.giocatori)} · RPE atteso ${esc(e.rpe_atteso)}</p><ul>${(e.regole||[]).map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`;
  h+=`<details><summary>${l.durata_min} min · ${esc(z?z.title:e.nome)}</summary>${dis?`<div style="aspect-ratio:2/3;max-width:240px;margin:10px auto;background:#1E3324;border-radius:8px;overflow:hidden">${Esercizi.thumb(z)}</div>`:''}${body}${z?`<div class="row"><button data-a="edx" data-id="${esc(z.id)}">${dis?'Modifica disegno':'Disegna'}</button></div>`:''}</details>`}
 m.innerHTML=h+'</div><div id="pres"></div>'+(x.ex?`<div class="row"><button class="d" data-a="xdel" data-id="${esc(x.ex.id)}">Elimina allenamento extra</button></div>`:'');
 if(window.Rosa)Rosa.presenze(r.key+'|'+isoD(x.dt)+'|'+(x.ex?x.ex.id:x.se.giorno_tipo),$('#pres'));
}
// Stampa della singola seduta aperta: 'c' = compatta (solo titoli e minuti),
// 'f' = completa (descrizione, regole, RPE, obiettivo e disegno quando c'è).
function stampaSeduta(modo){
 const r=act();if(!r)return;
 const p=plan(r),x=p&&p[S.sel];if(!x)return;
 const mp=Object.fromEntries(r.season.esercizi.map(e=>[e.id,e]));
 if(window.Esercizi)Esercizi.importa(r.season);
 const L=window.Esercizi?Esercizi.lista():[],fl=rif=>L.find(q=>q.id===rif)||L.find(q=>q.id==='s:'+r.season.id+':'+rif);
 const fdl=d=>d.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const titolo=esc(r.season.nome)+' — '+fdl(x.dt)+' · '+esc(x.se.giorno_tipo);
 let h='<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+titolo+'</title><style>body{font:14px/1.5 system-ui,sans-serif;color:#000;margin:24px}h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:18px 0 6px;border-bottom:1px solid #999;padding-bottom:4px}p{margin:4px 0}ul{margin:4px 0 4px 18px}ol{margin:4px 0 4px 18px}.sub{color:#555}.ex{margin:0 0 14px}.th{width:220px;max-width:100%;height:auto;display:block;margin:8px 0}.num{font-weight:700}.barra-stampa{position:sticky;top:0;background:#1F5C3A;color:#fff;padding:12px 16px;margin:-24px -24px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.barra-stampa button{font:inherit;font-size:16px;font-weight:600;padding:12px 18px;border-radius:10px;border:0;cursor:pointer}.barra-stampa .btn-stampa{background:#fff;color:#1F5C3A}.barra-stampa .btn-chiudi{background:transparent;color:#fff;border:1px solid #fff}.barra-stampa span{font-size:14px}@media print{.barra-stampa{display:none!important}}</style></head><body>';
 h+='<div class="barra-stampa"><button class="btn-stampa" onclick="window.print()">Stampa</button><button class="btn-chiudi" onclick="window.close()">Chiudi</button><span>Se la finestra di stampa non si apre da sola, tocca Stampa.</span></div>';
 h+='<h1>'+titolo+'</h1><p class="sub">'+esc(x.b?x.b.nome+' · settimana '+x.w+' · ':'')+x.se.durata_min+' min'+(x.se.intensita?' · '+esc(x.se.intensita):'')+'</p>';
 if(x.b&&x.b.principio)h+='<p><b>Principio del blocco:</b> '+esc(x.b.principio)+'</p>';
 if(modo==='c'){
  h+='<ol>';
  for(const l of x.se.esercizi){const e=mp[l.rif],z=fl(l.rif);h+='<li><span class="num">'+l.durata_min+' min</span> · '+esc(z?z.title:(e?e.nome:l.rif))+'</li>'}
  h+='</ol>';
 }else{
  for(const l of x.se.esercizi){const e=mp[l.rif],z=fl(l.rif);
   const dis=z&&(((z.field||{}).symbols||[]).length+((z.field||{}).strokes||[]).length)>0;
   h+='<div class="ex"><h2>'+l.durata_min+' min · '+esc(z?z.title:(e?e.nome:l.rif))+'</h2>';
   if(z){h+='<p style="white-space:pre-line">'+esc(z.description)+'</p>';if(z.notes)h+='<p class="sub" style="white-space:pre-line">'+esc(z.notes)+'</p>'}
   else if(e){h+='<p>'+esc(e.descrizione)+'</p><p class="sub">'+esc(e.spazio)+' · '+esc(e.giocatori)+' · RPE atteso '+esc(e.rpe_atteso)+'</p>';
    if(e.regole&&e.regole.length)h+='<ul>'+e.regole.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul>';
    if(e.obiettivo_osservabile)h+='<p><b>Da osservare:</b> '+esc(e.obiettivo_osservabile.descrizione)+' ('+esc(e.obiettivo_osservabile.conteggio_target)+')</p>'}
   else h+='<p>Esercizio non trovato.</p>';
   if(dis)h+=Esercizi.thumb(z);
   h+='</div>'}
 }
 // Stampa automatica sull'evento di caricamento della pagina (non su un timeout
 // arbitrario): su iOS il print() fuori dal gesto dell'utente viene ignorato,
 // quindi la barra in alto con il pulsante "Stampa" resta il modo sicuro.
 h+='<script>window.addEventListener(\'load\',function(){setTimeout(function(){try{window.print()}catch(e){}},300)});</script></body></html>';
 const w=window.open('','_blank');
 if(!w){toast('Il browser ha bloccato la finestra di stampa.');return}
 w.document.write(h);w.document.close();w.focus();
}
function render(){if(!['stagioni','piano'].includes(App.cur)){if(App.cur==='home')App.show('home');return}({stagioni:vStagioni,piano:vPiano,seduta:vSeduta})[S.view]($('#main'));App.mark(S.view==='seduta'?'piano':S.view)}
function valid(j){return j&&j.formato===1&&Array.isArray(j.blocchi)&&Array.isArray(j.esercizi)&&j.id&&j.nome}
function ask(j){
 if(!valid(j))return toast('File non riconosciuto: manca il formato stagione 1.');
 if(S.rows.length>=1){
  const cur=act()?act().season.nome:S.rows[0].season.nome;
  if(!confirm('Sul telefono c\'è già la stagione "'+cur+'". Vuoi sostituirla con "'+j.nome+'"? Il catalogo resta disponibile, ma ne resta caricata una sola.'))return;
 }
 S.pending=j;$('#dn').textContent=j.nome;
 $('#ds').value=new Date().toISOString().slice(0,10);
 render();$('#dlg').showModal();
}
async function load(){S.rows=(await DB.all()).sort((a,b)=>a.key<b.key?1:-1);if(window.Esercizi)S.rows.forEach(r=>Esercizi.importa(r.season));render()}
async function loadCat(){try{const r=await fetch('indice.json',{cache:'no-cache'});if(!r.ok)throw 0;S.cat=(await r.json()).stagioni||[]}catch(e){S.cat='err'}render()}

$('#no').onclick=()=>$('#dlg').close();
$('#xno').onclick=()=>$('#dx').close();
$('#pno').onclick=()=>$('#dp').close();
function drawPause(){const r=act();$('#pl').innerHTML=[...(r.pause||[])].sort().map(d=>`<span class="chip">settimana dal ${esc(d)}<button data-a="prm" data-d="${esc(d)}" aria-label="Rimuovi">×</button></span>`).join('')||'<p class="sub">Nessuna pausa.</p>'}
$('#fx').onsubmit=async e=>{
 if(e.submitter&&e.submitter.value!=='ok')return;
 const r=act();if(!r||!$('#xd').value)return;
 r.extra=(r.extra||[]).concat({id:'x'+Date.now(),date:$('#xd').value,nota:$('#xn').value.trim(),durata:+$('#xm').value||60,
  esercizi:[...document.querySelectorAll('#xe input:checked')].map(i=>i.value)});
 await DB.put(r);S.view='piano';await load();toast('Allenamento aggiunto.');
};
$('#frm').onsubmit=async e=>{
 if(e.submitter&&e.submitter.value!=='ok')return;
 const j=S.pending;if(!j||!$('#ds').value)return;
 const key=j.id+'-'+Date.now();
 for(const old of await DB.all())await DB.del(old.key);
 await DB.put({key,season:j,start:$('#ds').value});
 if(window.Esercizi)Esercizi.importa(j);
 S.active=key;try{localStorage.setItem('attiva',key)}catch(x){}
 S.pending=null;S.view='piano';await load();toast('Stagione creata.');
};
document.addEventListener('click',async e=>{
 if(!['stagioni','piano'].includes(App.cur))return;
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,k=b.dataset.k;
 if(a==='apri'){S.active=k;try{localStorage.setItem('attiva',k)}catch(x){}S.view='piano';render()}
 else if(a==='prt'){stampaSeduta(b.dataset.m)}
 else if(a==='sed'){S.sel=+b.dataset.i;S.view='seduta';render();scrollTo(0,0)}
 else if(a==='back'){S.view='piano';render()}
 else if(a==='edx'){Esercizi.apri(b.dataset.id,()=>{App.cur='piano';render()})}
 else if(a==='xnew'){const r=act();$('#xd').value=isoD(new Date());$('#xn').value='';$('#xm').value=60;
  if(window.Esercizi)Esercizi.importa(r.season);$('#xe').innerHTML=(window.Esercizi?Esercizi.lista():[]).map(z=>`<label><input type="checkbox" value="${esc(z.id)}">${esc(z.title)}</label>`).join('');$('#dx').showModal()}
 else if(a==='pnew'){drawPause();$('#dp').showModal()}
 else if(a==='padd'){const r=act(),v=$('#pd').value;if(!v)return toast('Scegli una data.');
  const d=mondayIso(v);r.pause=[...new Set([...(r.pause||[]),d])];await DB.put(r);await load();drawPause();$('#pd').value=''}
 else if(a==='prm'){const r=act();r.pause=(r.pause||[]).filter(d=>d!==b.dataset.d);await DB.put(r);await load();drawPause()}
 else if(a==='xdel'){const r=act();if(confirm('Eliminare questo allenamento extra?')){r.extra=(r.extra||[]).filter(z=>z.id!==b.dataset.id);await DB.put(r);S.view='piano';await load()}}
 else if(a==='del'){if(confirm('Eliminare questa stagione dal telefono?')){await DB.del(k);if(S.active===k)S.active=null;await load()}}
 else if(a==='exp'){const r=S.rows.find(x=>x.key===k);const u=URL.createObjectURL(new Blob([JSON.stringify(r.season,null,2)],{type:'application/json'}));
  const l=document.createElement('a');l.href=u;l.download=r.season.id+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 else if(a==='add'){const c=S.cat[+b.dataset.i];
  try{const r=await fetch(c.file);if(!r.ok)throw 0;ask(await r.json())}catch(x){toast('Non riesco a scaricare il file della stagione.')}}
});
App.reg({id:'stagioni',label:'Stagioni',icon:'📚',init(){load();loadCat()},show(){S.view='stagioni';App.cur='stagioni';render()}});
App.reg({id:'piano',label:'Piano',icon:'📋',show(){S.view='piano';App.cur='piano';render()}});

window.Stagioni={eventi(){const r=act();if(!r)return[];const L=window.Esercizi?Esercizi.lista():[];
 return plan(r).map((x,i)=>{const cats={};(x.se.esercizi||[]).forEach(l=>{const z=L.find(q=>q.id===l.rif)||L.find(q=>q.id==='s:'+r.season.id+':'+l.rif),c=z?z.category:'Altro';cats[c]=(cats[c]||0)+(l.durata_min||0)});
  return{d:isoD(x.dt),i,t:x.ex?(x.ex.nota||'Extra'):x.se.giorno_tipo,min:x.se.durata_min,k:r.key+'|'+isoD(x.dt)+'|'+(x.ex?x.ex.id:x.se.giorno_tipo),g:x.ex?'Extra':x.se.giorno_tipo,cats}})},apri(i){S.sel=i;S.view='seduta';App.cur='piano';render()}};
})();
