// Patch v23: classifica presenze spostata qui dalla Home; le % contano le sole sedute.
// Patch v22 — base: rosa.js v21. Cambiamenti:
//  1) scheda giocatore e importa nomi: il cursore non va piu da solo sul primo campo
//     (autofocus su Annulla), cosi l'iPhone non zooma all'apertura.
//     In index.html i campi sono ora a 16px.
//  2) Presenze: i pulsanti "Tutti" e "Nessuno" ora funzionano.
// v20/v21: righe che vanno a capo, blocco dello scroll con il dialogo aperto,
// diagnostica temporanea sulla larghezza della pagina.
(()=>{
const RU={P:'Portieri',D:'Difensori',C:'Centrocampisti',A:'Attaccanti'},RS={P:'Portiere',D:'Difensore',C:'Centrocampista',A:'Attaccante'},OR=['P','D','C','A'];

let filt='tutti';

const G=()=>Store.get('giocatori',[]);

const nome=g=>`${g.cognome||''} ${g.nome||''}`.trim()||'Senza nome';

const uid=()=>'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

const ord=(a,b)=>OR.indexOf(a.ruolo)-OR.indexOf(b.ruolo)||(a.numero||99)-(b.numero||99)||nome(a).localeCompare(nome(b));

function stats(){const P=Store.get('presenze',{}),ks=Object.keys(P).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k.split('|')[1]||''));return id=>{if(!ks.length)return null;const c=ks.filter(k=>P[k][id]).length;return{c,n:ks.length,p:Math.round(c/ks.length*100)}}}

// v20: blocco/sblocco dello scroll della pagina mentre un dialog della Rosa e aperto.
// Lo sblocco sta sull'evento 'close' del dialog, cosi avviene in ogni caso
// (Annulla, Salva, Elimina, Importa, tasto Esc) e non dipende dal singolo pulsante.
// v21: lockScroll azzera anche lo scroll orizzontale gia presente prima dell'apertura,
// cosi il dialogo non eredita uno spostamento laterale della pagina.
function lockScroll(){document.documentElement.scrollLeft=0;document.body.scrollLeft=0;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden'}
function unlockScroll(){document.body.style.overflow='';document.documentElement.style.overflow=''}

// v21 — diagnostica temporanea: se la pagina e piu larga dello schermo, avvisa
// dicendo di quanti pixel e quale elemento la allarga. Se non e larga, tace.
function diagLarghezza(){try{const de=document.documentElement;if(!de||de.scrollWidth<=window.innerWidth)return;let worst=null,worstRight=0;document.querySelectorAll('*').forEach(el=>{const r=el.getBoundingClientRect&&el.getBoundingClientRect();if(r&&r.right>worstRight){worstRight=r.right;worst=el}});const chi=worst?(worst.tagName||'?')+((worst.id?'#'+worst.id:'')+(worst.className&&typeof worst.className==='string'?'.'+worst.className.trim().split(/\s+/).join('.'):'')):'';toast('Debug larghezza: pagina '+(de.scrollWidth-window.innerWidth)+' px oltre lo schermo — '+chi)}catch(e){}}

function dlg(){let d=$('#dg');if(!d){d=document.createElement('dialog');d.id='dg';document.body.appendChild(d);d.addEventListener('close',unlockScroll)}return d}

const H=t=>`<h2 style="margin-top:0;color:var(--ink)">${t}</h2>`;

function split(s){const p=s.trim().split(/\s+/);return{nome:p[0]||'',cognome:p.slice(1).join(' ')}}

async function addNames(list){
 const a=G(),have=new Set(a.map(g=>nome(g).toLowerCase()));let n=0;
 list.forEach(s=>{s=s.trim();if(!s)return;const o=split(s),g={id:uid(),nome:o.nome,cognome:o.cognome,ruolo:'C',numero:null,anno:null,piede:'',note:'',out:false};
  if(have.has(nome(g).toLowerCase()))return;have.add(nome(g).toLowerCase());a.push(g);n++});
 await Store.set('giocatori',a);return n}

function form(g){
 const d=dlg();g=g||{ruolo:'C'};
 d.innerHTML=H((g.id?'Modifica':'Nuovo')+' giocatore')+`
 <label>Nome<input id="gn" value="${esc(g.nome||'')}"></label>
 <label>Cognome<input id="gc" value="${esc(g.cognome||'')}"></label>
 <label>Numero di maglia<input id="gu" type="number" inputmode="numeric" value="${g.numero||''}"></label>
 <label>Ruolo<select id="gr">${OR.map(r=>`<option value="${r}"${g.ruolo===r?' selected':''}>${RS[r]}</option>`).join('')}</select></label>
 <label>Anno di nascita<input id="ga" type="number" inputmode="numeric" value="${g.anno||''}"></label>
 <label>Piede<select id="gp"><option value="">–</option><option value="D"${g.piede==='D'?' selected':''}>Destro</option><option value="S"${g.piede==='S'?' selected':''}>Sinistro</option></select></label>
 <label>Note<input id="gt" value="${esc(g.note||'')}"></label>
 <label style="display:flex;gap:8px;align-items:center"><input id="go" type="checkbox" style="width:auto;margin:0"${g.out?' checked':''}>Indisponibile</label>
 <div class="row"><button id="gx" autofocus>Annulla</button>${g.id?'<button class="d" id="gd">Elimina</button>':''}<button class="p" id="gs">Salva</button></div>`;
 $('#gx').onclick=()=>d.close();
 $('#gs').onclick=async()=>{
  const o={id:g.id||uid(),nome:$('#gn').value.trim(),cognome:$('#gc').value.trim(),numero:+$('#gu').value||null,ruolo:$('#gr').value,anno:+$('#ga').value||null,piede:$('#gp').value,note:$('#gt').value.trim(),out:$('#go').checked};
  if(!o.nome&&!o.cognome)return toast('Scrivi almeno un nome.');
  await Store.set('giocatori',[...G().filter(x=>x.id!==o.id),o]);d.close();view()};
 if(g.id)$('#gd').onclick=async()=>{if(confirm('Eliminare '+nome(g)+' dalla rosa?')){await Store.set('giocatori',G().filter(x=>x.id!==g.id));d.close();view()}};
 lockScroll();
 d.showModal()}

function impNames(){
 const d=dlg();
 d.innerHTML=H('Importa nomi')+`<p class="sub">Un nome per riga, nel formato "Nome Cognome". Ruolo e numero si sistemano dopo.</p><textarea id="gl" placeholder="Marco Rossi&#10;Luca Bianchi"></textarea><div class="row"><button id="gx" autofocus>Annulla</button><button class="p" id="gs">Importa</button></div>`;
 $('#gx').onclick=()=>d.close();
 $('#gs').onclick=async()=>{const n=await addNames($('#gl').value.split('\n'));d.close();toast(n+' giocatori aggiunti.');view()};
 lockScroll();
 d.showModal()}

// v23: chi c'è sempre e chi manca più spesso (prima era in Home), solo sulle sedute.
function classifica(gs,st){
 const r=gs.map(g=>({g,s:st(g.id)})).filter(x=>x.s);if(!r.length)return'';
 const az=(a,b)=>nome(a.g).localeCompare(nome(b.g));
 const top=[...r].sort((a,b)=>b.s.p-a.s.p||az(a,b)).slice(0,3),ids=new Set(top.map(x=>x.g.id));
 const bot=[...r].sort((a,b)=>a.s.p-b.s.p||az(a,b)).filter(x=>!ids.has(x.g.id)).slice(0,3);
 const riga=x=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid var(--line)"><span style="min-width:0;overflow-wrap:anywhere">${esc(nome(x.g))}</span><b>${x.s.p}%</b></div>`;
 return`<div class="card"><h2 style="margin-top:0">Chi c'è sempre</h2>${top.map(riga).join('')}${bot.length?'<h2>Chi manca più spesso</h2>'+bot.map(riga).join(''):''}</div>`}

function view(){
 const m=$('#main'),gs=G(),st=stats(),fc=((Store.get('fwdcoach')||{}).m||{}).list;
 const list=filt==='tutti'?gs:gs.filter(g=>g.ruolo===filt);
 let h=`<div class="row" style="margin:0"><button class="p" data-a="add">+ Giocatore</button><button data-a="imp">Importa nomi</button>${fc&&fc.length?'<button data-a="fc">Da Fwd Coach</button>':''}</div>
 <div class="row">${['tutti',...OR].map(r=>`<button class="${filt===r?'p':''}" data-f="${r}">${r==='tutti'?'Tutti':RU[r]}</button>`).join('')}</div>
 <p class="sub" style="margin:10px 0 0">${gs.length} giocatori · ${gs.filter(g=>g.out).length} indisponibili</p>`;
 if(filt==='tutti')h+=classifica(gs,st);
 if(!list.length)h+='<div class="card"><p>Nessun giocatore: aggiungine uno o importa una lista di nomi.</p></div>';
 OR.forEach(r=>{const a=list.filter(g=>g.ruolo===r).sort(ord);if(!a.length)return;
  h+=`<h2>${RU[r]}</h2><div class="list">`+a.map(g=>{const s=st(g.id);
   return`<button class="it" data-e="${g.id}"><span class="dt" style="min-width:34px">${g.numero||'–'}</span><span style="flex:1;min-width:0;overflow:hidden;overflow-wrap:anywhere"><b>${esc(nome(g))}</b><span class="sub">${g.out?' · indisponibile':''}${g.anno?' · '+g.anno:''}</span></span><span class="sub">${s?s.p+'%':''}</span></button>`}).join('')+'</div>'});
 m.innerHTML=h;
 diagLarghezza();
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.f){filt=b.dataset.f;view()}
  else if(b.dataset.e)form(G().find(g=>g.id===b.dataset.e));
  else if(b.dataset.a==='add')form();
  else if(b.dataset.a==='imp')impNames();
  else if(b.dataset.a==='fc'){const n=await addNames(fc.map(x=>x.name));toast(n+' giocatori aggiunti da Fwd Coach.');view()}}}

// Presenze di una seduta/partita: window.Rosa.presenze(chiave, elemento)
window.Rosa={presenze(key,el){
 const gs=G().sort(ord);
 if(!gs.length){el.innerHTML='<h2>Presenze</h2><div class="card"><p>Aggiungi i giocatori dalla scheda Rosa.</p></div>';return}
 const cur={...((Store.get('presenze',{}))[key]||{})};
 const save=()=>{const P=Store.get('presenze',{});P[key]={...cur};Store.set('presenze',P)};
 const draw=()=>{const n=gs.filter(g=>cur[g.id]).length;
  el.innerHTML=`<h2>Presenze · ${n}/${gs.length}</h2><div class="list">`+gs.map(g=>`<button class="it" data-p="${g.id}"><span style="width:22px;height:22px;border-radius:6px;border:2px solid var(--g);display:grid;place-items:center;${cur[g.id]?'background:var(--g);color:var(--gi)':''}">${cur[g.id]?'✓':''}</span><span style="flex:1;min-width:0;overflow:hidden;overflow-wrap:anywhere">${esc(nome(g))}${g.out?' <span class="sub">(indisponibile)</span>':''}</span></button>`).join('')+'</div><div class="row"><button data-q="1">Tutti</button><button data-q="0">Nessuno</button></div>'};
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p)cur[b.dataset.p]=!cur[b.dataset.p];
  else if(b.dataset.q)gs.forEach(g=>cur[g.id]=b.dataset.q==='1');
  else return;save();draw()};
 draw()}};

App.reg({id:'rosa',label:'Rosa',icon:'👥',bar:true,show(){App.mark('rosa');view()}});

})();
