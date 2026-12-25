(()=>{

const st=document.createElement('style');

st.textContent='.hm{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}.hm button{aspect-ratio:1.15;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 17px -apple-system,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;box-shadow:inset 0 -4px 0 var(--g)}.hm button span{font-size:36px;line-height:1}.nx{border-left:4px solid var(--o);text-align:left;width:100%;display:block}.rp{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line);width:100%;background:none;border-left:none;border-right:none;border-bottom:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.rp:first-child{border-top:none}.rp b{white-space:nowrap}';

document.head.appendChild(st);

const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

const fd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})};

const nome=g=>`${g.cognome||''} ${g.nome||''}`.trim()||'Senza nome';

// Riepilogo presenze e rosa (solo lettura).
// Le chiavi delle presenze delle sedute sono "chiaveStagione|AAAA-MM-GG|tipoGiorno":
// la data è il secondo pezzo, quindi la media sulle ultime 4 settimane si calcola da lì.
// Le chiavi delle partite ("m|id") non hanno data e non sono sedute: sono escluse.
function riepilogo(){
 const gs=(Store.get('giocatori',[])||[]);
 const P=Store.get('presenze',{})||{};
 const n=gs.length,out=gs.filter(g=>g.out).length;
 let h='<h2>Riepilogo</h2><div class="card">';
 if(!n)return h+'<p>Aggiungi i giocatori dalla scheda Rosa.</p></div>';
 const isData=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
 const keys=Object.keys(P).filter(k=>isData(k.split('|')[1]));
 const conta=k=>gs.filter(g=>P[k]&&P[k][g.id]).length;
 const media=ks=>ks.length?ks.reduce((a,k)=>a+conta(k),0)/ks.length:null;
 const fmt=v=>v==null?'—':v.toFixed(1).replace('.',',');
 const pct=v=>v==null?'—':Math.round(v/n*100)+'%';
 const rosaRiga=`<button class="rp" data-v="rosa"><span>Rosa</span><b>${n} ${n===1?'giocatore':'giocatori'} · ${out} ${out===1?'indisponibile':'indisponibili'}</b></button>`;
 if(!keys.length)return h+rosaRiga+'<p class="sub">Segna le presenze da una seduta per vedere le medie qui.</p></div>';
 const t=iso(new Date()),lim=new Date();lim.setDate(lim.getDate()-28);
 const rec=keys.filter(k=>{const d=k.split('|')[1];return d>=iso(lim)&&d<=t});
 const tot=media(keys),m4=media(rec);
 h+=`<div class="rp"><span>Presenze medie</span><b>${fmt(tot)} su ${n} · ${pct(tot)}</b></div><p class="sub">Su ${keys.length} ${keys.length===1?'seduta':'sedute'} con presenze segnate.</p>`;
 if(rec.length)h+=`<div class="rp"><span>Ultime 4 settimane</span><b>${fmt(m4)} su ${n} · ${pct(m4)}</b></div><p class="sub">Su ${rec.length} ${rec.length===1?'seduta':'sedute'}.</p>`;
 // % per giocatore, come in rosa.js: sedute in cui è presente / sedute segnate.
 const righe=gs.map(g=>{const c=keys.filter(k=>P[k]&&P[k][g.id]).length;return{g,c,p:Math.round(c/keys.length*100)}});
 const ord=(a,b)=>b.p-a.p||nome(a.g).localeCompare(nome(b.g));
 const top=[...righe].sort(ord).slice(0,3);
 const topIds=new Set(top.map(x=>x.g.id));
 const bot=[...righe].sort((a,b)=>a.p-b.p||nome(a.g).localeCompare(nome(b.g))).filter(x=>!topIds.has(x.g.id)).slice(0,3);
 const riga=x=>`<div class="rp"><span>${esc(nome(x.g))}</span><b>${x.p}%</b></div>`;
 h+='<h3 style="margin:12px 0 2px">Chi c\'è sempre</h3>'+top.map(riga).join('');
 if(bot.length)h+='<h3 style="margin:12px 0 2px">Chi manca più spesso</h3>'+bot.map(riga).join('');
 return h+rosaRiga+'</div>';
}

function prossimo(){
 const t=iso(new Date());
 const a=[...(window.Stagioni?Stagioni.eventi():[]).map(e=>({d:e.d,t:e.t+' · '+e.min+' min',k:'s',i:e.i})),
  ...Store.get('partite',[]).map(p=>({d:p.data,t:'⚽ '+(p.avv||'Partita')+(p.ora?' · ore '+p.ora:''),k:'m',id:p.id}))]
  .filter(e=>e.d>=t).sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);
 return a[0]}

function view(){
 App.mark('home');
 const n=prossimo(),m=$('#main');
 m.innerHTML=(n?`<h2>Prossimo impegno</h2><button class="card nx" data-n="1"><b>${esc(fd(n.d))}</b><p>${esc(n.t)}</p></button>`:'')+
  riepilogo()+
  '<h2>Sezioni</h2><div class="hm">'+App.mods.filter(x=>x.id!=='home').map(x=>`<button data-v="${x.id}"><span>${x.icon||'▫️'}</span>${esc(x.label)}</button>`).join('')+'</div>';

 m.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.v)App.show(b.dataset.v);
  else if(b.dataset.n){n.k==='s'?Stagioni.apri(n.i):Calendario.apri(n.id)}}}

App.reg({id:'home',label:'Home',bar:true,show:view});

})();
