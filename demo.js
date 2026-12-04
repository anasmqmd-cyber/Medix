/* In-memory demo backend: same calls the app makes to Supabase, nothing is saved or sent anywhere.
   Open index.html?demo to use it. All content is placeholder text, not medical content. */
window.makeDemoClient=function(){
const LAT=+new URLSearchParams(location.search).get('lat')||0,now=Date.now(),day=864e5,files={},ret=d=>({data:d,error:null}),cp=o=>JSON.parse(JSON.stringify(o));
const sec=(id,title,texts,ref)=>({id,title,hidden:false,ref:ref||'',blocks:texts.map((x,i)=>({id:id+i,t:'text',x}))});
const P=(o)=>({k:'page',trashed:false,archived:false,created:now,updated:now,sections:[],grp:'',sub:'',status:'',dx:null,lab:null,folder:'',topic:'',fu:null,...o});
const dx=(cls,gen,pre,lk,brands)=>({gen:gen||'',cls,pre:{q:[],se:[],inv:[],mon:[],...pre},lk:lk||[],brands:brands||[]});
const D={
 pg_d1:P({kind:'topic',title:'Heart Failure',grp:'im',sub:'cardio',status:'current',sections:[
  sec('a','Definition',['Sample text. Your definition appears here as continuous, readable writing.','A second paragraph continues the same page, so text never looks like separate cards.'],'[Reference name], [Organization], [Year]'),
  sec('b','Pathophysiology',['Sample text linking to drug pages: [[ACE inhibitors]], [[Beta-blockers]].']),
  sec('c','Clinical features',['Sample text.'])]}),
 pg_d2:P({kind:'topic',title:'[Investigation]',grp:'inv',sub:'lab',status:'current',sections:[sec('d','Overview',['Sample text explaining an investigation.'])]}),
 pg_d3:P({kind:'drug',title:'[Drug name]',dx:dx('Anticoagulants','Generic',{q:['Sample question one','Sample question two'],se:['Sample item one','Sample item two'],inv:['Sample item one'],mon:['Sample item one','Sample item two']},[{t:'[Investigation]',to:'pg_d2'}],['Brand A'])}),
 pg_d4:P({kind:'drug',title:'ACE inhibitors',dx:dx('Cardiovascular drugs','',{q:['Sample question one']})}),
 pg_d5:P({kind:'drug',title:'Beta-blockers',dx:dx('Cardiovascular drugs','',{q:['Sample question one']})}),
 pg_d6:P({kind:'lab',title:'Sample test',lab:{cat:'Sample category',u:'unit A',ranges:[{l:'Normal',lo:'10',hi:'20'},{l:'Abnormal, category 1',lo:'20',hi:'30'},{l:'Abnormal, category 2',lo:'30',hi:''}],alts:[{u:'unit B',f:'0.5'}],note:'Placeholder values. Replace with your own.',src:'Source: [Name] · Population: [Adults] · Lab: [Context]'}}),
 pg_n1:P({kind:'note',title:'Quick Note',updated:now,sections:[sec('n1','Note',['Sample preview of the first line.'])]}),
 pg_n2:P({kind:'note',title:'Handover checklist',updated:now-day,folder:'f1',fu:{on:true,due:new Date(now+2*day).toISOString().slice(0,10),done:false},sections:[sec('n2','Note',['Sample preview of the first line.'])]}),
 pg_n3:P({kind:'note',title:'Questions to ask on rounds',updated:now-3*day,folder:'f1',topic:'pg_d1',sections:[sec('n3','Note',['Sample preview of the first line.'])]}),
 pg_n4:P({kind:'note',title:'Quick Note',updated:now-6*day,sections:[sec('n4','Note',['Sample preview of the first line.'])]}),
 pg_n5:P({kind:'note',title:'[Note title]',updated:now-9*day,sections:[sec('n5','Note',['Sample preview of the first line.'])]}),
 cfg_main:{k:'cfg',folders:[{id:'f1',n:'Ward Pearls'}]}};
Object.values(D).forEach(v=>{if(v.k==='page'&&v.kind==='note')v.created=v.updated});
function qb(){const st={op:'select',eq:null,single:false,row:null},b={};
 b.select=()=>b;b.eq=(c,v)=>{st.eq=v;return b};b.maybeSingle=()=>{st.single=true;return b};b.upsert=(r,o)=>{st.op='up';st.row=r;st.o=o||{};return b};
 function run(){try{
  if(st.op==='up'){(Array.isArray(st.row)?st.row:[st.row]).forEach(r=>{if(st.o.ignoreDuplicates&&r.id in D)return;D[r.id]=cp(r.data)});return{error:null}}
  if(st.single)return ret(st.eq in D?{data:cp(D[st.eq])}:null);
  return ret(Object.keys(D).map(k=>({id:k,data:cp(D[k])})))}catch(e){return{data:null,error:{message:String(e)}}}}
 b.then=(a,z)=>new Promise(r=>setTimeout(r,LAT)).then(run).then(a,z);return b}
const user={id:'demo',email:'demo@example.com'};
return{auth:{getSession:async()=>ret({session:{user}}),onAuthStateChange:()=>({data:{subscription:{}}}),signOut:async()=>{location.href=location.pathname},signInWithPassword:async()=>ret({user,session:{user}}),signUp:async()=>ret({user,session:{user}})},
 from:qb,channel:()=>({on(){return this},subscribe(){return this}}),
 storage:{from:()=>({upload:async(p,f)=>{files[p]=URL.createObjectURL(f);return{error:null}},createSignedUrl:async p=>ret({signedUrl:files[p]||''})})}}};
