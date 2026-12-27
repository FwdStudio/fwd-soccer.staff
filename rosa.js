// Patch v24: toccando un giocatore si apre la scheda riassuntiva.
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

// v24: scheda riassuntiva del giocatore
const VN=['Velocità','Resistenza','Duelli','Controllo','Passaggio','Dribbling','Tiro','Lettura','Posizione','Mentalità','Parate','Uscite','Piedi','Visione','Aereo'];
function ragnatela(a,gk){
 const ix=(gk?[0,1,2,3,4,5,6,7,8,9,10,11,12]:[0,1,2,3,4,5,6,7,8,9,13,14]).filter(i=>a[i]!=null&&a[i]!==''),n=ix.length;
 const pt=(k,v)=>{const t=-Math.PI/2+k*2*Math.PI/n;return[170+Math.cos(t)*v*10,145+Math.sin(t)*v*10]};
 const poli=f=>ix.map((i,k)=>pt(k,f(i)).map(x=>x.toFixed(1)).join(',')).join(' ');
 let s=[2,4,6,8,10].map(v=>`<polygon points="${poli(()=>v)}" style="fill:none;stroke:var(--line)"/>`).join('');
 ix.forEach((i,k)=>{const[x,y]=pt(k,10),[tx,ty]=pt(k,11.6);s+=`<line x1="170" y1="145" x2="${x}" y2="${y}" style="stroke:var(--line)"/><text x="${tx}" y="${ty+3}" text-anchor="${tx>180?'start':tx<160?'end':'middle'}" style="fill:var(--mut);font-size:10px">${VN[i]} ${a[i]}</text>`});
 return`<svg viewBox="0 0 340 290" style="width:100%;height:auto;display:block" role="img" aria-label="Valutazioni">${s}<polygon points="${poli(i=>+a[i])}" style="fill:var(--g);fill-opacity:.35;stroke:var(--g);stroke-width:2"/></svg>`}
function scheda(g){
 const d=dlg(),P=Store.get('presenze',{}),partite=Store.get('partite',[]),MU=Store.get('minuti',{}),a=(Store.get('voti',{}))[g.id];
 const al=stats()(g.id),mk=partite.map(p=>'m|'+p.id).filter(k=>P[k]&&Object.values(P[k]).some(Boolean)),conv=mk.filter(k=>P[k][g.id]).length;
 let min=0,tot=0,gio=0;partite.forEach(p=>{const m=MU['m|'+p.id];if(!m)return;tot+=p.dur||90;const v=m[g.id]||0;min+=v;if(v>0)gio++});
 const info=[g.numero?'n. '+g.numero:'',RS[g.ruolo],g.anno?'classe '+g.anno:'',g.piede==='D'?'destro':g.piede==='S'?'sinistro':'',g.out?'indisponibile':''].filter(Boolean).join(' · ');
 const riga=(l,v)=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line)"><span>${l}</span><b style="text-align:right">${v}</b></div>`;
 d.innerHTML=H(esc(nome(g)))+`<p class="sub">${esc(info)}</p><div class="row"><button id="sx" autofocus>Chiudi</button><button class="p" id="sm">Modifica</button></div>
 <h2>Presenze e minuti</h2>`+riga('Allenamenti',al?`${al.c}/${al.n} · ${al.p}%`:'–')+riga('Convocazioni',mk.length?`${conv}/${mk.length}`:'–')+riga('Minuti giocati',tot?`${min}' su ${tot}' · ${Math.round(100*min/tot)}%`:'–')+riga('Partite giocate',tot?gio:'–')+
 `<h2>Valutazioni</h2>`+(a?ragnatela(a,g.ruolo==='P'):'<p class="sub">Non ancora votato: vai in Formazioni → Voti.</p>')+(g.note?`<h2>Note</h2><p>${esc(g.note)}</p>`:'');
 $('#sx').onclick=()=>d.close();
 $('#sm').onclick=()=>{d.close();setTimeout(()=>form(g),0)};
 lockScroll();d.showModal();d.scrollTop=0}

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
  else if(b.dataset.e)scheda(G().find(g=>g.id===b.dataset.e));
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
