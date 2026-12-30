(()=>{

const GG=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
let S={rows:[],lib:[],view:'stagioni',active:null,sel:null,pending:null,daFile:false};
try{S.active=localStorage.getItem('attiva')}catch(e){}

const DB={async all(){return[...Store.get('stagioni',[])]},async put(v){await Store.set('stagioni',[...Store.get('stagioni',[]).filter(x=>x.key!==v.key),v])},async del(k){await Store.set('stagioni',Store.get('stagioni',[]).filter(x=>x.key!==k))}};
// Libreria locale delle stagioni importate da file (Store 'libreria_stagioni').
// È separata dai record della stagione attiva (DB / Store 'stagioni'): cancellare
// o sostituire la stagione attiva non tocca mai la libreria, e cancellare una
// voce dalla libreria non tocca mai la stagione attiva. Chiave: id della stagione.
// La libreria si alimenta SOLO con l'import da file: il catalogo online è stato
// tolto dalla schermata nella v18 (il catalogo è diventato la libreria).
const LIB={all(){return[...Store.get('libreria_stagioni',[])]},
 async put(j){const voce={id:j.id,nome:j.nome,descrizione:j.descrizione||'',tag:j.tag||[],settimane_totali:j.settimane_totali||'',aggiunta:isoD(new Date()),season:j};
  const lib=LIB.all().filter(x=>x.id!==j.id);lib.push(voce);await Store.set('libreria_stagioni',lib);S.lib=lib},
 async del(id){const lib=LIB.all().filter(x=>x.id!==id);await Store.set('libreria_stagioni',lib);S.lib=lib}};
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
   const id=(w+1)+':'+si,md=(r.mod||{})[id]||{};
   const nd=md.d?new Date(md.d+'T00:00'):dt;
   out.push({w:w+1,b,se,dt:nd,orig:dt,id,off:!!md.off,i:i+1})})}}
 for(const e of r.extra||[]){
  const[a,bm,c]=e.date.split('-').map(Number);
  out.push({ex:e,dt:new Date(a,bm-1,c),se:{giorno_tipo:'Extra',durata_min:e.durata,intensita:'',
   esercizi:e.esercizi.map(id=>{const L=window.Esercizi?Esercizi.lista():[],z=L.find(q=>q.id===id)||L.find(q=>q.id==='s:'+s.id+':'+id),sd=s.esercizi.find(q=>q.id===id);return{rif:id,durata_min:+(z&&z.duration)||(sd&&sd.durata_tipica_min)||0}})}})}
 return out.sort((a,b)=>a.dt-b.dt);
}
// Modifiche alle sedute: salvate in r.mod (quindi nel backup), il file stagione non cambia.
// Presenze e RPE usano la chiave "stagione|data|tipo": quando si sposta o si annulla li portiamo con noi.
const chiave=(r,dt,tipo)=>r.key+'|'+isoD(dt)+'|'+tipo;
async function sposta(r,x,nuova){
 if(isoD(nuova)===isoD(x.dt))return true;
 const a=chiave(r,x.dt,x.se.giorno_tipo),b=chiave(r,nuova,x.se.giorno_tipo);
 const P={...Store.get('presenze',{})},C=Store.get('carico',[]);
 if(P[b]||C.some(c=>c.k===b)||plan(r).some(y=>!y.ex&&y.id!==x.id&&chiave(r,y.dt,y.se.giorno_tipo)===b)){toast('In quella data c\'è già una seduta '+x.se.giorno_tipo+'.');return false}
 if(!x.off){
  if(P[a]){P[b]=P[a];delete P[a];await Store.set('presenze',P)}
  await Store.set('carico',C.map(c=>c.k===a?{...c,k:b,date:isoD(nuova)}:c))}
 const mod={...(r.mod||{})},md={...(mod[x.id]||{})};
 if(isoD(nuova)===isoD(x.orig))delete md.d;else md.d=isoD(nuova);
 mod[x.id]=md;r.mod=mod;await DB.put(r);return true}
async function annulla(r,x,off){
 const k=chiave(r,x.dt,x.se.giorno_tipo),P={...Store.get('presenze',{})},C=Store.get('carico',[]);
 const mod={...(r.mod||{})},md={...(mod[x.id]||{})};
 if(off){md.off=true;md.p=P[k]||null;md.c=C.find(c=>c.k===k)||null;
  delete P[k];await Store.set('presenze',P);await Store.set('carico',C.filter(c=>c.k!==k))}
 else{if(md.p){P[k]=md.p;await Store.set('presenze',P)}
  if(md.c)await Store.set('carico',[...C.filter(c=>c.k!==k),{...md.c,k,date:isoD(x.dt)}]);
  delete md.off;delete md.p;delete md.c}
 mod[x.id]=md;r.mod=mod;await DB.put(r)}
function cambiaData(r,x){
 let d=$('#ds2');if(!d){d=document.createElement('dialog');d.id='ds2';document.body.appendChild(d)}
 d.innerHTML=`<h2 style="margin-top:0;color:var(--ink)">Cambia data</h2><label>Nuova data<input type="date" id="nd" value="${isoD(x.dt)}"></label>
 <div class="row"><button id="ndx" autofocus>Chiudi</button>${isoD(x.dt)!==isoD(x.orig)?'<button id="ndo">Data originale</button>':''}<button class="p" id="nds">Salva</button></div>`;
 const vai=async dt=>{if(!await sposta(r,x,dt))return;d.close();await load();S.sel=plan(act()).findIndex(y=>y.id===x.id);render();toast('Seduta spostata.')};
 $('#ndx').onclick=()=>d.close();
 $('#nds').onclick=()=>{const v=$('#nd').value;if(!v)return toast('Scegli la data.');vai(new Date(v+'T00:00'))};
 if($('#ndo'))$('#ndo').onclick=()=>vai(x.orig);
 d.showModal()}
const fd=d=>d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'});
const tags=t=>Object.values(t||{}).flat().map(x=>`<span class="chip">${esc(x)}</span>`).join('');

function vStagioni(m){
 let h='<h2>Stagione attiva</h2><p class="sub">Puoi caricare una sola stagione alla volta: sul telefono ne è attiva una sola. Le altre restano in libreria.</p>';
 if(!S.rows.length)h+='<div class="card"><p>Nessuna stagione attiva. Importa un file stagione qui sotto oppure aggiungine una dalla libreria.</p></div>';
 const a=act();
 for(const r of S.rows){const s=r.season;
  h+=`<div class="card"><b>${esc(s.nome)}</b> ${a&&a.key===r.key?'<span class="chip on-tag">attiva</span>':''}
  <p>${esc(s.descrizione)}</p><div>${tags(s.tag)}</div>
  <p style="margin-top:6px">Inizio ${esc(r.start)} · ${s.settimane_totali||''} settimane</p>
  <div class="row"><button class="p" data-a="apri" data-k="${esc(r.key)}">Apri piano</button>
  <button data-a="exp" data-k="${esc(r.key)}">Esporta</button>
  <button class="d" data-a="del" data-k="${esc(r.key)}">Elimina</button></div></div>`}
 h+='<h2>La mia libreria</h2><p class="sub">Le stagioni importate da file restano qui: puoi ricaricarle quando vuoi, anche dopo averne attivata un\'altra.</p>';
 const lib=S.lib||[];
 if(!lib.length)h+='<div class="card"><p>Nessuna stagione in libreria. Importa un file stagione qui sotto.</p></div>';
 else lib.forEach(v=>{const s=v.season||{};
  h+=`<div class="card"><b>${esc(v.nome)}</b> ${a&&a.season&&a.season.id===v.id?'<span class="chip on-tag">attiva</span>':''}
  <p>${esc(v.descrizione||s.descrizione||'')}</p><div>${tags(v.tag||s.tag||[])}</div>
  <p style="margin-top:6px">${v.settimane_totali||s.settimane_totali||''} settimane · aggiunta il ${esc(v.aggiunta||'')}</p>
  <div class="row"><button class="p" data-a="libadd" data-k="${esc(v.id)}">Aggiungi</button>
  <button class="d" data-a="libdel" data-k="${esc(v.id)}">Elimina</button></div></div>`});
 h+=`<h2>In omaggio</h2><div class="card"><p>Scuola spagnola Under 14/15: 8 settimane, 2 sedute a settimana.</p><div class="row"><button class="p" id="om">Carica il mesociclo</button></div></div>`;
 h+=`<h2>Da file</h2><div class="card"><p>Carica un file stagione (.json) dal telefono.</p>
 <div class="row"><label class="btn p" style="margin:0;color:var(--gi)">Importa da file<input type="file" id="fi" accept=".json,application/json" hidden></label></div></div>`;
 m.innerHTML=h;
 $('#om').onclick=async()=>{try{const x=await fetch('stagioni/stagione-omaggio-spagnola-u14-u15.json');if(!x.ok)throw 0;ask(await x.json(),true)}catch(e){toast('Mesociclo non disponibile: controlla la connessione.')}};
 $('#fi').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{ask(JSON.parse(await f.text()),true)}catch(x){toast('Il file non è un JSON valido.')}};
}
function vPiano(m){
 const r=act();
 if(!r){m.innerHTML='<div class="card"><p>Scegli prima una stagione dalla scheda Stagioni.</p></div>';return}
 const p=plan(r),t0=new Date();t0.setHours(0,0,0,0);
 const nx=p.findIndex(x=>x.dt>=t0&&!x.off);
 const nm=x=>x.b?esc(x.b.nome):esc(x.ex.nota||'Allenamento extra');
 const np=(r.pause||[]).length;
 let h=`<h2>${esc(r.season.nome)}</h2><div class="row" style="margin-top:0"><button data-a="xnew">+ Allenamento extra</button><button data-a="pnew">Pause${np?' ('+np+')':''}</button></div>`;
 if(nx>=0){const x=p[nx];h+=`<div class="card next"><p>Prossima seduta</p><b>${fd(x.dt)} · ${esc(x.se.giorno_tipo)}</b>
  <p>${nm(x)}</p><div class="row"><button class="p" data-a="sed" data-i="${nx}">Apri seduta</button></div></div>`}
 const ex=p.map((x,i)=>[x,i]).filter(([x])=>x.ex);
 if(ex.length)h+='<h2>Allenamenti extra</h2><div class="list">'+ex.map(([x,i])=>`<button class="it" data-a="sed" data-i="${i}"><span class="dt">${fd(x.dt)}</span><span style="flex:1"><b>${esc(x.ex.nota||'Extra')}</b><span class="sub"> · ${x.se.durata_min} min</span></span></button>`).join('')+'</div>';
 let last=0;
 p.map((x,i)=>[x,i]).filter(([x])=>!x.ex).sort(([a],[b])=>a.w-b.w||a.dt-b.dt).forEach(([x,i])=>{
  if(x.w!==last){if(last)h+='</div>';last=x.w;
   h+=`<h2>Settimana ${x.w} · Blocco ${x.b.numero}: ${esc(x.b.nome)}</h2><div class="list">`}
  h+=`<button class="it" data-a="sed" data-i="${i}"${x.off?' style="opacity:.45"':''}><span class="dt">${fd(x.dt)}</span><span style="flex:1"><b>${esc(x.se.giorno_tipo)}</b><span class="sub"> · ${x.off?'annullata':x.se.durata_min+' min · '+esc(x.se.intensita)+(isoD(x.dt)!==isoD(x.orig)?' · spostata':'')}</span></span></button>`});
 if(last)h+='</div>';
 m.innerHTML=h;
}
function vSeduta(m){
 const r=act(),p=r&&plan(r),x=p&&p[S.sel];
 if(!x){S.view='piano';return render()}
 const mp=Object.fromEntries(r.season.esercizi.map(e=>[e.id,e]));
 let h=`<div class="row" style="margin:14px 0 0"><button data-a="back">‹ Piano</button><button data-a="prt" data-m="c">PDF compatto</button><button data-a="prt" data-m="f">PDF completo</button></div>
 <h2 style="color:var(--ink);font-size:22px">${fd(x.dt)} · ${esc(x.se.giorno_tipo)}</h2>
 <p class="sub">${x.b?esc(x.b.nome)+' · settimana '+x.w+' · ':esc(x.ex.nota||'')+(x.ex.nota?' · ':'')}${x.se.durata_min} min</p>
 ${x.ex?'':`<div class="row" style="margin-bottom:10px">${x.off?'<button class="p" data-a="son">Ripristina seduta</button>':'<button data-a="sdata">Cambia data</button><button class="d" data-a="soff">Annulla seduta</button>'}</div>${x.off?'<p class="sub">Seduta annullata: non compare nel calendario e non conta nelle statistiche.</p>':''}`}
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
 if(window.Rosa&&!x.off)Rosa.presenze(r.key+'|'+isoD(x.dt)+'|'+(x.ex?x.ex.id:x.se.giorno_tipo),$('#pres'));
}
// PDF della singola seduta aperta con jsPDF (stesso metodo di Coach Draw):
// 'c' = compatto (solo titoli e minuti), 'f' = completo (descrizione, regole,
// RPE, obiettivo e disegno del campo quando c'è). Niente finestre nuove:
// doc.save() scarica il PDF e da lì si stampa o si condivide.
const PITCH_W = 400, PITCH_H = 600;
const SYMBOL_DEFAULT_COLOR = { manichino:'#7FA870', casacca:'#5B8FC9', cono:'#C97A3D', cerchio:'#5B8FC9', cinesino:'#B55A48', materassino:'#7FA870', numero:'#C97A3D', lettera:'#5B8FC9', quadrato:'#5B8FC9', rettangolo:'#5B8FC9', rombo:'#5B8FC9', cerchio_zona:'#5B8FC9' };
function hex2rgb(hex){
  const n = parseInt((hex||'#F3EFE6').replace('#',''), 16);
  return [(n>>16)&255, (n>>8)&255, n&255];
}
function drawSymbolPDF(doc, s, fx, fy, u){
  const color = s.color || SYMBOL_DEFAULT_COLOR[s.type] || '#F3EFE6';
  const [r,g,b] = hex2rgb(color);
  const cx = fx(s.x), cy = fy(s.y);
  switch(s.type){
    case 'cono':
      doc.setFillColor(r,g,b);
      doc.triangle(cx, cy-15*u, cx+13*u, cy+15*u, cx-13*u, cy+15*u, 'F');
      break;
    case 'cinesino':
      doc.setFillColor(r,g,b);
      doc.circle(cx, cy, 11*u, 'F');
      break;
    case 'cerchio':
      doc.setDrawColor(r,g,b); doc.setLineWidth(1.4*u);
      doc.circle(cx, cy, 14*u, 'S');
      break;
    case 'pallone':
      doc.setFillColor(243,239,230); doc.setDrawColor(18,16,13); doc.setLineWidth(0.6);
      doc.circle(cx, cy, 10*u, 'FD');
      break;
    case 'manichino':
      doc.setFillColor(r,g,b);
      doc.circle(cx, cy-13*u, 4.5*u, 'F');
      doc.setDrawColor(r,g,b); doc.setLineWidth(2*u);
      doc.line(cx, cy-9*u, cx, cy+7*u);
      doc.line(cx-8*u, cy-1*u, cx+8*u, cy-1*u);
      doc.line(cx, cy+7*u, cx-7*u, cy+17*u);
      doc.line(cx, cy+7*u, cx+7*u, cy+17*u);
      break;
    case 'casacca':
      doc.setFillColor(r,g,b);
      doc.rect(cx-6*u, cy-13*u, 12*u, 26*u, 'F');
      break;
    case 'porta_p':
      doc.setDrawColor(243,239,230); doc.setLineWidth(1.6*u);
      doc.rect(cx-19*u, cy-13*u, 38*u, 26*u, 'S');
      break;
    case 'porta_g':
      doc.setDrawColor(243,239,230); doc.setLineWidth(1.8*u);
      doc.rect(cx-27*u, cy-17*u, 54*u, 34*u, 'S');
      break;
    case 'scaletta':
      doc.setDrawColor(201,122,61); doc.setLineWidth(1.3*u);
      doc.rect(cx-25*u, cy-8*u, 50*u, 16*u, 'S');
      doc.line(cx-13*u, cy-8*u, cx-13*u, cy+8*u);
      doc.line(cx, cy-8*u, cx, cy+8*u);
      doc.line(cx+13*u, cy-8*u, cx+13*u, cy+8*u);
      break;
    case 'ostacolo':
      doc.setDrawColor(243,239,230); doc.setLineWidth(2*u);
      doc.line(cx-15*u, cy, cx+15*u, cy);
      doc.setLineWidth(1.5*u);
      doc.line(cx-11*u, cy, cx-11*u, cy+11*u);
      doc.line(cx+11*u, cy, cx+11*u, cy+11*u);
      break;
    case 'bandierina':
      doc.setDrawColor(243,239,230); doc.setLineWidth(1.6*u);
      doc.line(cx-9*u, cy-13*u, cx-9*u, cy+13*u);
      doc.setFillColor(181,90,72);
      doc.triangle(cx-9*u, cy-13*u, cx+11*u, cy-7*u, cx-9*u, cy-1*u, 'F');
      break;
    case 'paletto':
      doc.setFillColor(224,178,61);
      doc.circle(cx, cy, 4*u, 'F');
      doc.setDrawColor(224,178,61); doc.setLineWidth(1.3*u);
      doc.circle(cx, cy, 9*u, 'S');
      break;
    case 'materassino':
      doc.setFillColor(r,g,b);
      doc.roundedRect ? doc.roundedRect(cx-16*u, cy-9*u, 32*u, 18*u, 2*u, 2*u, 'F') : doc.rect(cx-16*u, cy-9*u, 32*u, 18*u, 'F');
      break;
    case 'torretta':
      doc.setFillColor(201,122,61);
      doc.triangle(cx, cy-16*u, cx+13*u, cy+16*u, cx-13*u, cy+16*u, 'F');
      break;
    case 'numero':
      doc.setFillColor(r,g,b);
      doc.circle(cx, cy, 14*u, 'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(11*u*2.2); doc.setTextColor(255,255,255);
      doc.text(String(s.label||'1'), cx, cy, {align:'center', baseline:'middle'});
      doc.setTextColor(20,20,20);
      break;
    case 'lettera':
      doc.setFillColor(r,g,b);
      doc.circle(cx, cy, 14*u, 'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(11*u*2.2); doc.setTextColor(255,255,255);
      doc.text(String(s.label||'A'), cx, cy, {align:'center', baseline:'middle'});
      doc.setTextColor(20,20,20);
      break;
    case 'quadrato': {
      const sc = (s.scale||1)*16*u;
      doc.setDrawColor(r,g,b); doc.setLineWidth(1.8*u);
      doc.rect(cx-sc, cy-sc, sc*2, sc*2, 'S');
      break;
    }
    case 'rettangolo': {
      const sc = s.scale||1;
      doc.setDrawColor(r,g,b); doc.setLineWidth(1.8*u);
      doc.rect(cx-20*u*sc, cy-12*u*sc, 40*u*sc, 24*u*sc, 'S');
      break;
    }
    case 'rombo': {
      const sc = (s.scale||1)*18*u;
      doc.setDrawColor(r,g,b); doc.setLineWidth(1.8*u);
      doc.triangle(cx, cy-sc, cx+sc, cy, cx, cy+sc, 'S');
      doc.triangle(cx, cy+sc, cx-sc, cy, cx, cy-sc, 'S');
      break;
    }
    case 'cerchio_zona': {
      const sc = (s.scale||1)*18*u;
      doc.setDrawColor(r,g,b); doc.setLineWidth(1.8*u);
      doc.circle(cx, cy, sc, 'S');
      break;
    }
  }
}
function drawFieldPDF(doc, field, x0, y0, w, h){
  const u = w / PITCH_W;
  const fx = (px) => x0 + px*u;
  const fy = (py) => y0 + py*u;
  doc.setFillColor(231,241,233);
  doc.rect(x0, y0, w, h, 'F');
  doc.setDrawColor(62,90,69); doc.setLineWidth(1*u);
  doc.rect(fx(10), fy(10), 380*u, 580*u, 'S');
  doc.line(fx(10), fy(300), fx(390), fy(300));
  doc.circle(fx(200), fy(300), 55*u, 'S');
  doc.rect(fx(110), fy(10), 180*u, 70*u, 'S');
  doc.rect(fx(110), fy(520), 180*u, 70*u, 'S');
  doc.rect(fx(155), fy(10), 90*u, 25*u, 'S');
  doc.rect(fx(155), fy(565), 90*u, 25*u, 'S');
  (field.strokes||[]).forEach(s => {
    const [r,g,b] = hex2rgb(s.color);
    doc.setDrawColor(r,g,b); doc.setLineWidth((s.width||3)*u);
    for (let i=0; i<s.points.length-1; i++){
      doc.line(fx(s.points[i].x), fy(s.points[i].y), fx(s.points[i+1].x), fy(s.points[i+1].y));
    }
  });
  (field.symbols||[]).forEach(s => drawSymbolPDF(doc, s, fx, fy, u));
}
function generaPDFSeduta(modo){
  if (!window.jspdf || !window.jspdf.jsPDF){
    alert('La libreria per generare il PDF non si è caricata. Controlla la connessione e riprova.');
    return;
  }
  const r=act();if(!r)return;
  const p=plan(r),x=p&&p[S.sel];if(!x)return;
  const mp=Object.fromEntries(r.season.esercizi.map(e=>[e.id,e]));
  if(window.Esercizi)Esercizi.importa(r.season);
  const L=window.Esercizi?Esercizi.lista():[],fl=rif=>L.find(q=>q.id===rif)||L.find(q=>q.id==='s:'+r.season.id+':'+rif);
  try{
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit:'pt', format:'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const ML = 40, CW = pageWidth - 80;
    const fdl=d=>d.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    let y = 44;
    function nuovaPaginaSeServe(spazio){
      if(y + spazio > pageHeight - 40){ doc.addPage(); y = 44; }
    }
    function scriviRighe(righe, x0, lineHeight){
      righe.forEach(rg=>{ nuovaPaginaSeServe(lineHeight); doc.text(rg, x0, y); y += lineHeight; });
    }
    function paragrafo(testo, fontSize, lineHeight){
      doc.setFont('helvetica','normal'); doc.setFontSize(fontSize); doc.setTextColor(20,20,20);
      scriviRighe(doc.splitTextToSize(testo, CW), ML, lineHeight);
    }
    function titoloSezione(testo){
      doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.setTextColor(20,20,20);
      scriviRighe(doc.splitTextToSize(testo, CW), ML, 16);
    }
    // Intestazione
    const titolo = r.season.nome + ' - ' + fdl(x.dt) + ' - ' + x.se.giorno_tipo;
    doc.setFont('helvetica','bold'); doc.setFontSize(16); doc.setTextColor(20,20,20);
    scriviRighe(doc.splitTextToSize(titolo, CW), ML, 20);
    y += 4;
    doc.setFont('helvetica','normal'); doc.setFontSize(11); doc.setTextColor(100,100,100);
    const meta = (x.b ? x.b.nome + ' - settimana ' + x.w + ' - ' : '') + x.se.durata_min + ' min' + (x.se.intensita ? ' - ' + x.se.intensita : '');
    scriviRighe(doc.splitTextToSize(meta, CW), ML, 14);
    y += 6;
    doc.setTextColor(20,20,20);
    if(x.b && x.b.principio){
      titoloSezione('Principio del blocco');
      paragrafo(x.b.principio, 11, 14);
      y += 8;
    }
    if(modo==='c'){
      x.se.esercizi.forEach((l,i)=>{
        const e=mp[l.rif],z=fl(l.rif);
        const nome = z ? z.title : (e ? e.nome : l.rif);
        const riga = (i+1) + '. ' + l.durata_min + ' min - ' + nome;
        doc.setFont('helvetica','normal'); doc.setFontSize(11); doc.setTextColor(20,20,20);
        const righe = doc.splitTextToSize(riga, CW);
        righe.forEach((rg,j)=>{ nuovaPaginaSeServe(14); doc.text(rg, ML + (j===0 ? 0 : 18), y); y += 14; });
      });
    }else{
      x.se.esercizi.forEach((l,i)=>{
        const e=mp[l.rif],z=fl(l.rif);
        const dis=z&&(((z.field||{}).symbols||[]).length+((z.field||{}).strokes||[]).length)>0;
        if(i>0) y += 10;
        titoloSezione(l.durata_min + ' min - ' + (z ? z.title : (e ? e.nome : l.rif)));
        if(z){
          if(z.description) paragrafo(z.description, 11, 14);
          if(z.notes){ y += 4; paragrafo('Note: ' + z.notes, 11, 14); }
        }else if(e){
          paragrafo(e.descrizione, 11, 14);
          doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(100,100,100);
          scriviRighe(doc.splitTextToSize(e.spazio + ' - ' + e.giocatori + ' - RPE atteso ' + e.rpe_atteso, CW), ML, 13);
          doc.setTextColor(20,20,20);
          (e.regole||[]).forEach(g=>{ paragrafo('- ' + g, 11, 14); });
          if(e.obiettivo_osservabile) paragrafo('Da osservare: ' + e.obiettivo_osservabile.descrizione + ' (' + e.obiettivo_osservabile.conteggio_target + ')', 11, 14);
        }else{
          paragrafo('Esercizio non trovato.', 11, 14);
        }
        if(dis){
          const imgWidth = 260, imgHeight = 390;
          nuovaPaginaSeServe(imgHeight + 10);
          const imgX = (pageWidth - imgWidth) / 2;
          drawFieldPDF(doc, z.field || {symbols:[],strokes:[]}, imgX, y, imgWidth, imgHeight);
          y += imgHeight + 10;
        }
      });
    }
    const tipoFile = x.se.giorno_tipo.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'seduta';
    const nomefile = 'seduta-' + isoD(x.dt) + '-' + tipoFile + '.pdf';
    doc.save(nomefile);
    toast('PDF esportato');
  }catch(err){
    console.error(err);
    alert('Non sono riuscito a generare il PDF: ' + (err && err.message ? err.message : err));
  }
}
function render(){if(!['stagioni','piano'].includes(App.cur)){if(App.cur==='home')App.show('home');return}({stagioni:vStagioni,piano:vPiano,seduta:vSeduta})[S.view]($('#main'));App.mark(S.view==='seduta'?'piano':S.view)}
function valid(j){return j&&j.formato===1&&Array.isArray(j.blocchi)&&Array.isArray(j.esercizi)&&j.id&&j.nome}
function ask(j,daFile){
 if(!valid(j))return toast('File non riconosciuto: manca il formato stagione 1.');
 if(S.rows.length>=1){
  const cur=act()?act().season.nome:S.rows[0].season.nome;
  if(!confirm('Sul telefono c\'è già la stagione "'+cur+'". Vuoi sostituirla con "'+j.nome+'"? Sul telefono ne resta caricata una sola.'))return;
 }
 S.pending=j;S.daFile=!!daFile;$('#dn').textContent=j.nome;
 $('#ds').value=new Date().toISOString().slice(0,10);
 render();$('#dlg').showModal();
}
async function load(){S.rows=(await DB.all()).sort((a,b)=>a.key<b.key?1:-1);S.lib=LIB.all();if(window.Esercizi)S.rows.forEach(r=>Esercizi.importa(r.season));render()}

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
 if(S.daFile)await LIB.put(j);
 S.daFile=false;
 if(window.Esercizi)Esercizi.importa(j);
 S.active=key;try{localStorage.setItem('attiva',key)}catch(x){}
 S.pending=null;S.view='piano';await load();toast('Stagione creata.');
};
document.addEventListener('click',async e=>{
 if(!['stagioni','piano'].includes(App.cur))return;
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,k=b.dataset.k;
 if(a==='apri'){S.active=k;try{localStorage.setItem('attiva',k)}catch(x){}S.view='piano';render()}
 else if(a==='prt'){generaPDFSeduta(b.dataset.m)}
 else if(a==='sed'){S.sel=+b.dataset.i;S.view='seduta';render();scrollTo(0,0)}
 else if(a==='back'){S.view='piano';render()}
 else if(a==='edx'){Esercizi.apri(b.dataset.id,()=>{App.cur='piano';render()})}
 else if(a==='sdata'){const r=act();cambiaData(r,plan(r)[S.sel])}
 else if(a==='soff'||a==='son'){const r=act(),x=plan(r)[S.sel];if(a==='soff'&&!confirm('Annullare questa seduta? Potrai ripristinarla.'))return;await annulla(r,x,a==='soff');await load()}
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
 else if(a==='libadd'){const v=(S.lib||[]).find(x=>x.id===k);if(v&&v.season)ask(v.season)}
 else if(a==='libdel'){const v=(S.lib||[]).find(x=>x.id===k);
  if(v&&confirm('Eliminare "'+v.nome+'" dalla libreria? La stagione attiva non cambia.')){await LIB.del(k);render()}}
});
App.reg({id:'stagioni',label:'Stagioni',icon:'📚',init(){load()},show(){S.view='stagioni';App.cur='stagioni';render()}});
App.reg({id:'piano',label:'Piano',icon:'📋',show(){S.view='piano';App.cur='piano';render()}});

window.Stagioni={eventi(){const r=act();if(!r)return[];const L=window.Esercizi?Esercizi.lista():[];
 return plan(r).map((x,i)=>{if(x.off)return null;const cats={};(x.se.esercizi||[]).forEach(l=>{const z=L.find(q=>q.id===l.rif)||L.find(q=>q.id==='s:'+r.season.id+':'+l.rif),c=z?z.category:'Altro';cats[c]=(cats[c]||0)+(l.durata_min||0)});
  // RPE atteso della seduta: media degli esercizi pesata sui minuti, al mezzo punto
  let su=0,mi=0;(x.se.esercizi||[]).forEach(l=>{const e=r.season.esercizi.find(q=>q.id===String(l.rif).replace('s:'+r.season.id+':',''));if(e&&e.rpe_atteso>0&&l.durata_min>0){su+=e.rpe_atteso*l.durata_min;mi+=l.durata_min}});
  return{rpe:mi?Math.round(su/mi*2)/2:'',d:isoD(x.dt),i,t:x.ex?(x.ex.nota||'Extra'):x.se.giorno_tipo,min:x.se.durata_min,k:r.key+'|'+isoD(x.dt)+'|'+(x.ex?x.ex.id:x.se.giorno_tipo),g:x.ex?'Extra':x.se.giorno_tipo,cats}}).filter(Boolean)},apri(i){S.sel=i;S.view='seduta';App.cur='piano';render()}};
})();
