/* app.js : Printing Service by Amin */
/* ====== SUPABASE SETTINGS (use the publishable key only) ====== */
const SUPABASE_URL="https://tyizuchuetwtzpagovch.supabase.co";
const SUPABASE_KEY="sb_publishable_OixxbyYeneoxxNFvtFjzCg_ZH32fK7S";
/* ============================================================== */
let sb;
try{sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY)}
catch(err){
 const LIBERR="The database library did not load. Make sure supabase.js is in the same folder as index.html, then refresh.";
 const dead=new Proxy(function(){},{get:(t,k)=>typeof k==="symbol"?undefined:(k==="then"?(res=>res({data:null,error:{message:LIBERR}})):dead),apply:()=>dead});
 sb=dead;setTimeout(()=>{throw new Error(LIBERR)},0)}
/* Customer-only client: it never carries an admin login. So upload, order and status check
   always run as a normal visitor, even when Admin is signed in on the same browser. */
let sbp;
try{sbp=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{accessToken:async()=>null})}
catch(err2){sbp=sb}
const P={bw:{1:.30,2:.60},col:{1:.60,2:1.20}};
const ST=["Diterima","Sedang print","Siap, boleh ambil","Selesai"];
const SIDE={1:"Single-sided",2:"Double-sided"};
const LBL={"Diterima":"Received","Sedang print":"Printing","Siap, boleh ambil":"Ready for pick-up","Selesai":"Completed"};
const L=s=>LBL[s]||s; /* nilai dalam database kekal asal; hanya paparan ditukar */
const CHECK='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.5-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4z"/></svg>';
const $=i=>document.getElementById(i);
const rm=n=>"RM"+Number(n).toFixed(2);
function el(t,a,...k){const e=document.createElement(t);for(const x in a||{}){if(x==="on")for(const y in a.on)e.addEventListener(y,a.on[y]);else if(x==="cls")e.className=a[x];else e[x]=a[x]}for(const c of k.flat())if(c!=null)e.append(c);return e}
const ico=s=>{const e=document.createElement("span");e.className="ico";e.innerHTML=s;return e}; /* hanya untuk SVG tetap */
const wa=p=>{p=String(p).replace(/\D/g,"");return p.startsWith("0")?"6"+p:p};
function msg(id,nodes,bad){const m=$(id);m.classList.remove("hide");m.replaceChildren(...[].concat(nodes).filter(n=>n!=null));m.style.color=bad?"var(--red)":"";m.scrollIntoView({behavior:"smooth",block:"nearest"})}
let files=[];

const VIEWS=["S","P","C","B","A"],TITLES={S:"Submit Files",P:"Price List",C:"Track Order",B:"Payment",A:"Admin"};
function tab(n){VIEWS.forEach(x=>{$("v"+x).classList.toggle("hide",x!==n);const b=$("t"+x);if(b)b.classList.toggle("on",x===n)});
$("wt").textContent=TITLES[n];$("tb").textContent=TITLES[n];if(n==="A")loadAdmin();window.scrollTo({top:0});$("pane").scrollTop=0}
$("tS").onclick=()=>{location.hash="";tab("S")};$("tP").onclick=()=>tab("P");$("tC").onclick=()=>tab("C");$("tB").onclick=()=>tab("B");
document.querySelectorAll(".adm").forEach(a=>a.onclick=()=>setTimeout(()=>tab("A"),0));
$("toP").onclick=e=>{e.preventDefault();tab("P")};
addEventListener("scroll",()=>$("tb").classList.toggle("show",scrollY>60),{passive:true});

/* ---------- STUDENT ---------- */
const nPg=f=>Math.min(2000,Math.max(0,Math.floor(+f.pages||0)));
const nCp=f=>Math.min(999,Math.max(1,Math.floor(+f.copies||1)));
const dbl=f=>f.sides===2&&nPg(f)>=2;   /* double-sided hanya sah kalau 2 muka surat atau lebih */
const sheets=f=>dbl(f)?Math.ceil(nPg(f)/2):nPg(f);
const saved=f=>dbl(f)?Math.floor(nPg(f)/2)*nCp(f):0;
const cost=f=>{const n=nPg(f),p=P[f.colour];const one=dbl(f)?Math.floor(n/2)*p[2]+(n%2)*p[1]:n*p[1];return Math.round(one*nCp(f)*100)/100};
const sideTxt=f=>f.sides===2?SIDE[2]+((f.pages>=3&&f.pages%2)?" (last page single-sided)":""):SIDE[1];
function syncSides(f){const u=f.ui;if(!u)return;const n=nPg(f);
 u.sd.children[1].disabled=n===1;
 [...u.sd.children].forEach((c,i)=>c.classList.toggle("on",(i===1)===dbl(f)));
 u.warn.classList.toggle("hide",n!==1);
 const odd=dbl(f)&&n%2===1;u.note.classList.toggle("hide",!odd);
 if(odd)u.note.textContent="Pages 1–"+(n-1)+" print double-sided. Page "+n+" prints single-sided at the single-sided price."}
const descF=f=>{const n=nPg(f),cp=nCp(f);if(!n)return"Enter the number of pages";let t;
 if(dbl(f)){const ds=Math.floor(n/2),sg=n%2;t=ds+" double-sided sheet"+(ds>1?"s":"")+(sg?" + 1 single-sided page":"")}
 else t=n+" page"+(n===1?"":"s")+", single-sided";
 return t+(cp>1?" × "+cp+" copies":"")};
const seg=(f,k,opts)=>{const d=el("div",{cls:"segc"});opts.forEach(([v,l])=>{const b=el("button",{type:"button",cls:String(f[k])===String(v)?"on":"",on:{click:()=>{f[k]=v;[...d.children].forEach(c=>c.classList.remove("on"));b.classList.add("on");upd()}}},l);d.append(b)});return d};
function renderFiles(){const box=$("fl");box.replaceChildren();
files.forEach((f,i)=>{
const pg=el("input",{type:"number",min:1,inputMode:"numeric",placeholder:"0",value:f.pages,on:{input:e=>{f.pages=e.target.value;upd()}}});
const cp=el("input",{type:"number",min:1,value:f.copies,on:{input:e=>{f.copies=e.target.value;upd()}}});
const step=d=>{const n=Math.min(999,Math.max(1,(Math.floor(+cp.value)||1)+d));cp.value=n;f.copies=n;upd()};
const sd=seg(f,"sides",[[1,SIDE[1]],[2,SIDE[2]]]);
const warn=el("div",{cls:"sidewarn hide"},"1 page cannot be printed double-sided. Single-sided only.");warn.setAttribute("aria-live","polite");
const note=el("div",{cls:"mut hide"});
sd.children[1].title="Double-sided needs 2 or more pages";
f.ui={sd,warn,note};
box.append(el("div",{cls:"file"},
 el("div",{cls:"fh"},el("div",{cls:"pdf"},"PDF"),el("div",{cls:"nm"},f.file.name,el("small",{},(f.file.size/1048576).toFixed(1)+" MB")),el("button",{type:"button",on:{click:()=>{files.splice(i,1);renderFiles()}}},"Remove")),
 el("div",{cls:"fr"},el("span",{},"Pages"),pg),
 el("div",{cls:"fr"},el("span",{},"Copies"),el("div",{cls:"stp"},el("button",{type:"button",on:{click:()=>step(-1)}},"−"),cp,el("button",{type:"button",on:{click:()=>step(1)}},"+"))),
 el("div",{cls:"fr st"},el("span",{},"Colour"),seg(f,"colour",[["bw","Black & white"],["col","Colour"]])),
 el("div",{cls:"fr st"},el("span",{},"Sides"),sd,warn,note),
 el("div",{cls:"fc",id:"c"+i})))});upd()}
function upd(){let t=0;files.forEach((f,i)=>{syncSides(f);t+=cost(f);const c=$("c"+i);if(c)c.replaceChildren(el("span",{},descF(f),(dbl(f)&&saved(f)>0)?el("span",{cls:"eco"}," · saves "+saved(f)+" sheet"+(saved(f)>1?"s":"")+" of paper"):null),el("b",{},rm(cost(f))))});
$("tt").textContent=rm(t);$("go").disabled=!files.length||files.some(f=>!nPg(f))}
/* Largest single file the server accepts (Supabase free plan limit = 50 MB). Bigger PDFs are shrunk in the browser by pro.js. */
const MAXB=50*1048576;
const addFiles=list=>{const bad=[];
[...list].forEach(f=>{if(!(/\.pdf$/i.test(f.name)||f.type==="application/pdf"))bad.push(f.name+" (not a PDF)");
else if(f.size>MAXB){if(window.proBig)window.proBig(f);else bad.push(f.name+" (over "+MAXB/1048576+" MB)")}
else if(files.length>=10)bad.push(f.name+" (max 10 files per order)");
else files.push({file:f,pages:"",copies:1,colour:"bw",sides:1})});
renderFiles();if(bad.length)msg("sm","Skipped: "+bad.join(", "),1)};
$("fi").onchange=e=>{addFiles(e.target.files);e.target.value=""};
const dz=$("dz");
["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("over")}));
["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("over")}));
dz.addEventListener("drop",e=>addFiles(e.dataTransfer.files));

$("go").onclick=async()=>{
const name=$("nm").value.trim(),ph=$("ph").value.trim();
if(!name||ph.replace(/\D/g,"").length<9){msg("sm","Please enter a valid name and WhatsApp number.",1);return}
$("go").disabled=true;msg("sm","Uploading files...");
try{
const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b%32]).join("");
const out=[];
for(let i=0;i<files.length;i++){const f=files[i],path=`${code}/${i+1}.pdf`;
const {error}=await sbp.storage.from("pdfs").upload(path,f.file,{contentType:"application/pdf"});if(error)throw error;
out.push({name:String(f.file.name).slice(0,150),path,pages:nPg(f),copies:nCp(f),colour:f.colour,sides:dbl(f)?2:1,cost:cost(f)})}
const total=Math.round(out.reduce((a,f)=>a+f.cost,0)*100)/100;
const {error}=await sbp.from("orders").insert({code,name,phone:ph,notes:$("nt").value.trim()||null,files:out,total});
if(error)throw error;
files=[];renderFiles();
const cb=el("button",{cls:"g",type:"button",on:{click:()=>{navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>cb.textContent="Copied")}}},"Copy");
const link=SITE()+"#track-"+code;
const cb2=el("button",{cls:"g",type:"button",on:{click:()=>{navigator.clipboard&&navigator.clipboard.writeText(link).then(()=>cb2.textContent="Link copied")}}},"Copy link");
msg("sm",[el("div",{cls:"okh"},ico(CHECK),el("b",{},"Submitted successfully")),el("div",{cls:"mut"},"Keep this code to track your order."),el("div",{cls:"codeline"},el("span",{cls:"code"},code),cb,cb2),el("div",{cls:"mut"},"Estimated: "+rm(total)),el("div",{cls:"warn"},el("span",{},"Please pay by QR, then show your receipt as proof.")),el("button",{type:"button",on:{click:()=>tab("B")}},"Pay now")]);
}catch(e){msg("sm","Submission failed: "+(e.message||e),1);$("go").disabled=false}};

$("ckb").onclick=async()=>{const c=$("ck").value.trim().toUpperCase();if(c.length!==6){msg("cr","Enter the 6-character code.",1);return}
const {data,error}=await sbp.rpc("get_status",{c});
if(error){msg("cr","Unable to check right now.",1);return}
if(!data){msg("cr","Code not found. Please check your code.",1);return}
const idx=ST.indexOf(data);
msg("cr",[el("div",{cls:"mut"},"Order "+c),el("div",{},el("span",{cls:"pill"+(idx===3?" ok":"")},L(data))),el("div",{cls:"prog"},ST.map((s,i)=>el("div",{cls:"pstep"+(i<=idx?" done":"")+(i===idx?" cur":"")},el("i"),el("span",{},L(s)))))])};

/* ---------- ADMIN ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SITE=()=>location.origin+location.pathname;
const fmtD=d=>new Date(d).toLocaleDateString("en-MY",{day:"numeric",month:"short",year:"numeric"});
const sumT=a=>a.reduce((x,o)=>x+Number(o.total),0);
const stat=(v,l)=>el("div",{cls:"stat"},el("b",{},v),el("small",{},l));
const BASE_TITLE=document.title;
let AL=[],av="orders",q="Semua",qs="",cs="",adminAuthed=false;

const fetchOrders=async()=>{const r=await sb.from("orders").select("*").order("created_at",{ascending:false});
if(r.data)r.data=r.data.map(o=>({...o,total:Number(o.total)||0,files:(Array.isArray(o.files)?o.files:[]).filter(f=>f&&typeof f==="object").map(f=>({name:String(f.name||"file.pdf"),path:String(f.path||""),pages:Number(f.pages)||0,copies:Number(f.copies)||1,colour:f.colour==="col"?"col":"bw",sides:f.sides===2?2:1,cost:Number(f.cost)||0}))}));
return r};
async function refresh(){const {data,error}=await fetchOrders();if(error){alert(error.message);return}draw(data)}
async function loadAdmin(){const root=$("ad");root.replaceChildren();
const sess=await sb.auth.getSession();const session=sess&&sess.data&&sess.data.session;
if(!session){adminAuthed=false;const em=el("input",{type:"email",placeholder:"Admin email"}),pw=el("input",{type:"password",placeholder:"Password"}),er=el("div",{cls:"mut",style:"margin-top:10px"});
root.append(el("div",{cls:"card",style:"max-width:420px"},el("h2",{},"Admin login"),em,pw,el("div",{cls:"row"},el("button",{on:{click:async()=>{const {error}=await sb.auth.signInWithPassword({email:em.value.trim(),password:pw.value});if(error)er.textContent="Login failed: "+error.message;else loadAdmin()}}},"Sign in")),er));return}
const {data,error}=await fetchOrders();
if(error){root.append(el("div",{cls:"card"},"Failed to load: "+error.message));return}
adminAuthed=true;draw(data)}

const AVS=[["orders","Orders"],["sales","Sales"],["customers","Customers"],["share","Share"]];
function draw(list){AL=list;const root=$("ad");root.replaceChildren();
const sn=el("div",{cls:"segc",style:"margin:6px 0 14px"});
AVS.forEach(([k,l],i)=>sn.append(el("button",{type:"button",cls:av===k?"on":"",on:{click:()=>{av=k;[...sn.children].forEach(c=>c.classList.remove("on"));sn.children[i].classList.add("on");renderAV()}}},l)));
root.append(sn,el("div",{id:"ac"}));renderAV()}
function renderAV(){const c=$("ac");c.replaceChildren();({orders:vOrders,sales:vSales,customers:vCust,share:vShare})[av](c)}

/* ----- Orders ----- */
function vOrders(c){
c.append(el("div",{cls:"stats"},stat(AL.length,"Total orders"),stat(AL.filter(o=>o.state!==ST[3]).length,"In progress"),stat(rm(sumT(AL.filter(o=>o.paid))),"Paid"),stat(rm(sumT(AL.filter(o=>!o.paid))),"Unpaid")));
const bar=el("div",{cls:"chips"});["Semua",...ST].forEach(s=>bar.append(el("button",{cls:q===s?"y":"g",on:{click:()=>{q=s;renderAV()}}},s==="Semua"?"All":L(s))));
bar.append(el("button",{cls:"g",on:{click:refresh}},"Refresh"),el("button",{cls:"g",on:{click:()=>csv(AL)}},"Export CSV"),el("button",{cls:"g",on:{click:async()=>{await sb.auth.signOut();adminAuthed=false;loadAdmin()}}},"Sign out"));
const se=el("input",{type:"search",cls:"srch",placeholder:"Search name, phone or code",value:qs,on:{input:e=>{qs=e.target.value;listOrders()}}});
c.append(bar,se,el("div",{id:"ol"}));listOrders()}
function listOrders(){const ol=$("ol");ol.replaceChildren();const t=qs.trim().toLowerCase();
const sh=AL.filter(o=>(q==="Semua"||o.state===q)&&(!t||[o.name,o.phone,o.code].join(" ").toLowerCase().includes(t)));
if(!sh.length){ol.append(el("div",{cls:"card mut"},"No orders."));return}
sh.forEach(o=>ol.append(orderCard(o)))}
function orderCard(o){
const upd2=async patch=>{const {error}=await sb.from("orders").update(patch).eq("code",o.code);if(error)alert(error.message);else refresh()};
const sel=el("select",{on:{change:e=>upd2({state:e.target.value})}});ST.forEach(s=>{const x=el("option",{value:s},L(s));if(s===o.state)x.selected=true;sel.append(x)});
const text=`Hi ${o.name}, your order ${o.code} is now: ${L(o.state)}. Total: ${rm(o.total)}. Track it here: ${SITE()}#track-${o.code} - Printing Service by Amin`;
return el("div",{cls:"card ord"},
el("div",{cls:"hd"},el("b",{},o.name+" · "+o.code),el("span",{cls:"pill"+(o.paid?" ok":" bad")},o.paid?"Paid":"Unpaid")),
el("div",{cls:"mut"},new Date(o.created_at).toLocaleString("en-MY")+" · "+o.phone+(o.notes?" · "+o.notes:"")),
el("ul",{},o.files.map(f=>el("li",{},el("button",{cls:"linkbtn",on:{click:async()=>{const w=window.open("","_blank");const {data,error}=await sb.storage.from("pdfs").createSignedUrl(f.path,3600);if(error){w&&w.close();alert(error.message)}else if(w)w.location=data.signedUrl}}},f.name),` — ${f.pages} pages × ${f.copies}, ${f.colour==="bw"?"B&W":"Colour"}, ${sideTxt(f)}, ${rm(f.cost)}`))),
el("div",{},el("b",{},"Total: "+rm(o.total))),
el("div",{cls:"row"},sel,
el("button",{cls:"g",on:{click:()=>upd2({paid:!o.paid})}},o.paid?"Mark as unpaid":"Mark as paid"),
el("a",{cls:"btn",href:"https://wa.me/"+wa(o.phone)+"?text="+encodeURIComponent(text),target:"_blank",rel:"noopener"},"WhatsApp"),
el("button",{cls:"g",on:{click:()=>receipt(o)}},"Receipt"),
el("button",{cls:"g",on:{click:async()=>{if(!confirm("Delete order "+o.code+"?"))return;await sb.storage.from("pdfs").remove(o.files.map(f=>f.path));await sb.from("orders").delete().eq("code",o.code);refresh()}}},"Delete")))}

/* ----- Receipt (print / save as PDF) ----- */
function receipt(o){const w=window.open("","_blank");if(!w){alert("Please allow pop-ups to open the receipt.");return}
const rows=o.files.map(f=>`<tr><td>${esc(f.name)}<br><small>${esc(f.pages)} pages × ${esc(f.copies)} · ${f.colour==="bw"?"B&amp;W":"Colour"} · ${esc(sideTxt(f))}</small></td><td class="a">${rm(f.cost)}</td></tr>`).join("");
w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Receipt ${esc(o.code)}</title>
<style>body{margin:0;background:#eee;font:14px/1.5 -apple-system,"Segoe UI",Inter,sans-serif;color:#111}.rc{max-width:380px;margin:20px auto;background:#fff;padding:26px 22px;border-radius:6px}
h1{margin:0;font-size:20px;text-align:center}.c{text-align:center;color:#555;font-size:12.5px}hr{border:0;border-top:1px dashed #bbb;margin:14px 0}table{width:100%;border-collapse:collapse}td{padding:6px 0;vertical-align:top}small{color:#666}.a{text-align:right;white-space:nowrap}
.t td{font-weight:700;font-size:17px;border-top:2px solid #111;padding-top:10px}.st{display:inline-block;margin-top:10px;padding:4px 14px;border-radius:99px;font-weight:700;font-size:13px}.ok{background:#dcf5e3;color:#177a34}.no{background:#ffe1de;color:#c4271c}
button{display:block;margin:14px auto 0;padding:11px 22px;border:0;border-radius:99px;background:#0b1b3f;color:#fff;font-family:inherit;font-weight:600;font-size:15px}@media print{body{background:#fff}.rc{margin:0;max-width:none}.np{display:none}}</style></head><body>
<div class="rc"><h1>Printing Service by Amin</h1><div class="c">WhatsApp 018-7771477</div><hr>
<div><b>Receipt</b> · ${esc(o.code)}<br><small>${esc(new Date(o.created_at).toLocaleString("en-MY"))}</small></div>
<div style="margin-top:8px">${esc(o.name)}<br><small>${esc(o.phone)}</small></div><hr>
<table>${rows}<tr class="t"><td>Total</td><td class="a">${rm(o.total)}</td></tr></table>
<div class="c"><span class="st ${o.paid?"ok":"no"}">${o.paid?"PAID":"UNPAID"}</span></div><hr><div class="c">Thank you! Let's get it printed.</div></div>
<button class="np" onclick="window.print()">Print / Save as PDF</button></body></html>`);w.document.close()}

/* ----- Sales ----- */
function vSales(c){
const paid=AL.filter(o=>o.paid);
const d0=new Date();d0.setHours(0,0,0,0);const m0=new Date(d0.getFullYear(),d0.getMonth(),1);
const at=(a,f,t)=>a.filter(o=>{const x=new Date(o.created_at);return x>=f&&(!t||x<t)});
c.append(el("div",{cls:"stats"},stat(rm(sumT(at(paid,d0))),"Today"),stat(rm(sumT(at(paid,m0))),"This month"),stat(rm(sumT(paid)),"All time"),stat(rm(sumT(AL.filter(o=>!o.paid))),"Unpaid")));
const days=[];for(let i=6;i>=0;i--){const a=new Date(d0);a.setDate(a.getDate()-i);const b=new Date(a);b.setDate(b.getDate()+1);days.push({l:a.toLocaleDateString("en-MY",{weekday:"short"}),v:sumT(at(paid,a,b)),n:at(AL,a,b).length})}
const mx=Math.max(1,...days.map(d=>d.v));
c.append(el("div",{cls:"gh"},"Last 7 days (paid orders)"),el("div",{cls:"card chart",style:"margin-top:0"},days.map(d=>el("div",{cls:"col"},el("small",{},d.v?d.v.toFixed(2):""),el("div",{cls:"bar"+(d.v?"":" z"),style:"height:"+Math.max(5,d.v/mx*100)+"px"}),el("small",{},d.l),el("small",{},d.n+" order"+(d.n===1?"":"s"))))));
let bw=0,col=0,docs=0,saved2=0;AL.forEach(o=>o.files.forEach(f=>{const pg=f.pages*f.copies;if(f.colour==="bw")bw+=pg;else col+=pg;docs++;if(f.sides===2)saved2+=(f.pages-Math.ceil(f.pages/2))*f.copies}));
const row=(a,b)=>el("div",{cls:"r f"},el("div",{cls:"tx"},el("b",{},a)),el("div",{cls:"pv"},b));
c.append(el("div",{cls:"gh"},"Printing volume"),el("div",{cls:"grp"},row("Black & white pages",bw),row("Colour pages",col),row("Files received",docs),row("Paper saved by double-sided",saved2+" sheets")));
const mr=[];for(let i=0;i<6;i++){const a=new Date(d0.getFullYear(),d0.getMonth()-i,1),b=new Date(d0.getFullYear(),d0.getMonth()-i+1,1);const r=at(paid,a,b);mr.push(el("div",{cls:"r f"},el("div",{cls:"tx"},el("b",{},a.toLocaleDateString("en-MY",{month:"long",year:"numeric"}))),el("div",{cls:"pv"},rm(sumT(r)),el("small",{},at(AL,a,b).length+" orders"))))}
c.append(el("div",{cls:"gh"},"Monthly sales"),el("div",{cls:"grp"},mr),el("div",{cls:"gf"},"Only paid orders are counted, by the date the order was placed."))}

/* ----- Customers ----- */
function vCust(c){
const m=new Map();AL.forEach(o=>{const k=wa(o.phone);let e=m.get(k);if(!e){e={name:o.name,phone:o.phone,n:0,paid:0,unpaid:0,last:o.created_at};m.set(k,e)}e.n++;if(o.paid)e.paid+=Number(o.total);else e.unpaid+=Number(o.total)});
const all=[...m.values()].sort((a,b)=>(b.paid+b.unpaid)-(a.paid+a.unpaid));
const box=el("div"),cnt=el("div",{cls:"gf",style:"margin:0 0 8px 2px"});
function fill(){const t=cs.trim().toLowerCase();box.replaceChildren();const l=all.filter(e=>!t||(e.name+" "+e.phone).toLowerCase().includes(t));cnt.textContent=l.length+" customer"+(l.length===1?"":"s");
if(!l.length){box.append(el("div",{cls:"card mut"},"No customers yet."));return}
box.append(el("div",{cls:"grp"},l.map(e=>el("div",{cls:"r"},el("span",{cls:"av"},(e.name||"?").trim().charAt(0).toUpperCase()),el("div",{cls:"tx"},el("b",{},e.name),el("small",{},e.n+" order"+(e.n===1?"":"s")+" · last "+fmtD(e.last))),el("div",{cls:"pv"},rm(e.paid),e.unpaid?el("small",{cls:"neg"},rm(e.unpaid)+" unpaid"):el("small",{},"paid")),el("a",{cls:"btn",href:"https://wa.me/"+wa(e.phone),target:"_blank",rel:"noopener",style:"padding:8px 12px;font-size:13px"},"Chat")))))}
c.append(el("input",{type:"search",cls:"srch",placeholder:"Search customers",value:cs,on:{input:e=>{cs=e.target.value;fill()}}}),cnt,box);fill()}

/* ----- Share (QR code ke website) ----- */
function qrCanvas(text){const qq=qrcode(0,"M");qq.addData(text);qq.make();const n=qq.getModuleCount(),s=10,mg=4,cv=document.createElement("canvas");cv.width=cv.height=(n+mg*2)*s;const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.fillStyle="#0b1b3f";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(qq.isDark(r,k))x.fillRect((k+mg)*s,(r+mg)*s,s,s);return cv}
function vShare(c){const url=SITE(),local=/^(127\.|localhost|file)/.test(location.hostname)||location.protocol==="file:";
const card=el("div",{cls:"card qrbox"},el("h2",{},"Share your website"),el("div",{cls:"mut"},"Customers scan this QR code to open your site. Print it on your poster."));
if(typeof qrcode==="function"){const cv=qrCanvas(url);card.append(cv,el("div",{cls:"mut",style:"word-break:break-all"},url),
el("div",{cls:"row",style:"justify-content:center"},el("button",{cls:"g",on:{click:e=>{navigator.clipboard&&navigator.clipboard.writeText(url).then(()=>e.target.textContent="Copied")}}},"Copy link"),el("button",{on:{click:()=>{const a=el("a",{href:cv.toDataURL("image/png"),download:"printing-amin-qr.png"});a.click()}}},"Download QR")))}
else card.append(el("div",{cls:"warn",style:"margin-top:12px"},el("span",{},"QR library failed to load. Check your internet connection and refresh.")));
if(local)card.append(el("div",{cls:"warn",style:"margin-top:12px;text-align:left"},el("span",{},"You are on a local address. Open your live Netlify link, then come back here to download the final QR.")));
c.append(card)}

function csv(list){const safe=v=>{v=String(v);return /^[=+\-@\t\r]/.test(v)?"'"+v:v};
const r0=[["Code","Date","Name","Phone","Files","Total","Status","Paid"],...list.map(o=>[o.code,o.created_at,o.name,o.phone,o.files.map(f=>f.name).join(" | "),Number(o.total).toFixed(2),L(o.state),o.paid?"Yes":"No"])];
const r=r0.map((x,i)=>i?x.map(safe):x);
const b=new Blob([r.map(x=>x.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n")],{type:"text/csv"});
const a=el("a",{href:URL.createObjectURL(b),download:"orders.csv"});a.click()}

/* ----- Notifikasi order baru (Check every 30 seconds, When Admin website be open ) ----- */
function toast(t){let e=$("toast");if(!e){e=el("div",{id:"toast",cls:"toast glass",on:{click:()=>{e.classList.add("hide");document.title=BASE_TITLE}}});document.body.append(e)}e.textContent=t;e.classList.remove("hide")}
function beep(){try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.08,a.currentTime);o.start();o.stop(a.currentTime+.18)}catch(e){}}
setInterval(async()=>{
if(!adminAuthed||$("vA").classList.contains("hide"))return;
const {data}=await fetchOrders();if(!data)return;
const known=new Set(AL.map(o=>o.code)),fresh=data.filter(o=>!known.has(o.code));
const sig=a=>JSON.stringify(a.map(o=>[o.code,o.state,o.paid]));
if(fresh.length){toast(fresh.length+" new order"+(fresh.length>1?"s":"")+" received");document.title="("+fresh.length+") New order";beep();if(navigator.vibrate)navigator.vibrate(120)}
const ae=document.activeElement,typing=ae&&$("ad").contains(ae)&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName);
if((fresh.length||sig(data)!==sig(AL))&&!typing)draw(data);else if(fresh.length)AL=data;
},30000);

const hm=location.hash.match(/^#track-([A-Za-z0-9]{6})$/);
if(location.hash==="#admin")tab("A");
else if(hm){tab("C");$("ck").value=hm[1].toUpperCase();$("ckb").click()}

window.__appReady=true;
/* END OF app.js */
