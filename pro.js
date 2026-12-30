// Livelli Gratis / Pro (versione di prova: sblocco con un codice fisso, non ancora legato agli acquisti).
(()=>{
const HASH='b0e3aadb2ff04f1991830a4ff05e79779a49f3ded61bb674406e8bd271aa1fd3';
const PREZZO='9,99 €';
const LINK=''; // pagina di acquisto Payhip: finché è vuoto il pulsante non compare
const BLOCCATE={carico:'voti RPE, grafici e carico settimanale',formazioni:'voti dei giocatori e formazione consigliata',test:'test atletici e risultati',lavagna:'lavagna tattica',esercizi:'archivio e creazione dei tuoi esercizi',minutaggio:'minuti giocati da ogni ragazzo'};
const pro=()=>{try{return localStorage.getItem('fwd-pro')===HASH}catch(e){return false}};
const chiave=m=>[m.id,String(m.label||'').toLowerCase()].find(k=>BLOCCATE[k]);
async function sblocca(codice){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(codice.trim().toUpperCase()));
 if([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')!==HASH)return false;
 localStorage.setItem('fwd-pro',HASH);return true}
function lucchetto(k,dopo){
 const m=$('#main');m.onclick=m.onchange=null;
 m.innerHTML=`<div class="card"><h2 style="margin-top:0;color:var(--ink)">🔒 Funzione Pro</h2><p>Con Pro hai ${BLOCCATE[k]}, insieme a tutte le altre sezioni Pro. Si paga una volta sola: ${PREZZO}.</p>
 ${LINK?`<div class="row"><a class="btn p" href="${LINK}" target="_blank" rel="noopener">Sblocca Pro</a></div>`:''}
 <label>Hai un codice?<input id="pk" autocapitalize="characters" autocomplete="off" placeholder="MISTER-XXXX-XXXX"></label><div class="row"><button class="p" id="pok">Attiva</button></div></div>`;
 $('#pok').onclick=async()=>{if(await sblocca($('#pk').value)){toast('Pro attivato.');dopo()}else toast('Codice non valido.')}}
const vai=App.show.bind(App);
App.show=id=>{const x=App.mods.find(m=>m.id===id),k=x&&chiave(x);
 if(k&&!pro()){App.mark(id);lucchetto(k,()=>App.show(id));scrollTo(0,0)}else vai(id)};
// Minutaggio: è un pulsante dentro la partita, lo fermiamo prima che si apra
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-a="min"]');
 if(!b||pro()||App.cur!=='calendario')return;e.stopPropagation();e.preventDefault();lucchetto('minutaggio',()=>App.show('calendario'));scrollTo(0,0)},true);
})();
