(()=>{
const now=new Date();let Y=now.getFullYear(),M=now.getMonth(),sel=null,det=null;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'})};
const P=()=>Store.get('partite',[]);
const uid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const st=document.createElement('style');
st.textContent='.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}.cal .w{font-size:11px;color:var(--mut);padding:4px 0}.cal button{aspect-ratio:1;border:1px solid transparent;background:none;border-radius:10px;padding:3px 0;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--ink);font-size:14px}.cal button.t{border-color:var(--g)}.cal button.s{background:var(--card);border-color:var(--ink)}.cal .dots{display:flex;gap:3px;min-height:6px}.cal .dots i{width:6px;height:6px;border-radius:50%;background:var(--g)}.cal .dots i.m{background:var(--o)}.nv{display:flex;justify-content:space-between;align-items:center;margin:8px 0}.nv b{text-transform:capitalize;font-size:18px}';
document.head.appendChild(st);
function evs(){const o={},add=(d,e)=>(o[d]=o[d]||[]).push(e);
 (window.Stagioni?Stagioni.eventi():[]).forEach(e=>add(e.d,{k:'s',...e}));
 P().forEach(p=>add(p.data,{k:'m',p}));return o}
function dlg(){let d=$('#dm');if(!d){d=document.createElement('dialog');d.id='dm';document.body.appendChild(d)}return d}
const H=t=>`<h2 style="margin-top:0;color:var(--ink)">${t}</h2>`;
function form(p,data){
 const d=dlg();p=p||{ct:'casa',data:data||iso(new Date()),ora:'15:00'};
 d.innerHTML=H((p.id?'Modifica':'Nuova')+' partita')+`
 <label>Data<input id="mdt" type="date" value="${p.data||''}"></label>
 <label>Ora di inizio<input id="mor" type="time" value="${p.ora||''}"></label>
 <label>Ritrovo<input id="mri" type="time" value="${p.ritrovo||''}"></label>
 <label>Avversario<input id="mav" value="${esc(p.avv||'')}"></label>
 <label>Casa o trasferta<select id="mct"><option value="casa"${p.ct==='casa'?' selected':''}>Casa</option><option value="trasferta"${p.ct==='trasferta'?' selected':''}>Trasferta</option></select></label>
 <label>Luogo<input id="mlu" value="${esc(p.luogo||'')}"></label>
 <label>Note<input id="mno" value="${esc(p.note||'')}"></label>
 <label>Gol fatti<input id="mgf" type="number" inputmode="numeric" value="${p.gf??''}"></label>
 <label>Gol subiti<input id="mgs" type="number" inputmode="numeric" value="${p.gs??''}"></label>
 <div class="row"><button id="mxa">Annulla</button>${p.id?'<button class="d" id="mel">Elimina</button>':''}<button class="p" id="msv">Salva</button></div>`;
 $('#mxa').onclick=()=>d.close();
 $('#msv').onclick=async()=>{
  if(!$('#mdt').value)return toast('Scegli la data.');
  const n=v=>v===''?null:+v;
  const o={...(p.id?{dur:P().find(x=>x.id===p.id)?.dur}:{}),id:p.id||uid(),data:$('#mdt').value,ora:$('#mor').value,ritrovo:$('#mri').value,avv:$('#mav').value.trim(),ct:$('#mct').value,luogo:$('#mlu').value.trim(),note:$('#mno').value.trim(),gf:n($('#mgf').value),gs:n($('#mgs').value)};
  await Store.set('partite',[...P().filter(x=>x.id!==o.id),o]);d.close();view()};
 if(p.id)$('#mel').onclick=async()=>{if(confirm('Eliminare questa partita?')){await Store.set('partite',P().filter(x=>x.id!==p.id));det=null;d.close();view()}};
 d.showModal()}
function conv(p){
 const gs=(Store.get('giocatori',[])),pr=Store.get('presenze',{})['m|'+p.id]||{};
 const c=gs.filter(g=>pr[g.id]).sort((a,b)=>(a.numero||99)-(b.numero||99));
 if(!c.length)return toast('Segna prima i convocati nelle presenze.');
 const s=Store.get('settings',{}),L=['⚽ *'+(s.team||'Squadra')+'*','----------------','⚽ *PARTITA*'];
 const dd=(()=>{const[y,m,d]=p.data.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})})();
 L.push('📅 '+dd);if(p.ora)L.push('🕐 Inizio ore '+p.ora);if(p.ritrovo)L.push('⏱ Ritrovo ore '+p.ritrovo);
 if(p.luogo)L.push('📍 '+p.luogo);if(p.avv)L.push('🆚 '+p.avv+(p.ct?' ('+p.ct+')':''));if(p.note)L.push('📝 '+p.note);
 L.push('----------------','👥 *CONVOCATI ('+c.length+')*');
 c.forEach((g,i)=>L.push((i+1)+'. '+(g.numero?'#'+g.numero+' ':'')+`${g.cognome||''} ${g.nome||''}`.trim()));
 L.push('----------------','Grazie!');
 const d=dlg();
 d.innerHTML=H('Convocazione')+`<textarea id="cm" style="min-height:260px">${esc(L.join('\n'))}</textarea><div class="row"><button id="cx">Chiudi</button><button id="cc">Copia</button><button class="p" id="cw">WhatsApp</button></div>`;
 $('#cx').onclick=()=>d.close();
 $('#cw').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent($('#cm').value),'_blank');
 $('#cc').onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText($('#cm').value):Promise.reject()).then(()=>toast('Copiato.')).catch(()=>toast('Copia non riuscita: tieni premuto sul testo.'))};
 d.showModal()}
// Minuti giocati: Store 'minuti' = {"m|id":{giocatore:minuti}}; la durata sta nella partita.
function minuti(p){
 const k='m|'+p.id,pr=Store.get('presenze',{})[k]||{},cur=(Store.get('minuti',{}))[k]||{};
 const gs=Store.get('giocatori',[]).filter(g=>pr[g.id]||cur[g.id]!=null).sort((a,b)=>(a.numero||99)-(b.numero||99)||String(a.cognome).localeCompare(String(b.cognome)));
 if(!gs.length)return toast('Segna prima i convocati nelle presenze.');
 const d=dlg(),dur=p.dur||+Store.get('durataPartita',0)||90;
 d.innerHTML=H('Minutaggio')+`<div class="row" style="margin:0"><button id="mux">Annulla</button><button class="p" id="muk">Salva</button></div>
 <label>Durata partita (minuti)<input id="mud" type="number" inputmode="numeric" value="${dur}"></label>
 <p class="sub" style="margin-top:8px">Scrivi i minuti, oppure tocca Tutta per chi ha giocato l'intera partita. Chi è rimasto in panchina: 0.</p>`+
 gs.map(g=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span style="flex:1;min-width:0;overflow-wrap:anywhere">${esc(`${g.cognome||''} ${g.nome||''}`.trim())}</span><input data-mu="${g.id}" type="number" inputmode="numeric" min="0" style="width:64px;margin:0" value="${cur[g.id]??''}"><button data-full="${g.id}">Tutta</button></div>`).join('');
 $('#mux').onclick=()=>d.close();
 d.onclick=e=>{const b=e.target.closest('button[data-full]');if(b)d.querySelector(`input[data-mu="${b.dataset.full}"]`).value=$('#mud').value};
 $('#muk').onclick=async()=>{const t=+$('#mud').value||90,o={};
  d.querySelectorAll('input[data-mu]').forEach(i=>{if(i.value!=='')o[i.dataset.mu]=Math.max(0,Math.min(t,Math.round(+i.value)||0))});
  const M={...Store.get('minuti',{})};if(Object.keys(o).length)M[k]=o;else delete M[k];
  await Store.set('minuti',M);await Store.set('durataPartita',t);
  await Store.set('partite',P().map(x=>x.id===p.id?{...x,dur:t}:x));d.close();d.onclick=null;toast('Minutaggio salvato.')};
 d.showModal()}
function vDet(){
 const p=P().find(x=>x.id===det);if(!p){det=null;return view()}
 const m=$('#main');
 m.innerHTML=`<div class="row" style="margin:14px 0 0"><button data-a="back">‹ Calendario</button><button data-a="mod">Modifica</button></div>
 <h2 style="color:var(--ink);font-size:22px">⚽ ${esc(p.avv||'Partita')}</h2>
 <p class="sub">${fd(p.data)}${p.ora?' · ore '+p.ora:''}${p.ritrovo?' · ritrovo '+p.ritrovo:''}</p>
 <p class="sub">${[p.ct,p.luogo,p.gf!=null&&p.gs!=null?'Risultato '+p.gf+'-'+p.gs:''].filter(Boolean).map(esc).join(' · ')}</p>${p.note?`<p>${esc(p.note)}</p>`:''}
 <div id="pres"></div><div class="row"><button class="p" data-a="conv">Convocazione WhatsApp</button><button data-a="min">Minutaggio</button></div>`;
 Rosa.presenze('m|'+p.id,$('#pres'));
 m.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;
  if(b.dataset.a==='back'){det=null;view()}else if(b.dataset.a==='mod')form(p);else if(b.dataset.a==='conv')conv(p);else if(b.dataset.a==='min')minuti(P().find(x=>x.id===p.id))}}
function view(){
 App.mark('calendario');
 if(det)return vDet();
 const m=$('#main'),E=evs(),today=iso(new Date()),pre=`${Y}-${String(M+1).padStart(2,'0')}`;
 const off=(new Date(Y,M,1).getDay()+6)%7,n=new Date(Y,M+1,0).getDate();
 let g=['L','M','M','G','V','S','D'].map(x=>`<span class="w">${x}</span>`).join('');
 for(let i=0;i<off;i++)g+='<span></span>';
 for(let d=1;d<=n;d++){const k=`${pre}-${String(d).padStart(2,'0')}`,ev=E[k]||[];
  g+=`<button data-d="${k}" class="${k===today?'t':''} ${k===sel?'s':''}">${d}<span class="dots">${ev.map(e=>`<i class="${e.k==='m'?'m':''}"></i>`).join('')}</span></button>`}
 const keys=sel?[sel]:Object.keys(E).filter(k=>k.startsWith(pre)).sort();
 const rows=keys.flatMap(k=>(E[k]||[]).map(e=>[k,e]));
 let h=`<div class="nv"><button data-a="pm">‹</button><b>${new Date(Y,M,1).toLocaleDateString('it-IT',{month:'long',year:'numeric'})}</b><button data-a="nm">›</button></div><div class="cal">${g}</div>
 <div class="row"><button class="p" data-a="np">+ Partita</button>${sel?'<button data-a="all">Tutto il mese</button>':''}</div><h2>${sel?fd(sel):'Eventi del mese'}</h2>`;
 h+=rows.length?'<div class="list">'+rows.map(([k,e])=>e.k==='m'
  ?`<button class="it" data-m="${e.p.id}"><span class="dt">${fd(k)}</span><span style="flex:1"><b>⚽ ${esc(e.p.avv||'Partita')}</b><span class="sub">${e.p.ora?' · '+e.p.ora:''}${e.p.ct?' · '+e.p.ct:''}</span></span><span class="sub">${e.p.gf!=null&&e.p.gs!=null?e.p.gf+'-'+e.p.gs:''}</span></button>`
  :`<button class="it" data-s="${e.i}"><span class="dt">${fd(k)}</span><span style="flex:1"><b>${esc(e.t)}</b><span class="sub"> · ${e.min} min</span></span></button>`).join('')+'</div>'
  :'<div class="card"><p>Nessun evento.</p></div>';
 m.innerHTML=h;
 m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.d){sel=sel===D.d?null:D.d;view()}
  else if(D.a==='pm'||D.a==='nm'){M+=D.a==='pm'?-1:1;if(M<0){M=11;Y--}if(M>11){M=0;Y++}sel=null;view()}
  else if(D.a==='np')form(null,sel);
  else if(D.a==='all'){sel=null;view()}
  else if(D.m){det=D.m;view()}
  else if(D.s!==undefined)Stagioni.apri(+D.s)}}
window.Calendario={apri(id){det=id;App.show('calendario')}};
App.reg({id:'calendario',label:'Calendario',icon:'📅',bar:true,show(){view()}});
})();
