(()=>{
const CAT=['Tecnica individuale','Possesso palla','Rondo','Finalizzazione','Pressing','Uscita palla','Tattica','Atletico','Portieri','Riscaldamento','Partita a tema'];
const PAL=['#F3EFE6','#C97A3D','#7FA870','#5B8FC9','#B55A48'];
const DC={manichino:'#7FA870',casacca:'#5B8FC9',cono:'#C97A3D',cerchio:'#5B8FC9',cinesino:'#B55A48',materassino:'#7FA870',numero:'#C97A3D',lettera:'#5B8FC9',quadrato:'#5B8FC9',rettangolo:'#5B8FC9',rombo:'#5B8FC9',cerchio_zona:'#5B8FC9'};
const W='#F3EFE6';
const SY={
 cono:{n:'Cono',c:1,i:'<polygon points="13,3 22,23 4,23" fill="#C97A3D"/>',r:c=>`<polygon points="0,-15 13,15 -13,15" fill="${c}" stroke="#12100D" stroke-width="1"/>`},
 porta_p:{n:'Porta P',i:'<rect x="3" y="7" width="20" height="12" fill="none" stroke="#2F2F2F" stroke-width="2"/>',r:()=>`<rect x="-19" y="-13" width="38" height="26" fill="none" stroke="${W}" stroke-width="2.4"/><line x1="-19" y1="-13" x2="19" y2="13" stroke="${W}" stroke-width=".7"/><line x1="19" y1="-13" x2="-19" y2="13" stroke="${W}" stroke-width=".7"/>`},
 porta_g:{n:'Porta G',i:'<rect x="2" y="5" width="22" height="15" fill="none" stroke="#2F2F2F" stroke-width="2"/>',r:()=>`<rect x="-27" y="-17" width="54" height="34" fill="none" stroke="${W}" stroke-width="2.6"/><line x1="-27" y1="-17" x2="27" y2="17" stroke="${W}" stroke-width=".7"/><line x1="27" y1="-17" x2="-27" y2="17" stroke="${W}" stroke-width=".7"/>`},
 pallone:{n:'Pallone',i:'<circle cx="13" cy="13" r="9" fill="#F3EFE6" stroke="#12100D"/>',r:()=>`<circle r="10" fill="${W}" stroke="#12100D"/><polygon points="0,-4 4,-1 3,4 -3,4 -4,-1" fill="#12100D"/>`},
 manichino:{n:'Manichino',c:1,i:'<circle cx="13" cy="7" r="3.5" fill="#7FA870"/><path d="M13 11 L13 20 M8 15 L18 15 M13 20 L9 24 M13 20 L17 24" stroke="#7FA870" stroke-width="2" fill="none"/>',r:c=>`<circle cy="-13" r="4.5" fill="${c}"/><path d="M0 -9 L0 7 M-8 -1 L8 -1 M0 7 L-7 17 M0 7 L7 17" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
 scaletta:{n:'Scaletta',i:'<rect x="3" y="8" width="20" height="10" fill="none" stroke="#C97A3D" stroke-width="1.5"/><line x1="8" y1="8" x2="8" y2="18" stroke="#C97A3D"/><line x1="13" y1="8" x2="13" y2="18" stroke="#C97A3D"/><line x1="18" y1="8" x2="18" y2="18" stroke="#C97A3D"/>',r:()=>'<rect x="-25" y="-8" width="50" height="16" fill="none" stroke="#C97A3D" stroke-width="2"/><line x1="-13" y1="-8" x2="-13" y2="8" stroke="#C97A3D" stroke-width="2"/><line x1="0" y1="-8" x2="0" y2="8" stroke="#C97A3D" stroke-width="2"/><line x1="13" y1="-8" x2="13" y2="8" stroke="#C97A3D" stroke-width="2"/>'},
 ostacolo:{n:'Ostacolo',i:'<line x1="3" y1="10" x2="23" y2="10" stroke="#2F2F2F" stroke-width="2.5"/><line x1="6" y1="10" x2="6" y2="20" stroke="#2F2F2F" stroke-width="2"/><line x1="20" y1="10" x2="20" y2="20" stroke="#2F2F2F" stroke-width="2"/>',r:()=>`<line x1="-15" y1="0" x2="15" y2="0" stroke="${W}" stroke-width="3.2"/><line x1="-11" y1="0" x2="-11" y2="11" stroke="${W}" stroke-width="2.4"/><line x1="11" y1="0" x2="11" y2="11" stroke="${W}" stroke-width="2.4"/>`},
 casacca:{n:'Casacca',c:1,i:'<polygon points="13,4 20,9 17,10 17,22 9,22 9,10 6,9" fill="#5B8FC9"/>',r:c=>`<polygon points="0,-13 10,-6 6,-4 6,13 -6,13 -6,-4 -10,-6" fill="${c}" stroke="#12100D" stroke-width=".8"/>`},
 cerchio:{n:'Cerchio',c:1,i:'<circle cx="13" cy="13" r="9" fill="none" stroke="#5B8FC9" stroke-width="3"/>',r:c=>`<circle r="14" fill="none" stroke="${c}" stroke-width="4"/>`},
 cinesino:{n:'Cinesino',c:1,i:'<circle cx="13" cy="13" r="8" fill="#B55A48"/>',r:c=>`<circle r="11" fill="${c}" stroke="#12100D" stroke-width=".8"/>`},
 paletto:{n:'Paletto',i:'<circle cx="13" cy="13" r="3" fill="#E0B23D"/><circle cx="13" cy="13" r="8" fill="none" stroke="#E0B23D" stroke-width="2"/>',r:()=>'<circle r="4" fill="#E0B23D"/><circle r="9" fill="none" stroke="#E0B23D" stroke-width="2"/>'},
 bandierina:{n:'Bandiera',i:'<line x1="6" y1="4" x2="6" y2="23" stroke="#4a4236" stroke-width="2"/><polygon points="6,4 20,8 6,12" fill="#B55A48"/>',r:()=>`<line x1="-9" y1="-13" x2="-9" y2="13" stroke="${W}" stroke-width="2.4"/><polygon points="-9,-13 11,-7 -9,-1" fill="#B55A48"/>`},
 materassino:{n:'Materass.',c:1,i:'<rect x="4" y="8" width="18" height="10" rx="2" fill="#7FA870"/>',r:c=>`<rect x="-16" y="-9" width="32" height="18" rx="3" fill="${c}" stroke="#12100D" stroke-width=".8"/>`},
 torretta:{n:'Torretta',i:'<polygon points="13,3 20,23 6,23" fill="#C97A3D"/><polygon points="13,9 18,23 8,23" fill="#8a5225"/>',r:()=>'<polygon points="0,-16 13,16 -13,16" fill="#C97A3D" stroke="#12100D"/><polygon points="0,-8 8,16 -8,16" fill="#8a5225" opacity=".65"/>'},
 numero:{n:'Numero',c:1,i:'<circle cx="13" cy="13" r="10" fill="#5B8FC9"/><text x="13" y="18" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">1</text>',r:c=>`<circle r="14" fill="${c}" stroke="#12100D" stroke-width=".8"/>`},
 lettera:{n:'Lettera',c:1,i:'<circle cx="13" cy="13" r="10" fill="#C97A3D"/><text x="13" y="18" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">A</text>',r:c=>`<circle r="14" fill="${c}" stroke="#12100D" stroke-width=".8"/>`},
 quadrato:{n:'Quadrato',c:1,i:'<rect x="5" y="5" width="16" height="16" fill="none" stroke="#5B8FC9" stroke-width="2.5"/>',r:c=>`<rect x="-16" y="-16" width="32" height="32" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2.4"/>`},
 rettangolo:{n:'Rettang.',c:1,i:'<rect x="3" y="8" width="20" height="10" fill="none" stroke="#5B8FC9" stroke-width="2.5"/>',r:c=>`<rect x="-20" y="-12" width="40" height="24" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2.4"/>`},
 rombo:{n:'Rombo',c:1,i:'<polygon points="13,3 23,13 13,23 3,13" fill="none" stroke="#5B8FC9" stroke-width="2.5"/>',r:c=>`<polygon points="0,-18 18,0 0,18 -18,0" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2.4"/>`},
 cerchio_zona:{n:'Zona',c:1,i:'<circle cx="13" cy="13" r="9" fill="#5B8FC9" fill-opacity=".3" stroke="#5B8FC9" stroke-width="2"/>',r:c=>`<circle r="18" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2.4"/>`}
};
const PL='<g fill="none" stroke="#4A6B52" stroke-width="1.5"><rect x="10" y="10" width="380" height="580"/><line x1="10" y1="300" x2="390" y2="300"/><circle cx="200" cy="300" r="55"/><rect x="110" y="10" width="180" height="70"/><rect x="110" y="520" width="180" height="70"/><rect x="155" y="10" width="90" height="25"/><rect x="155" y="565" width="90" height="25"/></g>';
const st=document.createElement('style');
st.textContent='.gx{display:grid;grid-template-columns:1fr 1fr;gap:12px}.ex{text-align:left;padding:0;overflow:hidden;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:12px;color:var(--ink)}.ex .th{aspect-ratio:2/3;background:#1E3324;width:100%}.ex .in{padding:10px;display:flex;flex-direction:column;gap:2px}svg.th{width:100%;height:100%;display:block}.ex .ct{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--o);font-weight:700}.tb{display:flex;gap:8px;overflow-x:auto;padding:6px 0 10px}.sb{flex:none;width:58px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;background:#F0E9D8;color:#4a4236;border:2px solid transparent}.sb.on{border-color:var(--o)}.sb svg{width:26px;height:26px}.sb span{font-size:9px;font-weight:700;text-transform:uppercase}#cr{display:flex;gap:8px;overflow-x:auto;padding:2px 0 8px;align-items:center}#cr:empty{display:none}.sw{flex:none;width:30px;height:30px;border-radius:50%;padding:0;border:3px solid transparent}.sw.on{border-color:var(--ink)}.sm{flex:none;min-width:36px;padding:6px 10px}#pt{width:100%;height:auto;max-height:54vh;display:block;touch-action:none;background:#1E3324;border-radius:10px;border:1px solid var(--line)}';
document.head.appendChild(st);
let ret=null,cat='Tutti',ed=null,tab='d',mode='select',sel=null,drag=null,cur=null,col=PAL[0],dash=false,dg='1',lt='A',n=1;
const EX=()=>Store.get('esercizi',[]);
const CM={attivazione:'Riscaldamento',tecnica:'Tecnica individuale',rondo:'Rondo',posizione:'Possesso palla','uscita-palla':'Uscita palla',superiorita:'Tattica',finalizzazione:'Finalizzazione',pressing:'Pressing',partita:'Partita a tema'};
const done=()=>{ed=null;if(ret){const f=ret;ret=null;f()}else list()};
const nid=p=>p+'_'+Date.now()+'_'+(n++);
const sym=(s,hit)=>{const d=SY[s.type];if(!d)return'';const c=s.color||DC[s.type]||W;
 const t=(s.type==='numero'||s.type==='lettera')?`<text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">${esc(s.label||(s.type==='lettera'?'A':'1'))}</text>`:'';
 return`<g class="sy" data-id="${s.id}" transform="translate(${s.x},${s.y}) rotate(${s.rotation||0}) scale(${s.scale||1})">${hit?'<circle r="28" fill="transparent"/>':''}${d.r(c)}${t}</g>`};
const strk=s=>s.points&&s.points.length>1?`<path d="M ${s.points.map(p=>p.x+' '+p.y).join(' L ')}" stroke="${s.color}" stroke-width="${s.width||3}" fill="none" stroke-linecap="round" stroke-linejoin="round"${s.dashed?' stroke-dasharray="8,6"':''}/>`:'';
const thumb=e=>`<svg class="th" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid meet">${PL}${((e.field||{}).strokes||[]).map(strk).join('')}${((e.field||{}).symbols||[]).map(s=>sym(s)).join('')}</svg>`;
function list(){
 App.mark('esercizi');if(ed)return editor();
 const m=$('#main'),a=EX(),f=cat==='Tutti'?a:a.filter(e=>e.category===cat);
 m.innerHTML=`<div class="row" style="margin:0"><button class="p" data-a="new">+ Nuovo esercizio</button></div>
 <div class="row" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px">${['Tutti',...CAT].map(c=>`<button style="flex:none" class="${c===cat?'p':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 <p class="sub">${a.length} esercizi</p>`+(f.length?`<div class="gx">${f.map(e=>`<button class="ex" data-id="${e.id}">${thumb(e)}<div class="in"><span class="ct">${esc(e.category||'')}</span><b>${esc(e.title||'Senza titolo')}</b><span class="sub">${e.duration?e.duration+"'":''}</span></div></button>`).join('')}</div>`:'<div class="card"><p>Nessun esercizio qui. Creane uno oppure importa un backup di Coach Draw dalle Opzioni.</p></div>');
 m.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c){cat=b.dataset.c;list()}
  else if(b.dataset.a==='new'){ed={id:null,title:'',category:CAT[0],duration:'',description:'',notes:'',field:{symbols:[],strokes:[]}};tab='d';mode='select';sel=null;list()}
  else if(b.dataset.id){ed=JSON.parse(JSON.stringify(EX().find(x=>x.id===b.dataset.id)));ed.field=ed.field||{symbols:[],strokes:[]};tab='d';mode='select';sel=null;list()}}}
function editor(){
 const m=$('#main');
 m.innerHTML=`<div class="row" style="margin:8px 0"><button data-a="x">Annulla</button><button data-t="d" class="${tab==='d'?'p':''}">Disegno</button><button data-t="t" class="${tab==='t'?'p':''}">Dettagli</button><button class="p" data-a="s">Salva</button></div><div id="edv"></div>`;
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.t){tab=b.dataset.t;editor()}
  else if(b.dataset.a==='x')done()
  else if(b.dataset.a==='s'){
   if(!(ed.title||'').trim()){tab='t';editor();return toast('Dai un titolo all\'esercizio.')}
   const a=EX().filter(x=>x.id!==ed.id);if(!ed.id)ed.id=nid('ex');a.push(ed);
   await Store.set('esercizi',a);done()}};
 tab==='d'?draw():det()}
function det(){
 const v=$('#edv');
 v.innerHTML=`<label>Titolo<input id="et" value="${esc(ed.title)}"></label>
 <label>Categoria<select id="ec">${CAT.map(c=>`<option${c===ed.category?' selected':''}>${esc(c)}</option>`).join('')}${CAT.includes(ed.category)?'':`<option selected>${esc(ed.category)}</option>`}</select></label>
 <label>Durata (minuti)<input id="ed" type="number" inputmode="numeric" value="${esc(ed.duration)}"></label>
 <label>Descrizione<textarea id="ei">${esc(ed.description)}</textarea></label>
 <label>Note<textarea id="en">${esc(ed.notes)}</textarea></label>
 ${ed.id?'<div class="row"><button class="d" id="edl">Elimina esercizio</button></div>':''}`;
 const f=(id,k)=>$('#'+id).oninput=e=>ed[k]=e.target.value;
 f('et','title');f('ec','category');f('ed','duration');f('ei','description');f('en','notes');
 $('#ec').onchange=e=>ed.category=e.target.value;
 if(ed.id)$('#edl').onclick=async()=>{if(confirm('Eliminare questo esercizio?')){await Store.set('esercizi',EX().filter(x=>x.id!==ed.id));done()}}}
const curS=()=>ed.field.symbols.find(s=>s.id===sel);
const curT=()=>mode.startsWith('place:')?mode.slice(6):(sel&&curS()?curS().type:null);
function paint(){
 const s=curS(),h=PL+ed.field.strokes.map(strk).join('')+ed.field.symbols.map(x=>sym(x,1)).join('')+(s?`<circle cx="${s.x}" cy="${s.y}" r="${30*(s.scale||1)}" fill="none" stroke="#C97A3D" stroke-width="1.5" stroke-dasharray="4 3" pointer-events="none"/>`:'');
 $('#pt').innerHTML=h}
function opts(){
 const t=curT(),box=$('#cr');let h='';
 if(mode==='draw'||(t&&SY[t]&&SY[t].c))h+=PAL.map(c=>`<button class="sw${c===col?' on':''}" data-col="${c}" style="background:${c}"></button>`).join('');
 if(mode==='draw')h+=`<button class="sm" data-k="dash">${dash?'┄ Tratteggio':'━ Continua'}</button>`;
 if(t==='numero')h+='123456789'.split('').map(x=>`<button class="sm${x===(sel&&curS()?curS().label||'1':dg)?' p':''}" data-dg="${x}">${x}</button>`).join('');
 if(t==='lettera')h+='ABCDEFGH'.split('').map(x=>`<button class="sm${x===(sel&&curS()?curS().label||'A':lt)?' p':''}" data-lt="${x}">${x}</button>`).join('');
 box.innerHTML=h;
 $('#ar').innerHTML=sel&&curS()?'<button class="sm" data-k="rl">↺</button><button class="sm" data-k="rr">↻</button><button class="sm" data-k="sm">−</button><button class="sm" data-k="sp">+</button><button class="sm d" data-k="del">Elimina</button>':'<button class="sm" data-k="undo">Annulla ultimo</button><button class="sm" data-k="clr">Svuota campo</button>'}
function pt(e){const s=$('#pt'),p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(s.getScreenCTM().inverse());return{x:Math.max(0,Math.min(400,Math.round(q.x))),y:Math.max(0,Math.min(600,Math.round(q.y)))}}
function draw(){
 $('#edv').innerHTML=`<div class="tb">${Object.keys(SY).map(t=>`<button class="sb${mode==='place:'+t?' on':''}" data-y="${t}"><svg viewBox="0 0 26 26">${SY[t].i}</svg><span>${SY[t].n}</span></button>`).join('')}<button class="sb${mode==='draw'?' on':''}" data-y="draw"><svg viewBox="0 0 26 26"><path d="M4 22 L9 21 L20 10 L16 6 L5 17 Z" fill="none" stroke="#4a4236" stroke-width="2"/></svg><span>Matita</span></button></div><div id="cr"></div><svg id="pt" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid meet"></svg><div id="ar" class="row"></div>`;
 const s=$('#pt');
 s.onpointerdown=e=>{e.preventDefault();const p=pt(e),g=e.target.closest&&e.target.closest('.sy');
  try{s.setPointerCapture(e.pointerId)}catch(x){}
  if(mode==='select'){
   if(g){const o=ed.field.symbols.find(x=>x.id===g.dataset.id);sel=o.id;drag={o,ox:p.x-o.x,oy:p.y-o.y};if(SY[o.type].c)col=o.color||DC[o.type]}else sel=null;
   paint();opts()}
  else if(mode==='draw'){cur={id:nid('st'),points:[p],color:col,width:3,dashed:dash};ed.field.strokes.push(cur);paint()}
  else if(mode.startsWith('place:')){const t=mode.slice(6),o={id:nid('sy'),type:t,x:p.x,y:p.y,rotation:0,scale:1};
   if(SY[t].c)o.color=col;if(t==='numero')o.label=dg;if(t==='lettera')o.label=lt;ed.field.symbols.push(o);paint()}};
 s.onpointermove=e=>{if(!drag&&!cur)return;e.preventDefault();const p=pt(e);
  if(drag){drag.o.x=Math.max(0,Math.min(400,p.x-drag.ox));drag.o.y=Math.max(0,Math.min(600,p.y-drag.oy))}else cur.points.push(p);paint()};
 s.onpointerup=s.onpointercancel=()=>{drag=null;cur=null};
 $('#edv').onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,o=curS();
  if(D.y){sel=null;const m2=D.y==='draw'?'draw':'place:'+D.y;mode=mode===m2?'select':m2;if(mode.startsWith('place:')&&SY[D.y].c)col=DC[D.y];draw();return}
  if(D.col){col=D.col;if(o&&SY[o.type].c)o.color=col}
  else if(D.dg){dg=D.dg;if(o&&o.type==='numero')o.label=dg}
  else if(D.lt){lt=D.lt;if(o&&o.type==='lettera')o.label=lt}
  else if(D.k==='dash')dash=!dash;
  else if(D.k==='rl'&&o)o.rotation=(o.rotation||0)-15;
  else if(D.k==='rr'&&o)o.rotation=(o.rotation||0)+15;
  else if(D.k==='sm'&&o)o.scale=Math.max(.4,+((o.scale||1)-.2).toFixed(2));
  else if(D.k==='sp'&&o)o.scale=Math.min(3,+((o.scale||1)+.2).toFixed(2));
  else if(D.k==='del'&&o){ed.field.symbols=ed.field.symbols.filter(x=>x!==o);sel=null}
  else if(D.k==='undo'){if(ed.field.strokes.length)ed.field.strokes.pop();else ed.field.symbols.pop()}
  else if(D.k==='clr'){if(confirm('Svuotare il campo?')){ed.field.symbols=[];ed.field.strokes=[];sel=null}}
  paint();opts()};
 paint();opts()}
window.Esercizi={lista:EX,thumb,
 apri(id,f){const o=EX().find(x=>x.id===id);if(!o)return;ed=JSON.parse(JSON.stringify(o));ed.field=ed.field||{symbols:[],strokes:[]};tab='d';mode='select';sel=null;ret=f||null;list()},
 importa(se){const L=EX(),have=new Set(L.map(x=>x.id));let n=0;
  (se.esercizi||[]).forEach(x=>{const id='s:'+se.id+':'+x.id;if(have.has(id))return;
   L.push({id,title:x.nome,category:CM[x.fase]||'Tattica',duration:String(x.durata_tipica_min||''),
    description:[x.descrizione,[x.spazio,x.giocatori&&x.giocatori+' giocatori'].filter(Boolean).join(' · ')].filter(Boolean).join('\n'),
    notes:[(x.regole||[]).map(g=>'• '+g).join('\n'),x.obiettivo_osservabile?'Da osservare: '+x.obiettivo_osservabile.descrizione+' ('+x.obiettivo_osservabile.conteggio_target+')':'',x.rpe_atteso?'RPE atteso: '+x.rpe_atteso:''].filter(Boolean).join('\n'),
    field:{symbols:[],strokes:[]},fonte:se.id});n++});
  if(n)Store.set('esercizi',L)}};
App.reg({id:'esercizi',label:'Esercizi',icon:'✏️',bar:true,show:list});
})();
