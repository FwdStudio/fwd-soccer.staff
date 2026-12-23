(()=>{
const A=['Velocità','Resistenza','Duelli / forza','Controllo palla','Passaggio','Dribbling 1vs1','Tiro','Lettura del gioco','Posizionamento','Mentalità','Parate','Uscite e presa','Gioco coi piedi','Visione di gioco','Gioco aereo'];
const RN=['Portiere','Terzino','Difensore centrale','Mediano','Mezzala','Trequartista','Ala','Punta'],R=['POR','TER','DIF','MED','MEZ','TRQ','ALA','PUN'];
const BW=[[0,0,0,0,0,0,0,0,10,10,35,25,20,0,0],[20,20,10,5,10,10,0,5,15,5,0,0,0,0,0],[5,5,20,5,10,0,0,20,20,5,0,0,0,0,10],[5,20,15,10,15,0,0,15,10,5,0,0,0,5,0],[5,15,5,15,20,5,5,10,5,5,0,0,0,10,0],[5,5,0,20,15,15,10,10,0,5,0,0,0,15,0],[25,10,0,15,5,25,10,5,0,5,0,0,0,0,0],[10,5,10,10,0,10,25,10,5,5,0,0,0,0,10]];
const FM={'4-2-3-1':[[0],[1,2,2,1],[3,3],[6,5,6],[7]],'4-3-3':[[0],[1,2,2,1],[4,3,4],[6,7,6]],'4-4-2':[[0],[1,2,2,1],[6,4,3,6],[7,7]],'4-3-1-2':[[0],[1,2,2,1],[4,3,4],[5],[7,7]],'3-5-2':[[0],[2,2,2],[1,4,3,4,1],[7,7]],'3-4-3':[[0],[2,2,2],[1,4,4,1],[6,7,6]]};
const st=document.createElement('style');
st.textContent='.fzp{position:relative;aspect-ratio:3/4;border-radius:14px;overflow:hidden;margin:8px 0;background:repeating-linear-gradient(0deg,#2f7d3a 0 12.5%,#2a7334 12.5% 25%);border:2px solid #ffffff55}.fzl{position:absolute;border:2px solid #ffffff55}.fzd{position:absolute;width:72px;transform:translate(-50%,-50%);text-align:center;color:#fff;transition:left .8s ease,top .8s ease,opacity .5s}.fzc{width:38px;height:38px;border-radius:50%;margin:0 auto;display:grid;place-items:center;font-weight:700;font-size:13px;border:2px solid #fff;transition:background .6s}.fzg .fzc{box-shadow:0 0 0 4px #ffb020}.fzn{font-size:10.5px;line-height:1.15;font-weight:600;margin-top:2px;text-shadow:0 1px 2px #000}.fzn i{font-style:normal;opacity:.8;font-weight:400}.fzr{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:14px;width:100%;text-align:left;border:0;padding:2px 0;background:none;color:var(--ink)}.fzr b{width:62px;flex:none}.fzb{flex:1;height:22px;background:var(--line);border-radius:6px;overflow:hidden}.fzb span{display:block;height:100%;background:var(--g);opacity:.55;border-radius:6px}.fzr.on .fzb span{opacity:1}.fzr em{width:84px;flex:none;font-style:normal;text-align:right;font-variant-numeric:tabular-nums}.fzo{display:inline-block;margin:3px;padding:6px 9px;font-size:13px}.fzo.s{border-color:var(--g);background:var(--card)}.fzo.o{opacity:.45;text-decoration:line-through}.fzw{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}';
document.head.appendChild(st);
let cur='4-2-3-1',prev=null,tab='campo';const dots=new Map();
const G=()=>Store.get('giocatori',[]);
const nome=g=>`${g.cognome||''} ${g.nome||''}`.trim()||'Senza nome';
const W=()=>Store.get('pesi')||BW;
const VT=()=>Store.get('voti',{});
const defA=()=>Array.from({length:15},(_,i)=>i<13?5:null);
const fm=x=>x.toFixed(1).replace('.',',');
const H=t=>`<h2 style="margin-top:0;color:var(--ink)">${t}</h2>`;
const tk=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const same=(a,b)=>{const x=tk(a),y=tk(b);if(!x.length||!y.length)return false;const[s,l]=x.length<=y.length?[x,y]:[y,x];return s.every(t=>l.includes(t))};
const dlg=()=>{let d=$('#df');if(!d){d=document.createElement('dialog');d.id='df';document.body.appendChild(d)}return d};
const pls=()=>{const v=VT();return G().map(g=>({id:g.id,n:nome(g),s:g.cognome||g.nome||nome(g),f:g.piede==='S'?0:1,g:g.ruolo==='P',out:!!g.out,a:v[g.id]||defA()}))};
const sc=(p,r)=>{const w=W()[r];let n=0,t=0;for(let i=0;i<w.length;i++){const x=p.a[i];if(x==null||x===''||isNaN(x))continue;n+=x*w[i];t+=w[i]}return t?n/t:0};
function hung(a){const n=a.length,m=a[0].length,I=1e9,u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),w=Array(m+1).fill(0);
 for(let i=1;i<=n;i++){p[0]=i;let j0=0;const mv=Array(m+1).fill(I),us=Array(m+1).fill(false);
  do{us[j0]=true;const i0=p[j0];let d=I,j1=0;
   for(let j=1;j<=m;j++)if(!us[j]){const c=a[i0-1][j-1]-u[i0]-v[j];if(c<mv[j]){mv[j]=c;w[j]=j0}if(mv[j]<d){d=mv[j];j1=j}}
   for(let j=0;j<=m;j++)if(us[j]){u[p[j]]+=d;v[j]-=d}else mv[j]-=d;j0=j1}while(p[j0]!=0);
  do{const j1=w[j0];p[j0]=p[j1];j0=j1}while(j0)}
 const r=Array(n);for(let j=1;j<=m;j++)if(p[j])r[p[j]-1]=j-1;return r}
function solve(f,P){
 const av=P.filter(p=>!p.out),sl=[];
 FM[f].forEach((ln,li)=>ln.forEach((r,k)=>sl.push({r,li,k,n:ln.length})));
 if(av.length<sl.length)return null;
 const res=hung(sl.map(s=>av.map(p=>-sc(p,s.r)+(p.g&&s.r?1000:0))));
 const as=sl.map((s,j)=>({...s,p:av[res[j]]}));
 FM[f].forEach((ln,li)=>[...new Set(ln)].forEach(r=>{const g=as.filter(a=>a.li==li&&a.r==r);if(g.length>1){const ps=g.map(a=>a.p).sort((x,y)=>x.f-y.f);g.forEach((a,q)=>a.p=ps[q])}}));
 as.forEach(a=>a.s=sc(a.p,a.r));
 return{as,t:as.reduce((s,a)=>s+a.s,0)}}
const col=s=>`hsl(${Math.max(0,Math.min(1,(s-5)/3.3))*120} 70% 36%)`;
function campo(){
 const P=pls(),all=Object.keys(FM).map(f=>[f,solve(f,P)]),S1=solve(cur,P),pitch=$('#fzp');
 $('#fzc').innerHTML=Object.keys(FM).map(f=>`<button style="flex:none" class="${f==cur?'p':''}" data-f="${f}">${f}</button>`).join('');
 for(const[id,d]of dots)if(!P.find(p=>p.id==id)){d.remove();dots.delete(id)}
 P.forEach(p=>{if(!dots.has(p.id)){const d=document.createElement('div');d.className='fzd';d.style.cssText='left:50%;top:112%;opacity:0';d.innerHTML='<div class="fzc"></div><div class="fzn"></div>';pitch.appendChild(d);dots.set(p.id,d)}});
 const sm=$('#fzs'),noV=!Object.keys(VT()).length;
 if(!S1){sm.innerHTML=P.length?'Servono almeno 11 giocatori disponibili.':'La rosa è vuota: aggiungi i giocatori dalla scheda Rosa.';P.forEach(p=>dots.get(p.id).style.opacity=0);$('#fzm').innerHTML='';ro(P,null);return}
 const now={};let ch=0;
 P.forEach(p=>{const d=dots.get(p.id),a=S1.as.find(x=>x.p===p);
  if(a){now[p.id]=a.r;const L=FM[cur].length;d.style.left=(a.k+1)/(a.n+1)*100+'%';d.style.top=90-a.li*(78/(L-1))+'%';d.style.opacity=1;
   d.firstChild.style.background=col(a.s);d.firstChild.textContent=fm(a.s);d.lastChild.innerHTML=esc(p.s)+' <i>'+R[a.r]+'</i>';
   d.classList.remove('fzg');void d.offsetWidth;if(prev&&prev[p.id]!==a.r){d.classList.add('fzg');ch++}}
  else{d.style.left='50%';d.style.top='112%';d.style.opacity=0;d.classList.remove('fzg')}});
 const wk=S1.as.reduce((m,a)=>a.s<m.s?a:m);
 sm.innerHTML=`<b>${cur}</b>: totale <b>${fm(S1.t)}</b>, media <b>${fm(S1.t/11)}</b><br>Punto debole: <b>${esc(wk.p.n)}</b> (${R[wk.r]} ${fm(wk.s)})`+(prev?`<br>${ch} ${ch==1?'cambio':'cambi'} rispetto a prima.`:'')+(noV?'<br><span class="sub">Voti non ancora inseriti: tutti i giocatori valgono 5. Vai in "Voti".</span>':'');
 const ok=all.filter(a=>a[1]),ts=ok.map(a=>a[1].t),hi=Math.max(...ts),lo=Math.min(...ts);
 $('#fzm').innerHTML=ok.map(([f,s])=>`<button class="fzr${f==cur?' on':''}" data-f="${f}"><b>${f}</b><div class="fzb"><span style="width:${40+60*(s.t-lo)/((hi-lo)||1)}%"></span></div><em>${fm(s.t)}${s.t==hi?' ★':' ('+fm(s.t-hi).replace('-','−')+')'}</em></button>`).join('');
 prev=now;ro(P,S1)}
function ro(P,S1){const st=new Set(S1?S1.as.map(a=>a.p.id):[]);$('#fzr').innerHTML=P.map(p=>`<button class="fzo ${p.out?'o':st.has(p.id)?'s':''}" data-o="${p.id}">${esc(p.n)}${p.g?' 🧤':''}</button>`).join('')}
function vCampo(m){
 dots.clear();
 m.innerHTML=`<div class="row" style="flex-wrap:nowrap;overflow-x:auto" id="fzc"></div>
 <div class="fzp" id="fzp"><div class="fzl" style="top:50%;left:0;right:0;height:0"></div><div class="fzl" style="top:50%;left:50%;width:26%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%"></div><div class="fzl" style="bottom:0;left:25%;width:50%;height:15%"></div><div class="fzl" style="top:0;left:25%;width:50%;height:15%"></div></div>
 <div class="card" id="fzs"></div><div class="card"><h3 style="margin:0 0 6px">Confronto moduli: tocca per scegliere</h3><div id="fzm"></div></div>
 <div class="card"><h3 style="margin:0 0 6px">Disponibili: tocca per cambiare</h3><div id="fzr"></div><p class="sub">Verde: in campo. Barrato: indisponibile. I portieri (ruolo Portiere in Rosa) restano in porta. Cerchio arancione: cambia ruolo o posto rispetto a prima.</p></div>`;
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.f){cur=b.dataset.f;campo()}
  else if(b.dataset.o){await Store.set('giocatori',G().map(g=>g.id===b.dataset.o?{...g,out:!g.out}:g));campo()}};
 campo()}
function avgV(a){const v=a.filter(x=>x!=null&&!isNaN(x));return v.length?v.reduce((x,y)=>x+y,0)/v.length:null}
function vVoti(m){
 const gs=[...G()].sort((a,b)=>(a.numero||99)-(b.numero||99)||nome(a).localeCompare(nome(b))),v=VT(),fc=(Store.get('fwdcoach')||{}).f;
 m.innerHTML=(fc&&fc.p&&fc.p.length?`<div class="card"><p>Trovati i dati di Formazioni di Fwd Coach (${fc.p.length} giocatori con i loro voti).</p><button class="p" data-a="imp">Importa voti e pesi</button></div>`:'')+
  (gs.length?`<div class="list">${gs.map(g=>{const a=v[g.id],x=a?avgV(a):null;return`<button class="it" data-v="${g.id}"><span class="dt" style="min-width:34px">${g.numero||'–'}</span><span style="flex:1"><b>${esc(nome(g))}</b><span class="sub"> · ${g.ruolo==='P'?'portiere':'movimento'}</span></span><span class="sub">${x==null?'da votare':'media '+fm(x)}</span></button>`}).join('')}</div>`:'<div class="card"><p>La rosa è vuota: aggiungi i giocatori dalla scheda Rosa.</p></div>');
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.v)formV(G().find(g=>g.id===b.dataset.v));
  else if(b.dataset.a==='imp'){
   const gs=[...G()],nv={...VT()};let add=0,up=0;
   fc.p.forEach(p=>{let g=gs.find(x=>same(nome(x),p.n));
    if(!g){const t=String(p.n).trim().split(/\s+/);g={id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),nome:t[0]||'',cognome:t.slice(1).join(' '),ruolo:p.g?'P':'C',piede:p.f?'D':'S',numero:null,anno:null,note:'',out:!!p.out};gs.push(g);add++}
    else if(p.out)g.out=true;
    nv[g.id]=p.a.slice(0,15);up++});
   await Store.set('giocatori',gs);await Store.set('voti',nv);if(fc.w&&fc.w.length===8)await Store.set('pesi',fc.w);
   toast(`Importati ${up} giocatori (${add} nuovi in Rosa).`);vVoti(m)}}}
function formV(g){
 const d=dlg(),a=VT()[g.id]||defA(),gk=g.ruolo==='P',ix=gk?[0,1,2,3,4,5,6,7,8,9,10,11,12]:[0,1,2,3,4,5,6,7,8,9,13,14];
 d.innerHTML=H(esc(nome(g)))+`<p class="sub">Voti da 1 a 10.${gk?'':' Visione di gioco e Gioco aereo sono facoltativi: se vuoti non contano.'}</p><div class="fzw">${ix.map(i=>`<label>${A[i]}${i>12?' (facolt.)':''}<input data-i="${i}" type="number" inputmode="numeric" min="1" max="10" value="${a[i]==null?'':a[i]}"></label>`).join('')}</div><div class="row"><button id="fzx">Annulla</button><button class="p" id="fzk">Salva</button></div>`;
 $('#fzx').onclick=()=>d.close();
 $('#fzk').onclick=async()=>{const o=[...a];d.querySelectorAll('input[data-i]').forEach(i=>{const k=+i.dataset.i,n=Math.round(+i.value);o[k]=i.value===''?(k>12?null:5):Math.max(1,Math.min(10,isNaN(n)?5:n))});
  await Store.set('voti',{...VT(),[g.id]:o});d.close();vVoti($('#fzv'))};
 d.showModal()}
function vPesi(m){
 const w=W();
 m.innerHTML='<p class="sub">Quanto conta ogni voto in ogni ruolo. Non serve che la somma faccia 100: i pesi vengono comunque normalizzati.</p>'+RN.map((n,r)=>{const t=w[r].reduce((x,y)=>x+y,0);return`<details class="card" style="padding:0"><summary style="padding:12px;font-weight:600">${n} <span class="sub">· totale ${t}</span></summary><div class="fzw" style="padding:0 12px 12px">${A.map((x,i)=>`<label>${x}<input type="number" inputmode="numeric" min="0" max="100" data-r="${r}" data-i="${i}" value="${w[r][i]}"></label>`).join('')}</div></details>`}).join('')+'<div class="row"><button data-a="rs">Ripristina pesi base</button></div>';
 m.onchange=async e=>{const i=e.target;if(!i.dataset.r)return;const x=JSON.parse(JSON.stringify(W()));x[+i.dataset.r][+i.dataset.i]=Math.max(0,Math.min(100,Math.round(+i.value)||0));await Store.set('pesi',x)};
 m.onclick=async e=>{const b=e.target.closest('button');if(b&&b.dataset.a==='rs'&&confirm('Ripristinare i pesi base?')){await Store.del('pesi');vPesi(m)}}}
function view(){
 App.mark('formazioni');const m=$('#main');
 m.innerHTML=`<div class="row" style="margin:0 0 10px">${[['campo','Campo'],['voti','Voti'],['pesi','Pesi']].map(([k,l])=>`<button style="flex:1" class="${tab===k?'p':''}" data-t="${k}">${l}</button>`).join('')}</div><div id="fzv"></div>`;
 const go=()=>{const v=$('#fzv');v.onclick=v.onchange=null;({campo:vCampo,voti:vVoti,pesi:vPesi})[tab](v)};
 m.firstChild.onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;view()}};
 go()}
// il contenuto delle schede usa #fzv come contenitore
const mainRef=()=>$('#fzv');
window.Formazioni={setVoto(id,idx,val){const v=VT(),a=v[id]?[...v[id]]:defA();a[idx]=val;return Store.set('voti',{...v,[id]:a})}};
App.reg({id:'formazioni',label:'Formazioni',icon:'📊',show:view});
})();
