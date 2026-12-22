(()=>{
const F={'4-3-3':[4,3,3],'4-4-2':[4,4,2],'4-2-3-1':[4,2,3,1],'4-3-1-2':[4,3,1,2],'3-5-2':[3,5,2],'3-4-3':[3,4,3],'5-3-2':[5,3,2]};
const PL='<rect width="400" height="600" fill="#2d7a3e"/><g fill="#2a7334"><rect y="0" width="400" height="100"/><rect y="200" width="400" height="100"/><rect y="400" width="400" height="100"/></g><g fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2"><rect x="14" y="14" width="372" height="572"/><line x1="14" y1="300" x2="386" y2="300"/><circle cx="200" cy="300" r="52"/><rect x="110" y="14" width="180" height="92"/><rect x="110" y="494" width="180" height="92"/><rect x="156" y="14" width="88" height="34"/><rect x="156" y="552" width="88" height="34"/></g><circle cx="200" cy="300" r="3" fill="rgba(255,255,255,.8)"/>';
const SW=['#ffeb3b','#F3EFE6','#E8642C','#5B8FC9'];
let T=[],Ln=[],team='casa',mode='select',sel=null,drag=null,cur=null,col=SW[0],dash=false,n=1;
const nid=()=>'k'+Date.now().toString(36)+(n++);
const lum=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return(.299*r+.587*g+.114*b)/255};
const tcol=t=>{const s=Store.get('settings',{});return t==='casa'?(s.primary||'#1F5C3A'):(s.accent||'#E8642C')};
const ink=c=>lum(c)>.55?'#1a1a1a':'#fff';
const sv=()=>Store.set('lavagna',{T,Ln,team});
const H=t=>`<h2 style="margin-top:0;color:var(--ink)">${t}</h2>`;
function dlg(){let d=$('#dl');if(!d){d=document.createElement('dialog');d.id='dl';document.body.appendChild(d)}return d}
const tk=t=>t.ball?`<g class="tk" data-id="${t.id}" transform="translate(${t.x},${t.y})"><circle r="24" fill="transparent"/><circle r="11" fill="#F3EFE6" stroke="#12100D"/><polygon points="0,-4 4,-1 3,4 -3,4 -4,-1" fill="#12100D"/></g>`
 :`<g class="tk" data-id="${t.id}" transform="translate(${t.x},${t.y})"><circle r="26" fill="transparent"/><circle r="18" fill="${t.color}" stroke="rgba(255,255,255,.55)" stroke-width="2"/><text y="1" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="${t.tc}" font-family="sans-serif">${esc(t.label)}</text>${t.sub?`<text y="31" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" stroke="#000" stroke-width=".5" paint-order="stroke" font-family="sans-serif">${esc(t.sub.length>9?t.sub.slice(0,8)+'.':t.sub)}</text>`:''}</g>`;
const ln=l=>l.points.length>1?`<path d="M ${l.points.map(p=>p.x+' '+p.y).join(' L ')}" stroke="${l.color}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"${l.dashed?' stroke-dasharray="8,6"':''}/>`:'';
function paint(){
 const o=T.find(x=>x.id===sel);
 $('#lvf').innerHTML=PL+Ln.map(ln).join('')+T.map(tk).join('')+(o?`<circle cx="${o.x}" cy="${o.y}" r="${o.ball?17:25}" fill="none" stroke="#ffeb3b" stroke-width="2" stroke-dasharray="4 3" pointer-events="none"/>`:'')}
function pt(e){const s=$('#lvf'),p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(s.getScreenCTM().inverse());return{x:Math.max(0,Math.min(400,Math.round(q.x))),y:Math.max(0,Math.min(600,Math.round(q.y)))}}
function acts(){
 const o=T.find(x=>x.id===sel);
 $('#lva').innerHTML=o?(o.ball?'':`<input id="lvl" maxlength="4" value="${esc(o.label)}" placeholder="N°" style="width:72px"><input id="lvs" maxlength="20" value="${esc(o.sub||'')}" placeholder="Nome" style="flex:1;min-width:0">`)+'<button class="d" data-k="del">Elimina</button>':'<p class="sub" style="margin:0">Tocca una pedina per modificarla, trascinala per spostarla.</p>';
 if(o&&!o.ball){$('#lvl').oninput=e=>{o.label=e.target.value;paint();sv()};$('#lvs').oninput=e=>{o.sub=e.target.value;paint();sv()}}}
function dopts(){
 $('#lvo').innerHTML=mode==='draw'?SW.map(c=>`<button class="sw${c===col?' on':''}" data-col="${c}" style="background:${c}"></button>`).join('')+`<button data-k="dash">${dash?'┄ Tratteggio':'━ Continua'}</button>`:''}
function add(o){T.push({id:nid(),team,...o});sel=T[T.length-1].id;sv();paint();acts()}
function formazione(f){
 const ls=F[f];if(!ls)return;
 T=T.filter(t=>t.team!==team||t.ball);
 const flip=team==='ospite'?y=>600-y:y=>y,c=tcol(team),k=ink(c);
 const put=(x,y,lb,sub,color)=>T.push({id:nid(),team,x:Math.round(x),y:Math.round(flip(y)),label:lb,sub,color:color||c,tc:color?'#fff':k});
 put(200,548,'1','P','#d4820a');
 const nl=ls.length;let num=2;
 ls.forEach((cnt,i)=>{const y=nl>1?470-i*(300/(nl-1)):320,role=i===0?'D':i===nl-1?'A':'C';
  for(let j=0;j<cnt;j++)put(30+340*(j+1)/(cnt+1),y,String(num++),role)});
 sel=null;sv();paint();acts()}
function pick(){
 const d=dlg(),gs=[...Store.get('giocatori',[])].sort((a,b)=>(a.numero||99)-(b.numero||99));
 d.innerHTML=H('Aggiungi pedina')+(gs.length?`<div class="list" style="max-height:38vh;overflow:auto">${gs.map(g=>`<button class="it" data-g="${g.id}"><span class="dt" style="min-width:34px">${g.numero||'–'}</span><span style="flex:1">${esc(((g.cognome||'')+' '+(g.nome||'')).trim())}</span></button>`).join('')}</div>`:'<p class="sub">Nessun giocatore in rosa.</p>')+`<label>Pedina libera (testo)<input id="lvc" maxlength="4" placeholder="Es. 10, CAP, ?"></label><div class="row"><button id="lvx">Chiudi</button><button class="p" id="lvk">Aggiungi libera</button></div>`;
 const pos=()=>({x:Math.round(200+(Math.random()-.5)*120),y:Math.round(300+(Math.random()-.5)*160)}),c=tcol(team);
 d.onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=gs.find(x=>x.id===b.dataset.g),gk=g.ruolo==='P',col2=gk?'#d4820a':c;
  add({...pos(),label:String(g.numero||(g.cognome||g.nome||'?').slice(0,3).toUpperCase()),sub:(g.cognome||g.nome||'').toUpperCase(),color:col2,tc:gk?'#fff':ink(c)});d.close()};
 $('#lvx').onclick=()=>d.close();
 $('#lvk').onclick=()=>{add({...pos(),label:$('#lvc').value.trim()||'?',sub:'',color:c,tc:ink(c)});d.close()};
 d.showModal()}
function salva(){
 const d=dlg();d.innerHTML=H('Salva schema')+'<label>Nome<input id="lvn" maxlength="40" placeholder="Es. 4-3-3 pressing alto"></label><div class="row"><button id="lvx">Annulla</button><button class="p" id="lvk">Salva</button></div>';
 $('#lvx').onclick=()=>d.close();
 $('#lvk').onclick=async()=>{const nm=$('#lvn').value.trim();if(!nm)return toast('Scrivi un nome.');
  await Store.set('schemi',[...Store.get('schemi',[]),{id:nid(),nome:nm,T:JSON.parse(JSON.stringify(T)),Ln:JSON.parse(JSON.stringify(Ln)),creato:Date.now()}]);d.close();toast('Schema salvato.')};
 d.onclick=null;d.showModal()}
function schemi(){
 const d=dlg(),a=[...Store.get('schemi',[])].reverse();
 d.innerHTML=H('Schemi salvati')+(a.length?`<div class="list">${a.map(s=>`<div class="it"><span style="flex:1"><b>${esc(s.nome)}</b><span class="sub"> · ${s.T.length} pedine</span></span><button data-l="${s.id}">Carica</button><button class="d" data-r="${s.id}">×</button></div>`).join('')}</div>`:'<p class="sub">Nessuno schema salvato.</p>')+'<div class="row"><button id="lvx">Chiudi</button></div>';
 $('#lvx').onclick=()=>d.close();
 d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.l){const s=a.find(x=>x.id===b.dataset.l);T=JSON.parse(JSON.stringify(s.T));Ln=JSON.parse(JSON.stringify(s.Ln));sel=null;sv();d.close();paint();acts()}
  else if(b.dataset.r&&confirm('Eliminare lo schema?')){await Store.set('schemi',Store.get('schemi',[]).filter(x=>x.id!==b.dataset.r));schemi()}};
 d.showModal()}
function view(){
 App.mark('lavagna');
 const m=$('#main');
 m.innerHTML=`<div class="row" style="margin:0"><button data-k="casa" class="${team==='casa'?'p':''}" style="border-left:8px solid ${tcol('casa')}">Casa</button><button data-k="ospite" class="${team==='ospite'?'p':''}" style="border-left:8px solid ${tcol('ospite')}">Ospite</button><button data-k="add">+ Pedina</button><button data-k="ball">⚽</button></div>
 <div class="row"><select id="lvm" style="flex:1;min-width:0"><option value="">Modulo…</option>${Object.keys(F).map(f=>`<option>${f}</option>`).join('')}</select><button data-k="draw" class="${mode==='draw'?'p':''}">✏️ Disegna</button></div>
 <div id="lvo" class="row" style="margin-top:0;align-items:center"></div>
 <svg id="lvf" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;max-height:56vh;display:block;touch-action:none;border-radius:10px;border:1px solid var(--line);background:#2d7a3e"></svg>
 <div id="lva" class="row" style="align-items:center"></div>
 <div class="row"><button data-k="undo">↩ Annulla tratto</button><button data-k="lines">Cancella tratti</button><button class="d" data-k="all">Svuota tutto</button></div>
 <div class="row"><button data-k="save">💾 Salva schema</button><button data-k="list">📂 Schemi salvati</button></div>`;
 const s=$('#lvf');
 s.onpointerdown=e=>{e.preventDefault();const p=pt(e),g=e.target.closest&&e.target.closest('.tk');
  try{s.setPointerCapture(e.pointerId)}catch(x){}
  if(mode==='draw'){cur={points:[p],color:col,dashed:dash};Ln.push(cur);paint()}
  else if(g){const o=T.find(x=>x.id===g.dataset.id);sel=o.id;drag={o,ox:p.x-o.x,oy:p.y-o.y};paint();acts()}
  else{sel=null;paint();acts()}};
 s.onpointermove=e=>{if(!drag&&!cur)return;e.preventDefault();const p=pt(e);
  if(drag){drag.o.x=Math.max(10,Math.min(390,p.x-drag.ox));drag.o.y=Math.max(10,Math.min(590,p.y-drag.oy))}else cur.points.push(p);paint()};
 s.onpointerup=s.onpointercancel=()=>{if(drag||cur)sv();drag=null;cur=null};
 $('#lvm').onchange=e=>{formazione(e.target.value);e.target.value=''};
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.col){col=D.col;dopts();return}
  if(D.k==='casa'||D.k==='ospite'){team=D.k;sv();view()}
  else if(D.k==='add')pick();
  else if(D.k==='ball'){if(!T.some(x=>x.ball))add({x:200,y:300,ball:true,team:'x',label:''});else toast('Il pallone c\'è già.')}
  else if(D.k==='draw'){mode=mode==='draw'?'select':'draw';sel=null;view()}
  else if(D.k==='dash'){dash=!dash;dopts()}
  else if(D.k==='undo'){if(Ln.length){Ln.pop();sv();paint()}else toast('Nessun tratto da annullare.')}
  else if(D.k==='lines'){Ln=[];sv();paint()}
  else if(D.k==='all'){if(confirm('Svuotare tutta la lavagna?')){T=[];Ln=[];sel=null;sv();paint();acts()}}
  else if(D.k==='del'){T=T.filter(x=>x.id!==sel);sel=null;sv();paint();acts()}
  else if(D.k==='save')salva();
  else if(D.k==='list')schemi()};
 paint();acts();dopts()}
App.reg({id:'lavagna',label:'Lavagna',icon:'♟️',init(){const b=Store.get('lavagna');if(b){T=b.T||[];Ln=b.Ln||[];team=b.team||'casa'}},show:view});
})();
