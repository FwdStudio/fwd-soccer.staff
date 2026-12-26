(()=>{
const CATS={'Prima squadra':[.5,[1000,1800]],'Juniores':[0,[900,1600]],'Under 17':[0,[900,1500]],'Under 16':[-.5,[800,1400]],'Under 15':[-1,[700,1200]],'Under 14':[-1,[600,1100]]};
const BASE={'MD-4':[6,8],'MD-3':[5,7],'MD-2':[4,6],'MD-1':[2,4],'Partita':[7,9],'MD+1':[2,4],'Altro':[3,7],'Extra':[3,7]};
const SH={'Partita':'Gara'};
const st=document.createElement('style');
st.textContent=':root{--ok:#12a150;--warn:#f5a300;--bad:#e5383b;--band:rgba(18,161,80,.22);--tx:var(--ink)}.cg svg{width:100%;height:auto;display:block}.cg svg text{fill:var(--mut);font-size:8px;font-family:inherit}.tbl{width:100%;border-collapse:collapse;font-size:14px}.tbl td,.tbl th{padding:5px 3px;border-top:1px solid var(--line);text-align:left}.tbl td.n,.tbl th.n{text-align:right;font-variant-numeric:tabular-nums}.tbl input{padding:5px;width:70px}.s-ok{color:var(--ok);font-weight:700}.s-warn{color:var(--warn);font-weight:700}.s-bad{color:var(--bad);font-weight:700}.pl2{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 0;border-top:1px solid var(--line)}.pl2 select,.pl2 input{width:96px;margin:0}';
document.head.appendChild(st);
let tab='reg';
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dmm=s=>s.slice(8)+'/'+s.slice(5,7);
const fd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('it-IT',{day:'numeric',month:'short'})};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const r1=n=>Math.round(n*10)/10;
const G=()=>Store.get('giocatori',[]);
const nome=g=>`${g.cognome||''} ${g.nome||''}`.trim()||'Senza nome';
const ord=(a,b)=>(a.numero||99)-(b.numero||99)||nome(a).localeCompare(nome(b));
const H=t=>`<h2 style="margin-top:0;color:var(--ink)">${t}</h2>`;
const dlg=()=>{let d=$('#dc');if(!d){d=document.createElement('dialog');d.id='dc';document.body.appendChild(d)}return d};
const tk=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const same=(a,b)=>{const x=tk(a),y=tk(b);if(!x.length||!y.length)return false;const[s,l]=x.length<=y.length?[x,y]:[y,x];return s.every(t=>l.includes(t))};
const RC=()=>Store.get('carico',[]);
const rec=k=>RC().find(x=>x.k===k);
const sRPE=s=>{const v=Object.values(s.rpe||{}).filter(x=>x>0);return v.length?avg(v):(s.avg>0?+s.avg:null)};
const status=(v,lo,hi)=>v<lo?'warn':v>hi?'bad':'ok';
const wk=d=>{const t=new Date(d+'T00:00');t.setDate(t.getDate()-(t.getDay()+6)%7);return iso(t)};
const C=()=>{const c=Store.get('cref');if(c)return c;const s=(Store.get('settings',{})).cat;return{cat:CATS[s]?s:'Juniores',custom:{}}};
function ref(){const c=C(),k=c.cat;if(c.custom[k])return c.custom[k];const[o,w]=CATS[k],r={week:w.slice(),day:{}};for(const g in BASE)r.day[g]=[Math.max(1,BASE[g][0]+o),Math.max(2,BASE[g][1]+o)];return r}
function sess(){
 const out=[];
 (window.Stagioni?Stagioni.eventi():[]).forEach(e=>out.push({k:e.k,d:e.d,g:e.g,dur:e.min,lab:e.t,cats:e.cats,rpe:e.rpe}));
 Store.get('partite',[]).forEach(p=>out.push({k:'m|'+p.id,d:p.data,g:'Partita',dur:90,lab:'⚽ '+(p.avv||'Partita')}));
 RC().filter(r=>/^(l|old)\|/.test(r.k)).forEach(r=>out.push({k:r.k,d:r.date,g:r.giorno,dur:r.dur,lab:r.note||'Seduta libera',libera:true}));
 return out.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0)}
function form(s){
 const d=dlg(),r0=rec(s.k)||{},gs=[...G()].sort(ord),pr=(Store.get('presenze',{}))[s.k]||{},q0=(ref().day[s.g]||[3,7]),anyP=Object.values(pr).some(Boolean);
 d.innerHTML=H(esc(fd(s.d)+' · '+s.lab))+`<label>Durata (minuti)<input id="cd" type="number" inputmode="numeric" value="${r0.dur||s.dur||''}"></label>
 <label>RPE atteso (facoltativo)<input id="ce" type="number" inputmode="decimal" min="1" max="10" step="0.5" placeholder="fascia ${q0[0]}–${q0[1]}" value="${esc(r0.exp||s.rpe||'')}"></label>`+
 (gs.length?`<label>Imposta ${anyP?'i presenti':'tutti'} a<select id="cq"><option value="">—</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option>${n}</option>`).join('')}</select></label>
 <div>${gs.map(g=>`<div class="pl2"><span>${esc(nome(g))}${pr[g.id]?' ✓':''}</span><select data-p="${g.id}">${['assente',1,2,3,4,5,6,7,8,9,10].map((n,i)=>`<option value="${i}"${((r0.rpe||{})[g.id]||0)==i?' selected':''}>${n}</option>`).join('')}</select></div>`).join('')}</div>`
 :`<label>RPE medio della squadra<input id="cv" type="number" inputmode="decimal" min="1" max="10" step="0.5" value="${esc(r0.avg||'')}"></label><p class="sub">Per i voti singoli aggiungi i giocatori nella Rosa.</p>`)+
 `<div class="row"><button id="cx">Annulla</button>${r0.k?'<button class="d" id="cl">Elimina RPE</button>':''}<button class="p" id="ck">Salva</button></div>`;
 if($('#cq'))$('#cq').onchange=e=>{const v=e.target.value;if(!v)return;d.querySelectorAll('select[data-p]').forEach(x=>{if(!anyP||pr[x.dataset.p])x.value=v})};
 $('#cx').onclick=()=>d.close();
 if(r0.k)$('#cl').onclick=async()=>{await Store.set('carico',RC().filter(x=>x.k!==s.k));d.close();view()};
 $('#ck').onclick=async()=>{
  const rpe={};d.querySelectorAll('select[data-p]').forEach(x=>{if(+x.value>0)rpe[x.dataset.p]=+x.value});
  const o={k:s.k,date:s.d,giorno:s.g,dur:+$('#cd').value||s.dur||60,exp:$('#ce').value,rpe,avg:gs.length?'':$('#cv').value,note:r0.note||(s.libera?s.lab:'')};
  const v=sRPE(o);if(v==null)return toast('Inserisci almeno un voto RPE.');
  await Store.set('carico',[...RC().filter(x=>x.k!==s.k),o]);d.close();view();
  const q=ref().day[o.giorno]||[3,7],t=status(v,q[0],q[1]);
  toast(`RPE medio ${r1(v)} · ${Math.round(v*o.dur)} UA · ${t==='ok'?'dentro la fascia':t==='bad'?'sopra la fascia':'sotto la fascia'} ${q[0]}–${q[1]}`+(o.exp>0?` · previsto ${o.exp}, scarto ${v-o.exp>0?'+':''}${r1(v-o.exp)}`:''))};
 d.showModal()}
function libera(){
 const d=dlg();
 d.innerHTML=H('Seduta libera')+`<label>Data<input id="ld" type="date" value="${iso(new Date())}"></label><label>Tipo di giorno<select id="lg">${Object.keys(BASE).filter(k=>k!=='Extra').map(k=>`<option>${k}</option>`).join('')}</select></label><label>Durata (minuti)<input id="lm" type="number" inputmode="numeric" value="90"></label><label>Nota<input id="ln" placeholder="es. amichevole, recupero"></label><div class="row"><button id="cx">Annulla</button><button class="p" id="ck">Continua</button></div>`;
 $('#cx').onclick=()=>d.close();
 $('#ck').onclick=()=>{if(!$('#ld').value)return toast('Scegli la data.');d.close();form({k:'l|'+Date.now().toString(36),d:$('#ld').value,g:$('#lg').value,dur:+$('#lm').value||90,lab:$('#ln').value.trim()||'Seduta libera',libera:true})};
 d.showModal()}
async function impOld(){
 const c=(Store.get('fwdcoach')||{}).c;if(!c)return;
 const gs=G(),map={};(c.players||[]).forEach(p=>{const g=gs.find(x=>same(nome(x),p.name));if(g)map[p.id]=g.id});
 const a=RC();let n=0;
 (c.sessions||[]).forEach(s=>{const rpe={};Object.entries(s.rpe||{}).forEach(([id,v])=>{if(map[id]&&v>0)rpe[map[id]]=v});a.push({k:'old|'+s.id,date:s.date,giorno:BASE[s.giorno]?s.giorno:'Altro',dur:s.dur,exp:s.exp||'',rpe,avg:s.avg||'',note:s.note||('Seduta del '+s.date)});n++});
 await Store.set('carico',a);await Store.set('carico_imp',true);
 if(c.cat&&CATS[c.cat]){const cr=C();cr.cat=c.cat;if(c.ref&&c.ref[c.cat])cr.custom[c.cat]=c.ref[c.cat];await Store.set('cref',cr)}
 toast(`Importate ${n} sedute (${Object.keys(map).length} giocatori riconosciuti).`);view()}
function reg(v){
 const t=iso(new Date()),L=sess().filter(s=>s.d<=t).slice(0,40),fc=(Store.get('fwdcoach')||{}).c;
 v.innerHTML=(fc&&fc.sessions&&fc.sessions.length&&!Store.get('carico_imp')?`<div class="card"><p>Trovati i dati di Carico di Fwd Coach (${fc.sessions.length} sedute).</p><button class="p" data-a="imp">Importa storico</button></div>`:'')+
 `<div class="row" style="margin:0 0 6px"><button data-a="lib">+ Seduta libera</button></div><p class="sub">Tocca una seduta per segnare i voti RPE. Le sedute del Piano e le partite compaiono qui dopo la loro data.</p>`+
 (L.length?`<div class="list">${L.map(s=>{const r=rec(s.k),x=r?sRPE(r):null;return`<button class="it" data-k="${esc(s.k)}"><span class="dt" style="min-width:60px">${fd(s.d)}</span><span style="flex:1"><b>${esc(s.lab)}</b><span class="sub"> · ${esc(s.g)}${s.dur?' · '+s.dur+' min':''}</span></span><span class="sub" style="${x==null?'color:var(--o);font-weight:700':''}">${x==null?'da registrare':'RPE '+r1(x)+' · '+Math.round(x*(r.dur||s.dur))+' UA'}</span></button>`}).join('')}</div>`:'<div class="card"><p>Nessuna seduta passata.</p></div>');
 v.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.a==='lib')libera();else if(b.dataset.a==='imp')impOld();
  else if(b.dataset.k){const s=sess().find(x=>x.k===b.dataset.k);if(s)form(s)}}}
function bars(items,max,label){
 const W=340,L=26,R=336,T=12,B=150,n=items.length,cw=(R-L)/n,bw=Math.min(26,cw*.6),y=v=>B-(B-T)*Math.min(v,max)/max;
 let g=[0,.5,1].map(f=>`<line x1="${L}" x2="${R}" y1="${y(max*f)}" y2="${y(max*f)}" stroke="var(--line)"/><text x="${L-3}" y="${y(max*f)+3}" text-anchor="end">${Math.round(max*f)}</text>`).join('');
 items.forEach((it,i)=>{const x=L+cw*i,s=status(it.v,it.lo,it.hi);
  g+=`<rect x="${x+cw*.08}" y="${y(it.hi)}" width="${cw*.84}" height="${y(it.lo)-y(it.hi)}" style="fill:var(--band)"/><rect x="${x+(cw-bw)/2}" y="${y(it.v)}" width="${bw}" height="${B-y(it.v)}" rx="2" style="fill:var(--${s})"/>${it.e!=null?`<line x1="${x+(cw-bw)/2-3}" x2="${x+(cw+bw)/2+3}" y1="${y(it.e)}" y2="${y(it.e)}" style="stroke:var(--tx);stroke-width:2.5"/>`:''}<text x="${x+cw/2}" y="${y(it.v)-3}" text-anchor="middle" style="fill:var(--tx);font-weight:700">${it.t}</text><text x="${x+cw/2}" y="${B+11}" text-anchor="middle">${it.a}</text><text x="${x+cw/2}" y="${B+20}" text-anchor="middle">${it.b}</text>`});
 return`<svg viewBox="0 0 ${W} 176" role="img" aria-label="${label}">${g}</svg>`}
function graf(v){
 const r=ref(),ss=RC().filter(s=>sRPE(s)!=null).sort((a,b)=>a.date<b.date?-1:1);
 if(!ss.length){v.innerHTML='<div class="card"><p>I grafici compaiono dopo la prima seduta con i voti RPE.</p></div>';return}
 const last=ss.slice(-12).map(s=>{const x=sRPE(s),q=r.day[s.giorno]||[3,7];return{v:x,t:r1(x),lo:q[0],hi:q[1],a:SH[s.giorno]||s.giorno,b:dmm(s.date),e:s.exp>0?+s.exp:null}});
 const wm={};ss.forEach(s=>{const k=wk(s.date);wm[k]=(wm[k]||0)+sRPE(s)*s.dur});
 const wks=Object.keys(wm).sort().slice(-8).map(k=>({v:wm[k],t:Math.round(wm[k]),lo:r.week[0],hi:r.week[1],a:dmm(k),b:''}));
 const wmax=Math.ceil(Math.max(r.week[1]*1.15,...wks.map(w=>w.v))/100)*100;
 const lim=new Date();lim.setDate(lim.getDate()-28);const l28=iso(lim),t=iso(new Date());
 const dist={};let tot=0;sess().filter(s=>s.d>=l28&&s.d<=t&&s.cats).forEach(s=>Object.entries(s.cats).forEach(([c,m])=>{dist[c]=(dist[c]||0)+m;tot+=m}));
 const dk=Object.keys(dist).sort((a,b)=>dist[b]-dist[a]);
 const gs=G(),rows=gs.map(g=>{let ua=0,rs=[];ss.filter(s=>s.date>=l28).forEach(s=>{const x=(s.rpe||{})[g.id];if(x>0){ua+=x*s.dur;rs.push(x)}});return{n:nome(g),ua,rpe:avg(rs),k:rs.length}}).filter(x=>x.k),mean=avg(rows.map(x=>x.ua));
 const ex=ss.filter(s=>s.exp>0).slice(-12),dlt=ex.map(s=>sRPE(s)-s.exp),md=avg(dlt);
 v.className='cg';
 v.innerHTML=`<div class="card"><h2>RPE per seduta</h2><p class="sub">Ultime ${last.length}. Fascia tenue = riferimento per quel giorno (${esc(C().cat)}); trattino scuro = RPE atteso.</p>${bars(last,10,'RPE per seduta')}${ex.length?`<p>Su ${ex.length} sedute con RPE atteso: scarto medio <b>${md>0?'+':''}${r1(md)}</b> (${md>.5?'più fatica del previsto':md<-.5?'meno fatica del previsto':'in linea'}).</p>`:'<p class="sub">Scrivi un RPE atteso nelle sedute per vedere il confronto con quello reale.</p>'}</div>
 <div class="card"><h2>Carico settimanale</h2><p class="sub">UA (RPE × minuti) per giocatore, fascia ${r.week[0]}–${r.week[1]}. La settimana in corso può risultare bassa perché incompleta.</p>${bars(wks,wmax,'Carico settimanale')}</div>
 <div class="card"><h2>Che cosa alleni</h2><p class="sub">Minuti per categoria di esercizio nelle sedute del Piano, ultimi 28 giorni${tot?` (totale ${tot} min)`:''}.</p>${dk.length?dk.map(k=>`<div style="margin-top:6px">${esc(k)} <span class="sub">${dist[k]} min · ${Math.round(100*dist[k]/tot)}%</span><div style="height:14px;border-radius:4px;margin:2px 0 8px;background:var(--g);width:${Math.max(3,100*dist[k]/tot)}%"></div></div>`).join(''):'<p class="sub">Nessun esercizio con durata nelle sedute degli ultimi 28 giorni.</p>'}</div>
 ${rows.length?`<div class="card"><h2>Giocatori</h2><p class="sub">Ultimi 28 giorni. Evidenziati i carichi oltre ±25% della media di squadra (${Math.round(mean)} UA).</p><table class="tbl"><tr><th>Nome</th><th class="n">UA</th><th class="n">RPE medio</th></tr>${rows.sort((a,b)=>b.ua-a.ua).map(x=>`<tr><td>${esc(x.n)}</td><td class="n ${x.ua>mean*1.25?'s-bad':x.ua<mean*.75?'s-warn':''}">${Math.round(x.ua)}</td><td class="n">${r1(x.rpe)}</td></tr>`).join('')}</table></div>`:''}`}
function fasce(v){
 const c=C(),r=ref();
 v.innerHTML=`<div class="card"><h2>Categoria</h2><select data-a="cat">${Object.keys(CATS).map(k=>`<option${k===c.cat?' selected':''}>${k}</option>`).join('')}</select></div>
 <div class="card"><h2>Valori di riferimento</h2><p class="sub">Punti di partenza orientativi, non standard ufficiali: modificali finché non rispecchiano la tua squadra.</p><table class="tbl"><tr><th>RPE atteso</th><th>Da</th><th>A</th></tr>${Object.keys(r.day).map(k=>`<tr><td>${k}</td><td><input type="number" step="0.5" value="${r.day[k][0]}" data-g="${k}" data-i="0"></td><td><input type="number" step="0.5" value="${r.day[k][1]}" data-g="${k}" data-i="1"></td></tr>`).join('')}<tr><td>UA settimana</td><td><input type="number" step="50" value="${r.week[0]}" data-g="week" data-i="0"></td><td><input type="number" step="50" value="${r.week[1]}" data-g="week" data-i="1"></td></tr></table><div class="row"><button data-a="rs">Ripristina valori iniziali</button></div></div>`;
 v.onchange=async e=>{const i=e.target;
  if(i.dataset.a==='cat'){await Store.set('cref',{...C(),cat:i.value});fasce(v)}
  else if(i.dataset.g){const c2=C(),x=JSON.parse(JSON.stringify(ref())),t=i.dataset.g==='week'?x.week:x.day[i.dataset.g];t[+i.dataset.i]=+i.value;c2.custom[c2.cat]=x;await Store.set('cref',c2)}};
 v.onclick=async e=>{const b=e.target.closest('button');if(b&&b.dataset.a==='rs'){const c2=C();delete c2.custom[c2.cat];await Store.set('cref',c2);fasce(v)}}}
function view(){
 App.mark('carico');const m=$('#main');
 m.innerHTML=`<div class="row" style="margin:0 0 10px">${[['reg','Registra'],['graf','Grafici'],['fas','Fasce']].map(([k,l])=>`<button style="flex:1" class="${tab===k?'p':''}" data-t="${k}">${l}</button>`).join('')}</div><div id="cav"></div>`;
 m.onclick=e=>{const b=e.target.closest('button[data-t]');if(b){tab=b.dataset.t;view()}};
 const v=$('#cav');v.onclick=v.onchange=null;({reg,graf,fas:fasce})[tab](v)}
App.reg({id:'carico',label:'Carico',icon:'📈',show:view});
})();
