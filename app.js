import { firebaseConfig } from './firebase-config.js';

const STATUSES = {
  orcamento: 'Aguardando orçamento',
  andamento: 'Em andamento',
  pecas: 'Aguardando peças',
  pronto: 'Pronto para entrega'
};

const seed = [
  {id:crypto.randomUUID(),plate:'ABC1D23',car:'Onix 1.0 Turbo 2022',customer:'Cliente exemplo',status:'orcamento',priority:'alta',mechanic:'',notes:'Diagnóstico inicial e orçamento pendente.',updatedAt:Date.now()},
  {id:crypto.randomUUID(),plate:'QWE4R56',car:'Corolla 2.0 2024',customer:'Cliente exemplo',status:'andamento',priority:'normal',mechanic:'Carlos',notes:'Revisão em andamento.',updatedAt:Date.now()-1000},
  {id:crypto.randomUUID(),plate:'RTY7U89',car:'Montana 1.4 2016',customer:'Cliente exemplo',status:'pecas',priority:'normal',mechanic:'João',notes:'Aguardando chegada de peças.',updatedAt:Date.now()-2000}
];

let vehicles = [];
let db = null;
let unsubscribe = null;
let deferredPrompt = null;
const cloudEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const $ = (id)=>document.getElementById(id);
const board = $('board');
const dialog = $('vehicleDialog');
const form = $('vehicleForm');

function toast(msg){
  const el=$('toast'); el.textContent=msg; el.classList.add('show');
  setTimeout(()=>el.classList.remove('show'),1800);
}
function esc(s=''){return String(s).replace(/[&<>"']/g,m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]))}
function loadLocal(){
  const saved=localStorage.getItem('fluxo-oficina-data');
  vehicles=saved?JSON.parse(saved):seed;
  saveLocal();
}
function saveLocal(){localStorage.setItem('fluxo-oficina-data',JSON.stringify(vehicles))}
function filtered(){
  const q=$('searchInput').value.trim().toLowerCase();
  const p=$('filterPriority').value;
  return vehicles.filter(v=>{
    const hay=[v.plate,v.car,v.customer,v.mechanic,v.notes].join(' ').toLowerCase();
    return (!q||hay.includes(q))&&(!p||v.priority===p);
  }).sort((a,b)=>(a.priority===b.priority?b.updatedAt-a.updatedAt:(a.priority==='alta'?-1:1)));
}
function render(){
  const list=filtered();
  $('summary').innerHTML=Object.entries(STATUSES).map(([key,label])=>`
    <article class="summary-card"><strong>${vehicles.filter(v=>v.status===key).length}</strong><span>${label}</span></article>`).join('');
  board.innerHTML=Object.entries(STATUSES).map(([key,label])=>{
    const items=list.filter(v=>v.status===key);
    return `<section class="column" data-status="${key}">
      <div class="column-head"><h3>${label}</h3><span class="count">${items.length}</span></div>
      <div class="cards">${items.length?items.map(cardHtml).join(''):'<div class="empty">Nenhum veículo</div>'}</div>
    </section>`;
  }).join('');
  document.querySelectorAll('.vehicle-card').forEach(el=>el.addEventListener('click',()=>openEdit(el.dataset.id)));
}
function cardHtml(v){
  return `<article class="vehicle-card" data-id="${v.id}">
    <div class="card-top"><span class="plate">${esc(v.plate)}</span>
    <span class="badge ${v.priority==='alta'?'badge-high':'badge-normal'}">${v.priority==='alta'?'ALTA':'NORMAL'}</span></div>
    <div class="vehicle">${esc(v.car)}</div>
    <div class="meta">
      ${v.customer?`<span>Cliente: ${esc(v.customer)}</span>`:''}
      ${v.mechanic?`<span>Responsável: ${esc(v.mechanic)}</span>`:''}
    </div>
    ${v.notes?`<div class="notes">${esc(v.notes)}</div>`:''}
  </article>`;
}
function openNew(){
  form.reset(); $('vehicleId').value=''; $('dialogTitle').textContent='Novo veículo';
  $('btnDelete').classList.add('hidden'); dialog.showModal();
}
function openEdit(id){
  const v=vehicles.find(x=>x.id===id); if(!v)return;
  $('vehicleId').value=v.id;$('plate').value=v.plate;$('car').value=v.car;$('customer').value=v.customer||'';
  $('priority').value=v.priority;$('status').value=v.status;$('mechanic').value=v.mechanic||'';$('notes').value=v.notes||'';
  $('dialogTitle').textContent='Editar veículo';$('btnDelete').classList.remove('hidden');dialog.showModal();
}
async function persist(v){
  if(db){
    const {doc,setDoc}=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js');
    await setDoc(doc(db,'vehicles',v.id),v);
  }else{saveLocal();render()}
}
async function remove(id){
  if(db){
    const {doc,deleteDoc}=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js');
    await deleteDoc(doc(db,'vehicles',id));
  }else{vehicles=vehicles.filter(v=>v.id!==id);saveLocal();render()}
}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const id=$('vehicleId').value||crypto.randomUUID();
  const v={id,plate:$('plate').value.trim().toUpperCase(),car:$('car').value.trim(),customer:$('customer').value.trim(),
    priority:$('priority').value,status:$('status').value,mechanic:$('mechanic').value.trim(),notes:$('notes').value.trim(),updatedAt:Date.now()};
  const i=vehicles.findIndex(x=>x.id===id); if(i>=0)vehicles[i]=v; else vehicles.push(v);
  await persist(v);dialog.close();toast('Veículo salvo');
});
$('btnDelete').addEventListener('click',async()=>{
  const id=$('vehicleId').value;if(!id)return;
  if(confirm('Excluir este veículo?')){await remove(id);dialog.close();toast('Veículo excluído')}
});
$('btnNew').addEventListener('click',openNew);
$('searchInput').addEventListener('input',render);
$('filterPriority').addEventListener('change',render);
$('btnSettings').addEventListener('click',()=>{
  $('syncStatus').textContent=db?'Sincronização em tempo real ativa.':'Modo local ativo: os dados ficam salvos somente neste aparelho.';
  $('settingsDialog').showModal();
});

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('btnInstall').classList.remove('hidden')});
$('btnInstall').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('btnInstall').classList.add('hidden')});

async function start(){
  loadLocal();render();
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
  if(!cloudEnabled)return;
  try{
    const {initializeApp}=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js');
    const {getFirestore,collection,onSnapshot}=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js');
    db=getFirestore(initializeApp(firebaseConfig));
    unsubscribe=onSnapshot(collection(db,'vehicles'),snap=>{
      vehicles=snap.docs.map(d=>d.data());render();
    });
  }catch(err){console.error(err);toast('Falha na sincronização; modo local mantido')}
}
start();
