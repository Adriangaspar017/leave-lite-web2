
(function(){
  const KEYS = { DATA:'leaveLite:data', SETTINGS:'leaveLite:settings' };
  let state = {
    requests: [],
    settings: {
      role: 'Guest',
      managerPin: 'admin123',
      policies: { annualEntitlement: 15, carryOver: 0, monFriOnly: true, blackouts: [] },
      user: { name:'', email:'' }
    }
  };
  function $(id){ return document.getElementById(id); }
  const el = {
    views:{ dashboard:$('#viewDashboard'), newReq:$('#viewNew'), list:$('#viewList'), calendar:$('#viewCalendar') },
    nav:{ dashboard:$('#navDashboard'), newReq:$('#navNew'), list:$('#navList'), calendar:$('#navCalendar') },
    metrics:{ pending:$('#metricPending'), approved:$('#metricApproved'), rejected:$('#metricRejected'), daysYTD:$('#metricDaysYTD') },
    form:$('#leaveForm'), formMsg:$('#formMsg'), searchBox:$('#searchBox'), statusFilter:$('#statusFilter'),
    requestsTable:document.querySelector('#requestsTable tbody'), btnExportCSV:$('#btnExportCSV'),
    calendar:{ title:$('#calTitle'), grid:$('#calendarGrid'), prev:$('#prevMonth'), next:$('#nextMonth') },
    footer:{ exportJSON:$('#btnExportJSON'), importJSON:$('#importJSON') },
    currentRoleLabel:$('#currentRoleLabel'), btnLogin:$('#btnLogin'), btnSettings:$('#btnSettings'),
    settingsModal:$('#settingsModal'), loginModal:$('#loginModal'),
    settings:{ roleSelect:$('#roleSelect'), managerPin:$('#managerPin'), annualEntitlement:$('#annualEntitlement'), carryOver:$('#carryOver'), monFriOnly:$('#monFriOnly'), blackouts:$('#blackouts'), save:$('#saveSettings') },
    login:{ role:$('#loginRole'), pin:$('#loginPin'), name:$('#loginName'), email:$('#loginEmail'), go:$('#loginGo') }
  };
  const fmtDate = (d)=> new Date(d).toISOString().slice(0,10);
  const daysBetween = (start,end,monFriOnly=true)=>{ const s=new Date(start), e=new Date(end); let c=0, cur=new Date(s); while(cur<=e){ const w=cur.getDay(); const wk=(w===0||w===6); if(monFriOnly? !wk: true) c++; cur.setDate(cur.getDate()+1);} return c; };
  const uid = ()=> Math.random().toString(36).slice(2,9);
  const toast = (msg)=>{ el.formMsg.textContent=msg; setTimeout(()=>{ el.formMsg.textContent=''; },4000); };
  const save = ()=>{ localStorage.setItem(KEYS.DATA, JSON.stringify({requests:state.requests})); localStorage.setItem(KEYS.SETTINGS, JSON.stringify(state.settings)); render(); };
  const load = ()=>{ const d=localStorage.getItem(KEYS.DATA), s=localStorage.getItem(KEYS.SETTINGS); if(d){ try{ state.requests=(JSON.parse(d).requests)||[]; }catch{} } if(s){ try{ state.settings=Object.assign(state.settings, JSON.parse(s)); }catch{} } };
  const show = (view)=>{ Object.values(el.views).forEach(v=>v.classList.add('hidden')); view.classList.remove('hidden'); };
  el.nav.dashboard.addEventListener('click',()=>show(el.views.dashboard));
  el.nav.newReq.addEventListener('click',()=>show(el.views.newReq));
  el.nav.list.addEventListener('click',()=>show(el.views.list));
  el.nav.calendar.addEventListener('click',()=>show(el.views.calendar));
  el.btnSettings.addEventListener('click',()=>{ $('roleSelect').value=state.settings.role; $('managerPin').value=state.settings.managerPin; $('annualEntitlement').value=state.settings.policies.annualEntitlement; $('carryOver').value=state.settings.policies.carryOver; $('monFriOnly').checked=state.settings.policies.monFriOnly; $('blackouts').value=state.settings.policies.blackouts.join(','); el.settingsModal.showModal(); });
  el.settings.save.addEventListener('click',(e)=>{ e.preventDefault(); state.settings.role=$('roleSelect').value; state.settings.managerPin=$('managerPin').value||'admin123'; state.settings.policies.annualEntitlement=parseInt($('annualEntitlement').value||'15'); state.settings.policies.carryOver=parseInt($('carryOver').value||'0'); state.settings.policies.monFriOnly=!!$('monFriOnly').checked; state.settings.policies.blackouts=$('blackouts').value.split(',').map(x=>x.trim()).filter(Boolean); el.settingsModal.close(); save(); });
  el.btnLogin.addEventListener('click',()=>{ $('loginRole').value='Employee'; $('loginPin').value=''; $('loginName').value=state.settings.user.name||''; $('loginEmail').value=state.settings.user.email||''; el.loginModal.showModal(); });
  el.login.go.addEventListener('click',(e)=>{ e.preventDefault(); const role=$('loginRole').value; const pin=$('loginPin').value; if(role==='Manager' && pin!==state.settings.managerPin){ alert('Incorrect Manager PIN'); return; } state.settings.role=role; state.settings.user.name=$('loginName').value; state.settings.user.email=$('loginEmail').value; el.loginModal.close(); save(); });
  el.form.addEventListener('submit', async (e)=>{ e.preventDefault(); const name=$('empName').value.trim(); const email=$('empEmail').value.trim(); const dept=$('empDept').value.trim(); const type=$('leaveType').value; const start=$('startDate').value; const end=$('endDate').value; const half=$('isHalfDay').checked; const reason=$('reason').value.trim(); const fileInput=$('attachment'); if(!name||!email||!start||!end){ toast('Please fill required fields.'); return; } if(new Date(end)<new Date(start)){ toast('End date must be after start date.'); return; } const blackoutHit=state.settings.policies.blackouts.some(b=>{ const s=new Date(start), e=new Date(end), x=new Date(b); return x>=s && x<=e; }); if(blackoutHit){ toast('Your selected dates include blackout dates.'); return; } let days=daysBetween(start,end,state.settings.policies.monFriOnly); if(half) days=0.5; const ytd=state.requests.filter(r=>r.status==='Approved' && new Date(r.start).getFullYear()===new Date().getFullYear()).reduce((a,b)=>a+b.days,0); const entitlement=state.settings.policies.annualEntitlement + state.settings.policies.carryOver; if(type==='Annual' && (ytd+days)>entitlement){ toast('This request exceeds your annual entitlement.'); return; } let attachment=null; if(fileInput.files && fileInput.files[0]){ const f=fileInput.files[0]; const b64=await new Promise((resolve,reject)=>{ const reader=new FileReader(); reader.onload=()=>resolve(reader.result); reader.onerror=reject; reader.readAsDataURL(f); }); attachment={ name:f.name, type:f.type, size:f.size, dataUrl:b64 }; }
    const req={ id:uid(), createdAt:new Date().toISOString(), employee:{ name, email, dept }, type, start:fmtDate(start), end:fmtDate(end), days, halfDay:half, reason, status:'Pending', attachment };
    state.requests.push(req); save(); e.target.reset(); toast('Request submitted.'); show(el.views.list);
  });
  function renderTable(){ const q=el.searchBox.value.trim().toLowerCase(); const status=el.statusFilter.value; const rows=state.requests.filter(r=> status==='All'? true: r.status===status).filter(r=> !q || `${r.employee.name} ${r.type} ${r.status}`.toLowerCase().includes(q)).sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)); el.requestsTable.innerHTML=''; rows.forEach(r=>{ const tr=document.createElement('tr'); const dates=r.start===r.end? r.start: `${r.start} → ${r.end}`; tr.innerHTML=`<td>${r.id}</td><td>${r.employee.name}<br/><span class="muted">${r.employee.email}</span></td><td>${r.type}</td><td>${dates}</td><td>${r.days}</td><td><span class="pill ${r.status.toLowerCase()}">${r.status}</span></td><td><button class="secondary" data-act="view" data-id="${r.id}">View</button>${state.settings.role==='Manager'? `<button class="primary" data-act="approve" data-id="${r.id}">Approve</button><button class="secondary" data-act="reject" data-id="${r.id}">Reject</button>`: ''}${r.status==='Approved'? `<button class="secondary" data-act="ics" data-id="${r.id}">Add to Calendar</button>`: ''}</td>`; el.requestsTable.appendChild(tr); }); }
  el.searchBox.addEventListener('input',renderTable); el.statusFilter.addEventListener('change',renderTable);
  document.querySelector('#requestsTable').addEventListener('click',(e)=>{ const btn=e.target.closest('button'); if(!btn) return; const act=btn.getAttribute('data-act'); const id=btn.getAttribute('data-id'); const req=state.requests.find(x=>x.id===id); if(!req) return; if(act==='approve'){ req.status='Approved'; save(); } if(act==='reject'){ req.status='Rejected'; save(); } if(act==='view'){ alert(`${req.employee.name} — ${req.type}
${req.start} to ${req.end} (${req.days} day(s))
Status: ${req.status}
Reason: ${req.reason||'(none)'}

Attachment: ${req.attachment? req.attachment.name: 'None'}`); } if(act==='ics'){ const ics=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//LeaveLite//EN
BEGIN:VEVENT
UID:${req.id}@leavelite
DTSTAMP:${req.createdAt.replace(/[-:]/g,'').split('.')[0]}Z
SUMMARY:${req.employee.name} - ${req.type} Leave
DTSTART;VALUE=DATE:${req.start.replace(/-/g,'')}
DTEND;VALUE=DATE:${fmtDate(new Date(new Date(req.end).getTime()+24*60*60*1000)).replace(/-/g,'')}
DESCRIPTION:${(req.reason||'').replace(/
/g,' ')}
END:VEVENT
END:VCALENDAR`; const blob=new Blob([ics],{type:'text/calendar'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`leave-${req.id}.ics`; a.click(); } });
  el.btnExportCSV.addEventListener('click',()=>{ const rows=[["ReqID","Employee","Email","Dept","Type","Start","End","Days","Status","Reason"]]; state.requests.forEach(r=>{ rows.push([r.id,r.employee.name,r.employee.email,r.employee.dept,r.type,r.start,r.end,r.days,r.status,(r.reason||'').replace(/
/g,' ')]); }); const csv=rows.map(r=> r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('
'); const blob=new Blob([csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='leave-requests.csv'; a.click(); });
  el.footer.exportJSON.addEventListener('click',()=>{ const data={ requests:state.requests, settings:state.settings }; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='leave-lite-backup.json'; a.click(); });
  el.footer.importJSON.addEventListener('change', async (e)=>{ const f=e.target.files[0]; if(!f) return; const text=await f.text(); try{ const data=JSON.parse(text); state.requests=Array.isArray(data.requests)? data.requests: []; state.settings=Object.assign(state.settings, data.settings||{}); save(); alert('Data restored.'); }catch(err){ alert('Invalid JSON file.'); } });
  let calMonth=new Date();
  function renderCalendar(){ const year=calMonth.getFullYear(); const month=calMonth.getMonth(); const first=new Date(year,month,1); const last=new Date(year,month+1,0); const startWeekDay=first.getDay(); const daysInMonth=last.getDate(); el.calendar.title.textContent=`${first.toLocaleString(undefined,{month:'long'})} ${year}`; el.calendar.grid.innerHTML=''; ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(w=>{ const h=document.createElement('div'); h.className='day'; h.style.fontWeight='bold'; h.textContent=w; el.calendar.grid.appendChild(h); }); for(let i=0;i<startWeekDay;i++){ const blank=document.createElement('div'); blank.className='day'; el.calendar.grid.appendChild(blank);} for(let d=1; d<=daysInMonth; d++){ const cell=document.createElement('div'); cell.className='day'; const dateStr=fmtDate(new Date(year,month,d)); const head=document.createElement('div'); head.className='date'; head.textContent=d; cell.appendChild(head); state.requests.forEach(r=>{ const s=new Date(r.start), e=new Date(r.end), cur=new Date(dateStr); if(cur>=s && cur<=e){ const tag=document.createElement('div'); tag.className=`pill ${r.status.toLowerCase()}`; tag.textContent=`${r.employee.name.split(' ')[0]} (${r.type[0]})`; tag.title=`${r.employee.name} — ${r.type}`; cell.appendChild(tag);} }); el.calendar.grid.appendChild(cell);} }
  el.calendar.prev.addEventListener('click',()=>{ calMonth.setMonth(calMonth.getMonth()-1); renderCalendar(); });
  el.calendar.next.addEventListener('click',()=>{ calMonth.setMonth(calMonth.getMonth()+1); renderCalendar(); });
  function renderMetrics(){ const pending=state.requests.filter(r=>r.status==='Pending').length; const approved=state.requests.filter(r=>r.status==='Approved').length; const rejected=state.requests.filter(r=>r.status==='Rejected').length; const ytd=state.requests.filter(r=> r.status==='Approved' && new Date(r.start).getFullYear()===new Date().getFullYear()).reduce((a,b)=>a+b.days,0); el.metrics.pending.textContent=pending; el.metrics.approved.textContent=approved; el.metrics.rejected.textContent=rejected; el.metrics.daysYTD.textContent=ytd; el.currentRoleLabel.textContent=`Role: ${state.settings.role}`; }
  function render(){ renderMetrics(); renderTable(); renderCalendar(); }
  load(); show(el.views.dashboard); render();
})();
