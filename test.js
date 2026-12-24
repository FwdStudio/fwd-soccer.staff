(()=>{
const T={
 sprint:{n:'Sprint 20 m',u:'s',lo:true,dec:2,min:2.5,max:6,hint:'Tempo in secondi (es. 3,45). Partenza da fermo dalla stessa linea, stesso terreno, stesso modo di far partire il cronometro.'},
 slalom:{n:'Agilità (slalom)',u:'s',lo:true,dec:2,min:6,max:30,hint:'Tempo in secondi del percorso a slalom. Stesso tracciato, stessa distanza tra i coni ogni volta.'},
 cooper:{n:'Cooper (12 min)',u:'m',lo:false,dec:0,min:800,max:3800,hint:'Corsa continua di 12 minuti su un percorso di lunghezza nota. Scrivi la distanza totale in metri, compreso l\'ultimo giro parziale. Stesso percorso e stesso orario ogni volta.'}};
let tab='nuovo',ty='sprint',rv='sprint',pl='',msg='';
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const F={date:iso(new Date()),note:'',r:{sprint:{},slalom:{},cooper:{}}};
const dm=s=>s.slice(8)+'/'+s.slice(5,7);
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const G=()=>Store.get('giocatori',[]);
const nome=g=>`${g.cognome||''} ${g.nome||''}`.trim()||'Senza nome';
const ord=(a,b)=>(a.numero||99)-(b.numero||99)||nome(a).localeCompare(nome(b));
const nameOf=id=>{const g=G().find(x=>x.id===id);return g?nome(g):null};
const tk=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const same=(a,b)=>{const x=tk(a),y=tk(b);if(!x.length||!y.length)return false;const[s,l]=x.length<=y.length?[x,y]:[y,x];return s.every(t=>l.includes(t))};
const ld=()=>{const j=Store.get('test'),e={sprint:.2,slalom:.3,cooper:50};return j&&Array.isArray(j.tests)?{tests:j.tests,err:{...e,...(j.err||{})}}:{tests:[],err:e}};
const ofType=k=>ld().tests.filter(x=>x.type===k).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.id<b.id?-1:1);
const fv=(k,v)=>v==null?'—':(T[k].dec?v.toFixed(T[k].dec).replace('.',','):String(Math.round(v)));
function cmp(k,a,b){const d=b-a;if(Math.abs(d)<=ld().err[k]+1e-9)return{d,st:'eq'};return{d,st:(T[k].lo?d<0:d>0)?'ok':'bad'}}
const sd=(k,d)=>(d>0?'+':d<0?'−':'')+fv(k,Math.abs(d))+' '+T[k].u;
const arrow=s=>s==='ok'?'▲':s==='bad'?'▼':'≈';
const teamAvg=t=>avg(Object.entries(t.res).filter(([id])=>nameOf(id)).map(([,v])=>v));
const ok=(h)=>`<div class="card" style="border-color:var(--ok)">${h}</div>`;
function line(pts,k){
 const W=340,L=16,R=324,T0=16,B=118,vs=pts.map(p=>p.v),mn=Math.min(...vs),mx=Math.max(...vs),pad=(mx-mn)*.25||Math.abs(mx)*.05||1,a=mn-pad,b=mx+pad;
 const y=v=>{const q=(v-a)/(b-a);return T[k].lo?T0+(B-T0)*q:B-(B-T0)*q},x=i=>pts.length===1?(L+R)/2:L+(R-L)*i/(pts.length-1);
 const path=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.v).toFixed(1)).join(' ');
 return`<svg viewBox="0 0 ${W} 138" role="img" aria-label="Andamento ${T[k].n}"><path d="${path}" fill="none" style="stroke:var(--g);stroke-width:2.5"/>${pts.map((p,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4" style="fill:var(--g)"/><text x="${x(i).toFixed(1)}" y="${(y(p.v)-8).toFixed(1)}" text-anchor="middle" style="fill:var(--tx);font-weight:700">${fv(k,p.v)}</text><text x="${x(i).toFixed(1)}" y="134" text-anchor="middle">${p.l}</text>`).join('')}</svg><p class="sub">In alto = meglio${T[k].lo?' (tempo più basso)':''}.</p>`}
const chips=(cur,fn)=>`<div class="row" style="flex-wrap:nowrap;overflow-x:auto">${Object.keys(T).map(k=>`<button style="flex:none" class="${k===cur?'p':''}" data-c="${k}">${T[k].n}</button>`).join('')}</div>`;
function nuovo(v){
 const R=[...G()].sort(ord),t=T[ty];
 v.innerHTML=(msg?ok(msg):'')+chips(ty)+`<div class="card"><h2>${t.n}</h2><p class="sub">${t.hint}</p><label>Data<input type="date" id="td" value="${F.date}"></label><label>Note (campo, condizioni, chi misura)<input id="tn" value="${esc(F.note)}" placeholder="es. sintetico, asciutto"></label></div>
 <div class="card"><h3 style="margin:0 0 6px">Risultati (${t.u})</h3>${R.length?R.map(g=>`<div class="pl2"><span>${esc(nome(g))}</span><input type="text" inputmode="decimal" placeholder="—" data-p="${g.id}" value="${esc(F.r[ty][g.id]||'')}"></div>`).join(''):'<p class="sub">Nessun giocatore in rosa.</p>'}<p class="sub">Lascia vuoto chi era assente: non conta.</p></div><button class="p" style="width:100%" data-a="sv">Salva test</button>`;
 v.oninput=e=>{const i=e.target;if(i.dataset.p)F.r[ty][i.dataset.p]=i.value;else if(i.id==='td')F.date=i.value;else if(i.id==='tn')F.note=i.value};
 v.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c){ty=b.dataset.c;msg='';nuovo(v)}
  else if(b.dataset.a==='sv')await salva(v)}}
async function salva(v){
 const t=T[ty],res={},bad=[];
 G().forEach(g=>{const raw=F.r[ty][g.id];if(raw==null||String(raw).trim()==='')return;const x=num(raw);if(x==null||x<=0)bad.push(nome(g));else res[g.id]=x});
 if(bad.length)return toast('Controlla i valori di: '+bad.join(', '));
 const n=Object.keys(res).length;if(!n)return toast('Inserisci almeno un risultato.');if(!F.date)return toast('Inserisci la data.');
 const odd=Object.entries(res).filter(([,x])=>x<t.min||x>t.max).map(([id])=>nameOf(id));
 if(odd.length&&!confirm('Valori insoliti per: '+odd.join(', ')+'. Salvare comunque?'))return;
 const o=ld(),rec={id:'t'+Date.now()+Math.random().toString(36).slice(2,5),type:ty,date:F.date,note:F.note,res};
 o.tests.push(rec);await Store.set('test',o);
 const arr=ofType(ty),i=arr.findIndex(x=>x.id===rec.id),prev=i>0?arr[i-1]:null;
 let s=`Test salvato: ${n} ${n===1?'giocatore':'giocatori'}, media <b>${fv(ty,teamAvg(rec))} ${t.u}</b>.`;
 if(prev){const both=Object.keys(res).filter(id=>prev.res[id]!=null);if(both.length){const c=cmp(ty,avg(both.map(id=>prev.res[id])),avg(both.map(id=>res[id])));s+=` Rispetto al ${dm(prev.date)} la squadra è <span class="s-${c.st==='eq'?'warn':c.st}">${c.st==='ok'?'migliorata':c.st==='bad'?'peggiorata':'invariata (entro il margine di errore)'}</span> (${sd(ty,c.d)}).`}}
 F.r[ty]={};F.note='';msg=s;rv=ty;tab='ris';view()}
function propose(k){
 if(k==='slalom')return null;const arr=ofType(k),last=arr[arr.length-1];if(!last)return null;
 const ent=Object.entries(last.res).filter(([id])=>nameOf(id));if(ent.length<3)return null;
 const vs=ent.map(([,x])=>x),mn=Math.min(...vs),mx=Math.max(...vs);
 return ent.map(([id,x])=>{let q=mx===mn?.5:(x-mn)/(mx-mn);if(T[k].lo)q=1-q;return{id,score:Math.round(3+6*q)}})}
const curVote=(id,idx)=>((Store.get('voti',{})[id])||[])[idx];
async function impOld(){
 const fc=Store.get('fwdcoach')||{},t=fc.t;if(!t)return;
 const gs=G(),map={};((fc.m&&fc.m.list)||[]).forEach(e=>{const g=gs.find(x=>same(nome(x),e.name));if(g)map[e.id]=g.id});
 const o=ld();let n=0;
 (t.tests||[]).forEach(x=>{if(!T[x.type])return;const res={};Object.entries(x.res||{}).forEach(([id,val])=>{if(map[id])res[map[id]]=val});if(Object.keys(res).length){o.tests.push({id:'t'+x.id,type:x.type,date:x.date,note:x.note||'',res});n++}});
 if(t.err)Object.keys(T).forEach(k=>{if(t.err[k])o.err[k]=t.err[k]});
 await Store.set('test',o);await Store.set('test_imp',true);toast(`Importati ${n} test (il Yo-Yo non è incluso).`);view()}
function ris(v){
 const t=T[rv],arr=ofType(rv),o=ld(),fc=(Store.get('fwdcoach')||{}).t;
 const imp=fc&&fc.tests&&fc.tests.length&&!Store.get('test_imp')?`<div class="card"><p>Trovati i test di Fwd Coach (${fc.tests.length}).</p><button class="p" data-a="imp">Importa storico</button></div>`:'';
 const sets=`<div class="card"><h3 style="margin:0 0 6px">Margine di errore</h3><p class="sub">Le variazioni più piccole sono segnate ≈ perché non affidabili (il cronometro a mano sbaglia di circa 0,2 s).</p>${Object.keys(T).map(k=>`<label>${T[k].n} (${T[k].u})<input type="text" inputmode="decimal" data-e="${k}" value="${fv(k,o.err[k])}"></label>`).join('')}</div>`;
 const head=(msg?ok(msg):'')+imp+chips(rv);
 v.onchange=async e=>{const i=e.target;if(i.dataset.e){const x=num(i.value);if(x>0){const o2=ld();o2.err[i.dataset.e]=x;await Store.set('test',o2)}ris(v)}};
 v.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.c){rv=D.c;msg='';ris(v)}else if(D.a==='imp')impOld();
  else if(D.del&&confirm('Eliminare questo test?')){const o2=ld();o2.tests=o2.tests.filter(x=>x.id!==D.del);await Store.set('test',o2);ris(v)}
  else if(D.a==='ap'){const p=propose(rv),idx=rv==='sprint'?0:1;if(!p||!window.Formazioni)return;
   if(!confirm('Aggiornare '+(idx?'Resistenza':'Velocità')+' di '+p.length+' giocatori in Formazioni?'))return;
   for(const x of p)await Formazioni.setVoto(x.id,idx,x.score);msg='Voti '+(idx?'Resistenza':'Velocità')+' aggiornati in Formazioni ('+p.length+' giocatori).';ris(v)}};
 if(!arr.length){v.innerHTML=head+`<div class="card"><p>Nessun test registrato per ${t.n}. Inseriscine uno dalla scheda Nuovo.</p></div>`+sets;return}
 const last=arr[arr.length-1],prev=arr.length>1?arr[arr.length-2]:null,R=G().filter(g=>last.res[g.id]!=null).sort(ord);
 const trend=arr.slice(-8).map(x=>({v:teamAvg(x),l:dm(x.date)})),pr=propose(rv),idx=rv==='sprint'?0:1;
 v.className='cg';
 v.innerHTML=head+`<div class="card"><h2>Media squadra</h2>${line(trend,rv)}</div>
 <div class="card"><h2>Ultimo test: ${dm(last.date)}</h2>${last.note?`<p class="sub">${esc(last.note)}</p>`:''}<table class="tbl"><tr><th>Nome</th><th class="n">Ora</th><th class="n">${prev?dm(prev.date):'Prima'}</th><th class="n">Variazione</th></tr>
 ${R.map(g=>{const x=last.res[g.id],p=prev?prev.res[g.id]:null;let c='—';if(p!=null){const q=cmp(rv,p,x);c=`<span class="s-${q.st==='eq'?'warn':q.st}">${arrow(q.st)} ${sd(rv,q.d)}</span>`}return`<tr><td>${esc(nome(g))}</td><td class="n"><b>${fv(rv,x)}</b></td><td class="n">${fv(rv,p)}</td><td class="n">${c}</td></tr>`}).join('')}</table>
 <p class="sub">▲ migliorato, ▼ peggiorato, ≈ variazione entro il margine di errore (±${fv(rv,o.err[rv])} ${t.u}).</p></div>
 ${pr?`<div class="card"><h3 style="margin:0 0 6px">Aggiorna il voto in Formazioni</h3><p class="sub">Propone il voto ${idx?'Resistenza':'Velocità'} (da 3 a 9) confrontando i giocatori tra loro. A questa età conta anche la maturazione fisica: usalo come spunto e correggilo se li conosci meglio.</p><table class="tbl"><tr><th>Nome</th><th class="n">Attuale</th><th class="n">Proposto</th></tr>${pr.map(x=>`<tr><td>${esc(nameOf(x.id))}</td><td class="n">${curVote(x.id,idx)==null?'—':curVote(x.id,idx)}</td><td class="n"><b>${x.score}</b></td></tr>`).join('')}</table><button class="p" style="width:100%;margin-top:10px" data-a="ap">Applica a Formazioni</button></div>`:''}
 <div class="card"><h3 style="margin:0 0 6px">Test registrati</h3>${arr.slice().reverse().map(x=>`<div class="pl2"><span>${dm(x.date)} · ${Object.keys(x.res).filter(id=>nameOf(id)).length} giocatori${x.note?' · '+esc(x.note):''}</span><button class="d" data-del="${x.id}" aria-label="Elimina test">×</button></div>`).join('')}</div>${sets}`}
function gio(v){
 const R=[...G()].sort(ord);if(!R.length){v.innerHTML='<div class="card"><p>Nessun giocatore in rosa.</p></div>';return}
 if(!pl||!R.find(g=>g.id===pl))pl=R[0].id;
 v.className='cg';
 v.innerHTML=`<div class="card"><label>Giocatore<select id="tg">${R.map(g=>`<option value="${g.id}"${g.id===pl?' selected':''}>${esc(nome(g))}</option>`).join('')}</select></label></div>`+Object.keys(T).map(k=>{
  const pts=ofType(k).filter(x=>x.res[pl]!=null).map(x=>({v:x.res[pl],l:dm(x.date)}));
  if(!pts.length)return`<div class="card"><h3 style="margin:0 0 6px">${T[k].n}</h3><p class="sub">Nessun risultato.</p></div>`;
  const vs=pts.map(p=>p.v),best=T[k].lo?Math.min(...vs):Math.max(...vs),l=vs[vs.length-1];let ch='';
  if(pts.length>1){const c=cmp(k,vs[0],l);ch=` · dalla prima volta <span class="s-${c.st==='eq'?'warn':c.st}">${arrow(c.st)} ${sd(k,c.d)}</span>`}
  return`<div class="card"><h3 style="margin:0 0 6px">${T[k].n}</h3><p>Ultimo <b>${fv(k,l)} ${T[k].u}</b> · migliore <b>${fv(k,best)}</b>${ch}</p>${pts.length>1?line(pts.slice(-8),k):'<p class="sub">Serve un secondo test per vedere l\'andamento.</p>'}</div>`}).join('');
 $('#tg').onchange=e=>{pl=e.target.value;gio(v)}}
function view(){
 App.mark('test');const m=$('#main');
 m.innerHTML=`<div class="row" style="margin:0 0 10px">${[['nuovo','Nuovo'],['ris','Risultati'],['gio','Giocatore']].map(([k,l])=>`<button style="flex:1" class="${tab===k?'p':''}" data-t="${k}">${l}</button>`).join('')}</div><div id="tsv"></div>`;
 m.onclick=e=>{const b=e.target.closest('button[data-t]');if(b){tab=b.dataset.t;if(tab!=='ris')msg='';view()}};
 const v=$('#tsv');v.onclick=v.onchange=v.oninput=null;v.className='';({nuovo,ris,gio})[tab](v)}
App.reg({id:'test',label:'Test',icon:'⏱️',show:view});
})();
