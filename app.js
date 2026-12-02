const $a=document.getElementById('app');
const DEMO=!!(window.DEMO_ONLY||new URLSearchParams(location.search).has('demo')),CF=window.CFG||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const clone=o=>JSON.parse(JSON.stringify(o));
const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0300-\u036f]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const IC={home:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',pill:'<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>',notes:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>',flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 5l7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',clip:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',bell:'<path d="M6 17h12l-1.5-2V11a4.5 4.5 0 0 0-9 0v4zM10 20h4"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',list:'<path d="M5 7l1.5 1.5L9 6M5 13l1.5 1.5L9 12M12 7h8M12 13h8"/>',up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'};
const ic=(n,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
/* structure only: folder names, no medical content */
const GROUPS=[
 {id:'im',n:'Internal Medicine',subs:[['cardio','Cardiology'],['pulm','Pulmonology'],['gi','Gastroenterology'],['hep','Hepatology'],['neph','Nephrology'],['endo','Endocrinology and Diabetes'],['heme','Hematology'],['onc','Oncology'],['id','Infectious Diseases'],['rheum','Rheumatology'],['neuro','Neurology'],['derm','Dermatology'],['ger','Geriatrics'],['icu','Critical Care']]},
 {id:'surg',n:'Surgery',subs:[['gs','General Surgery'],['ortho','Orthopedics'],['uro','Urology'],['nsg','Neurosurgery'],['vasc','Vascular Surgery'],['cts','Cardiothoracic Surgery'],['ent','ENT'],['oph','Ophthalmology'],['plas','Plastic Surgery']]},
 {id:'obg',n:'Obstetrics and Gynecology',subs:[['ob','Obstetrics'],['gyn','Gynecology']]},
 {id:'peds',n:'Pediatrics',subs:[['neo','Neonatology'],['gp','General Pediatrics']]},
 {id:'inv',n:'Investigations',subs:[['lab','Laboratory'],['img','Imaging'],['card','Cardiac'],['endo2','Endoscopy and Procedures']]}];
const gOf=id=>GROUPS.find(g=>g.id===id);
const subN=(g,s)=>{const G=gOf(g),x=G&&G.subs.find(a=>a[0]===s);return x?x[1]:''};
const KINDS={topic:{n:'Topics'},drug:{n:'Drugs'},lab:{n:'Labs'},note:{n:'Notes'}};
const STAT=['current','needs review','outdated'];
const AREAS=[['q','Questions to ask'],['se','Side effects and contraindications'],['inv','Investigations'],['mon','Monitoring and follow-up']];
const SUGG=['Definition','Causes and Risk Factors','Pathophysiology','Classification','Clinical Features','History','Physical Examination','Differential Diagnosis','Investigations','Management','Complications','Follow-up','Prognosis','References'];
const S={auth:false,aerr:'',email:'',pages:{},rems:{},fo:[],r:{n:'home'},edit:false,fe:false,le:false,nv:'f',dt:'pre',lu:{},undo:null,toast:'',loaded:false,stale:false,err:'',lb:null,menu:false,q:'',scope:'all',saving:'',fx:''};
let col=null,assets=null,dl=null,dirtyRender=false;const dirty=new Set(),chain={},timers={};
const cfg=(k,d)=>{try{return localStorage.getItem('mv.'+k)||d}catch(e){return d}};
const setCfg=(k,v)=>{try{localStorage.setItem('mv.'+k,v)}catch(e){}};
function applyTheme(){const r=document.documentElement,t=cfg('t','system');t==='system'?r.removeAttribute('data-t'):r.setAttribute('data-t',t);const d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches),m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#101114':'#f9f9f7'}
applyTheme();
function upd(){const e=document.getElementById('sv');if(e)e.textContent=S.saving}
function say(m){S.toast=m;render();clearTimeout(timers.toast);timers.toast=setTimeout(()=>{S.toast='';render()},6000)}
function offer(label,fn){S.undo={label,fn};render();clearTimeout(timers.undo);timers.undo=setTimeout(()=>{S.undo=null;render()},10000)}

/* ---------- data ---------- */
const fix=p=>{if(p.kind==='disease')p.kind='topic';if(p.kind==='history')p.kind='note';if(p.kind==='topic'&&!p.grp){p.grp='im';p.sub=p.sub||''}return p};
const body=(p,u)=>({k:'page',kind:p.kind,title:p.title,trashed:!!p.trashed,archived:!!p.archived,created:p.created,updated:u,sections:p.sections,grp:p.grp||'',sub:p.sub||'',status:p.status||'',dx:p.dx||null,lab:p.lab||null,folder:p.folder||'',topic:p.topic||'',fu:p.fu||null});
function save(p,now){dirty.add(p.id);p._v=(p._v||0)+1;clearTimeout(p._t);S.saving='Unsaved changes';const run=()=>{chain[p.id]=(chain[p.id]||Promise.resolve()).then(()=>write(p))};upd();now?run():p._t=setTimeout(run,1200)}
async function write(p){
  if(!col)return;const v=p._v;S.saving='Saving…';
  try{
    const ref=col.doc(p.id),cur=await ref.get();
    if(cur.exists&&cur.data().updated!==p.base){
      const cp=clone(p);cp.id='pg_'+uid();cp.title=(p.title||'Untitled')+' (conflict copy)';
      await col.doc(cp.id).set(body(cp,Date.now()));dirty.delete(p.id);delete S.pages[p.id];
      S.saving='';say('This page changed on another device. Your version was saved as a separate copy; nothing was overwritten.');return}
    const u=Date.now();await ref.set(body(p,u));p.base=u;p.updated=u;
    if(p._v===v){dirty.delete(p.id);S.saving='Saved'}else save(p)
  }catch(e){S.saving='Not saved';say('Not saved: '+(e&&e.message||e)+' Your changes are kept on this screen.')}
  upd()}
function mk(kind,title,sections,extra){const id='pg_'+uid(),n=Date.now();const p={id,kind,title,trashed:false,created:n,updated:n,base:null,sections:sections||[],...(extra||{})};S.pages[id]=p;save(p,true);return p}
function sec(title,blocks){return{id:uid(),title,hidden:false,ref:'',blocks:blocks||[]}}
async function remSave(r){try{await col.doc(r.id).set({k:'rem',title:r.title,done:!!r.done,trashed:!!r.trashed,created:r.created})}catch(e){say('Not saved: '+(e&&e.message||e))}}
async function foSave(){try{await col.doc('cfg_main').set({k:'cfg',folders:S.fo})}catch(e){say('Not saved: '+(e&&e.message||e))}}
function flushAll(){Object.values(S.pages).forEach(p=>{if(dirty.has(p.id)){clearTimeout(p._t);chain[p.id]=(chain[p.id]||Promise.resolve()).then(()=>write(p))}})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushAll()});
const dx=p=>{const x=p.dx=p.dx||{};x.gen=x.gen||'';x.cls=x.cls||'';x.pre=x.pre||{};['q','se','inv','mon'].forEach(k=>x.pre[k]=x.pre[k]||[]);x.lk=x.lk||[];x.brands=x.brands||[];return x};
const lb0=p=>{const l=p.lab=p.lab||{};l.cat=l.cat||'';l.u=l.u||'';l.lo=l.lo==null?'':l.lo;l.hi=l.hi==null?'':l.hi;l.alts=l.alts||[];l.note=l.note||'';return l};
const arr=(p,g)=>g==='brands'?dx(p).brands:dx(p).pre[g];
const txt=p=>{let t=p.title+' '+p.sections.map(s=>s.title+' '+(s.ref||'')+' '+s.blocks.map(b=>b.x||'').join(' ')).join(' ');
  if(p.dx)t+=' '+[p.dx.gen,p.dx.cls,...p.dx.brands||[],...Object.values(p.dx.pre||{}).flat()].join(' ');
  if(p.lab)t+=' '+[p.lab.cat,p.lab.u,p.lab.note].join(' ');return t};
const live=()=>Object.values(S.pages).filter(p=>!p.trashed);

/* ---------- helpers ---------- */
function fmtD(t){const d=new Date(t),n=new Date(),sd=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()),diff=Math.round((sd(n)-sd(d))/864e5);
  if(diff===0)return'Today';if(diff===1)return'Yesterday';if(diff>1&&diff<7)return d.toLocaleDateString('en',{weekday:'short'});return d.toLocaleDateString('en',{day:'numeric',month:'short'})}
function fmtDue(s){if(!s)return'No date';const d=new Date(s+'T00:00:00'),n=new Date(),diff=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-d)/864e5);
  if(diff===0)return'Due today';if(diff===-1)return'Due tomorrow';const l=d.toLocaleDateString('en',{day:'numeric',month:'short'});return diff>0?'Overdue · '+l:'Due '+l}
const findT=t=>{const k=norm(t);return live().find(p=>p.kind!=='lab'&&norm(esc(p.title))===k)};
const rich=s=>esc(s).replace(/\[\[(.+?)\]\]/g,(m,t)=>{const p=findT(t);return p?`<button class="lk" data-a="open" data-id="${p.id}">${t}</button>`:t});
const preview=p=>{for(const s of p.sections)for(const b of s.blocks)if(b.t==='text'&&(b.x||'').trim())return b.x.trim().split('\n')[0].replace(/\[\[(.+?)\]\]/g,'$1');return''};
const fmtN=(v,f)=>{const n=parseFloat(v);return isNaN(n)?String(v||''):String(parseFloat((n*f).toPrecision(4)))};
const alts=l=>l.alts.filter(a=>a.u&&parseFloat(a.f)>0);
function rng(l,i){const a=i?alts(l)[i-1]:null,f=a?parseFloat(a.f):1,u=a?a.u:l.u,lo=fmtN(l.lo,f),hi=fmtN(l.hi,f);
  const r=lo&&hi?lo+' – '+hi:hi?'< '+hi:lo?'> '+lo:'';return r?r+(u?' '+u:''):'Range not set'}

/* ---------- views ---------- */
const hdr=(l,r)=>`<div class="hd">${l}${r||''}</div>`;
const menuBtn=`<button class="ib" data-a="menu" aria-label="Menu" style="margin-left:-8px">${ic('menu')}</button>`;
const srchBtn=`<button class="ib" data-a="go" data-n="search" aria-label="Search" style="justify-content:flex-end;margin-right:-8px">${ic('search',22)}</button>`;
const editBtn=(a,on)=>`<button class="ib" data-a="${a}" style="justify-content:flex-end;margin-right:-8px">${on?'Done':'Edit'}</button>`;
const backBtn=(attrs,l)=>`<button class="ib" ${attrs} style="gap:2px;margin-left:-8px">${ic('back',22)}${esc(l)}</button>`;
const frow=(attrs,title,sub,right)=>`<button class="fr" ${attrs}><div><b dir="auto">${esc(title)}</b>${sub?`<span class="m" dir="auto">${esc(sub)}</span>`:''}</div>${right||ic('chev',18)}</button>`;
const nrow=p=>frow(`data-a="open" data-id="${p.id}"`,p.title||'Quick Note',preview(p)||'No text yet',`<span class="dt">${fmtD(p.updated)}</span>`);
const prow=p=>{const sub=p.kind==='topic'?(subN(p.grp,p.sub)||(gOf(p.grp)||{}).n||''):p.kind==='drug'?dx(p).cls:'';return frow(`data-a="open" data-id="${p.id}"`,p.title||'Quick Note',KINDS[p.kind].n+(sub?' · '+sub:''))};
const remRow=r=>`<button class="rm" data-a="rtog" data-id="${r.id}" role="checkbox" aria-checked="${!!r.done}"><span class="ck ${r.done?'on':''}">${r.done?ic('check',15):''}</span><span dir="auto" style="flex:1;${r.done?'color:var(--mu);text-decoration:line-through':''}">${esc(r.title)}</span></button>`;
const addForm=(a,ph,extra,more)=>`<form data-a="${a}" ${extra||''} style="display:flex;gap:8px;margin:14px 0 4px;flex-wrap:wrap"><input class="in" name="t" placeholder="${ph}" aria-label="${ph}" dir="auto" style="flex:1;min-width:150px">${more||''}<button class="b p" type="submit">Add</button></form>`;

function home(){
  const tp=live().filter(p=>p.kind==='topic'),rec=live().filter(p=>p.kind!=='lab').sort((a,b)=>b.updated-a.updated).slice(0,3),lx=+cfg('lx','0'),days=lx?Math.floor((Date.now()-lx)/864e5):null;
  const banner=(days===null||days>=7)?`<div class="bn"><div style="font-family:var(--se);font-size:22px;font-weight:500">Back up your library</div><div style="font-size:16px;margin:2px 0 12px">${days===null?'You haven’t exported yet':'Last export '+days+' days ago'}</div><button class="b p" data-a="export" ${dl?'':'disabled'}>Export now</button></div>`:'';
  return hdr(menuBtn,srchBtn)+`<h1 class="sr t">Topics</h1><p class="sub">Browse by field</p>${DEMO?'<div class="bn" style="margin-top:14px">Demo mode: sample data, nothing is saved.</div>':''}<div style="margin-top:12px">${GROUPS.map(g=>{const n=tp.filter(p=>p.grp===g.id).length;return frow(`data-a="grp" data-g="${g.id}"`,g.n,n+(n===1?' topic':' topics'))}).join('')}</div>${banner}
  ${rec.length?`<div class="h2">Continue where you left off</div>${rec.map(prow).join('')}`:''}`}
function grpV(gid){const G=gOf(gid);if(!G)return home();const tp=live().filter(p=>p.kind==='topic'&&p.grp===gid),un=tp.filter(p=>!G.subs.some(s=>s[0]===p.sub));
  return hdr(backBtn('data-a="go" data-n="home"','Topics'),srchBtn)+`<h1 class="sr t">${esc(G.n)}</h1><div style="margin-top:14px">${G.subs.map(s=>{const n=tp.filter(p=>p.sub===s[0]).length;return frow(`data-a="sub" data-g="${gid}" data-s="${s[0]}"`,s[1],n+(n===1?' topic':' topics'))}).join('')}${un.length?frow(`data-a="sub" data-g="${gid}" data-s=""`,'Unsorted',un.length+(un.length===1?' topic':' topics')):''}</div>`}
function subV(gid,sid){const G=gOf(gid);if(!G)return home();const name=sid?subN(gid,sid):'Unsorted',tp=live().filter(p=>p.kind==='topic'&&p.grp===gid&&(sid?p.sub===sid:!G.subs.some(s=>s[0]===p.sub))).sort((a,b)=>a.title.localeCompare(b.title));
  return hdr(backBtn(`data-a="grp" data-g="${gid}"`,G.n),srchBtn)+`<h1 class="sr t">${esc(name)}</h1>${sid?addForm('padd','New topic name',`data-k="topic" data-g="${gid}" data-s="${sid}"`):''}<div style="margin-top:10px">${tp.map(p=>frow(`data-a="open" data-id="${p.id}"`,p.title||'Untitled',p.status?'Review status: '+p.status:'')).join('')||'<p class="m" style="text-align:center;margin-top:40px">No topics here yet.</p>'}</div>`}
function drugsV(){
  const ds=live().filter(p=>p.kind==='drug'),cl=p=>(dx(p).cls||'').trim(),names=[...new Set(ds.map(cl))].sort((a,b)=>!a?1:!b?-1:a.localeCompare(b));
  const dl2=`<datalist id="cls">${names.filter(Boolean).map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`;
  return hdr(menuBtn,srchBtn)+`<h1 class="sr t">Drugs</h1><p class="sub">By class</p>${addForm('padd','New drug name','data-k="drug"',`<input class="in" name="c" list="cls" placeholder="Class" aria-label="Class" dir="auto" style="flex:1;min-width:150px">`)}${dl2}`+
  (names.map(c=>`<div class="gh"><span dir="auto">${esc(c||'Unclassified')}</span><span class="m">${ds.filter(p=>cl(p)===c).length}</span></div>`+ds.filter(p=>cl(p)===c).sort((a,b)=>a.title.localeCompare(b.title)).map(p=>frow(`data-a="open" data-id="${p.id}"`,p.title||'Untitled',dx(p).gen)).join('')).join('')||'<p class="m" style="text-align:center;margin-top:40px">No drugs yet. Add your first one above.</p>')}
function notesV(){
  const ns=live().filter(p=>p.kind==='note').sort((a,b)=>b.updated-a.updated),E=S.fe;let b='';
  const seg=`<div class="sg" role="tablist">${[['f','Folders'],['t','Topics'],['u','Follow up']].map(x=>`<button role="tab" aria-selected="${S.nv===x[0]}" class="${S.nv===x[0]?'on':''}" data-a="nv" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  if(S.nv==='f'){
    b=(E?addForm('fadd','New folder name'):'')+S.fo.map(f=>{const a=ns.filter(n=>n.folder===f.id);
      return`<div class="gh">${E?`<input class="in" data-i="fname" data-f="${f.id}" value="${esc(f.n)}" aria-label="Folder name" dir="auto"><button class="sm" data-a="fdel" data-f="${f.id}" style="color:var(--am)">Delete</button>`:`<span dir="auto">${esc(f.n)}</span><span class="m">${a.length}</span>`}</div>`+(a.map(nrow).join('')||'<p class="m" style="margin:8px 2px">No notes in this folder.</p>')}).join('');
    const un=ns.filter(n=>!S.fo.some(f=>f.id===n.folder));
    if(un.length)b+=`<div class="gh"><span>${S.fo.length?'No folder':'All notes'}</span><span class="m">${un.length}</span></div>`+un.map(nrow).join('');
    if(!ns.length)b+=`<p class="m" style="text-align:center;margin-top:40px">No notes yet. Tap + to write one.${S.fo.length?'':' Tap Edit to create folders.'}</p>`}
  else if(S.nv==='t'){
    const ids=[...new Set(ns.map(n=>n.topic).filter(t=>S.pages[t]&&!S.pages[t].trashed))].sort((a,c)=>S.pages[a].title.localeCompare(S.pages[c].title));
    b=ids.map(t=>{const a=ns.filter(n=>n.topic===t);return`<div class="gh"><span dir="auto">${esc(S.pages[t].title)}</span><span class="m">${a.length}</span></div>`+a.map(nrow).join('')}).join('');
    const un=ns.filter(n=>!ids.includes(n.topic));if(un.length)b+=`<div class="gh"><span>Not linked to a topic</span><span class="m">${un.length}</span></div>`+un.map(nrow).join('');
    if(!ns.length)b='<p class="m" style="text-align:center;margin-top:40px">No notes yet.</p>'}
  else{
    const f=ns.filter(n=>n.fu&&n.fu.on).sort((a,c)=>(+!!a.fu.done-+!!c.fu.done)||((a.fu.due||'9999')<(c.fu.due||'9999')?-1:1));
    b=f.map(n=>`<div class="fr"><button class="ckb" role="checkbox" aria-checked="${!!n.fu.done}" aria-label="Mark done" data-a="futog" data-id="${n.id}" style="margin-left:-10px"><span class="ck ${n.fu.done?'on':''}">${n.fu.done?ic('check',15):''}</span></button><button class="gr" data-a="open" data-id="${n.id}" style="${n.fu.done?'opacity:.55':''}"><b dir="auto">${esc(n.title||'Quick Note')}</b><span class="m">${n.fu.done?'Done':fmtDue(n.fu.due)}</span></button></div>`).join('')||'<p class="m" style="text-align:center;margin-top:40px">Nothing to follow up. Mark a note for follow up while editing it.</p>'}
  return hdr(menuBtn,editBtn('fedit',E))+`<h1 class="sr t">Notes</h1>${seg}${b}`}
function labsV(){
  const E=S.le,all=live().filter(p=>p.kind==='lab').sort((a,b)=>a.title.localeCompare(b.title)),c0=p=>((p.lab&&p.lab.cat)||'').trim(),cats=[...new Set(all.map(c0))].sort((a,b)=>!a?1:!b?-1:a.localeCompare(b));
  const row=p=>{if(!p.lab)return frow(`data-a="open" data-id="${p.id}"`,p.title,'');const l=lb0(p),i=Math.min(S.lu[p.id]||0,alts(l).length),al=alts(l);
    const chips=al.length?`<div style="margin-top:8px">${[l.u||'Base unit',...al.map(a=>a.u)].map((u,k)=>`<button class="ct ${k===i?'on':''}" data-a="lunit" data-id="${p.id}" data-x="${k}" aria-pressed="${k===i}">${esc(u)}</button>`).join('')}</div>`:'';
    return`<div class="lr"><div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><b dir="auto">${esc(p.title)}</b><span class="rv">${esc(rng(l,i))}</span></div>${chips}${l.note?`<div class="m" dir="auto" style="margin-top:4px">${esc(l.note)}</div>`:''}</div>`};
  const edRow=p=>{if(!p.lab)return frow(`data-a="open" data-id="${p.id}"`,p.title,'');const l=lb0(p),I=(k,v,ph,x)=>`<input class="in" data-i="${k}" data-id="${p.id}" ${x!=null?`data-x="${x}"`:''} value="${esc(v)}" placeholder="${ph}" dir="auto" aria-label="${ph}">`;
    return`<div class="ec"><span class="lab">Test name</span>${I('title',p.title,'Test name')}<span class="lab">Category</span>${I('lcat',l.cat,'Category')}
    <div style="display:flex;gap:8px"><div style="flex:1"><span class="lab">Low</span>${I('llo',l.lo,'Low')}</div><div style="flex:1"><span class="lab">High</span>${I('lhi',l.hi,'High')}</div><div style="flex:1"><span class="lab">Unit</span>${I('lu',l.u,'Unit')}</div></div>
    <span class="lab">Other units (value to multiply by)</span>${l.alts.map((a,x)=>`<div style="display:flex;gap:8px;margin-bottom:8px"><div style="flex:1">${I('lau',a.u,'Unit',x)}</div><div style="flex:1">${I('laf',a.f,'× factor',x)}</div><button class="sm" data-a="ldel" data-id="${p.id}" data-x="${x}" aria-label="Remove unit">${ic('x',18)}</button></div>`).join('')}<button class="b s" data-a="ladd" data-id="${p.id}">Add unit</button>
    <span class="lab">Note</span><textarea data-i="lnote" data-id="${p.id}" placeholder="Optional note" dir="auto" aria-label="Note">${esc(l.note)}</textarea>
    <div style="margin-top:10px"><button class="b" data-a="labdel" data-id="${p.id}" style="color:var(--am)">Delete test</button></div></div>`};
  const list=cats.map(c=>`<div class="gh"><span dir="auto">${esc(c||'General')}</span><span class="m">${all.filter(p=>c0(p)===c).length}</span></div>`+all.filter(p=>c0(p)===c).map(E?edRow:row).join('')).join('');
  return hdr(menuBtn,editBtn('ledit',E))+`<h1 class="sr t">Labs</h1><p class="sub">Reference values</p>${E?addForm('ladd2','New test name','',`<input class="in" name="c" placeholder="Category" aria-label="Category" dir="auto" style="flex:1;min-width:150px">`):''}${list||`<p class="m" style="text-align:center;margin-top:40px">No tests yet. Tap Edit to add one.</p>`}`}
function authV(){return`<div style="margin-top:60px"><h1 class="sr t">MedVault</h1><p class="sub">Sign in to open your library</p><form data-a="login" style="margin-top:22px"><span class="lab">Email</span><input class="in" name="t" type="email" autocomplete="username" required dir="ltr"><span class="lab">Password</span><input class="in" name="p" type="password" autocomplete="current-password" required minlength="6" dir="ltr"><div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><button class="b p" type="submit">Sign in</button><button class="b s" type="button" data-a="signup">Create account</button></div></form><p class="m" id="aerr" role="status" style="margin-top:12px">${esc(S.aerr)}</p></div>`}
function search(){
  const q=norm(S.q.trim()),res=q?live().filter(p=>(S.scope==='all'||p.kind===S.scope)&&norm(txt(p)).includes(q)):[];
  return hdr(backBtn('data-a="go" data-n="home"','Topics'),'')+`<h1 class="sr t">Search</h1><input class="in" id="q" data-i="q" value="${esc(S.q)}" placeholder="Search titles and text" aria-label="Search" dir="auto" style="margin:14px 0 10px" type="search"><div style="overflow-x:auto;white-space:nowrap">${['all','topic','drug','note','lab'].map(k=>`<button class="ct ${S.scope===k?'on':''}" data-a="scope" data-v="${k}">${k==='all'?'All':KINDS[k].n}</button>`).join('')}</div><div style="margin-top:8px">${res.map(prow).join('')||(q?'<p class="m" style="text-align:center;margin-top:30px">No results.</p>':'')}</div>`}
function trashV(){const t=Object.values(S.pages).filter(p=>p.trashed).sort((a,b)=>b.updated-a.updated);
  return hdr(backBtn('data-a="go" data-n="home"','Topics'),'')+`<h1 class="sr t">Trash</h1><div style="margin-top:14px">${t.map(p=>`<div class="fr"><div><b dir="auto">${esc(p.title||'Quick Note')}</b><span class="m">${KINDS[p.kind].n}</span></div><button class="sm" data-a="restore" data-id="${p.id}">Restore</button></div>`).join('')||'<p class="m" style="text-align:center;margin-top:40px">Trash is empty.</p>'}</div>`}
function rem(){const rs=Object.values(S.rems).filter(r=>!r.trashed).sort((a,b)=>a.created-b.created);
  return hdr(backBtn('data-a="go" data-n="home"','Topics'),'')+`<h1 class="sr t">Reminders</h1><div class="cd" style="margin-top:14px;padding:4px 16px">${rs.map(remRow).join('')||'<p class="m">No reminders yet.</p>'}<form data-a="radd" style="display:flex;gap:8px;padding:8px 0"><input class="in" name="t" placeholder="New reminder" aria-label="New reminder" dir="auto"><button class="b p" type="submit">Add</button></form></div>${rs.some(r=>r.done)?'<p style="margin-top:14px"><button class="b" data-a="rclear">Remove completed</button></p>':''}<p class="m" style="margin-top:14px">Notifications are not available yet. This is a checklist.</p>`}
function settings(){const t=cfg('t','system');
  return hdr(backBtn('data-a="go" data-n="home"','Topics'),'')+`<h1 class="sr t">Settings</h1>
  <div class="h2">Appearance</div>${['system','light','dark'].map(x=>`<button class="ct ${t===x?'on':''}" data-a="theme" data-v="${x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}
  <div class="h2">Your data</div><p class="m" style="margin:0 0 10px">Pages, folders and reminders are stored in your own Supabase project, private to your account. Images are stored in its private Storage bucket. Export regularly and keep the file in Files or iCloud as a second copy.</p>
  <button class="b p" data-a="export" ${dl?'':'disabled'}>Export everything (JSON)</button> <label class="b s" style="display:inline-flex;align-items:center;margin-left:6px">Import JSON<input type="file" accept="application/json,.json" data-a="import" hidden></label>
  <p class="m" style="margin-top:10px">The export contains text, structure and image links. The image files themselves are not inside it yet. Import only adds items that do not already exist.</p>
  <div class="h2">Account</div><p class="m" style="margin:0 0 10px">${esc(S.email)}</p><button class="b" data-a="signout">Sign out</button>
  <div class="h2">About</div><p class="m" style="margin:0">MedVault is a personal knowledge tool. Notes and reference values are not clinically approved and may be out of date. Do not store patient names, ID numbers or contact details.</p>`}

/* ----- page reading ----- */
function readSecs(p,tabs){
  const vs=p.sections.filter(s=>!s.hidden&&(s.ref||s.blocks.some(b=>b.t==='img'||(b.x||'').trim())));
  return(tabs&&vs.length>1?`<nav class="tabs" aria-label="Sections">${vs.map((s,i)=>`<button class="${i===0?'on':''}" data-a="jump" data-s="${s.id}">${esc(s.title)}</button>`).join('')}</nav>`:'')+
  vs.map(s=>{const runs=[];let cur=null;s.blocks.forEach(b=>{const im=b.t==='img';if(!im&&!(b.x||'').trim())return;if(!cur||cur.im!==im){cur={im,items:[]};runs.push(cur)}cur.items.push(b)});
    return`<section class="sec" id="s_${s.id}"><h2 dir="auto">${esc(s.title)}</h2>${runs.map(r=>r.im?`<div class="gal">${r.items.map((b,i)=>`<button data-a="lb" data-s="${s.id}" data-b="${b.id}" aria-label="Open image ${i+1} of ${r.items.length}"><img src="${U(b.a)}" alt="${esc(b.n||'Image')}" loading="lazy"></button>`).join('')}</div>`:r.items.map(b=>`<p dir="auto">${rich(b.x)}</p>`).join('')).join('')}${s.ref?`<p class="rf" dir="auto">Referenced · ${esc(s.ref)}</p>`:''}</section>`}).join('')}
const chip=c=>{const t=S.pages[c.to];return t&&!t.trashed?`<button class="cl" data-a="open" data-id="${t.id}">${esc(t.title)} ›</button>`:`<span class="cl">${esc(c.t)}</span>`};
function drugRead(p){const x=dx(p);
  const seg=`<div class="sg" role="tablist">${[['pre','Before prescribing'],['br','Brands'],['nt','Notes']].map(k=>`<button role="tab" aria-selected="${S.dt===k[0]}" class="${S.dt===k[0]?'on':''}" data-a="dt" data-v="${k[0]}">${k[1]}</button>`).join('')}</div>`;let h='';
  if(S.dt==='pre')h=AREAS.map((a,i)=>{const it=x.pre[a[0]].filter(t=>t.trim()),lk=a[0]==='inv'?x.lk:[];if(!it.length&&!lk.length)return'';
    return`<div class="ds"><div class="nh">${i+1} · ${a[1]}</div>${it.length?`<ul class="bl">${it.map(t=>`<li dir="auto">${rich(t)}</li>`).join('')}</ul>`:''}${lk.length?`<div>${lk.map(chip).join('')}</div>`:''}</div>`}).join('');
  else if(S.dt==='br'){const it=x.brands.filter(t=>t.trim());h=it.length?`<ul class="bl" style="margin-top:14px">${it.map(t=>`<li dir="auto">${esc(t)}</li>`).join('')}</ul>`:''}
  else h=readSecs(p,false);
  return seg+(h||'<p class="m" style="text-align:center;margin-top:40px">Nothing here yet. Tap Edit to add content.</p>')}
const noteProps=p=>{const f=S.fo.find(x=>x.id===p.folder),t=S.pages[p.topic],ch=[];
  if(f)ch.push(`<span class="ct" style="margin:0 8px 0 0">${esc(f.n)}</span>`);if(t&&!t.trashed)ch.push(`<button class="cl" style="margin:0 8px 0 0;min-height:40px;font-size:16px" data-a="open" data-id="${t.id}">${esc(t.title)} ›</button>`);
  if(p.fu&&p.fu.on)ch.push(`<span class="ct" style="margin:0;background:var(--as);color:var(--ac)">Follow up · ${p.fu.done?'done':esc(fmtDue(p.fu.due))}</span>`);return ch.length?`<div style="margin:10px 0 0;display:flex;flex-wrap:wrap;gap:8px 0">${ch.join('')}</div>`:''};
function backFor(p){
  if(p.kind==='topic'){const G=gOf(p.grp);return G&&G.subs.some(s=>s[0]===p.sub)?backBtn(`data-a="sub" data-g="${p.grp}" data-s="${p.sub}"`,subN(p.grp,p.sub)):backBtn(`data-a="sub" data-g="${p.grp||'im'}" data-s=""`,G?G.n:'Topics')}
  if(p.kind==='drug')return backBtn('data-a="list" data-k="drug"',dx(p).cls||'Drugs');
  if(p.kind==='lab')return backBtn('data-a="list" data-k="lab"','Labs');
  return backBtn('data-a="list" data-k="note"','Notes')}

/* ----- page editing ----- */
const sel=(c,opts,val,x)=>`<select class="in" data-c="${c}" ${x||''} aria-label="${c}">${opts.map(o=>`<option value="${esc(o[0])}" ${o[0]===val?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
const itemsEd=(p,g,ph)=>arr(p,g).map((t,i)=>`<div style="display:flex;gap:8px;margin-top:8px"><input class="in" data-i="pi" data-g="${g}" data-x="${i}" value="${esc(t)}" placeholder="${ph}" dir="auto" aria-label="Item"><button class="sm" data-a="idel" data-g="${g}" data-x="${i}" aria-label="Delete item">${ic('x',18)}</button></div>`).join('')+`<button class="b s" style="margin-top:10px" data-a="iadd" data-g="${g}">Add item</button>`;
function drugEdit(p){const x=dx(p);
  const seg=`<div class="sg">${[['pre','Before prescribing'],['br','Brands'],['nt','Notes']].map(k=>`<button class="${S.dt===k[0]?'on':''}" data-a="dt" data-v="${k[0]}">${k[1]}</button>`).join('')}</div>`;let h='';
  if(S.dt==='pre')h=AREAS.map((a,i)=>`<div class="ec"><div class="nh">${i+1} · ${a[1]}</div>${itemsEd(p,a[0],'Write an item')}${a[0]==='inv'?`<span class="lab">Linked investigations</span><div>${x.lk.map((c,j)=>`<span class="cl" style="padding-right:6px">${esc(S.pages[c.to]?S.pages[c.to].title:c.t)}<button class="sm" style="background:none;min-width:36px;min-height:36px;padding:0" data-a="lkdel" data-x="${j}" aria-label="Remove link">${ic('x',16)}</button></span>`).join('')}</div>${sel('lksel',[['','Link an investigation…'],...live().filter(q=>q.kind==='lab'||(q.kind==='topic'&&q.grp==='inv')).map(q=>[q.id,q.title])],'')}`:''}</div>`).join('');
  else if(S.dt==='br')h=`<div class="ec"><div class="nh">Brands</div>${itemsEd(p,'brands','Brand name')}</div>`;
  else h=secEdit(p);
  return`<div class="ec"><span class="lab">Drug name</span><input class="in" data-i="title" value="${esc(p.title)}" dir="auto" aria-label="Title"><span class="lab">Generic</span><input class="in" data-i="gen" value="${esc(x.gen)}" dir="auto" aria-label="Generic name"><span class="lab">Class</span><input class="in" data-i="cls" value="${esc(x.cls)}" dir="auto" aria-label="Class"><div style="margin-top:10px"><button class="b" data-a="trashp" data-id="${p.id}" style="color:var(--am)">Move to Trash</button></div><div role="status" class="m" id="sv">${esc(S.saving)}</div></div>`+seg+h}
function secEdit(p){
  return`<p class="m" style="margin:14px 2px 0">Link to another page by typing its title in double brackets, like [[Page title]].</p>`+p.sections.map((s,si)=>`<div class="ec" style="${s.hidden?'opacity:.7':''}"><div style="display:flex;gap:8px"><input class="in" data-i="sname" data-s="${s.id}" value="${esc(s.title)}" aria-label="Section name" dir="auto" style="font-weight:600;font-size:18px"><button class="sm" data-a="smove" data-s="${s.id}" data-d="-1" ${si?'':'disabled'} aria-label="Move section up">${ic('up',18)}</button><button class="sm" data-a="smove" data-s="${s.id}" data-d="1" ${si<p.sections.length-1?'':'disabled'} aria-label="Move section down">${ic('down',18)}</button></div>
  <div style="margin-top:8px;display:flex;gap:8px"><button class="sm" data-a="shide" data-s="${s.id}">${s.hidden?'Show':'Hide'}</button><button class="sm" data-a="sdel" data-s="${s.id}" style="color:var(--am)">Delete section</button></div>
  ${s.blocks.map((b,bi)=>`<div class="eb">${b.t==='img'?`<div style="display:flex;align-items:center;gap:10px"><img src="${U(b.a)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px"><span class="m" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.n||'Image')}</span></div>`:`<textarea data-i="btext" data-s="${s.id}" data-b="${b.id}" placeholder="Write here" dir="auto" aria-label="Text">${esc(b.x)}</textarea>`}
  <div style="margin-top:8px;display:flex;gap:8px"><button class="sm" data-a="bmove" data-s="${s.id}" data-b="${b.id}" data-d="-1" ${bi?'':'disabled'} aria-label="Move block up">${ic('up',18)}</button><button class="sm" data-a="bmove" data-s="${s.id}" data-b="${b.id}" data-d="1" ${bi<s.blocks.length-1?'':'disabled'} aria-label="Move block down">${ic('down',18)}</button><button class="sm" data-a="bdel" data-s="${s.id}" data-b="${b.id}" style="color:var(--am)">Delete</button></div></div>`).join('')}
  <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="b p" data-a="badd" data-s="${s.id}">Add text</button><label class="b s" style="display:inline-flex;align-items:center;${assets?'':'opacity:.45'}">Add image<input type="file" accept="image/*" multiple hidden data-a="img" data-s="${s.id}" ${assets?'':'disabled'}></label></div>
  <span class="lab">Reference (optional)</span><input class="in" data-i="sref" data-s="${s.id}" value="${esc(s.ref||'')}" placeholder="Reference name, organization, year" dir="auto" aria-label="Reference"></div>`).join('')+
  (!p.sections.length&&p.kind==='topic'?`<div class="ec"><b style="font-weight:500">Start with suggested sections?</b><p class="m" style="margin:4px 0 10px">Adds empty headings you can rename, hide, reorder or delete. No text is written for you.</p><button class="b p" data-a="suggest">Add suggested sections</button></div>`:'')+
  `<form data-a="sadd" style="display:flex;gap:8px;margin-top:16px"><input class="in" name="t" placeholder="New section name" aria-label="New section name" dir="auto"><button class="b p" type="submit">Add</button></form>`}
function topEdit(p){
  const G=gOf(p.grp)||GROUPS[0];let extra='';
  if(p.kind==='topic')extra=`<span class="lab">Review status</span><div>${STAT.map(s=>`<button class="ct ${p.status===s?'on':''}" data-a="status" data-v="${s}">${s}</button>`).join('')}</div><span class="lab">Field</span>${sel('tgrp',GROUPS.map(g=>[g.id,g.n]),G.id)}<span class="lab">Section</span>${sel('tsub',[['','Unsorted'],...G.subs],p.sub||'')}`;
  else if(p.kind==='note'){const fu=p.fu&&p.fu.on;extra=`<span class="lab">Folder</span>${sel('nf',[['','No folder'],...S.fo.map(f=>[f.id,f.n])],p.folder||'')}<span class="lab">Topic</span>${sel('nt',[['','Not linked'],...live().filter(q=>q.kind==='topic').sort((a,b)=>a.title.localeCompare(b.title)).map(q=>[q.id,q.title])],p.topic||'')}<div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="ct ${fu?'on':''}" style="margin:0" data-a="futoggle" aria-pressed="${!!fu}">Follow up</button>${fu?`<input class="in" type="date" data-c="nfd" value="${esc(p.fu.due||'')}" aria-label="Follow up date" style="width:auto">`:''}</div>`}
  return`<div class="ec"><input class="in" data-i="title" value="${esc(p.title)}" placeholder="Title" aria-label="Title" dir="auto" style="font:500 24px var(--se);height:54px">${extra}<div style="margin-top:12px"><button class="b" data-a="trashp" data-id="${p.id}" style="color:var(--am)">Move to Trash</button></div><div role="status" class="m" id="sv">${esc(S.saving)}</div></div>`}
function pageV(p){
  if(!p)return hdr(backBtn('data-a="go" data-n="home"','Topics'),'')+'<p class="m" style="margin-top:30px">This page was not found.</p>';
  const E=S.edit&&!p.trashed,top=hdr(backFor(p),p.trashed?'':editBtn('edit',E));
  if(!E){
    const t=p.trashed?`<div class="cd" style="margin-top:6px;color:var(--am)">This page is in Trash. <button class="sm" data-a="restore" data-id="${p.id}">Restore</button></div>`:'';
    const head=`<h1 class="sr t" dir="auto">${esc(p.title||'Quick Note')}</h1>`;
    if(p.kind==='drug'){const x=dx(p);return top+t+head+(x.gen?`<p class="sub" dir="auto">${esc(x.gen)}</p>`:'')+drugRead(p)}
    const sb=p.kind==='topic'&&p.status?`<p class="sub">Review status: ${esc(p.status)}</p>`:'';
    const b=readSecs(p,true);
    return top+t+head+sb+(p.kind==='note'?noteProps(p):'')+b+(!b&&!p.trashed?'<p class="m" style="text-align:center;margin-top:50px">Nothing here yet. Tap Edit to add sections, text and images.</p>':'')}
  return top+(p.kind==='drug'?drugEdit(p):topEdit(p)+secEdit(p))}

const typing=()=>{const e=document.activeElement;return!!(e&&/^(TEXTAREA|INPUT)$/.test(e.tagName)&&e.dataset.i&&e.dataset.i!=='q')};
function navOn(){const r=S.r,p=r.n==='page'?S.pages[r.id]:null;
  if(r.n==='home'||r.n==='grp'||r.n==='sub')return'home';if(r.n==='list')return r.k;
  if(p)return p.kind==='drug'?'drug':p.kind==='note'?'note':p.kind==='lab'?'lab':'home';return''}
function render(){
  if(typing()){dirtyRender=true;return}
  dirtyRender=false;const r=S.r;let v='';
  document.body.classList.toggle('auth',!!S.auth);
  if(S.auth)v=authV();
  else if(S.err)v=hdr('','')+`<div class="cd" style="margin-top:20px"><b>Cannot reach your data</b><p class="m">${esc(S.err)}</p></div>`;
  else if(r.n==='home')v=home();else if(r.n==='grp')v=grpV(r.g);else if(r.n==='sub')v=subV(r.g,r.s);
  else if(r.n==='list')v=r.k==='drug'?drugsV():r.k==='lab'?labsV():notesV();
  else if(r.n==='page')v=pageV(S.pages[r.id]);else if(r.n==='search')v=search();else if(r.n==='rem')v=rem();else if(r.n==='trash')v=trashV();else v=settings();
  const on=navOn(),nb=(a,k,i,l)=>`<button data-a="${a}" data-n="home" data-k="${k}" aria-label="${l}" class="${on===k?'on':''}">${ic(i)}<span>${l}</span></button>`;
  $a.innerHTML=(!S.loaded&&!S.err?'<p class="m" style="margin:8px 2px">Loading your library…'+(S.stale?' It is taking longer than usual. Check your connection; nothing has been lost.<br><button class="b s" style="margin-top:10px" onclick="__reset()">Reload app</button>':'')+'</p>':(S.stale?'<p class="m">Showing your saved copy. Reconnecting…</p>':''))+v+
  `<nav class="nav" aria-label="Main">${nb('go','home','home','Home')}${nb('list','drug','pill','Drugs')}<button class="pl" data-a="new" aria-label="New note">${ic('plus',26)}</button>${nb('list','note','notes','Notes')}${nb('list','lab','flask','Labs')}</nav>`+
  (S.menu?`<div class="mn" data-a="menux"><div>${[['go','rem','bell','Reminders'],['go','search','search','Search'],['go','trash','trash','Trash'],['go','settings','gear','Settings']].map(x=>`<button data-a="go" data-n="${x[1]}">${ic(x[2],22)}${x[3]}</button>`).join('')}</div></div>`:'')+
  (S.toast?`<div class="tt" role="status"><span>${esc(S.toast)}</span></div>`:'')+(S.undo?`<div class="tt" role="status"><span>${esc(S.undo.label)}</span><button class="k" data-a="undo" style="min-height:44px;padding:0 12px;font-weight:600;text-decoration:underline;color:var(--bg)">Undo</button></div>`:'')+
  (S.lb?lbView():'');
  if(S.fx){const l=$a.querySelectorAll('[data-i="pi"][data-g="'+S.fx+'"]'),e=l[l.length-1];S.fx='';if(e)e.focus()}}
function lbView(){const l=S.lb,b=l.list[l.i];return`<div class="lb" role="dialog" aria-modal="true" aria-label="Image viewer"><div style="display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) 16px 0"><span class="m" style="color:#fff">${l.i+1} / ${l.list.length}</span><button class="ib" data-a="lbx" aria-label="Close image" style="color:#fff">${ic('x')}</button></div><div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px"><img src="${U(b.a)}" alt="${esc(b.n||'Image')}"></div><div style="display:flex;justify-content:space-between;padding:0 24px calc(env(safe-area-inset-bottom) + 16px)"><button class="ib" data-a="lbn" data-d="-1" ${l.i?'':'disabled'} aria-label="Previous image" style="color:#fff">${ic('back')}</button><button class="ib" data-a="lbn" data-d="1" ${l.i<l.list.length-1?'':'disabled'} aria-label="Next image" style="color:#fff;justify-content:flex-end">${ic('chev')}</button></div></div>`}

/* ---------- actions ---------- */
const go=r=>{S.r=r;S.menu=false;if(r.n!=='page')S.edit=false;render();window.scrollTo(0,0)};
const P=()=>S.pages[S.r.id];
const sOf=(p,id)=>p.sections.find(s=>s.id===id),mv=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]];return true};
const edit=(p,fn)=>{fn();save(p);render()};
async function onClick(e){
  const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,d=t.dataset;
  const ae=document.activeElement;if(ae&&ae.dataset&&ae.dataset.i&&ae.dataset.i!=='q'&&t!==ae)ae.blur();
  if(t.tagName==='FORM'||t.tagName==='INPUT'&&t.type==='file')return;
  if(a==='menux'){if(e.target===t){S.menu=false;render()}return}
  if(a==='menu'){S.menu=true;render()}
  else if(a==='go')go({n:d.n,k:d.k});
  else if(a==='list')go({n:'list',k:d.k});
  else if(a==='grp')go({n:'grp',g:d.g});
  else if(a==='sub')go({n:'sub',g:d.g,s:d.s});
  else if(a==='new'){const p=mk('note','',[sec('Note',[{id:uid(),t:'text',x:''}])]);S.edit=true;go({n:'page',id:p.id});S.edit=true;render();const ta=document.querySelector('textarea');if(ta)ta.focus()}
  else if(a==='open'){const p=S.pages[d.id];if(!p)return;if(p.kind==='lab'&&p.lab)go({n:'list',k:'lab'});else{S.edit=false;S.dt='pre';go({n:'page',id:d.id})}}
  else if(a==='nv'){S.nv=d.v;render()}
  else if(a==='dt'){S.dt=d.v;render()}
  else if(a==='scope'){S.scope=d.v;render()}
  else if(a==='restore'){const p=S.pages[d.id];p.trashed=false;save(p,true);render()}
  else if(a==='trashp'){const p=S.pages[d.id]||P();if(confirm('Move this page to Trash? You can restore it later.')){p.trashed=true;if(!p.title.trim())p.title='Quick Note';save(p,true);S.edit=false;go(p.kind==='note'?{n:'list',k:'note'}:p.kind==='drug'?{n:'list',k:'drug'}:p.kind==='lab'?{n:'list',k:'lab'}:{n:'sub',g:p.grp,s:p.sub})}}
  else if(a==='edit'){const p=P();if(S.edit&&p){if(!p.title.trim()){p.title='Quick Note';save(p)}flushAll()}S.edit=!S.edit;render()}
  else if(a==='fedit'){S.fe=!S.fe;render()}
  else if(a==='ledit'){if(S.le)flushAll();S.le=!S.le;render()}
  else if(a==='status'){const p=P();edit(p,()=>{p.status=d.v})}
  else if(a==='futoggle'){const p=P();edit(p,()=>{p.fu=p.fu&&p.fu.on?{on:false,due:p.fu.due||'',done:false}:{on:true,due:(p.fu&&p.fu.due)||'',done:false}})}
  else if(a==='futog'){const p=S.pages[d.id];p.fu.done=!p.fu.done;save(p,true);render()}
  else if(a==='fdel'){const i=S.fo.findIndex(f=>f.id===d.f),f=S.fo[i];if(confirm('Delete this folder? Its notes are kept and move to "No folder".')){S.fo.splice(i,1);foSave();offer('Folder deleted.',()=>{S.fo.splice(Math.min(i,S.fo.length),0,f);foSave()})}}
  else if(a==='jump'){document.getElementById('s_'+d.s)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});[...t.parentNode.children].forEach(x=>x.classList.toggle('on',x===t))}
  else if(a==='suggest'){const p=P();edit(p,()=>SUGG.forEach(n=>p.sections.push(sec(n))))}
  else if(a==='smove'){const p=P();edit(p,()=>mv(p.sections,p.sections.findIndex(s=>s.id===d.s),+d.d))}
  else if(a==='shide'){const p=P(),s=sOf(p,d.s);edit(p,()=>{s.hidden=!s.hidden})}
  else if(a==='sdel'){const p=P();if(confirm('Delete this section? You can undo right after.')){const i=p.sections.findIndex(s=>s.id===d.s),s=p.sections[i];edit(p,()=>p.sections.splice(i,1));offer('Section deleted.',()=>{p.sections.splice(Math.min(i,p.sections.length),0,s);save(p,true)})}}
  else if(a==='badd'){const p=P(),s=sOf(p,d.s);edit(p,()=>s.blocks.push({id:uid(),t:'text',x:''}))}
  else if(a==='bmove'){const p=P(),s=sOf(p,d.s);edit(p,()=>mv(s.blocks,s.blocks.findIndex(b=>b.id===d.b),+d.d))}
  else if(a==='bdel'){const p=P(),s=sOf(p,d.s),i=s.blocks.findIndex(b=>b.id===d.b),b=s.blocks[i];edit(p,()=>s.blocks.splice(i,1));offer('Block deleted.',()=>{const s2=sOf(p,d.s);if(s2)s2.blocks.splice(Math.min(i,s2.blocks.length),0,b);save(p,true)})}
  else if(a==='iadd'){const p=P();S.fx=d.g;edit(p,()=>arr(p,d.g).push(''))}
  else if(a==='idel'){const p=P(),A=arr(p,d.g),i=+d.x,v=A[i];edit(p,()=>A.splice(i,1));offer('Item deleted.',()=>{A.splice(Math.min(i,A.length),0,v);save(p,true)})}
  else if(a==='lkdel'){const p=P(),A=dx(p).lk,i=+d.x,v=A[i];edit(p,()=>A.splice(i,1));offer('Link removed.',()=>{A.splice(Math.min(i,A.length),0,v);save(p,true)})}
  else if(a==='lunit'){S.lu[d.id]=+d.x;render()}
  else if(a==='ladd'){const p=S.pages[d.id];edit(p,()=>lb0(p).alts.push({u:'',f:''}))}
  else if(a==='ldel'){const p=S.pages[d.id];edit(p,()=>{lb0(p).alts.splice(+d.x,1);S.lu[p.id]=0})}
  else if(a==='labdel'){const p=S.pages[d.id];if(confirm('Delete this test? You can undo right after.')){p.trashed=true;save(p,true);render();offer('Test deleted.',()=>{p.trashed=false;save(p,true)})}}
  else if(a==='undo'){const u=S.undo;S.undo=null;u.fn();render()}
  else if(a==='lb'){const p=P(),s=sOf(p,d.s),list=s.blocks.filter(b=>b.t==='img');S.lb={list,i:Math.max(0,list.findIndex(b=>b.id===d.b))};render()}
  else if(a==='lbx'){S.lb=null;render()}
  else if(a==='lbn'){S.lb.i+=+d.d;render()}
  else if(a==='rtog'){const r=S.rems[d.id];r.done=!r.done;remSave(r);render()}
  else if(a==='rclear'){Object.values(S.rems).filter(r=>r.done&&!r.trashed).forEach(r=>{r.trashed=true;remSave(r)});render()}
  else if(a==='theme'){setCfg('t',d.v);applyTheme();render()}
  else if(a==='export'){exportAll()}
  else if(a==='signup'){const f=t.closest('form');doAuth('up',f.t.value,f.p.value)}
  else if(a==='signout'){flushAll();try{Object.keys(localStorage).filter(k=>k.startsWith('mv.cache.')).forEach(k=>localStorage.removeItem(k))}catch(e){}await sb.auth.signOut();location.reload()}
}
async function exportAll(){try{const data={app:'MedVault',version:2,exported:new Date().toISOString(),pages:Object.values(S.pages).map(p=>({id:p.id,...body(p,p.updated)})),reminders:Object.values(S.rems).map(r=>({id:r.id,k:'rem',title:r.title,done:!!r.done,trashed:!!r.trashed,created:r.created})),config:{folders:S.fo}};
  await dl.save({filename:'medvault-export-'+new Date().toISOString().slice(0,10)+'.json',data:JSON.stringify(data,null,1)});setCfg('lx',String(Date.now()));say('Export ready.')}catch(e){say('Export was not saved: '+(e&&e.message||e))}}
async function importFile(f){try{const j=JSON.parse(await f.text());let n=0,s=0;const all=[...(j.pages||[]),...(j.reminders||[]),...(j.config?[{id:'cfg_main',k:'cfg',...j.config}]:[])];
  for(const x of all){if(!x.id||!/^(pg|rm|cfg)_/.test(x.id)&&x.k!=='rem'){s++;continue}const ref=col.doc(x.id);if((await ref.get()).exists){s++;continue}const {id,...rest}=x;await ref.set(rest);n++}say('Imported '+n+' items; skipped '+s+' that already exist.')}catch(e){say('Import failed: '+(e&&e.message||e))}}
async function onChange(e){const t=e.target,d=t.dataset;
  if(d.a==='import'&&t.files[0]){const f=t.files[0];t.value='';importFile(f)}
  else if(d.a==='img'){const p=P(),files=[...t.files];t.value='';S.saving='Uploading…';render();
    for(const f of files){if(!f.type.startsWith('image/')||f.size>20*1048576){say('Skipped '+f.name+': only images up to 20 MB.');continue}
      try{const r=await assets.upload(f);const s=sOf(p,d.s);if(!s)throw new Error('The section no longer exists.');s.blocks.push({id:uid(),t:'img',a:r.id,n:f.name});save(p,true)}catch(er){say('Image not uploaded: '+(er&&er.message||er))}}
    S.saving='';render()}
  else if(d.c){const p=P();if(!p)return;const v=t.value;
    if(d.c==='tgrp')edit(p,()=>{p.grp=v;p.sub=gOf(v).subs[0][0]});
    else if(d.c==='tsub')edit(p,()=>{p.sub=v});
    else if(d.c==='nf')edit(p,()=>{p.folder=v});
    else if(d.c==='nt')edit(p,()=>{p.topic=v});
    else if(d.c==='nfd')edit(p,()=>{p.fu.due=v});
    else if(d.c==='lksel'&&v){const q=S.pages[v];edit(p,()=>dx(p).lk.push({t:q?q.title:'',to:v}))}}}
function onInput(e){const t=e.target,d=t.dataset;if(!d.i)return;
  if(d.i==='q'){S.q=t.value;const c=document.getElementById('q');const pos=c.selectionStart;render();const n=document.getElementById('q');n.focus();n.setSelectionRange(pos,pos);return}
  if(d.i==='fname'){const f=S.fo.find(x=>x.id===d.f);if(f){f.n=t.value;clearTimeout(timers.fo);timers.fo=setTimeout(foSave,800)}return}
  const p=d.id?S.pages[d.id]:P();if(!p)return;const v=t.value;
  if(d.i==='title')p.title=v;
  else if(d.i==='sname'){const s=sOf(p,d.s);if(v.trim())s.title=v}
  else if(d.i==='sref')sOf(p,d.s).ref=v;
  else if(d.i==='btext'){sOf(p,d.s).blocks.find(b=>b.id===d.b).x=v;t.style.height='auto';t.style.height=t.scrollHeight+'px'}
  else if(d.i==='gen')dx(p).gen=v;
  else if(d.i==='cls')dx(p).cls=v;
  else if(d.i==='pi')arr(p,d.g)[+d.x]=v;
  else if(d.i==='lcat')lb0(p).cat=v;
  else if(d.i==='lu')lb0(p).u=v;
  else if(d.i==='llo')lb0(p).lo=v;
  else if(d.i==='lhi')lb0(p).hi=v;
  else if(d.i==='lnote')lb0(p).note=v;
  else if(d.i==='lau')lb0(p).alts[+d.x].u=v;
  else if(d.i==='laf')lb0(p).alts[+d.x].f=v;
  save(p)}
function onSubmit(e){const f=e.target,a=f.dataset.a;if(!a)return;e.preventDefault();if(a==='login'){doAuth('in',f.t.value,f.p.value);return}const v=(f.t.value||'').trim();if(!v)return;f.t.value='';const c=f.c?f.c.value.trim():'';if(f.c)f.c.value='';
  if(a==='radd'){const r={id:'rm_'+uid(),title:v,done:false,trashed:false,created:Date.now()};S.rems[r.id]=r;remSave(r);render()}
  else if(a==='padd'){const k=f.dataset.k;mk(k,v,[],k==='topic'?{grp:f.dataset.g,sub:f.dataset.s,status:'current'}:{dx:{gen:'',cls:c,pre:{q:[],se:[],inv:[],mon:[]},lk:[],brands:[]}});render()}
  else if(a==='ladd2'){mk('lab',v,[],{lab:{cat:c,u:'',lo:'',hi:'',alts:[],note:''}});render()}
  else if(a==='fadd'){S.fo.push({id:uid(),n:v});foSave();render()}
  else if(a==='sadd'){const p=P();edit(p,()=>p.sections.push(sec(v)))}}
$a.addEventListener('mousedown',e=>{if(typing()&&e.target.closest('button'))e.preventDefault()});
$a.addEventListener('click',onClick);$a.addEventListener('change',onChange);$a.addEventListener('input',onInput);$a.addEventListener('submit',onSubmit);
$a.addEventListener('focusout',()=>{flushAll();setTimeout(()=>{if(dirtyRender&&!typing())render()},300)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(S.lb){S.lb=null;render()}else if(S.menu){S.menu=false;render()}}});

/* ---------- Supabase (storage, auth, files) ---------- */
/* Project URL, publishable key and bucket name live in config.js (not in this file). */
const BUCKET=CF.bucket||'medvault';
let sb=null,me=null;const urls={},pend=new Set(),BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
function U(id){if(urls[id])return esc(urls[id]);if(!pend.has(id)){pend.add(id);sb.storage.from(BUCKET).createSignedUrl(me.id+'/'+id,86400).then(r=>{if(r.data&&r.data.signedUrl){urls[id]=r.data.signedUrl;clearTimeout(timers.u);timers.u=setTimeout(render,80)}pend.delete(id)},()=>pend.delete(id))}return BLANK}
dl={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return{status:'saved'}}};
function makeCol(uid){
  let rows={};const ls=[],emit=()=>ls.forEach(f=>f());
  async function load(){try{const r=await sb.from('docs').select('id,data');if(r.error)throw r.error;rows={};(r.data||[]).forEach(x=>rows[x.id]=x.data);S.stale=false;try{localStorage.setItem('mv.cache.'+uid,JSON.stringify(rows))}catch(e){}}catch(e){let c=null;try{c=JSON.parse(localStorage.getItem('mv.cache.'+uid))}catch(x){}if(!c)throw e;rows=c;S.stale=true}}
  return{
    doc:id=>({id,
      get:async()=>{const r=await sb.from('docs').select('data').eq('id',id).maybeSingle();if(r.error)throw r.error;return{exists:!!r.data,data:()=>r.data&&r.data.data}},
      set:async d=>{const r=await sb.from('docs').upsert({user_id:uid,id,data:d,updated_at:new Date().toISOString()},{onConflict:'user_id,id'});if(r.error)throw r.error;rows[id]=JSON.parse(JSON.stringify(d));setTimeout(emit,0)}}),
    onSnapshot:(next,onErr)=>{
      const f=()=>next({docs:Object.keys(rows).map(k=>({id:k,data:()=>JSON.parse(JSON.stringify(rows[k]))})),metadata:{fromCache:!!S.stale}});ls.push(f);
      const refetch=()=>load().then(emit,e=>onErr&&onErr(e));
      load().then(emit,e=>onErr&&onErr(e));
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refetch()});window.addEventListener('focus',refetch);window.addEventListener('online',()=>{refetch();flushAll()});
      try{sb.channel('docs-'+uid).on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'user_id=eq.'+uid},p=>{if(p.eventType==='DELETE'){if(p.old)delete rows[p.old.id]}else if(p.new){rows[p.new.id]=p.new.data}emit()}).subscribe()}catch(e){}
      return()=>{}}}}
async function doAuth(mode,email,pw){
  email=(email||'').trim();if(!email||(pw||'').length<6){S.aerr='Enter your email and a password of at least 6 characters.';render();return}
  S.aerr='Please wait…';render();
  try{
    const r=mode==='in'?await sb.auth.signInWithPassword({email,password:pw}):await sb.auth.signUp({email,password:pw});
    if(r.error){S.aerr=r.error.message;render();return}
    if(!r.data||!r.data.session){S.aerr='Account created. Check your email to confirm it, then sign in.';render();return}
    S.aerr='';await startData(r.data.session.user)
  }catch(e){S.aerr=(e&&e.message)||'Could not sign in.';render()}}
async function startData(user){
  me=user;S.email=user.email||'';S.auth=false;S.err='';
  assets={upload:async f=>{const id=uid();const r=await sb.storage.from(BUCKET).upload(user.id+'/'+id,f,{contentType:f.type,upsert:false});if(r.error)throw r.error;return{id}}};
  col=makeCol(user.id);const t=setTimeout(()=>{S.stale=true;render()},10000);
  col.onSnapshot(s=>{clearTimeout(t);if(!s.metadata.fromCache)S.stale=false;const pg={},rm={};
    s.docs.forEach(x=>{const v=x.data();if(!v)return;
      if(v.k==='page'){const cur=S.pages[x.id];if(cur){if(!dirty.has(x.id))Object.assign(cur,fix(clone(v)),{id:x.id,base:v.updated});pg[x.id]=cur}else pg[x.id]=fix({...clone(v),id:x.id,base:v.updated})}
      else if(v.k==='rem')rm[x.id]={...clone(v),id:x.id};
      else if(v.k==='cfg'&&x.id==='cfg_main'&&!timers.fo)S.fo=clone(v.folders||[])});
    Object.keys(S.pages).forEach(k=>{if(!pg[k]&&dirty.has(k))pg[k]=S.pages[k]});S.pages=pg;S.rems=rm;S.loaded=true;S.err='';render()},
    e=>{S.err=(e&&e.message)||'Could not read your data.';render()})}
(async function(){
  render();
  if(!DEMO&&!window.supabase){S.err='The Supabase library did not load. Check your internet connection, then reload.';render();return}
  if(!DEMO&&(!CF.url||!CF.key||/PASTE/.test(CF.url+CF.key))){S.err='Open config.js and paste your Supabase Project URL and publishable key.';render();return}
  sb=DEMO?makeDemoClient():window.supabase.createClient(CF.url,CF.key,{auth:{persistSession:true,autoRefreshToken:true}});
  if(!DEMO&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  try{const r=await sb.auth.getSession();if(r.data&&r.data.session)await startData(r.data.session.user);else{S.auth=true;render()}}
  catch(e){S.err=(e&&e.message)||'Could not reach Supabase.';render()}
})();
