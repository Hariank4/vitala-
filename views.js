import { history, liveStream } from './data.js';

let live;

export function render(route){
  const el = document.getElementById('view');
  el.innerHTML = '';
  if(live){ live.stop?.(); live = null; }
  switch(route){
    case '/': return dashboard(el);
    case '/samples': return samples(el);
    case '/upload': return upload(el);
    case '/settings': return settings(el);
  }
}

function dashboard(root){
  // KPI cards
  const kpi = document.createElement('div'); kpi.className='span-12 row';
  const k1 = kpiCard('Total Samples','1,248');
  const k2 = kpiCard('Avg Count / mL','0.42');
  const k3 = kpiCard('Dominant Type','PET');
  kpi.append(k1,k2,k3); root.append(kpi);

  // Latest + actions
  const liveCard = createCard('Latest Result','Live microplastic detection results');
  const stats = document.createElement('div'); stats.className='row';
  const progress = document.createElement('div'); progress.className='progress'; const bar = document.createElement('span'); progress.appendChild(bar);
  const actions = document.createElement('div'); actions.className='actions';
  const btnSamples = document.createElement('a'); btnSamples.href='#/samples'; btnSamples.className='btn'; btnSamples.textContent='Go to Samples';
  const btnLatest = document.createElement('button'); btnLatest.className='btn ghost'; btnLatest.textContent='Latest';
  const btnHistory = document.createElement('button'); btnHistory.className='btn ghost'; btnHistory.textContent='History';
  actions.append(btnSamples, btnLatest, btnHistory);
  liveCard.append(stats, document.createElement('br'), progress, actions);
  root.append(liveCard);

  const section1 = document.createElement('div'); section1.className='section'; section1.textContent='Analysis'; root.append(section1);
  const pieBlock = block('Types of microplastics'); pieBlock.classList.add('span-6'); const pieCanvas = document.createElement('canvas'); pieBlock.appendChild(pieCanvas);
  const barBlock = block('Size of microplastics'); barBlock.classList.add('span-6'); const barCanvas = document.createElement('canvas'); barBlock.appendChild(barCanvas);
  root.append(pieBlock, barBlock);

  function setSample(s){
    stats.innerHTML = '';
    stats.append(chip('ID', s.id), chip('Location', s.location), chip('Volume', `${s.volume} mL`), chip('Count', `${s.count}`));
    bar.style.width='0%'; requestAnimationFrame(()=> setTimeout(()=> bar.style.width='100%', 30));
    new Chart(pieCanvas,{type:'pie',data:{labels:s.types.map(t=>t.name),datasets:[{data:s.types.map(t=>t.percent),backgroundColor:s.types.map(t=>t.color)}]},options:{plugins:{legend:{labels:{color:'#e8f0ff'}}}}});
    new Chart(barCanvas,{type:'bar',data:{labels:Object.keys(s.sizeBuckets),datasets:[{data:Object.values(s.sizeBuckets),backgroundColor:'rgba(6,182,212,.8)'}]},options:{scales:{x:{ticks:{color:'#e8f0ff'}},y:{ticks:{color:'#e8f0ff'}}}}});
  }
  live = liveStream(); live.subscribe(setSample);

  // Recent history table
  const section2 = document.createElement('div'); section2.className='section'; section2.textContent='Recent History'; root.append(section2);
  const histCard = createCard('Recent History','Latest samples overview');
  const tableWrap = document.createElement('div'); tableWrap.className='table-wrap';
  const table = document.createElement('table'); table.className='table';
  table.innerHTML = `<thead><tr><th>ID</th><th>Location</th><th>Volume (mL)</th><th>Count</th><th>Top Type</th><th>Date</th></tr></thead><tbody></tbody>`;
  tableWrap.appendChild(table); histCard.append(tableWrap); root.append(histCard);
  const items = history(12); const tbody = table.querySelector('tbody');
  items.forEach(s=>{ const tr=document.createElement('tr'); const top=[...s.types].sort((a,b)=>b.percent-a.percent)[0]; tr.innerHTML=`<td><a href=\"#/samples\">${s.id}</a></td><td>${s.location}</td><td>${s.volume}</td><td>${s.count}</td><td>${top.name}</td><td>${s.date.toLocaleString()}</td>`; tbody.appendChild(tr); });
}

function samples(root){
  const items = history(20);
  const toolbar = createCard('Samples','Search and filter previous samples');
  const search = document.createElement('input'); search.className='input'; search.placeholder='Search by ID or location';
  toolbar.append(search); root.append(toolbar);
  const tableWrap=document.createElement('div'); tableWrap.className='table-wrap';
  const table=document.createElement('table'); table.className='table';
  table.innerHTML = `<thead><tr><th>ID</th><th>Location</th><th>Volume (mL)</th><th>Size bucket (dominant)</th><th>Top type</th><th>Count</th><th>Date</th></tr></thead><tbody></tbody>`; tableWrap.appendChild(table); root.append(tableWrap);

  function renderList(){ const q=(search.value||'').toLowerCase(); const tbody=table.querySelector('tbody'); tbody.innerHTML='';
    items.filter(s=> s.id.toLowerCase().includes(q) || s.location.toLowerCase().includes(q)).forEach(s=>{
      const topType=[...s.types].sort((a,b)=>b.percent-a.percent)[0]; const domBucket=Object.entries(s.sizeBuckets).sort((a,b)=>b[1]-a[1])[0][0];
      const tr=document.createElement('tr'); tr.innerHTML=`<td>${s.id}</td><td>${s.location}</td><td>${s.volume}</td><td>${domBucket}</td><td>${topType.name}</td><td>${s.count}</td><td>${s.date.toLocaleString()}</td>`; tbody.appendChild(tr);
    });
  }
  search.addEventListener('input', renderList); renderList();
}

function upload(root){
  const card = createCard('Upload Sample','Add sample information');
  const form = document.createElement('form');
  form.innerHTML = `
    <div class="row">
      <input required class="input" name="location" placeholder="Sample location" />
      <input required class="input" name="volume" placeholder="Volume (mL)" type="number" min="1" />
    </div>
    <div class="row">
      <input class="input" name="notes" placeholder="Notes (optional)" style="min-width:420px" />
    </div>
    <div class="actions"><button class="btn" type="submit">Submit</button><button class="btn ghost" type="reset">Reset</button></div>
  `;
  form.addEventListener('submit', e=>{ e.preventDefault(); const data=Object.fromEntries(new FormData(form).entries()); if(!data.location||!data.volume||Number(data.volume)<=0){ alert('Please fill location and positive volume'); return; } const btn=form.querySelector('button[type="submit"]'); const prev=btn.textContent; btn.textContent='Submitting…'; btn.disabled=true; setTimeout(()=>{ btn.textContent=prev; btn.disabled=false; alert('Sample submitted'); form.reset(); }, 700); });
  card.append(form); root.append(card);
}

function settings(root){ const card=createCard('Settings','Appearance & preferences'); card.append(document.createTextNode('Use the ✨ button in header to toggle theme.')); root.append(card); }

// helpers
function createCard(title, subtitle){ const c=document.createElement('div'); c.className='card span-12'; const h=document.createElement('h3'); h.textContent=title; c.append(h); if(subtitle){ const p=document.createElement('div'); p.className='muted'; p.textContent=subtitle; c.append(p); } return c; }
function chip(label,value){ const el=document.createElement('div'); el.className='chip'; el.innerHTML=`<strong>${label}:</strong> ${value}`; return el; }
function block(title){ const c=document.createElement('div'); c.className='card'; const h=document.createElement('h3'); h.textContent=title; c.appendChild(h); return c; }
function kpiCard(label,value){ const c=document.createElement('div'); c.className='card span-4'; const h=document.createElement('h3'); h.textContent=label; const v=document.createElement('div'); v.style.fontSize='24px'; v.style.fontWeight='800'; v.textContent=value; c.append(h,v); return c; }
