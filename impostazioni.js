(()=>{
const D={primary:'#1F5C3A',accent:'#E8642C'};
async function imp(txt){try{toast(await App.importAny(JSON.parse(txt)))}catch(e){toast('Il testo non è un JSON valido.')}}
function problems(){const e=window.ERR||[];return e.length?'<h2>Problemi rilevati</h2><div class="card">'+e.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>':''}
function view(){
 const m=$('#main'),s=Store.get('settings',{});
 const gg=(Array.isArray(s.giorni_allenamento)&&s.giorni_allenamento.length?s.giorni_allenamento:[2,4]);
 m.innerHTML=problems()+`<h2>Squadra</h2><div class="card">
 <label>Nome squadra<input data-k="team" value="${esc(s.team||'')}" placeholder="Es. Juniores"></label>
 <label>Stagione<input data-k="season" value="${esc(s.season||'')}" placeholder="2026/27"></label>
 <label>Categoria<input data-k="cat" value="${esc(s.cat||'')}" placeholder="Es. Under 15"></label></div>
 <h2>Giorni di allenamento</h2><div class="card">
 <p>Si impostano una volta e valgono per tutte le stagioni. Le settimane con più sedute aggiungono giorni in automatico, quelle con meno usano solo i primi giorni.</p>
 <div class="row" style="margin-top:8px">${['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'].map((g,i)=>`<label style="display:inline-block;margin:4px 10px 4px 0;color:var(--ink)"><input type="checkbox" data-gg="${i+1}"${gg.includes(i+1)?' checked':''} style="width:auto;margin:0 4px 0 0">${g}</label>`).join('')}</div></div>
 <h2>Colori</h2><div class="card">
 <label>Colore principale<input type="color" data-k="primary" value="${s.primary||D.primary}"></label>
 <label>Colore di risalto<input type="color" data-k="accent" value="${s.accent||D.accent}"></label>
 <div class="row"><button data-a="reset">Ripristina colori</button></div></div>
 <h2>Backup e importazione</h2><div class="card">
 <p>In questa app: ${Store.get('stagioni',[]).length} stagioni, ${Store.get('esercizi',[]).length} esercizi. Fai un backup ogni tanto: se Safari cancella i dati del sito, qui resta una copia.</p>
 <div class="row"><button class="p" data-a="exp">Esporta backup</button>
 <label class="btn" style="margin:0">Importa da file<input type="file" id="fi2" accept=".json,application/json" hidden></label></div>
 <label style="margin-top:14px">Oppure incolla qui un backup (anche da Coach Draw o Fwd Coach)<textarea id="ta"></textarea></label>
 <div class="row"><button data-a="txt">Importa testo</button></div></div>`;
 m.querySelectorAll('input[data-k]').forEach(i=>i.oninput=()=>{const s=Store.get('settings',{});s[i.dataset.k]=i.value;Store.set('settings',s);App.theme()});
 m.querySelectorAll('input[data-gg]').forEach(i=>i.onchange=()=>{
  const v=[...m.querySelectorAll('input[data-gg]:checked')].map(x=>+x.dataset.gg);
  const s=Store.get('settings',{});
  if(!v.length){s.giorni_allenamento=[2,4];Store.set('settings',s);toast('Serve almeno un giorno: ripristinati martedì e giovedì.');view();return}
  s.giorni_allenamento=v.sort((a,b)=>a-b);Store.set('settings',s);
 });
 m.querySelector('[data-a=reset]').onclick=()=>{const s=Store.get('settings',{});delete s.primary;delete s.accent;Store.set('settings',s);App.theme();view()};
 m.querySelector('[data-a=exp]').onclick=()=>App.exportAll();
 m.querySelector('[data-a=txt]').onclick=()=>imp($('#ta').value);
 $('#fi2').onchange=async e=>{const f=e.target.files[0];if(f)imp(await f.text());e.target.value=''};
}
App.reg({id:'impost',label:'Impostazioni',short:'Opzioni',icon:'⚙️',show(){App.mark('impost');view()}});
})();
