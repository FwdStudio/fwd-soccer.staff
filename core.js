(()=>{
window.$=s=>document.querySelector(s);

window.esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

window.toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3500)};

const open=()=>new Promise((ok,ko)=>{const
r=indexedDB.open('fwd-stagioni',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'key'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});

const done=tx=>new Promise(ok=>{tx.oncomplete=ok;tx.onerror=ok;tx.onabort=ok});

// Archivio unico: tutto in memoria, scritto subito su IndexedDB (chiavi "kv:nome")
window.Store={m:new Map(),db:null,
 async init(){
  try{this.db=await open()}catch(e){toast('Memoria del browser non disponibile: i dati non verranno salvati.');return}
  const rows=await new Promise(ok=>{const q=this.db.transaction('s').objectStore('s').getAll();q.onsuccess=()=>ok(q.result)});
  const old=[];
  for(const r of rows){if(String(r.key).startsWith('kv:'))this.m.set(r.key.slice(3),r.v);else old.push(r)}
  if(old.length){ // stagioni salvate dalla versione precedente
   const cur=this.get('stagioni',[]),ids=new Set(cur.map(x=>x.key));
   old.forEach(x=>{if(!ids.has(x.key))cur.push(x)});
   await this.set('stagioni',cur);
   const t=this.db.transaction('s','readwrite');old.forEach(x=>t.objectStore('s').delete(x.key));await done(t)}
 },
 get(k,f=null){return this.m.has(k)?this.m.get(k):f},
 set(k,v){this.m.set(k,v);if(!this.db)return Promise.resolve();const t=this.db.transaction('s','readwrite');t.objectStore('s').put({key:'kv:'+k,v});return done(t)},
 del(k){this.m.delete(k);if(!this.db)return Promise.resolve();const t=this.db.transaction('s','readwrite');t.objectStore('s').delete('kv:'+k);return done(t)},
 all(){return Object.fromEntries(this.m)}};

const lum=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return(.299*r+.587*g+.114*b)/255};

window.App={mods:[],

 reg(m){this.mods.push(m)},

 theme(){const s=Store.get('settings',{}),r=document.documentElement.style;
  if(s.primary){r.setProperty('--g',s.primary);r.setProperty('--gi',lum(s.primary)>.55?'#10190F':'#fff')}else{r.removeProperty('--g');r.removeProperty('--gi')}
  s.accent?r.setProperty('--o',s.accent):r.removeProperty('--o');
  $('#sub').textContent=[s.team,s.season,s.cat].filter(Boolean).join(' · ');
  const t=document.querySelector('meta[name=theme-color]');if(t)t.content=s.primary||'#1F5C3A'},

 mark(id){this.cur=id;const m=this.mods.find(x=>x.id===id);$('#t').textContent=m?m.label:'';document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===id))},

 show(id){const m=this.mods.find(x=>x.id===id);if(m){m.show();scrollTo(0,0)}},

 async start(){
  await Store.init();this.theme();
  $('#nav').innerHTML=this.mods.filter(m=>m.bar).map(m=>`<button data-v="${m.id}">${esc(m.short||m.label)}</button>`).join('');
  $('#nav').onclick=e=>{const b=e.target.closest('button');if(b)this.show(b.dataset.v)};
  this.mods.forEach(m=>m.init&&m.init());
  this.show(this.mods[0].id);
  if((window.ERR||[]).length)toast('Alcuni file non si sono caricati: guarda in Impostazioni.');
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 },
 exportAll(){
  const d={app:'fwd-soccer-staff',v:1,exp:new Date().toISOString(),data:Store.all()};
  const u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));
  const a=document.createElement('a');a.href=u;a.download='fwd-soccer-assistant-'+new Date().toISOString().slice(0,10)+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(u),3000)},

 // Riconosce il tipo di dato e lo importa. Restituisce il messaggio da mostrare.
 async importAny(j){
  if(j&&j.app==='fwd-soccer-staff'&&j.data){
   if(!confirm('Sostituire tutti i dati attuali con quelli del backup?'))return'Importazione annullata.';
   for(const k of Object.keys(Store.all()))await Store.del(k);
   for(const[k,v]of Object.entries(j.data))await Store.set(k,v);
   setTimeout(()=>location.reload(),500);return'Backup ripristinato.'}
  if(Array.isArray(j)&&j.length&&j.every(x=>x&&x.field)){
   const cur=Store.get('esercizi',[]),ids=new Set(cur.map(x=>x.id));let n=0;
   j.forEach(x=>{if(!ids.has(x.id)){cur.push(x);n++}});await Store.set('esercizi',cur);
   return`Esercizi di Coach Draw importati: ${n} nuovi.`}
  if(j&&!j.app&&(j.m||j.c||j.f||j.t)){
   await Store.set('fwdcoach',{m:j.m||null,c:j.c||null,f:j.f||null,t:j.t||null});
   return'Dati di Fwd Coach salvati (rosa, carico, formazioni, test). Si vedranno quando aggiungiamo quel modulo.'}
  if(j&&j.formato===1&&j.blocchi)return'Questo è un file stagione: importalo dalla scheda Stagioni.';
  return'File non riconosciuto.'}
};

})();
