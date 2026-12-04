const $a=document.getElementById('app');
const DEMO=!!(window.DEMO_ONLY||new URLSearchParams(location.search).has('demo')),CF=window.CFG||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const clone=o=>JSON.parse(JSON.stringify(o));
const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0300-\u036f]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const IC={home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',pill:'<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>',notes:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>',flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 5l7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',bell:'<path d="M6 17h12l-1.5-2V11a4.5 4.5 0 0 0-9 0v4zM10 20h4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',sync:'<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'};
const ic=(n,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
/* structure only: folder names, no medical content */
const GROUPS=[
 {id:'im',n:'Internal Medicine',subs:[['cardio','Cardiology'],['pulm','Pulmonology'],['gi','Gastroenterology'],['hep','Hepatology'],['neph','Nephrology'],['endo','Endocrinology and Diabetes'],['heme','Hematology'],['onc','Oncology'],['id','Infectious Diseases'],['rheum','Rheumatology'],['neuro','Neurology'],['derm','Dermatology'],['ger','Geriatrics'],['icu','Critical Care']]},
 {id:'surg',n:'Surgery',subs:[['gs','General Surgery'],['ortho','Orthopedics'],['uro','Urology'],['nsg','Neurosurgery'],['vasc','Vascular Surgery'],['cts','Cardiothoracic Surgery'],['ent','ENT'],['oph','Ophthalmology'],['plas','Plastic Surgery']]},
 {id:'obg',n:'Obstetrics and Gynecology',subs:[['ob','Obstetrics'],['gyn','Gynecology']]},
 {id:'peds',n:'Pediatrics',subs:[['neo','Neonatology'],['gd','Growth and Development'],['nfa','Nutrition, Feeding and Allergy'],['imm','Immunisation'],['resp','Respiratory and Upper Airway'],['ent','ENT, Hearing and Eye'],['cv','Cardiology and Vasculitis'],['git','GIT, Liver and Paediatric Surgery'],['neph','Nephrology and Urology'],['neur','Neurology and Seizures'],['inf','Infectious Diseases and Rashes'],['haem','Haematology and Oncology'],['endo','Endocrine and Metabolic'],['gen','Genetics, Syndromes and Cystic Fibrosis'],['msk','Musculoskeletal and Orthopaedics'],['cp','Child Protection and Safeguarding'],['em','Emergency, Fluids, Resuscitation and Poisoning'],['psy','Psychiatry and Behaviour'],['ref','Reference'],['gp','General Pediatrics']]},
 {id:'inv',n:'Investigations',subs:[['lab','Laboratory'],['img','Imaging'],['card','Cardiac'],['endo2','Endoscopy and Procedures']]}];
const gOf=id=>GROUPS.find(g=>g.id===id);
const subN=(g,s)=>{const G=gOf(g),x=G&&G.subs.find(a=>a[0]===s);return x?x[1]:''};
const KINDS={topic:{n:'Topics'},drug:{n:'Drugs'},lab:{n:'Labs'},note:{n:'Notes'}};
const STAT=['current','needs review','outdated'];
const AREAS=[['q','Questions to ask'],['se','Side effects and contraindications'],['inv','Investigations'],['mon','Monitoring and follow-up']];
const SUGG=['Definition','Causes and Risk Factors','Pathophysiology','Classification','Clinical Features','History','Physical Examination','Differential Diagnosis','Investigations','Management','Complications','Follow-up','Prognosis','References'];
const S={hist:[],radd:false,nopt:false,wfail:'',retry:[],seeded:[],seedChecked:false,focusId:'',focusNote:'',nn:{t:'',b:''},lq:'',lc:'All',lo:undefined,auth:false,aerr:'',email:'',pages:{},rems:{},fo:[],r:{n:'home'},edit:false,fe:false,le:false,nv:'f',dt:'pre',lu:{},undo:null,toast:'',loaded:false,stale:false,err:'',lb:null,menu:false,q:'',scope:'all',saving:'',fx:''};
let col=null,assets=null,dl=null,dirtyRender=false;const dirty=new Set(),chain={},timers={};
const cfg=(k,d)=>{try{return localStorage.getItem('mv.'+k)||d}catch(e){return d}};
const setCfg=(k,v)=>{try{localStorage.setItem('mv.'+k,v)}catch(e){}};
function applyTheme(){const r=document.documentElement,t=cfg('theme','system');t==='system'?r.removeAttribute('data-theme'):r.setAttribute('data-theme',t);const d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches),m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#111314':'#F7F6F2'}
applyTheme();try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}
function upd(){const e=document.getElementById('sv');if(e)e.textContent=S.saving}
function say(m){S.toast=m;render();clearTimeout(timers.toast);timers.toast=setTimeout(()=>{S.toast='';render()},6000)}
function offer(label,fn){S.undo={label,fn};render();clearTimeout(timers.undo);timers.undo=setTimeout(()=>{S.undo=null;render()},10000)}

/* ---------- data ---------- */
const fix=p=>{if(p.kind==='disease')p.kind='topic';if(p.kind==='history')p.kind='note';if(p.kind==='topic'&&!p.grp){p.grp='im';p.sub=p.sub||''}return p};
const body=(p,u)=>({k:'page',kind:p.kind,title:p.title,trashed:!!p.trashed,archived:!!p.archived,created:p.created,updated:u,sections:p.sections,refs:p.refs||[],grp:p.grp||'',sub:p.sub||'',status:p.status||'',dx:p.dx||null,lab:p.lab||null,folder:p.folder||'',topic:p.topic||'',fu:p.fu||null});
function save(p,now){dirty.add(p.id);p._v=(p._v||0)+1;clearTimeout(p._t);S.saving='Unsaved changes';const run=()=>{chain[p.id]=(chain[p.id]||Promise.resolve()).then(()=>write(p))};upd();now?run():p._t=setTimeout(run,1200)}
async function write(p){
  if(!col)return;const v=p._v;S.saving='Saving…';
  try{
    const ref=col.doc(p.id),cur=await ref.get();
    if(cur.exists&&cur.data().updated!==p.base){
      const cp=clone(p);cp.id='pg_'+uid();cp.title=(p.title||'Untitled')+' (conflict copy)';
      await col.doc(cp.id).set(body(cp,Date.now()));dirty.delete(p.id);delete S.pages[p.id];
      S.saving='';say('This page changed on another device. Your version was saved as a separate copy; nothing was overwritten.');return}
    const u=Date.now();await ref.set(body(p,u));p.base=u;p.updated=u;S.wfail='';
    if(p._v===v){dirty.delete(p.id);S.saving='Saved'}else save(p)
  }catch(e){S.saving='Not saved';failW(e)}
  upd()}
function mk(kind,title,sections,extra){const id='pg_'+uid(),n=Date.now();const p={id,kind,title,trashed:false,created:n,updated:n,base:null,sections:sections||[],...(extra||{})};S.pages[id]=p;save(p,true);return p}
function sec(title,blocks){return{id:uid(),title,hidden:false,ref:'',blocks:blocks||[]}}
function failW(e,again){S.wfail=(e&&e.message)||String(e);if(again)S.retry.push(again);render()}
async function remSave(r){try{await col.doc(r.id).set({k:'rem',title:r.title,done:!!r.done,trashed:!!r.trashed,created:r.created});S.wfail=''}catch(e){failW(e,()=>remSave(r))}}
async function foSave(){try{await col.doc('cfg_main').set({k:'cfg',folders:S.fo,seeded:S.seeded});S.wfail=''}catch(e){failW(e,foSave)}}
function flushAll(){Object.values(S.pages).forEach(p=>{if(dirty.has(p.id)){clearTimeout(p._t);chain[p.id]=(chain[p.id]||Promise.resolve()).then(()=>write(p))}})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushAll()});
const dx=p=>{const x=p.dx=p.dx||{};x.gen=x.gen||'';x.cls=x.cls||'';x.pre=x.pre||{};['q','se','inv','mon'].forEach(k=>x.pre[k]=x.pre[k]||[]);x.lk=x.lk||[];x.brands=x.brands||[];return x};
const lb0=p=>{const l=p.lab=p.lab||{};l.cat=l.cat||'';l.u=l.u||'';l.alts=l.alts||[];l.note=l.note||'';l.src=l.src||'';if(!l.ranges){l.ranges=[{l:'Normal',lo:l.lo==null?'':l.lo,hi:l.hi==null?'':l.hi}];delete l.lo;delete l.hi}return l};
const arr=(p,g)=>g==='brands'?dx(p).brands:g==='refs'?(p.refs=p.refs||[]):dx(p).pre[g];
const txt=p=>{let t=p.title+' '+p.sections.map(s=>s.title+' '+(s.ref||'')+' '+s.blocks.map(b=>b.x||(b.rows?b.rows.map(r=>r.join(' ')).join(' '):'')).join(' ')).join(' ');
  t+=' '+(p.refs||[]).join(' ');if(p.dx)t+=' '+[p.dx.gen,p.dx.cls,...p.dx.brands||[],...Object.values(p.dx.pre||{}).flat()].join(' ');
  if(p.lab)t+=' '+[p.lab.cat,p.lab.u,p.lab.note,p.lab.src,...(p.lab.ranges||[]).map(r=>r.l)].join(' ');return t};
const live=()=>Object.values(S.pages).filter(p=>!p.trashed);

/* ---------- helpers ---------- */
function fmtD(t){const d=new Date(t),n=new Date(),sd=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()),diff=Math.round((sd(n)-sd(d))/864e5);
  if(diff===0)return'Today';if(diff===1)return'Yesterday';if(diff>1&&diff<7)return d.toLocaleDateString('en',{weekday:'short'});return d.toLocaleDateString('en',{day:'numeric',month:'short'})}
function fmtDue(s){if(!s)return'No date';const d=new Date(s+'T00:00:00'),n=new Date(),diff=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-d)/864e5);
  if(diff===0)return'Due today';if(diff===-1)return'Due tomorrow';const l=d.toLocaleDateString('en',{day:'numeric',month:'short'});return diff>0?'Overdue · '+l:'Due '+l}
const findT=t=>{const k=norm(t);return live().find(p=>p.kind!=='lab'&&norm(esc(p.title))===k)};
const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[\[(.+?)\]\]/g,(m,t)=>{const p=findT(t);return p?`<button class="lk" data-a="open" data-id="${p.id}">${t}</button>`:t});
const preview=p=>{for(const s of p.sections)for(const b of s.blocks)if(b.t==='text'&&(b.x||'').trim())return b.x.trim().split('\n')[0].replace(/\[\[(.+?)\]\]/g,'$1').replace(/\*\*/g,'');return''};
const fmtN=(v,f)=>{const n=parseFloat(v);return isNaN(n)?String(v||''):String(parseFloat((n*f).toPrecision(4)))};
const alts=l=>l.alts.filter(a=>a.u&&parseFloat(a.f)>0);
const rangeTxt=(r,f)=>{const lo=fmtN(r.lo,f),hi=fmtN(r.hi,f);return lo&&hi?lo+' – '+hi:hi?'< '+hi:lo?'> '+lo:'—'};

/* ---------- views (markup and classes follow the original Medix web design) ---------- */
const NAVS={home:{n:'home'},topics:{n:'topics'},drugs:{n:'list',k:'drug'},notes:{n:'list',k:'note'},labs:{n:'list',k:'lab'},rem:{n:'rem'},search:{n:'search'},trash:{n:'trash'},settings:{n:'settings'}};
const reviewLabel=s=>({current:'Current','needs review':'Needs review',outdated:'Outdated'}[s]||s);
const cnt=(n,w)=>n+' '+w+(n===1?'':'s');
const menuBtn=`<button class="hb l mb" data-a="menu" aria-label="Menu">${ic('menu')}</button>`;
const srchBtn=`<button class="hb r" data-a="nav" data-key="search" aria-label="Search">${ic('search',22)}</button>`;
const NOR='<span></span>';
const routeTitle=r=>{if(!r)return'';const p=r.n==='page'?S.pages[r.id]:null;return({home:'Home',topics:'Topics',search:'Search',rem:'Reminders',trash:'Trash',settings:'Settings',newnote:'New note'}[r.n])||(r.n==='grp'?(gOf(r.g)||{}).n:r.n==='sub'?(subN(r.g,r.s)||(gOf(r.g)||{}).n):r.n==='list'?{drug:'Drugs',note:'Notes',lab:'Labs'}[r.k]:r.n==='dclass'?(r.c||'Drugs'):r.n==='nlist'?'Notes':p?(p.title||'Quick Note'):'')||'Back'};
const bk=(attrs,l)=>{const pr=S.hist.length?S.hist[S.hist.length-1].r:null;return`<button class="bk" ${attrs}>${ic('back',22)}<span>${esc(pr?routeTitle(pr):l)}</span></button>`};
const H=(back,right)=>`<div class="hd">${back||menuBtn}${right===undefined?srchBtn:right}</div>`;
const editBtn=(a,on)=>`<button class="hr" data-a="${a}">${on?'Done':'Edit'}</button>`;
const Title=(t,sub)=>`<div class="ttl"><h1 dir="auto">${esc(t)}</h1>${sub?`<div class="s" dir="auto">${esc(sub)}</div>`:''}</div>`;
const row=(attrs,title,sub,meta,chev)=>`<button class="row" ${attrs}><div class="rc"><div class="rt" dir="auto">${esc(title)}</div>${sub?`<div class="rs" dir="auto">${esc(sub)}</div>`:''}</div>${meta?`<div class="rmeta">${esc(meta)}</div>`:''}${chev===false?'':`<span class="rch">${ic('chev',18)}</span>`}</button>`;
const empty=(t,b)=>`<div class="empty"><div class="et">${esc(t)}</div><p>${esc(b)}</p></div>`;
const seg=(label,key,opts,val)=>`<div role="tablist" aria-label="${label}" class="sg">${opts.map(o=>`<button role="tab" aria-selected="${o[0]===val}" class="${o[0]===val?'on':''}" data-a="${key}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
const chipx=(label,on,attrs)=>`<button class="chip ${on?'on':''}" aria-pressed="${!!on}" ${attrs}>${esc(label)}</button>`;
const nrow=p=>row(`data-a="open" data-id="${p.id}"`,p.title||'Quick Note',preview(p)||'No text yet',fmtD(p.updated),false);
const where=p=>{if(p.kind==='topic')return(subN(p.grp,p.sub)||(gOf(p.grp)||{}).n||'Topic')+' · Topics';if(p.kind==='drug')return(dx(p).cls||'Unclassified')+' · Drugs';const f=S.fo.find(x=>x.id===p.folder);return f?f.n+' · Folders':'Unsorted · General Inbox'};
const prow=p=>row(`data-a="open" data-id="${p.id}"`,p.title||'Quick Note',KINDS[p.kind].n+(p.kind==='topic'&&subN(p.grp,p.sub)?' · '+subN(p.grp,p.sub):p.kind==='drug'&&dx(p).cls?' · '+dx(p).cls:''));
const remRow=r=>`<li class="li"><button class="ckc ${r.done?'on':''}" data-a="rtog" data-id="${r.id}" role="checkbox" aria-checked="${!!r.done}" aria-label="Complete ${esc(r.title)}">${r.done?ic('check',16):''}</button><span class="lt ${r.done?'dn':''}" dir="auto">${esc(r.title)}</span></li>`;
const addForm=(a,ph,extra,more,id)=>`<form data-a="${a}" ${extra||''} class="af"><label class="afl"><span class="sr-only">${ph}</span><input class="in" name="t" ${id?`id="${id}"`:''} placeholder="${ph}" dir="auto" autocomplete="off"></label>${more||''}<button class="b p" type="submit">Add</button></form>`;
const topicRows=()=>{const tp=live().filter(p=>p.kind==='topic');return GROUPS.map(g=>row(`data-a="grp" data-g="${g.id}"`,g.n,cnt(tp.filter(p=>p.grp===g.id).length,'topic'))).join('')};

function home(){
  const d=new Date(),h=d.getHours(),part=h<12?'morning':h<18?'afternoon':'evening',day=d.toLocaleDateString('en',{weekday:'long'}),nm=cfg('name','').trim();
  const rs=Object.values(S.rems).filter(r=>!r.trashed).sort((a,b)=>a.created-b.created).slice(0,8),rec=live().filter(p=>p.kind!=='lab').sort((a,b)=>b.updated-a.updated).slice(0,3);
  return H()+(DEMO?'<p class="note-box">Demo mode: sample data, nothing is saved.</p>':'')+
  `<section class="hero"><div class="hk">${day} ${part}</div><h1>Good ${part},${nm?'<br>'+esc(nm):''}</h1><p>Build knowledge. Preserve experience. Retrieve it instantly.</p></section>`+
  `<div class="hrow"><h2 class="h3">Today</h2><button class="lnk" data-a="tradd" aria-expanded="${S.radd}">${S.radd?'Close':'+ Reminder'}</button></div>`+
  (S.radd?addForm('radd','New reminder','','','remin'):'')+
  `<ul>${rs.map(remRow).join('')||(S.radd?'':'<li class="li m">No reminders yet.</li>')}</ul>`+
  `<h2 class="h3">Topics</h2><div style="margin-top:4px">${topicRows()}</div>`+
  (rec.length?`<h2 class="h3">Recent notes</h2>${rec.map(p=>row(`data-a="open" data-id="${p.id}"`,p.title||'Quick Note',where(p),fmtD(p.updated))).join('')}`:'')}
function topicsV(){return H()+Title('Topics')+`<div class="mt3">${topicRows()}</div>`}
function grpV(gid){const G=gOf(gid);if(!G)return home();const tp=live().filter(p=>p.kind==='topic'&&p.grp===gid),un=tp.filter(p=>!G.subs.some(s=>s[0]===p.sub));
  return H(bk('data-a="nav" data-key="topics"','Topics'))+Title(G.n)+`<div class="mt3">${G.subs.map(s=>row(`data-a="sub" data-g="${gid}" data-s="${s[0]}"`,s[1],cnt(tp.filter(p=>p.sub===s[0]).length,'topic'))).join('')}${un.length?row(`data-a="sub" data-g="${gid}" data-s=""`,'Unsorted',cnt(un.length,'topic')):''}</div>`}
function subV(gid,sid){const G=gOf(gid);if(!G)return home();const name=sid?subN(gid,sid):'Unsorted',tp=live().filter(p=>p.kind==='topic'&&p.grp===gid&&(sid?p.sub===sid:!G.subs.some(s=>s[0]===p.sub))).sort((a,b)=>a.title.localeCompare(b.title));
  return H(bk(`data-a="grp" data-g="${gid}"`,G.n))+Title(name)+(sid?addForm('padd','New topic name',`data-k="topic" data-g="${gid}" data-s="${sid}"`):'')+`<div class="mt3">${tp.map(p=>row(`data-a="open" data-id="${p.id}"`,p.title||'Untitled',p.status?'Review status: '+reviewLabel(p.status):'')).join('')||empty('No topics yet','Add your first topic above.')}</div>`}
function drugsV(){
  const ds=live().filter(p=>p.kind==='drug'),cl=p=>(dx(p).cls||'').trim(),names=[...new Set(ds.map(cl))].sort((a,b)=>!a?1:!b?-1:a.localeCompare(b));
  return H()+Title('Drugs')+addForm('padd','New drug name','data-k="drug"',`<label class="afl"><span class="sr-only">Class</span><input class="in" name="c" list="cls" placeholder="Class" dir="auto"></label>`)+`<datalist id="cls">${names.filter(Boolean).map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`+
  `<div class="mt3">${names.map(c=>row(`data-a="dclass" data-cl="${esc(c)}"`,c||'Unclassified',cnt(ds.filter(p=>cl(p)===c).length,'drug'))).join('')||empty('No drugs yet','Add your first drug above.')}</div>`}
function dclassV(c){const ds=live().filter(p=>p.kind==='drug'&&(dx(p).cls||'').trim()===c).sort((a,b)=>a.title.localeCompare(b.title));
  return H(bk('data-a="nav" data-key="drugs"','Drugs'))+Title(c||'Unclassified')+`<div class="mt3">${ds.map(p=>row(`data-a="open" data-id="${p.id}"`,p.title||'Untitled',dx(p).gen)).join('')||empty('No drugs here','This class has no drugs.')}</div>`}
function notesV(){
  const ns=live().filter(p=>p.kind==='note').sort((a,b)=>b.updated-a.updated),E=S.fe&&S.nv==='f';let b='';
  const unf=ns.filter(n=>!S.fo.some(f=>f.id===n.folder));
  if(S.nv==='f'){
    if(E)b=addForm('fadd','New folder name')+S.fo.map(f=>`<div class="row"><div class="rc"><input class="in" data-i="fname" data-f="${f.id}" value="${esc(f.n)}" aria-label="Folder name" dir="auto"></div><button class="rb warn" data-a="fdel" data-f="${f.id}">Delete</button></div>`).join('')+'<p class="m13" style="margin-top:12px">Notes in a deleted folder move to General Inbox.</p>';
    else b=S.fo.map(f=>row(`data-a="nlist" data-by="f" data-key="${f.id}"`,f.n,cnt(ns.filter(n=>n.folder===f.id).length,'note'))).join('')+row('data-a="nlist" data-by="f" data-key=""','General Inbox',cnt(unf.length,'note'))}
  else if(S.nv==='t'){
    const ids=[...new Set(ns.map(n=>n.topic).filter(t=>S.pages[t]&&!S.pages[t].trashed))].sort((a,c)=>S.pages[a].title.localeCompare(S.pages[c].title)),nl=ns.filter(n=>!ids.includes(n.topic));
    b=ids.map(t=>row(`data-a="nlist" data-by="t" data-key="${t}"`,S.pages[t].title,cnt(ns.filter(n=>n.topic===t).length,'note'))).join('')+(nl.length?row('data-a="nlist" data-by="t" data-key=""','Not linked to a topic',cnt(nl.length,'note')):'')||empty('No notes yet','Tap + to write your first note.')}
  else{
    const f=ns.filter(n=>n.fu&&n.fu.on).sort((a,c)=>(+!!a.fu.done-+!!c.fu.done)||((a.fu.due||'9999')<(c.fu.due||'9999')?-1:1));
    b=f.map(n=>`<div class="row"><button class="ckw ckc-w" role="checkbox" aria-checked="${!!n.fu.done}" aria-label="Mark done" data-a="futog" data-id="${n.id}"><span class="ckc ${n.fu.done?'on':''}">${n.fu.done?ic('check',16):''}</span></button><button class="gr" data-a="open" data-id="${n.id}" style="${n.fu.done?'opacity:.55':''}"><div class="rt" dir="auto">${esc(n.title||'Quick Note')}</div><div class="rs">${n.fu.done?'Done':esc(fmtDue(n.fu.due))}</div></button></div>`).join('')||empty('Nothing to follow up','Mark a note for follow up while editing it.')}
  return H(null,S.nv==='f'?editBtn('fedit',S.fe):undefined)+Title('Notes')+seg('Browse notes by','nv',[['f','Folders'],['t','Topics'],['u','Follow up']],S.nv)+b}
function nlistV(by,key){
  const ns=live().filter(p=>p.kind==='note').sort((a,b)=>b.updated-a.updated);let items,t;
  if(by==='f'){const f=S.fo.find(x=>x.id===key);t=f?f.n:'General Inbox';items=f?ns.filter(n=>n.folder===key):ns.filter(n=>!S.fo.some(x=>x.id===n.folder))}
  else{const q=S.pages[key];t=q&&!q.trashed?q.title:'Not linked to a topic';items=q&&!q.trashed?ns.filter(n=>n.topic===key):ns.filter(n=>!S.pages[n.topic]||S.pages[n.topic].trashed)}
  return H(bk('data-a="nav" data-key="notes"','Notes'),NOR)+Title(t)+`<div class="mt3">${items.map(nrow).join('')||empty('No notes yet','Tap + to write a note.')}</div>`}
function labsV(){
  const E=S.le,all=live().filter(p=>p.kind==='lab').sort((a,b)=>a.title.localeCompare(b.title)),c0=p=>((p.lab&&p.lab.cat)||'').trim(),cats=[...new Set(all.map(c0).filter(Boolean))].sort(),q=norm(S.lq.trim());
  const list=all.filter(p=>(S.lc==='All'||c0(p)===S.lc)&&(!q||norm(p.title).includes(q)));
  const open=S.lo===undefined&&list[0]?list[0].id:S.lo;
  const view=p=>{if(!p.lab)return row(`data-a="open" data-id="${p.id}"`,p.title,'');const l=lb0(p),o=open===p.id,al=alts(l),i=Math.min(S.lu[p.id]||0,al.length);
    let inner='';if(o){const u=i?al[i-1].u:l.u,f=i?parseFloat(al[i-1].f):1;
      inner=`<div style="padding-top:4px">${al.length?`<div class="units">${[l.u||'Unit',...al.map(a=>a.u)].map((x,k)=>chipx(x,k===i,`data-a="lunit" data-id="${p.id}" data-x="${k}"`)).join('')}</div>`:''}${l.ranges.map(r=>`<div class="rg"><span class="l" dir="auto">${esc(r.l)}</span><span class="v">${esc(rangeTxt(r,f))}</span><span class="u">${esc(u)}</span></div>`).join('')}${l.note?`<p class="m" style="margin-top:12px" dir="auto">${esc(l.note)}</p>`:''}${l.src?`<div class="src2" dir="auto">${esc(l.src)}</div>`:''}</div>`}
    return`<section class="lbs"><button class="lbh" data-a="lopen" data-id="${p.id}" aria-expanded="${o}"><span class="nm ${o?'o':''}" dir="auto">${esc(p.title)}</span><span class="ct2">${esc(c0(p))}</span></button>${inner}</section>`};
  const ed=p=>{if(!p.lab)return row(`data-a="open" data-id="${p.id}"`,p.title,'');const l=lb0(p),I=(k,v,ph,x)=>`<input class="in" data-i="${k}" data-id="${p.id}" ${x!=null?`data-x="${x}"`:''} value="${esc(v)}" placeholder="${ph}" dir="auto" aria-label="${ph}">`;
    return`<div class="ec"><span class="lab">Test name</span>${I('title',p.title,'Test name')}<span class="lab">Category</span>${I('lcat',l.cat,'Category')}<span class="lab">Unit</span>${I('lu',l.u,'Unit')}
    <span class="lab">Ranges (low and high, either can be empty)</span>${l.ranges.map((r,x)=>`<div class="flex" style="margin-bottom:8px"><div class="f1">${I('rl',r.l,'Label',x)}</div><div style="width:76px">${I('rlo',r.lo,'Low',x)}</div><div style="width:76px">${I('rhi',r.hi,'High',x)}</div><button class="sm" data-a="rdel" data-id="${p.id}" data-x="${x}" aria-label="Remove range">${ic('x',18)}</button></div>`).join('')}<button class="b s" data-a="radd" data-id="${p.id}">Add range</button>
    <span class="lab">Other units (number to multiply the values by)</span>${l.alts.map((a,x)=>`<div class="flex" style="margin-bottom:8px"><div class="f1">${I('lau',a.u,'Unit',x)}</div><div class="f1">${I('laf',a.f,'× factor',x)}</div><button class="sm" data-a="ldel" data-id="${p.id}" data-x="${x}" aria-label="Remove unit">${ic('x',18)}</button></div>`).join('')}<button class="b s" data-a="ladd" data-id="${p.id}">Add unit</button>
    <span class="lab">Source</span>${I('lsrc',l.src,'Source: name, population, lab')}<span class="lab">Note</span><textarea data-i="lnote" data-id="${p.id}" placeholder="Optional note" dir="auto" aria-label="Note">${esc(l.note)}</textarea><div style="margin-top:10px"><button class="b w" data-a="labdel" data-id="${p.id}">Delete test</button></div></div>`};
  return H(null,editBtn('ledit',E))+Title('Labs','Reference values')+(E?addForm('ladd2','New test name','',`<label class="afl"><span class="sr-only">Category</span><input class="in" name="c" placeholder="Category" dir="auto"></label>`):'')+
  `<label style="display:block;margin-top:12px"><span class="sr-only">Search investigations</span><input class="in" id="lq" data-i="lq" value="${esc(S.lq)}" placeholder="Search investigations" type="search" dir="auto"></label>`+
  `<div class="chips">${['All',...cats].map(c=>chipx(c,S.lc===c,`data-a="lcat" data-v="${esc(c)}"`)).join('')}</div><div style="margin-top:16px">${list.map(E?ed:view).join('')||empty(all.length?'No matches':'No tests yet',all.length?'Nothing matches this search.':'Tap Edit to add a test.')}</div>`}
function authV(){return`<main class="screen"><h1>Medix</h1><p class="m">Sign in to your personal medical library.</p><form data-a="login" style="margin-top:24px"><label class="fld">Email<input class="in" name="t" type="email" autocomplete="email" required dir="ltr"></label><label class="fld">Password<input class="in" name="p" type="password" autocomplete="current-password" required minlength="6" dir="ltr"></label><button class="big" type="submit">Sign in</button><button class="big g" type="button" data-a="signup">Create account</button></form><p class="m13" id="aerr" role="status" style="margin-top:12px;min-height:20px;font-size:14px">${esc(S.aerr)}</p></main>`}
function search(){
  const q=norm(S.q.trim()),res=q?live().filter(p=>(S.scope==='all'||p.kind===S.scope)&&norm(txt(p)).includes(q)):[];
  return H(null,NOR)+Title('Search')+`<label style="display:block;margin-top:12px"><span class="sr-only">Search Medix</span><input class="in" id="q" data-i="q" value="${esc(S.q)}" placeholder="Search topics, drugs, notes, labs" type="search" dir="auto"></label><div class="chips">${[['all','All'],['topic','Topics'],['drug','Drugs'],['note','Notes'],['lab','Labs']].map(k=>chipx(k[1],S.scope===k[0],`data-a="scope" data-v="${k[0]}"`)).join('')}</div><div class="mt3">${res.map(prow).join('')}${q&&!res.length?empty('No results','Nothing matches this search.'):''}</div>`}
function trashV(){const t=Object.values(S.pages).filter(p=>p.trashed).sort((a,b)=>b.updated-a.updated);
  return H(bk('data-a="nav" data-key="home"','Home'),NOR)+Title('Trash')+`<div class="mt3">${t.map(p=>`<div class="row"><div class="rc"><span class="m" dir="auto">${esc(p.title||'Quick Note')}</span><div class="m13">${KINDS[p.kind].n}</div></div><button class="rb" data-a="restore" data-id="${p.id}">Restore</button></div>`).join('')||empty('Trash is empty','Pages you move to Trash appear here and can be restored.')}</div>`}
function rem(){const rs=Object.values(S.rems).filter(r=>!r.trashed).sort((a,b)=>a.created-b.created);
  return H(null,NOR)+Title('Reminders')+addForm('radd','New reminder','','','remin')+`<ul style="margin-top:8px">${rs.map(remRow).join('')}</ul>${rs.length?'':empty('No reminders yet','Add a reminder above.')}${rs.some(r=>r.done)?'<p style="margin-top:16px"><button class="b" data-a="rclear">Remove completed</button></p>':''}<p class="m13" style="margin-top:16px">Notifications are not available yet. This is a checklist.</p>`}
function settings(){const t=cfg('theme','system');
  return H(bk('data-a="nav" data-key="home"','Home'),NOR)+Title('Settings')+
  `<h2 class="h4" style="margin-top:24px">Appearance</h2><div class="flex fw" style="gap:0">${['system','light','dark'].map(x=>chipx(x[0].toUpperCase()+x.slice(1),t===x,`data-a="theme" data-v="${x}"`)).join('')}</div>`+
  `<h2 class="h4">Your name</h2><label><span class="sr-only">Your name</span><input class="in" data-i="myname" value="${esc(cfg('name',''))}" placeholder="Shown on Home, for example Dr. Name" dir="auto"></label>`+
  `<h2 class="h4">Account</h2><p class="m">${esc(S.email)}</p><button class="b" style="margin-top:12px" data-a="signout">Sign out</button>`+
  `<h2 class="h4">Pediatrics notes</h2><p class="m" style="margin-bottom:12px">The Pediatrics exam notes (90 topics in 19 sections) are added to your library automatically the first time you sign in. If you delete some, this adds back only the missing ones.</p><button class="b s" data-a="seedpeds">Restore Pediatrics notes</button>`+
  `<h2 class="h4">Your data</h2><p class="m" style="margin-bottom:12px">Pages, folders and reminders are stored in your own Supabase project, private to your account. Images are stored in its private Storage bucket. Export regularly and keep the file in Files or iCloud as a second copy.</p><button class="b p" data-a="export" ${dl?'':'disabled'}>Export everything (JSON)</button> <label class="b s" style="margin-left:6px">Import JSON<input type="file" accept="application/json,.json" data-a="import" hidden></label><p class="m13" style="margin-top:10px">The export contains text, structure and image links. The image files themselves are not inside it yet. Import only adds items that do not already exist.</p>`+
  `<h2 class="h4">About</h2><p class="m">Medix is a personal knowledge tool. Notes and reference values are not clinically approved and may be out of date. It is not a substitute for clinical judgment or official guidelines. Do not store patient names, ID numbers or contact details.</p><button class="lnk" style="margin-top:24px;font-size:16px" data-a="nav" data-key="home">Back to Home</button>`}
function newNoteV(){
  return`<div class="hd"><button class="bk" data-a="nnclose">${ic('back',22)}Close</button><button class="hr" style="font-weight:500" data-a="nnsave">Save</button></div><label style="display:block"><span class="sr-only">Title</span><input class="in nn-t" data-i="nnt" data-dir="1" value="${esc(S.nn.t)}" placeholder="Quick Note" dir="auto"></label><label style="display:block"><span class="sr-only">Note text</span><textarea class="nn-b" data-i="nnb" data-dir="1" placeholder="Start writing" dir="auto">${esc(S.nn.b)}</textarea></label><p class="m13" role="status" style="margin-top:8px;min-height:20px">Saves to General Inbox. Do not include patient names or identifying details.</p>`}

/* ----- page reading ----- */
const tableHtml=rows=>`<div class="tw"><table class="tb"><thead><tr>${rows[0].map(c=>`<th dir="auto">${rich(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td dir="auto">${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const readBlock=b=>b.t==='table'?tableHtml(b.rows):(b.x||'').split('\n').map(l=>{const t=l.trim();if(!t)return'<div class="sp"></div>';const m=/^[-•]\s+(.*)$/.exec(t);return m?`<p class="bul" dir="auto">${rich(m[1])}</p>`:`<p dir="auto">${rich(t)}</p>`}).join('');
const refsList=p=>(p.refs||[]).filter(x=>x.trim());
const refsHtml=p=>{const r=refsList(p);return r.length?`<section class="sec" id="s_refs"><h2 class="h2">References</h2>${r.map(x=>`<div class="src" dir="auto">${esc(x)}</div>`).join('')}</section>`:''};
function readSecs(p,tabs,noHead){
  const vs=p.sections.filter(s=>!s.hidden&&(s.ref||s.blocks.some(b=>b.t==='img'||b.t==='table'||(b.x||'').trim()))),rf=tabs?refsList(p):[];
  const tl=[...vs.map(s=>[s.id,s.title]),...(rf.length?[['refs','References']]:[])];
  return(tabs&&tl.length>1?`<nav class="tabsx" aria-label="Sections">${tl.map((x,i)=>`<button class="${i===0?'on':''}" data-a="jump" data-s="${x[0]}">${esc(x[1])}</button>`).join('')}</nav>`:'')+
  vs.map(s=>{const runs=[];let cur=null;s.blocks.forEach(b=>{const im=b.t==='img';if(!im&&b.t!=='table'&&!(b.x||'').trim())return;if(!cur||cur.im!==im){cur={im,items:[]};runs.push(cur)}cur.items.push(b)});
    const hide=vs.length===1&&(noHead||s.title==='Overview');
    return`<section class="sec" id="s_${s.id}">${hide?'':`<h2 class="h2" dir="auto">${esc(s.title)}</h2>`}${runs.map(r=>r.im?`<div class="gal">${r.items.map((b,i)=>`<button data-a="lb" data-s="${s.id}" data-b="${b.id}" aria-label="Open image ${i+1} of ${r.items.length}"><img src="${U(b.a)}" alt="${esc(b.n||'Image')}" loading="lazy"></button>`).join('')}</div>`:r.items.map(readBlock).join('')).join('')}${s.ref?`<div class="src" dir="auto"><b>Referenced</b> · ${esc(s.ref)}</div>`:''}</section>`}).join('')+(tabs?refsHtml(p):'')}
const chip=c=>{const t=S.pages[c.to];return t&&!t.trashed?`<button class="cl" data-a="open" data-id="${t.id}">${esc(t.title)} ›</button>`:`<span class="cl">${esc(c.t)}</span>`};
function drugRead(p){const x=dx(p);let h='';
  const sg=seg('Drug sections','dt',[['pre','Before prescribing'],['br','Brands'],['nt','Notes']],S.dt);
  if(S.dt==='pre')h=AREAS.map((a,i)=>{const it=x.pre[a[0]].filter(t=>t.trim()),lk=a[0]==='inv'?x.lk:[];if(!it.length&&!lk.length)return'';
    return`<section class="ds"><div class="dh"><span class="dn2">${i+1}</span><h2>${a[1]}</h2></div>${it.length?`<ul class="bl">${it.map(t=>`<li dir="auto"><span>${rich(t)}</span></li>`).join('')}</ul>`:''}${lk.length?`<div>${lk.map(chip).join('')}</div>`:''}</section>`}).join('');
  else if(S.dt==='br')h=x.brands.filter(t=>t.trim()).map(t=>`<div class="row"><div class="rc"><div class="rt" dir="auto">${esc(t)}</div></div></div>`).join('');
  else{const s=readSecs(p,false,true);h=s?`<div style="margin-top:12px">${s}</div>`:''}
  return sg+(h||(refsList(p).length?'':empty('Nothing here yet','Tap Edit to add content.')))+refsHtml(p)}
const noteProps=p=>{const f=S.fo.find(x=>x.id===p.folder),t=S.pages[p.topic],ch=[];
  if(f)ch.push(`<span class="cx">${esc(f.n)}</span>`);if(t&&!t.trashed)ch.push(`<button class="cl" style="margin:0 8px 8px 0" data-a="open" data-id="${t.id}">${esc(t.title)} ›</button>`);
  if(p.fu&&p.fu.on)ch.push(`<span class="cx" style="background:var(--accent-soft);color:var(--accent)">Follow up · ${p.fu.done?'done':esc(fmtDue(p.fu.due))}</span>`);return ch.length?`<div style="margin-top:12px">${ch.join('')}</div>`:''};
function backFor(p){
  if(p.kind==='topic'){const G=gOf(p.grp);return G&&G.subs.some(s=>s[0]===p.sub)?bk(`data-a="sub" data-g="${p.grp}" data-s="${p.sub}"`,subN(p.grp,p.sub)):bk(`data-a="sub" data-g="${p.grp||'im'}" data-s=""`,G?G.n:'Topics')}
  if(p.kind==='drug')return bk(`data-a="dclass" data-cl="${esc(dx(p).cls||'')}"`,dx(p).cls||'Drugs');
  if(p.kind==='lab')return bk('data-a="nav" data-key="labs"','Labs');
  return bk('data-a="nav" data-key="notes"','Notes')}

/* ----- page editing ----- */
const sel=(c,opts,val,x)=>`<select class="in" data-c="${c}" ${x||''} aria-label="${c}">${opts.map(o=>`<option value="${esc(o[0])}" ${o[0]===val?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
const itemsEd=(p,g,ph,lbl)=>arr(p,g).map((t,i)=>`<div class="flex" style="margin-top:8px"><input class="in" data-i="pi" data-g="${g}" data-x="${i}" value="${esc(t)}" placeholder="${ph}" dir="auto" aria-label="Item"><button class="sm" data-a="idel" data-g="${g}" data-x="${i}" aria-label="Delete item">${ic('x',18)}</button></div>`).join('')+`<button class="b s" style="margin-top:10px" data-a="iadd" data-g="${g}">${lbl||'Add item'}</button>`;
const refsEd=p=>`<div class="ec"><div class="dh"><h2 style="font-size:17px;font-weight:600">References</h2></div><p class="m13" style="margin-top:4px">Where this page comes from: name, organization, year.</p>${itemsEd(p,'refs','Reference name, organization, year','Add reference')}</div>`;
function drugEdit(p){const x=dx(p);let h='';
  const sg=seg('Drug sections','dt',[['pre','Before prescribing'],['br','Brands'],['nt','Notes']],S.dt);
  if(S.dt==='pre')h=AREAS.map((a,i)=>`<div class="ec"><div class="dh"><span class="dn2">${i+1}</span><h2 style="font-size:17px;font-weight:600">${a[1]}</h2></div>${itemsEd(p,a[0],'Write an item')}${a[0]==='inv'?`<span class="lab">Linked investigations</span><div>${x.lk.map((c,j)=>`<span class="cx" style="padding-right:4px">${esc(S.pages[c.to]?S.pages[c.to].title:c.t)}<button class="sm" style="background:none;min-width:36px;min-height:36px;padding:0" data-a="lkdel" data-x="${j}" aria-label="Remove link">${ic('x',16)}</button></span>`).join('')}</div>${sel('lksel',[['','Link an investigation…'],...live().filter(q=>q.kind==='lab'||(q.kind==='topic'&&q.grp==='inv')).map(q=>[q.id,q.title])],'')}`:''}</div>`).join('');
  else if(S.dt==='br')h=`<div class="ec"><div class="dh"><h2 style="font-size:17px;font-weight:600">Brands</h2></div>${itemsEd(p,'brands','Brand name')}</div>`;
  else h=secEdit(p);
  return`<div class="ec"><span class="lab">Drug name</span><input class="in" data-i="title" value="${esc(p.title)}" dir="auto" aria-label="Title"><span class="lab">Generic</span><input class="in" data-i="gen" value="${esc(x.gen)}" dir="auto" aria-label="Generic name"><span class="lab">Class</span><input class="in" data-i="cls" value="${esc(x.cls)}" dir="auto" aria-label="Class"><div style="margin-top:10px"><button class="b w" data-a="trashp" data-id="${p.id}">Move to Trash</button></div><div role="status" class="m13" id="sv" style="margin-top:6px">${esc(S.saving)}</div></div>`+sg+h+refsEd(p)}
function secEdit(p){
  return`<p class="note-box">Link to another page by typing its title in double brackets, like [[Page title]].</p>`+p.sections.map((s,si)=>`<div class="ec" style="${s.hidden?'opacity:.7':''}"><div class="flex"><input class="in" data-i="sname" data-s="${s.id}" value="${esc(s.title)}" aria-label="Section name" dir="auto" style="font-weight:600"><button class="sm" data-a="smove" data-s="${s.id}" data-d="-1" ${si?'':'disabled'} aria-label="Move section up">${ic('up',18)}</button><button class="sm" data-a="smove" data-s="${s.id}" data-d="1" ${si<p.sections.length-1?'':'disabled'} aria-label="Move section down">${ic('down',18)}</button></div>
  <div class="flex" style="margin-top:8px"><button class="sm" data-a="shide" data-s="${s.id}">${s.hidden?'Show':'Hide'}</button><button class="sm warn" data-a="sdel" data-s="${s.id}">Delete section</button></div>
  ${s.blocks.map((b,bi)=>`<div class="eb">${b.t==='img'?`<div class="flex" style="align-items:center"><img src="${U(b.a)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px"><span class="m13" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.n||'Image')}</span></div>`:b.t==='table'?`<div class="m13">Table: ${b.rows.length-1} rows, ${b.rows[0].length} columns (not editable here, you can move or delete it)</div>`:`<textarea data-i="btext" data-dir="1" data-s="${s.id}" data-b="${b.id}" placeholder="Write here" dir="auto" aria-label="Text">${esc(b.x)}</textarea>`}
  <div class="flex" style="margin-top:8px"><button class="sm" data-a="bmove" data-s="${s.id}" data-b="${b.id}" data-d="-1" ${bi?'':'disabled'} aria-label="Move block up">${ic('up',18)}</button><button class="sm" data-a="bmove" data-s="${s.id}" data-b="${b.id}" data-d="1" ${bi<s.blocks.length-1?'':'disabled'} aria-label="Move block down">${ic('down',18)}</button><button class="sm warn" data-a="bdel" data-s="${s.id}" data-b="${b.id}">Delete</button></div></div>`).join('')}
  <div class="flex fw" style="margin-top:12px"><button class="b p" data-a="badd" data-s="${s.id}">Add text</button><label class="b s" style="${assets?'':'opacity:.45'}">Add image<input type="file" accept="image/*" multiple hidden data-a="img" data-s="${s.id}" ${assets?'':'disabled'}></label></div>
  <span class="lab">Reference (optional)</span><input class="in" data-i="sref" data-s="${s.id}" value="${esc(s.ref||'')}" placeholder="Reference name, organization, year" dir="auto" aria-label="Reference"></div>`).join('')+
  (!p.sections.length&&p.kind==='topic'?`<div class="ec"><b style="font-weight:500">Start with suggested sections?</b><p class="m" style="margin:4px 0 10px">Adds empty headings you can rename, hide, reorder or delete. No text is written for you.</p><button class="b p" data-a="suggest">Add suggested sections</button></div>`:'')+
  `<form data-a="sadd" class="af" style="margin-top:16px"><label class="afl"><span class="sr-only">New section name</span><input class="in" name="t" placeholder="New section name" dir="auto"></label><button class="b p" type="submit">Add</button></form>`}
function topEdit(p){
  const G=gOf(p.grp)||GROUPS[0];let extra='';
  if(p.kind==='topic')extra=`<span class="lab">Review status</span><div>${STAT.map(s=>chipx(reviewLabel(s),p.status===s,`data-a="status" data-v="${s}"`)).join('')}</div><span class="lab">Field</span>${sel('tgrp',GROUPS.map(g=>[g.id,g.n]),G.id)}<span class="lab">Section</span>${sel('tsub',[['','Unsorted'],...G.subs],p.sub||'')}`;
  else if(p.kind==='note'){const fu=p.fu&&p.fu.on;extra=`<span class="lab">Folder</span>${sel('nf',[['','General Inbox'],...S.fo.map(f=>[f.id,f.n])],p.folder||'')}<span class="lab">Topic</span>${sel('nt',[['','Not linked'],...live().filter(q=>q.kind==='topic').sort((a,b)=>a.title.localeCompare(b.title)).map(q=>[q.id,q.title])],p.topic||'')}<div class="flex fw" style="margin-top:12px;align-items:center">${chipx('Follow up',fu,'data-a="futoggle"')}${fu?`<input class="in" type="date" data-c="nfd" value="${esc(p.fu.due||'')}" aria-label="Follow up date" style="width:auto">`:''}</div>`}
  return`<div class="ec"><input class="in" data-i="title" value="${esc(p.title)}" placeholder="Title" aria-label="Title" dir="auto" style="height:54px;font-family:var(--se);font-size:24px;font-weight:500">${extra}<div style="margin-top:12px"><button class="b w" data-a="trashp" data-id="${p.id}">Move to Trash</button></div><div role="status" class="m13" id="sv" style="margin-top:6px">${esc(S.saving)}</div></div>`}
function noteV(p){
  const top=H(backFor(p),p.trashed?NOR:`<button class="hr" data-a="nopt" aria-expanded="${S.nopt}">${S.nopt?'Done':'Options'}</button>`);
  if(p.trashed)return top+Title(p.title||'Quick Note')+`<p class="note-box warn">This note is in Trash. <button class="rb" data-a="restore" data-id="${p.id}">Restore</button></p>`;
  const fu=p.fu&&p.fu.on;
  const opts=S.nopt?`<div class="ec" style="margin-top:4px"><span class="lab">Folder</span>${sel('nf',[['','General Inbox'],...S.fo.map(f=>[f.id,f.n])],p.folder||'')}<span class="lab">Topic</span>${sel('nt',[['','Not linked'],...live().filter(q=>q.kind==='topic').sort((a,b)=>a.title.localeCompare(b.title)).map(q=>[q.id,q.title])],p.topic||'')}<div class="flex fw" style="margin-top:12px;align-items:center">${chipx('Follow up',fu,'data-a="futoggle"')}${fu?`<input class="in" type="date" data-c="nfd" value="${esc(p.fu.due||'')}" aria-label="Follow up date" style="width:auto">`:''}</div><div style="margin-top:12px"><button class="b w" data-a="trashp" data-id="${p.id}">Delete note</button></div></div>`:'';
  if(!p.sections.length)p.sections=[sec('Note',[{id:uid(),t:'text',x:''}])];
  let body='';p.sections.forEach(s=>{if(!s.blocks.length)s.blocks.push({id:uid(),t:'text',x:''});if(p.sections.length>1)body+=`<div class="lab">${esc(s.title)}</div>`;
    s.blocks.forEach(b=>{if(b.t==='text')body+=`<textarea class="nn-b auto" data-i="btext" data-dir="1" data-s="${s.id}" data-b="${b.id}" placeholder="Start writing" dir="auto" aria-label="Note text">${esc(b.x)}</textarea>`;else if(b.t==='img')body+=`<button data-a="lb" data-s="${s.id}" data-b="${b.id}" aria-label="Open image" style="display:block;margin:8px 0"><img src="${U(b.a)}" alt="${esc(b.n||'Image')}" style="max-height:220px;border-radius:12px"></button>`;else if(b.t==='table')body+=readBlock(b)})});
  const first=p.sections[0];
  return top+opts+`<label style="display:block"><span class="sr-only">Title</span><input class="in nn-t" data-i="title" data-dir="1" value="${esc(p.title)}" placeholder="Quick Note" dir="auto"></label>${noteProps(p)}${body}<div class="flex fw" style="margin-top:8px"><label class="b s" style="${assets?'':'opacity:.45'}">Add image<input type="file" accept="image/*" multiple hidden data-a="img" data-s="${first.id}" ${assets?'':'disabled'}></label></div><p class="m13" role="status" id="sv" style="margin-top:8px">${esc(S.saving)}</p>`}
function pageV(p){
  if(!p)return H(bk('data-a="nav" data-key="home"','Home'),NOR)+empty('Not found','This page does not exist.');
  if(p.kind==='note')return noteV(p);
  const E=S.edit&&!p.trashed,top=H(backFor(p),p.trashed?NOR:editBtn('edit',E));
  if(!E){
    const t=p.trashed?`<p class="note-box warn">This page is in Trash. <button class="rb" data-a="restore" data-id="${p.id}">Restore</button></p>`:'';
    const head=Title(p.title||'Quick Note',p.kind==='topic'&&p.status?'Review status: '+reviewLabel(p.status):p.kind==='drug'?dx(p).gen:'');
    if(p.kind==='drug')return top+t+head+drugRead(p);
    const b=readSecs(p,true,p.kind==='note');
    return top+t+head+(p.kind==='note'?noteProps(p):'')+b+(!b&&!p.trashed?empty('Nothing here yet','Tap Edit to add sections, text and images.'):'')}
  return top+(p.kind==='drug'?drugEdit(p):topEdit(p)+secEdit(p)+(p.kind==='topic'?refsEd(p):''))}

const typing=()=>{const e=document.activeElement;return!!(e&&/^(TEXTAREA|INPUT)$/.test(e.tagName)&&e.dataset.i&&e.dataset.i!=='q'&&e.dataset.i!=='lq')};
function navOn(){const r=S.r,p=r.n==='page'?S.pages[r.id]:null;
  if(r.n==='home')return'home';if(r.n==='topics'||r.n==='grp'||r.n==='sub')return'topics';
  if(r.n==='list')return{drug:'drugs',note:'notes',lab:'labs'}[r.k];if(r.n==='dclass')return'drugs';if(r.n==='nlist')return'notes';
  if(r.n==='rem'||r.n==='search'||r.n==='trash'||r.n==='settings')return r.n;if(r.n==='newnote')return'';
  if(p)return p.kind==='drug'?'drugs':p.kind==='note'?'notes':p.kind==='lab'?'labs':'topics';return''}
function render(){
  if(typing()){dirtyRender=true;return}
  dirtyRender=false;const r=S.r;let v='',shell=true;
  document.body.classList.toggle('auth',!!S.auth);
  if(S.auth){v=authV();shell=false}
  else if(S.err){v=`<main class="screen"><h1>Medix</h1><p class="m"><b>Cannot reach your data</b></p><p class="m">${esc(S.err)}</p></main>`;shell=false}
  else if(r.n==='home')v=home();else if(r.n==='topics')v=topicsV();else if(r.n==='grp')v=grpV(r.g);else if(r.n==='sub')v=subV(r.g,r.s);
  else if(r.n==='list')v=r.k==='drug'?drugsV():r.k==='lab'?labsV():notesV();
  else if(r.n==='dclass')v=dclassV(r.c);else if(r.n==='nlist')v=nlistV(r.by,r.key);else if(r.n==='newnote')v=newNoteV();
  else if(r.n==='page')v=pageV(S.pages[r.id]);else if(r.n==='search')v=search();else if(r.n==='rem')v=rem();else if(r.n==='trash')v=trashV();else v=settings();
  const on=navOn(),sync=DEMO?'Demo data':S.stale?'Showing saved copy':S.loaded?'Connected':'Connecting',
    tab=(k,i,l)=>`<button class="tab ${on===k?'on':''}" data-a="nav" data-key="${k}" aria-label="${l}">${ic(i)}<span>${l}</span></button>`,
    rl=(k,i,l)=>`<button class="rlk ${on===k?'on':''}" data-a="nav" data-key="${k}">${ic(i,22)}${l}</button>`,
    banner=!S.loaded&&!S.err?'<p class="m" style="margin-top:8px">Loading your library…'+(S.stale?' It is taking longer than usual. Check your connection; nothing has been lost.<br><button class="b s" style="margin-top:10px" onclick="__reset()">Reload app</button>':'')+'</p>':(S.stale?'<p class="m13" style="margin-top:8px">Showing your saved copy. Reconnecting…</p>':'');
  const more=`${rl('topics','heart','Topics')}${rl('rem','bell','Reminders')}${rl('search','search','Search')}${rl('trash','trash','Trash')}`,foot=`<div class="rbot">${rl('settings','settings','Settings')}<div class="sync">${ic('sync',18)}${sync}</div></div>`;
  $a.innerHTML=(shell?`<aside class="rail"><div class="brand">Medix</div><button class="newb" data-a="new">${ic('plus',20)} New note</button><nav aria-label="Main" class="rl">${rl('home','home','Home')}${rl('drugs','pill','Drugs')}${rl('notes','notes','Notes')}${rl('labs','flask','Labs')}</nav><div class="rdv"></div><nav aria-label="More" class="rl">${more}</nav>${foot}</aside><div class="shell"><main class="page${S.anim?' enter':''}">${S.wfail?`<div class="errb" role="alert"><b>Not saved.</b> ${esc(S.wfail)} <button data-a="retry">Retry</button></div>`:''}${banner}${v}</main></div>`+
  `<nav aria-label="Main" class="tabbar">${tab('home','home','Home')}${tab('drugs','pill','Drugs')}<button class="plus" data-a="new" aria-label="New note">${ic('plus',24)}</button>${tab('notes','notes','Notes')}${tab('labs','flask','Labs')}</nav>`+
  (S.menu?`<div class="sheet" role="dialog" aria-modal="true" aria-label="Menu"><button class="bd" data-a="menux" aria-label="Close menu"></button><div class="pn"><div class="brand">Medix</div><nav class="rl">${more}</nav>${foot}</div></div>`:''):v)+
  (S.toast?`<div class="tt" role="status"><span>${esc(S.toast)}</span></div>`:'')+(S.undo?`<div class="tt" role="status"><span>${esc(S.undo.label)}</span><button data-a="undo">Undo</button></div>`:'')+
  (S.lb?lbView():'');
  S.anim=false;if(S.fx){const l=$a.querySelectorAll('[data-i="pi"][data-g="'+S.fx+'"]'),e=l[l.length-1];S.fx='';if(e)e.focus()}
  $a.querySelectorAll('textarea.auto').forEach(t=>{t.style.height='auto';t.style.height=Math.max(t.scrollHeight,160)+'px'});
  $a.querySelectorAll('[data-dir]').forEach(setDir);
  if(S.focusId){const e=document.getElementById(S.focusId);S.focusId='';if(e)e.focus()}
  if(S.focusNote){const t=$a.querySelector('textarea.auto');S.focusNote='';if(t){t.focus();const n=t.value.length;try{t.setSelectionRange(n,n)}catch(e){}setDir(t)}}}
function lbView(){const l=S.lb,b=l.list[l.i];return`<div class="lbx" role="dialog" aria-modal="true" aria-label="Image viewer"><div class="hd" style="padding:calc(env(safe-area-inset-top) + 8px) 16px 0;color:#fff"><span>${l.i+1} / ${l.list.length}</span><button class="hb" data-a="lbx" aria-label="Close image">${ic('x')}</button></div><div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px"><img src="${U(b.a)}" alt="${esc(b.n||'Image')}"></div><div style="display:flex;justify-content:space-between;padding:0 24px calc(env(safe-area-inset-bottom) + 16px)"><button class="hb" data-a="lbn" data-d="-1" ${l.i?'':'disabled'} aria-label="Previous image">${ic('back')}</button><button class="hb" data-a="lbn" data-d="1" ${l.i<l.list.length-1?'':'disabled'} aria-label="Next image">${ic('chev')}</button></div></div>`}

/* ---------- actions ---------- */
const go=(r,o)=>{o=o||{};if(S._fb)o.reset=true;if(o.reset)S.hist=[];else if(!o.replace){S.hist.push({r:S.r,y:window.scrollY});if(S.hist.length>60)S.hist.shift();try{history.pushState({mv:1},'')}catch(e){}}S.r=r;S.menu=false;S.nopt=false;S.anim=true;if(r.n!=='page')S.edit=false;render();window.scrollTo(0,0)};
function backNow(){const h=S.hist.pop();if(!h)return false;flushAll();S.r=h.r;S.edit=false;S.menu=false;S.nopt=false;render();window.scrollTo(0,h.y||0);return true}
function goBack(){if(!S.hist.length)return false;const n=S.hist.length;try{history.back()}catch(e){}setTimeout(()=>{if(S.hist.length===n)backNow()},200);return true}
window.addEventListener('popstate',()=>{if(S.hist.length)backNow()});
const P=()=>S.pages[S.r.id];
const sOf=(p,id)=>p.sections.find(s=>s.id===id),mv=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]];return true};
const edit=(p,fn)=>{fn();save(p);render()};
async function onClick(e){
  const sbn=e.target.closest('button[type=submit]');if(sbn&&sbn.form&&sbn.form.dataset.a){e.preventDefault();doForm(sbn.form);return}
  const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,d=t.dataset;
  const ae=document.activeElement;if(ae&&ae.dataset&&ae.dataset.i&&ae.dataset.i!=='q'&&ae.dataset.i!=='lq'&&t!==ae)ae.blur();
  if(t.tagName==='FORM'||t.tagName==='INPUT'&&t.type==='file')return;
  if(t.classList.contains('bk')&&a!=='nnclose'&&goBack())return;
  S._fb=t.classList.contains('bk');try{await onClick2(t,a,d,e)}finally{S._fb=false}}
async function onClick2(t,a,d,e){
  if(a==='menux'){S.menu=false;render();return}
  if(a==='menu'){S.menu=true;render()}
  else if(a==='go')go({n:d.n,k:d.k});
  else if(a==='nav')go(NAVS[d.key],{reset:true});
  else if(a==='tradd'){S.radd=!S.radd;if(S.radd)S.focusId='remin';render()}
  else if(a==='nopt'){S.nopt=!S.nopt;render()}
  else if(a==='retry'){const f=S.retry.splice(0);S.wfail='';f.forEach(x=>x());flushAll();render()}
  else if(a==='seedpeds'){seedPeds().then(n=>say(n?'Added '+n+' missing topics.':'Nothing missing: all Pediatrics topics are already there.'),e=>failW(e))}
  else if(a==='dclass')go({n:'dclass',c:d.cl});
  else if(a==='nlist')go({n:'nlist',by:d.by,key:d.key});
  else if(a==='lopen'){S.lo=S.lo===d.id?'':d.id;render()}
  else if(a==='lcat'){S.lc=d.v;render()}
  else if(a==='radd'){const p=S.pages[d.id];edit(p,()=>lb0(p).ranges.push({l:'',lo:'',hi:''}))}
  else if(a==='rdel'){const p=S.pages[d.id];edit(p,()=>lb0(p).ranges.splice(+d.x,1))}
  else if(a==='nnclose'){if((S.nn.t||S.nn.b)&&!confirm('Discard this note?'))return;if(!goBack())go({n:'home'},{reset:true})}
  else if(a==='nnsave'){const p=mk('note',S.nn.t.trim()||'Quick Note',[sec('Note',[{id:uid(),t:'text',x:S.nn.b}])]);S.nn={t:'',b:''};S.nv='f';go({n:'list',k:'note'},{replace:true})}
  else if(a==='list')go({n:'list',k:d.k});
  else if(a==='grp')go({n:'grp',g:d.g});
  else if(a==='sub')go({n:'sub',g:d.g,s:d.s});
  else if(a==='new'){S.nn={t:'',b:''};go({n:'newnote'})}
  else if(a==='open'){const p=S.pages[d.id];if(!p)return;if(p.kind==='lab'&&p.lab){S.lo=p.id;S.lq='';S.lc='All';go({n:'list',k:'lab'})}else{S.edit=false;S.dt='pre';if(p.kind==='note')S.focusNote=p.id;go({n:'page',id:d.id})}}
  else if(a==='nv'){S.nv=d.v;render()}
  else if(a==='dt'){S.dt=d.v;render()}
  else if(a==='scope'){S.scope=d.v;render()}
  else if(a==='restore'){const p=S.pages[d.id];p.trashed=false;save(p,true);render()}
  else if(a==='trashp'){const p=S.pages[d.id]||P();if(confirm('Move this page to Trash? You can restore it later.')){p.trashed=true;if(!p.title.trim())p.title='Quick Note';save(p,true);S.edit=false;{const fb=p.kind==='note'?{n:'list',k:'note'}:p.kind==='drug'?{n:'list',k:'drug'}:p.kind==='lab'?{n:'list',k:'lab'}:{n:'sub',g:p.grp,s:p.sub};if(!goBack())go(fb,{reset:true})}}}
  else if(a==='edit'){const p=P();if(S.edit&&p){if(!p.title.trim()){p.title='Quick Note';save(p)}flushAll()}S.edit=!S.edit;render()}
  else if(a==='fedit'){S.fe=!S.fe;render()}
  else if(a==='ledit'){if(S.le)flushAll();S.le=!S.le;render()}
  else if(a==='status'){const p=P();edit(p,()=>{p.status=d.v})}
  else if(a==='futoggle'){const p=P();edit(p,()=>{p.fu=p.fu&&p.fu.on?{on:false,due:p.fu.due||'',done:false}:{on:true,due:(p.fu&&p.fu.due)||'',done:false}})}
  else if(a==='futog'){const p=S.pages[d.id];p.fu.done=!p.fu.done;save(p,true);render()}
  else if(a==='fdel'){const i=S.fo.findIndex(f=>f.id===d.f),f=S.fo[i];if(confirm('Delete this folder? Its notes are kept and move to General Inbox.')){S.fo.splice(i,1);foSave();offer('Folder deleted.',()=>{S.fo.splice(Math.min(i,S.fo.length),0,f);foSave()})}}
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
  else if(a==='theme'){setCfg('theme',d.v);applyTheme();render()}
  else if(a==='export'){exportAll()}
  else if(a==='signup'){const f=t.closest('form');doAuth('up',f.t.value,f.p.value)}
  else if(a==='signout'){flushAll();try{Object.keys(localStorage).filter(k=>k.startsWith('mv.cache.')).forEach(k=>localStorage.removeItem(k))}catch(e){}await sb.auth.signOut();location.reload()}
}
async function exportAll(){try{const data={app:'Medix',version:2,exported:new Date().toISOString(),pages:Object.values(S.pages).map(p=>({id:p.id,...body(p,p.updated)})),reminders:Object.values(S.rems).map(r=>({id:r.id,k:'rem',title:r.title,done:!!r.done,trashed:!!r.trashed,created:r.created})),config:{folders:S.fo,seeded:S.seeded}};
  await dl.save({filename:'medix-export-'+new Date().toISOString().slice(0,10)+'.json',data:JSON.stringify(data,null,1)});setCfg('lx',String(Date.now()));say('Export ready.')}catch(e){say('Export was not saved: '+(e&&e.message||e))}}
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
  if(d.i==='q'||d.i==='lq'){S[d.i]=t.value;const pos=t.selectionStart;render();const n=document.getElementById(d.i);n.focus();n.setSelectionRange(pos,pos);return}
  if(d.i==='nnt'){S.nn.t=t.value;return}
  if(d.i==='nnb'){S.nn.b=t.value;return}
  if(d.i==='myname'){setCfg('name',t.value);return}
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
  else if(d.i==='rl')lb0(p).ranges[+d.x].l=v;
  else if(d.i==='rlo')lb0(p).ranges[+d.x].lo=v;
  else if(d.i==='rhi')lb0(p).ranges[+d.x].hi=v;
  else if(d.i==='lsrc')lb0(p).src=v;
  else if(d.i==='lnote')lb0(p).note=v;
  else if(d.i==='lau')lb0(p).alts[+d.x].u=v;
  else if(d.i==='laf')lb0(p).alts[+d.x].f=v;
  save(p)}
function doForm(f){const a=f.dataset.a;if(!a)return;
  if(a==='login'){doAuth('in',f.t.value,f.p.value);return}
  const now=Date.now();if(f._ls&&now-f._ls<400)return;f._ls=now;
  const v=(f.t.value||'').trim();if(!v){try{f.t.focus()}catch(e){}return}
  const c=f.c?f.c.value.trim():'',fid=f.t.id||'';f.t.value='';if(f.c)f.c.value='';
  if(a==='radd'){const r={id:'rm_'+uid(),title:v,done:false,trashed:false,created:Date.now()};S.rems[r.id]=r;remSave(r);if(fid)S.focusId=fid;render()}
  else if(a==='padd'){const k=f.dataset.k,p=mk(k,v,[],k==='topic'?{grp:f.dataset.g,sub:f.dataset.s,status:'current'}:{dx:{gen:'',cls:c,pre:{q:[],se:[],inv:[],mon:[]},lk:[],brands:[]}});S.edit=true;S.dt='pre';go({n:'page',id:p.id})}
  else if(a==='ladd2'){mk('lab',v,[],{lab:{cat:c,u:'',ranges:[{l:'Normal',lo:'',hi:''}],alts:[],note:'',src:''}});say('Test added.');render()}
  else if(a==='fadd'){S.fo.push({id:uid(),n:v});foSave();render()}
  else if(a==='sadd'){const p=P();edit(p,()=>p.sections.push(sec(v)))}}
function onSubmit(e){const f=e.target;if(!f.dataset||!f.dataset.a)return;e.preventDefault();doForm(f)}
const RT=/[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/,LT=/[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/;
function strongDir(x){for(const ch of x){if(RT.test(ch))return'rtl';if(LT.test(ch))return'ltr'}return''}
function setDir(t){let v=t.value||'';if(t.tagName==='TEXTAREA'){const pos=t.selectionStart||0,ls=v.lastIndexOf('\n',pos-1)+1,le=v.indexOf('\n',pos);v=v.slice(ls,le<0?v.length:le)}const d=strongDir(v);if(d&&t.dir!==d)t.dir=d}
['input','keyup','click','focusin'].forEach(ev=>$a.addEventListener(ev,e=>{const t=e.target;if(t&&t.dataset&&t.dataset.dir)setDir(t)}));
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
    setMany:async list=>{for(let i=0;i<list.length;i+=25){const chunk=list.slice(i,i+25),iso=new Date().toISOString(),r=await sb.from('docs').upsert(chunk.map(x=>({user_id:uid,id:x.id,data:x.data,updated_at:iso})),{onConflict:'user_id,id',ignoreDuplicates:true});if(r.error)throw r.error;chunk.forEach(x=>{if(!(x.id in rows))rows[x.id]=JSON.parse(JSON.stringify(x.data))})}setTimeout(emit,0)},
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
async function seedPeds(){
  const T=window.PEDS_SEED;if(!T||!col)return 0;const now=Date.now(),rows=[];
  T.topics.forEach((t,i)=>{const id='pg_peds_'+t.id;if(S.pages[id])return;
    rows.push({id,data:{k:'page',kind:'topic',title:t.title,trashed:false,archived:false,created:now+i,updated:now+i,sections:t.sections.map((x,si)=>({id:'ps'+t.id+si,title:x.title,hidden:false,ref:'',blocks:x.blocks.map((b,bi)=>({id:'pb'+t.id+si+'_'+bi,...b}))})),refs:[],grp:'peds',sub:t.sub,status:'current',dx:null,lab:null,folder:'',topic:'',fu:null}})});
  if(rows.length)await col.setMany(rows);
  if(!S.seeded.includes('peds1')){S.seeded.push('peds1');await foSave()}
  return rows.length}
async function startData(user){
  me=user;S.email=user.email||'';S.auth=false;S.err='';
  assets={upload:async f=>{const id=uid();const r=await sb.storage.from(BUCKET).upload(user.id+'/'+id,f,{contentType:f.type,upsert:false});if(r.error)throw r.error;return{id}}};
  col=makeCol(user.id);const t=setTimeout(()=>{S.stale=true;render()},10000);
  col.onSnapshot(s=>{clearTimeout(t);if(!s.metadata.fromCache)S.stale=false;const pg={},rm={};
    s.docs.forEach(x=>{const v=x.data();if(!v)return;
      if(v.k==='page'){const cur=S.pages[x.id];if(cur){if(!dirty.has(x.id))Object.assign(cur,fix(clone(v)),{id:x.id,base:v.updated});pg[x.id]=cur}else pg[x.id]=fix({...clone(v),id:x.id,base:v.updated})}
      else if(v.k==='rem')rm[x.id]={...clone(v),id:x.id};
      else if(v.k==='cfg'&&x.id==='cfg_main'){if(!timers.fo)S.fo=clone(v.folders||[]);S.seeded=clone(v.seeded||[])}});
    Object.keys(S.pages).forEach(k=>{if(!pg[k]&&dirty.has(k))pg[k]=S.pages[k]});S.pages=pg;S.rems=rm;S.loaded=true;S.err='';render();
    if(!S.seedChecked){S.seedChecked=true;if(!S.seeded.includes('peds1'))seedPeds().then(n=>{if(n)say('Pediatrics notes added: '+n+' topics.')},e=>failW(e,()=>seedPeds()))}},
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
