(()=>{
const st=document.createElement('style');
st.textContent='.hm{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}.hm button{aspect-ratio:1.15;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 17px -apple-system,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;box-shadow:inset 0 -4px 0 var(--g)}.hm button span{font-size:36px;line-height:1}.nx{border-left:4px solid var(--o);text-align:left;width:100%;display:block}';
document.head.appendChild(st);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})};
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
  '<h2>Sezioni</h2><div class="hm">'+App.mods.filter(x=>x.id!=='home').map(x=>`<button data-v="${x.id}"><span>${x.icon||'▫️'}</span>${esc(x.label)}</button>`).join('')+'</div>';
 m.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.v)App.show(b.dataset.v);
  else if(b.dataset.n){n.k==='s'?Stagioni.apri(n.i):Calendario.apri(n.id)}}}
App.reg({id:'home',label:'Home',bar:true,show:view});
})();
