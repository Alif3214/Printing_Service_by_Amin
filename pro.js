/* pro.js : Pro upgrades for Printing Service by Amin. Loads AFTER app.js. Nothing in app.js is removed. */
(function(){
"use strict";
if(!window.__appReady)return;

const WA_NUM="60187771477";
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const flash=t=>{toast(t);clearTimeout(flash.t);flash.t=setTimeout(()=>{const e=$("toast");e&&e.classList.add("hide")},5000)};
const buzz=()=>{try{beep();navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}};
const html=(s,cls)=>{const d=el("div",{cls:cls||""});d.innerHTML=s;return d};

/* ---------- Favicon + home-screen icon ---------- */
(function(){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#fbbf24"/><g transform="translate(9 9) scale(.72)"><rect x="19" y="7" width="26" height="18" rx="3" fill="#fff" stroke="#0b1b3f" stroke-width="2.5"/><rect x="7" y="22" width="50" height="26" rx="9" fill="#0b1b3f"/><rect x="17" y="37" width="30" height="20" rx="3" fill="#fff" stroke="#0b1b3f" stroke-width="2.5"/><circle cx="47" cy="30" r="2.6" fill="#fbbf24"/><path d="M23 44h18M23 50h11" stroke="#0b1b3f" stroke-width="2.5" stroke-linecap="round"/></g></svg>';
 const url="data:image/svg+xml,"+encodeURIComponent(svg);
 const ic=document.createElement("link");ic.rel="icon";ic.type="image/svg+xml";ic.href=url;document.head.append(ic);
 try{const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=c.height=180;c.getContext("2d").drawImage(im,0,0,180,180);const a=document.createElement("link");a.rel="apple-touch-icon";a.href=c.toDataURL("image/png");document.head.append(a)}catch(e){}};im.src=url}catch(e){}
})();

/* ---------- Confetti ---------- */
function confetti(){
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const cv=el("canvas",{cls:"confetti"});cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);
 const x=cv.getContext("2d"),cols=["#fbbf24","#0b1b3f","#30b350","#86a8ff","#ff3b30","#c19bff"];
 const ps=Array.from({length:90},()=>({x:innerWidth/2+(Math.random()-.5)*120,y:innerHeight*.55,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,s:5+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[Math.random()*cols.length|0]}));
 let t=0;
 (function f(){x.clearRect(0,0,cv.width,cv.height);
  ps.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});
  if(++t<110)requestAnimationFrame(f);else cv.remove()})();
}

/* =====================================================================
   CUSTOMER SIDE
   ===================================================================== */

/* ---------- Remember details + order history (this device only) ---------- */
const H=()=>LS.get("pa_hist",[]);
const histAdd=(code,total,n)=>{const a=H().filter(x=>x.code!==code);a.unshift({code,total,n,at:Date.now(),st:ST[0]});LS.set("pa_hist",a.slice(0,8))};
const histSet=(code,st)=>{const a=H(),x=a.find(y=>y.code===code);if(x){x.st=st;LS.set("pa_hist",a)}};
(function(){const me=LS.get("pa_me",null);if(me){if(me.name&&!$("nm").value)$("nm").value=me.name;if(me.phone&&!$("ph").value)$("ph").value=me.phone}})();

/* ---------- Live summary under the total ---------- */
$("tt").closest(".sum").after(el("div",{id:"tsub",cls:"tsub"}));
const _upd=window.upd;
window.upd=function(){
 _upd();
 const sub=$("tsub");
 if(sub){
  const pgs=files.reduce((a,f)=>a+nPg(f)*nCp(f),0),sh=files.reduce((a,f)=>a+sheets(f)*nCp(f),0),sv=files.reduce((a,f)=>a+saved(f),0);
  sub.textContent=files.length?files.length+" file"+(files.length>1?"s":"")+" · "+pgs+" pages · "+sh+" sheet"+(sh===1?"":"s")+" of paper"+(sv?" · saves "+sv:""):"No files added yet";
 }
 if(files.some(f=>f.bad))$("go").disabled=true;
};

/* ---------- PDF reading: page count, size, thumbnail ---------- */
const CDN="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
let pdfP=null;
const loadPdf=()=>pdfP||(pdfP=new Promise((res,rej)=>{
 if(window.pdfjsLib)return res(window.pdfjsLib);
 const s=document.createElement("script");s.src=CDN+"pdf.min.js";s.dataset.opt="1";
 s.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+"pdf.worker.min.js";res(window.pdfjsLib)}catch(e){rej(e)}};
 s.onerror=()=>{pdfP=null;rej(new Error("pdf.js unavailable"))};
 document.head.append(s);
}));
async function quickCount(file){ /* fallback when pdf.js cannot load */
 const b=new Uint8Array(await file.arrayBuffer());let s="";const CH=32768;
 for(let i=0;i<b.length;i+=CH)s+=String.fromCharCode.apply(null,b.subarray(i,i+CH));
 const m=s.match(/\/Type\s*\/Page(?![a-zA-Z])/g);return m?m.length:0;
}
const SZ=[["A4",595,842],["A3",842,1191],["A5",420,595],["Letter",612,792],["Legal",612,1008]];
function sizeName(w,h){const a=Math.min(w,h),b=Math.max(w,h);for(const[n,x,y]of SZ)if(Math.abs(a-x)<8&&Math.abs(b-y)<8)return n;return Math.round(a/72*25.4)+"×"+Math.round(b/72*25.4)+" mm"}
async function analyze(f){
 f._an=1;f.busy=1;decorate();
 try{
  let lib=null;try{lib=await loadPdf()}catch(e){}
  if(lib){
   try{
    const doc=await lib.getDocument({data:await f.file.arrayBuffer()}).promise;
    f.det=doc.numPages;
    const pg=await doc.getPage(1),v=pg.getViewport({scale:1});
    f.size=sizeName(v.width,v.height);
    const vp=pg.getViewport({scale:130/v.height}),cv=document.createElement("canvas");
    cv.width=Math.ceil(vp.width);cv.height=Math.ceil(vp.height);
    await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
    f.thumb=cv.toDataURL("image/jpeg",.72);
    doc.destroy&&doc.destroy();
   }catch(e){
    if(e&&e.name==="PasswordException")f.bad="Password-protected PDF. Please remove the password and upload again.";
    else if(!f.det)throw e;
   }
  }else f.det=await quickCount(f.file);
 }catch(e){try{f.det=await quickCount(f.file)}catch(_){}}
 f.busy=0;
 if(!f.pages&&f.det&&!f.bad)f.pages=f.det;
 renderFiles();
}
function metaNodes(f){
 if(f.bad)return[el("span",{cls:"neg"},f.bad)];
 if(f.busy)return[el("span",{cls:"mut"},"Reading PDF...")];
 if(f.det){
  const n=nPg(f),ok=n===f.det;
  const out=[el("span",{cls:ok?"eco":"mut"},"Detected "+f.det+" page"+(f.det>1?"s":"")+(f.size?" · "+f.size:"")+(ok?" ✓":""))];
  if(n&&!ok)out.push(" ",el("button",{type:"button",cls:"mini",on:{click:()=>{f.pages=f.det;renderFiles()}}},"Use "+f.det));
  return out;
 }
 return[];
}
function decorate(){
 [...$("fl").children].forEach((card,i)=>{
  const f=files[i];if(!f)return;
  const pdf=card.querySelector(".pdf"),nm=card.querySelector(".nm");
  if(f.thumb&&pdf){pdf.classList.add("th");pdf.style.backgroundImage="url("+f.thumb+")";pdf.textContent=""}
  if(nm){let m=nm.querySelector(".fmeta");if(!m){m=el("span",{cls:"fmeta"});nm.append(m)}m.replaceChildren(...metaNodes(f))}
 });
}
function fbar(){
 let b=$("fbar");if(!b){b=el("div",{id:"fbar",cls:"fbar hide"});$("fl").before(b)}
 b.replaceChildren();b.classList.toggle("hide",files.length<2);
 if(files.length>=2)b.append(el("button",{type:"button",cls:"g",on:{click:()=>{const s=files[0];files.slice(1).forEach(f=>{f.colour=s.colour;f.sides=s.sides;f.copies=s.copies});renderFiles()}}},"Apply first file's settings to all files"));
}
const _rf=window.renderFiles;
window.renderFiles=function(){_rf();files.forEach(f=>{if(!f._an)analyze(f)});decorate();fbar()};
$("fl").addEventListener("input",decorate);

/* ---------- Upload progress bar ---------- */
const prog=(function(){
 let on=false,tot=0,done=0,cnt=0,n=0;
 const box=el("div",{id:"upb",cls:"upb hide"},el("div",{cls:"upt"},el("span",{id:"upl"},"Uploading..."),el("b",{id:"upp"},"0%")),el("div",{cls:"pbar run",id:"upbar"},el("i",{id:"upi"})));
 $("sm").before(box);
 const draw=()=>{const p=tot?Math.min(100,Math.round(done/tot*100)):0;$("upi").style.width=p+"%";$("upp").textContent=p+"%";
  $("upl").textContent=cnt>=n?"Saving your order...":"Uploading file "+(cnt+1)+" of "+n;};
 return{
  get on(){return on},
  start(bytes,count){on=true;tot=Math.max(1,bytes);done=0;cnt=0;n=count;box.classList.remove("hide");$("upbar").classList.add("run");draw()},
  add(b){done+=b;cnt++;draw()},
  stop(){on=false;box.classList.add("hide")}
 };
})();
try{
 const P0=Object.getPrototypeOf(sb.storage.from("pdfs")),up=P0.upload;
 if(typeof up==="function")P0.upload=async function(...a){const r=await up.apply(this,a);if(prog.on&&r&&!r.error)prog.add((a[1]&&a[1].size)||0);return r};
}catch(e){}

/* ---------- Submit wrapper: remember details, history, confetti, WhatsApp ---------- */
const _go=$("go").onclick;
$("go").onclick=async function(){
 const name=$("nm").value.trim(),ph=$("ph").value.trim(),nFiles=files.length;
 const valid=name&&ph.replace(/\D/g,"").length>=9;
 const total=Math.round(files.reduce((a,f)=>a+cost(f),0)*100)/100;
 if(valid&&nFiles)prog.start(files.reduce((a,f)=>a+f.file.size,0),nFiles);
 try{await _go.call(this)}finally{prog.stop()}
 if(nFiles&&!files.length){
  const code=($("sm").querySelector(".code")||{}).textContent;
  if(code){
   LS.set("pa_me",{name,phone:ph});
   histAdd(code,total,nFiles);
   confetti();
   const t="Hi Amin, I just submitted order "+code+" ("+nFiles+" file"+(nFiles>1?"s":"")+", "+rm(total)+"). Name: "+name;
   $("sm").append(el("a",{cls:"btn t",href:"https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(t),target:"_blank",rel:"noopener"},"Tell Amin on WhatsApp"));
  }
 }
};

/* ---------- Tracking: live updates + notification ---------- */
const DESC=["Amin has received your files.","Your files are being printed now.","Ready! Come and pick up. Please show your payment receipt.","All done. Thank you!"];
let cur={code:null,idx:-1};
/* "Ready for pickup" chime. Browsers only allow sound after a tap, so unlock it on the first tap. */
let chime=null,chimeOK=false;
try{chime=new Audio("ready.mp3");chime.preload="auto"}catch(e){}
function unlockChime(){
 if(!chime||chimeOK)return;chimeOK=true;
 try{chime.muted=true;const p=chime.play();const done=()=>{chime.pause();chime.currentTime=0;chime.muted=false};
  if(p&&p.then)p.then(done).catch(()=>{chimeOK=false;chime.muted=false});else done()}catch(e){chimeOK=false}
}
document.addEventListener("pointerdown",unlockChime,{once:false,passive:true});
function playChime(){if(!chime)return;try{chime.muted=false;chime.currentTime=0;const p=chime.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function show(nodes,quiet,bad){
 if(!quiet)return msg("cr",nodes,bad);
 const m=$("cr");m.classList.remove("hide");m.replaceChildren(...[].concat(nodes).filter(n=>n!=null));m.style.color=bad?"var(--red)":"";
}
async function check(c,quiet){
 if(c.length!==6){if(!quiet)msg("cr","Enter the 6-character code.",1);return}
 const {data,error}=await sbp.rpc("get_status",{c});
 if(error){if(!quiet)msg("cr","Unable to check right now.",1);return}
 if(!data){if(!quiet)msg("cr","Code not found. Please check your code.",1);return}
 const idx=ST.indexOf(data),changed=cur.code===c&&cur.idx>=0&&cur.idx!==idx;
 cur={code:c,idx};histSet(c,data);
 const nb=("Notification" in window&&Notification.permission==="default")
  ?el("button",{type:"button",cls:"g",on:{click:async e=>{try{const r=await Notification.requestPermission();e.target.textContent=r==="granted"?"Notifications on":"Notifications blocked"}catch(x){}}}},"Notify me")
  :null;
 show([
  el("div",{cls:"mut"},"Order "+c),
  el("div",{},el("span",{cls:"pill"+(idx===3?" ok":"")},L(data))),
  el("div",{cls:"prog"},ST.map((s,i)=>el("div",{cls:"pstep"+(i<=idx?" done":"")+(i===idx?" cur":"")},el("i"),el("span",{},L(s))))),
  el("div",{cls:"stepdesc"},DESC[idx]||""),
  idx<3?el("div",{cls:"live"},el("i"),el("span",{},"Live · updates automatically"),nb):null
 ],quiet);
 if(changed){
  buzz();flash("Order "+c+": "+L(data));
  if(idx===2){confetti();playChime()}
  try{if("Notification" in window&&Notification.permission==="granted"&&document.hidden)new Notification("Printing Service by Amin",{body:"Order "+c+": "+L(data)})}catch(e){}
 }
 renderHist(true);
}
$("ckb").onclick=()=>check($("ck").value.trim().toUpperCase());
$("ck").addEventListener("keydown",e=>{if(e.key==="Enter")$("ckb").click()});
$("ck").addEventListener("input",e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"")});
setInterval(()=>{if(cur.code&&cur.idx<3&&!$("vC").classList.contains("hide"))check(cur.code,true)},20000);

function renderHist(passive){
 let rc=$("rc");if(!rc){rc=el("div",{id:"rc"});$("cr").after(rc)}
 const a=H();rc.replaceChildren();if(!a.length)return;
 rc.append(
  el("div",{cls:"gh"},"Your recent orders"),
  el("div",{cls:"grp"},a.map(x=>el("div",{cls:"r f hist",on:{click:()=>{$("ck").value=x.code;$("ckb").click();window.scrollTo({top:0,behavior:"smooth"})}}},
   el("div",{cls:"tx"},el("b",{cls:"mono"},x.code),el("small",{},fmtD(x.at)+" · "+x.n+" file"+(x.n>1?"s":"")+" · "+rm(x.total))),
   el("span",{cls:"pill"+(x.st===ST[3]?" ok":""),id:"hp-"+x.code},L(x.st))))),
  el("div",{cls:"gf"},"Saved on this device only. ",el("button",{type:"button",cls:"linkish",on:{click:()=>{LS.set("pa_hist",[]);renderHist(true)}}},"Clear"))
 );
 if(passive)return;
 a.filter(x=>x.st!==ST[3]).slice(0,5).forEach(async x=>{
  const {data}=await sbp.rpc("get_status",{c:x.code});
  if(data){histSet(x.code,data);const p=$("hp-"+x.code);if(p){p.textContent=L(data);p.classList.toggle("ok",data===ST[3])}}
 });
}

/* ---------- Payment page: latest order + helpers ---------- */
function renderPay(){
 let px=$("payx");if(!px){px=el("div",{id:"payx",cls:"card payx",style:"margin-top:16px"});$("vB").querySelector(".ph").after(px)}
 const x=H()[0];px.replaceChildren();px.classList.toggle("hide",!x);if(!x)return;
 px.append(el("div",{},el("div",{cls:"mut"},"Your latest order"),el("b",{cls:"mono"},x.code),el("div",{cls:"mut"},"Estimated amount")),el("div",{cls:"big"},rm(x.total)));
 const inner=$("vB").querySelector(".pay>div");
 if(inner&&!inner.querySelector(".payrow"))inner.append(el("div",{cls:"payrow"},
  el("a",{cls:"btn t",href:"qr.jpg",download:"payment-qr-amin.jpg"},"Save QR"),
  el("button",{type:"button",cls:"g",on:{click:e=>{navigator.clipboard&&navigator.clipboard.writeText("AMINUDDIN ALIF BIN NAZIR").then(()=>e.target.textContent="Name copied")}}},"Copy name")));
}
const _tab=window.tab;
window.tab=function(n){_tab(n);if(n==="C")renderHist();if(n==="B")renderPay()};

/* =====================================================================
   ADMIN SIDE
   ===================================================================== */
const SEL=new Set();
let pPay="all",pRng="all",pSort="new",shown=[];
const AGE=d=>{const s=(Date.now()-new Date(d))/1000;if(s<60)return"just now";if(s<3600)return Math.floor(s/60)+"m ago";if(s<86400)return Math.floor(s/3600)+"h ago";return Math.floor(s/86400)+"d ago"};
const pagesOf=o=>o.files.reduce((a,f)=>a+f.pages*f.copies,0);
const patch=async(codes,p)=>{const {error}=await sb.from("orders").update(p).in("code",codes);if(error)alert(error.message);else{SEL.clear();refresh()}};
const inRange=o=>{
 if(pRng==="all")return true;
 const d=new Date(o.created_at),n=new Date();n.setHours(0,0,0,0);
 if(pRng==="today")return d>=n;
 if(pRng==="7d"){const a=new Date(n);a.setDate(a.getDate()-6);return d>=a}
 if(pRng==="month")return d>=new Date(n.getFullYear(),n.getMonth(),1);
 return true;
};
AVS.splice(0,AVS.length,["orders","Orders"],["board","Board"],["sales","Sales"],["insights","Insights"],["customers","Customers"],["share","Share"]);

/* ----- Orders: more filters, sort, bulk actions ----- */
window.vOrders=function(c){
 const cnt=s=>s==="Semua"?AL.length:AL.filter(o=>o.state===s).length;
 c.append(el("div",{cls:"stats"},stat(AL.length,"Total orders"),stat(AL.filter(o=>o.state!==ST[3]).length,"In progress"),stat(rm(sumT(AL.filter(o=>o.paid))),"Paid"),stat(rm(sumT(AL.filter(o=>!o.paid))),"Unpaid")));
 const bar=el("div",{cls:"chips"});
 ["Semua",...ST].forEach(s=>bar.append(el("button",{cls:q===s?"y":"g",on:{click:()=>{q=s;renderAV()}}},(s==="Semua"?"All":L(s))+" · "+cnt(s))));
 const bar2=el("div",{cls:"chips"});
 [["all","Any payment"],["unpaid","Unpaid"],["paid","Paid"]].forEach(([v,l])=>bar2.append(el("button",{cls:pPay===v?"y":"g",on:{click:()=>{pPay=v;renderAV()}}},l)));
 const mk=(val,opts,fn)=>el("select",{on:{change:e=>fn(e.target.value)}},opts.map(([v,l])=>el("option",{value:v,selected:v===val},l)));
 bar2.append(
  mk(pRng,[["all","All time"],["today","Today"],["7d","Last 7 days"],["month","This month"]],v=>{pRng=v;listOrders()}),
  mk(pSort,[["new","Newest first"],["old","Oldest first"],["top","Highest total"]],v=>{pSort=v;listOrders()}));
 const bar3=el("div",{cls:"chips"},
  el("button",{cls:"g",on:{click:refresh}},"Refresh"),
  el("button",{cls:"g",on:{click:()=>{shown.forEach(o=>SEL.add(o.code));listOrders()}}},"Select shown"),
  el("button",{cls:"g",on:{click:()=>csv(shown.length?shown:AL)}},"Export CSV"),
  el("button",{cls:"g",on:{click:async()=>{await sb.auth.signOut();adminAuthed=false;loadAdmin()}}},"Sign out"));
 const se=el("input",{type:"search",cls:"srch",id:"osrch",placeholder:"Search name, phone, code or notes",value:qs,on:{input:e=>{qs=e.target.value;listOrders()}}});
 c.append(bar,bar2,bar3,se,el("div",{id:"bulk",cls:"bulk glass"}),el("div",{id:"ol"}));
 listOrders();
};
window.listOrders=function(){
 const ol=$("ol");if(!ol)return;ol.replaceChildren();
 const t=qs.trim().toLowerCase();
 let sh=AL.filter(o=>(q==="Semua"||o.state===q)&&(pPay==="all"||(pPay==="paid")===!!o.paid)&&inRange(o)&&(!t||[o.name,o.phone,o.code,o.notes||""].join(" ").toLowerCase().includes(t)));
 if(pSort==="old")sh=sh.slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 else if(pSort==="top")sh=sh.slice().sort((a,b)=>b.total-a.total);
 shown=sh;
 if(!sh.length)ol.append(el("div",{cls:"card mut"},"No orders."));
 else sh.forEach(o=>ol.append(orderCard(o)));
 bulkUI();
};
function bulkUI(){
 const b=$("bulk");if(!b)return;b.replaceChildren();
 const n=SEL.size;b.classList.toggle("on",n>0);if(!n)return;
 b.append(el("b",{},n+" selected"),
  el("button",{cls:"y",on:{click:()=>patch([...SEL],{paid:true})}},"Mark paid"),
  el("button",{cls:"g",on:{click:()=>patch([...SEL],{state:ST[3]})}},"Mark completed"),
  el("button",{cls:"g",on:{click:()=>{SEL.clear();listOrders()}}},"Clear"));
}
const _oc=window.orderCard;
window.orderCard=function(o){
 const card=_oc(o),idx=ST.indexOf(o.state);
 const hd=card.querySelector(".hd");
 if(hd&&hd.firstChild){
  const chk=el("input",{type:"checkbox",cls:"selchk",title:"Select",checked:SEL.has(o.code),on:{change:e=>{e.target.checked?SEL.add(o.code):SEL.delete(o.code);bulkUI()}}});
  hd.prepend(el("span",{cls:"lft"},chk,hd.firstChild));
 }
 const mut=card.querySelector(".mut");
 if(mut)mut.append(" · "+AGE(o.created_at)+" · "+pagesOf(o)+" pages");
 if(o.state!==ST[3]&&Date.now()-new Date(o.created_at)>864e5){card.classList.add("odue");if(mut)mut.append(" ",el("span",{cls:"tag"},"Waiting over 24h"))}
 const row=card.querySelector(".row");
 if(row){
  if(idx>-1&&idx<3)row.prepend(el("button",{cls:"y",on:{click:()=>patch([o.code],{state:ST[idx+1]})}},"→ "+L(ST[idx+1])));
  if(!o.paid){
   const rt="Hi "+o.name+", a friendly reminder that order "+o.code+" ("+rm(o.total)+") is not paid yet. You can pay by QR here: "+SITE()+"#pay . Thank you! - Printing Service by Amin";
   row.append(el("a",{cls:"btn t",href:"https://wa.me/"+wa(o.phone)+"?text="+encodeURIComponent(rt),target:"_blank",rel:"noopener"},"Remind"));
  }
 }
 return card;
};

/* ----- Board (drag and drop) ----- */
window.vBoard=function(c){
 c.append(el("div",{cls:"hint"},"Drag a card to another column, or use the arrows. Cards update the order status straight away."));
 const board=el("div",{cls:"board"});
 ST.forEach((s,i)=>{
  const all=AL.filter(o=>o.state===s),list=i===3?all.slice(0,15):all;
  const col=el("div",{cls:"bcol"},el("div",{cls:"bh"},el("b",{},L(s)),el("span",{cls:"cnt"},String(all.length))));
  col.addEventListener("dragover",e=>{e.preventDefault();col.classList.add("over")});
  col.addEventListener("dragleave",()=>col.classList.remove("over"));
  col.addEventListener("drop",e=>{e.preventDefault();col.classList.remove("over");const code=e.dataTransfer.getData("text/plain"),o=AL.find(x=>x.code===code);if(o&&o.state!==s)patch([code],{state:s})});
  list.forEach(o=>{
   const card=el("div",{cls:"bcard",draggable:true},
    el("div",{cls:"t1"},el("b",{},o.name),el("span",{cls:"pill"+(o.paid?" ok":" bad")},o.paid?"Paid":"Unpaid")),
    el("small",{},o.code+" · "+o.files.length+" file"+(o.files.length>1?"s":"")+" · "+pagesOf(o)+" pages"),
    el("small",{},rm(o.total)+" · "+AGE(o.created_at)),
    el("div",{cls:"acts"},
     i>0?el("button",{cls:"g",on:{click:()=>patch([o.code],{state:ST[i-1]})}},"←"):null,
     i<3?el("button",{cls:"y",on:{click:()=>patch([o.code],{state:ST[i+1]})}},"→"):null,
     el("a",{cls:"btn t",href:"https://wa.me/"+wa(o.phone),target:"_blank",rel:"noopener"},"Chat")));
   card.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",o.code);e.dataTransfer.effectAllowed="move"});
   col.append(card);
  });
  if(!list.length)col.append(el("div",{cls:"mut empty"},"Empty"));
  board.append(col);
 });
 c.append(board);
};

/* ----- Insights ----- */
window.vIns=function(c){
 if(!AL.length){c.append(el("div",{cls:"card mut"},"No data yet. Insights appear after your first orders."));return}
 const paid=AL.filter(o=>o.paid),avg=sumT(AL)/AL.length;
 const ph=new Map();AL.forEach(o=>{const k=wa(o.phone);ph.set(k,(ph.get(k)||0)+1)});
 const rep=Math.round([...ph.values()].filter(n=>n>1).length/ph.size*100);
 let bw=0,col=0,nf=0,sh=0,sv=0;
 AL.forEach(o=>o.files.forEach(f=>{const pg=f.pages*f.copies;if(f.colour==="bw")bw+=pg;else col+=pg;nf++;sh+=f.sides===2?Math.ceil(f.pages/2)*f.copies:pg;if(f.sides===2)sv+=(f.pages-Math.ceil(f.pages/2))*f.copies}));
 const tp=bw+col,cp=tp?col/tp:0;
 c.append(el("div",{cls:"stats"},stat(rm(avg),"Avg order"),stat(rep+"%","Repeat customers"),stat((nf/AL.length).toFixed(1),"Files / order"),stat(sh,"Sheets printed")));
 const d0=new Date();d0.setHours(0,0,0,0);
 const days=[];for(let i=29;i>=0;i--){const a=new Date(d0);a.setDate(a.getDate()-i);const b=new Date(a);b.setDate(b.getDate()+1);days.push(paid.filter(o=>{const x=new Date(o.created_at);return x>=a&&x<b}).reduce((s,o)=>s+o.total,0))}
 const mx=Math.max(1,...days),W=300,Ht=80;
 const line=days.map((v,i)=>(i/(days.length-1)*W).toFixed(1)+","+(Ht-6-(v/mx)*(Ht-14)).toFixed(1)).join(" ");
 const spark='<svg viewBox="0 0 '+W+' '+Ht+'" preserveAspectRatio="none" class="spark"><polygon points="0,'+Ht+' '+line+' '+W+','+Ht+'" style="fill:rgba(251,191,36,.25)"/><polyline points="'+line+'" style="fill:none;stroke:var(--yel);stroke-width:2.5;stroke-linejoin:round"/></svg>';
 const R=38,C=2*Math.PI*R;
 const donut='<svg viewBox="0 0 100 100" class="donut"><circle cx="50" cy="50" r="'+R+'" style="fill:none;stroke:var(--ink2);opacity:.45;stroke-width:14"/><circle cx="50" cy="50" r="'+R+'" style="fill:none;stroke:var(--yel);stroke-width:14;stroke-dasharray:'+(C*cp).toFixed(1)+' '+C.toFixed(1)+';transform:rotate(-90deg);transform-origin:50% 50%"/><text x="50" y="55" text-anchor="middle" style="fill:var(--ink);font:800 16px system-ui">'+Math.round(cp*100)+'%</text></svg>';
 const hrs=Array(24).fill(0),wk=Array(7).fill(0);AL.forEach(o=>{const d=new Date(o.created_at);hrs[d.getHours()]++;wk[d.getDay()]++});
 const mxh=Math.max(1,...hrs),mxw=Math.max(1,...wk),pk=hrs.indexOf(Math.max(...hrs));
 const h12=h=>(h%12||12)+(h<12?" AM":" PM");
 const bars=(arr,m,lab)=>'<div class="hbars">'+arr.map((n,i)=>'<div class="'+(n?"":"z")+'" title="'+lab(i)+': '+n+'" style="height:'+Math.max(3,n/m*100)+'%"></div>').join("")+'</div>';
 const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
 const g=el("div",{cls:"insg"});
 g.append(
  html('<h3>Paid sales, last 30 days</h3>'+spark+'<div class="mut">Best day: '+rm(Math.max(...days))+' · Total: '+rm(days.reduce((a,b)=>a+b,0))+'</div>',"card"),
  html('<h3>Colour vs black &amp; white pages</h3><div class="donutw">'+donut+'<div class="lg"><span><i style="background:var(--yel)"></i>Colour '+col+'</span><span><i style="background:var(--ink2);opacity:.6"></i>B&amp;W '+bw+'</span><span class="mut">Paper saved: '+sv+' sheets</span></div></div>',"card"),
  html('<h3>Busiest hours</h3>'+bars(hrs,mxh,h=>h12(h))+'<div class="haxis"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div><div class="mut" style="margin-top:6px">Peak: around '+h12(pk)+'</div>',"card"),
  html('<h3>Busiest days</h3>'+bars(wk,mxw,i=>DN[i])+'<div class="haxis">'+DN.map(d=>'<span>'+d+'</span>').join("")+'</div>',"card"));
 c.append(g);
 const m=new Map();AL.forEach(o=>{const k=wa(o.phone);let e=m.get(k);if(!e){e={name:o.name,phone:o.phone,n:0,v:0};m.set(k,e)}e.n++;e.v+=o.total});
 const top=[...m.values()].sort((a,b)=>b.v-a.v).slice(0,5);
 c.append(el("div",{cls:"gh"},"Top customers"),el("div",{cls:"grp"},top.map((e,i)=>el("div",{cls:"r"},el("span",{cls:"av"},String(i+1)),el("div",{cls:"tx"},el("b",{},e.name),el("small",{},e.n+" order"+(e.n>1?"s":""))),el("div",{cls:"pv"},rm(e.v))))));
};
function vBoardRef(c){window.vBoard(c)}
function vInsRef(c){window.vIns(c)}
window.renderAV=function(){const c=$("ac");if(!c)return;c.replaceChildren();(({orders:vOrders,sales:vSales,customers:vCust,share:vShare,board:vBoardRef,insights:vInsRef})[av]||vOrders)(c)};

/* ----- Share: printable poster ----- */
function poster(){
 const w=window.open("","_blank");if(!w){alert("Please allow pop-ups to open the poster.");return}
 let qr="";try{qr=qrCanvas(SITE()).toDataURL("image/png")}catch(e){}
 w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Poster - Printing Service by Amin</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Segoe UI",Inter,sans-serif;background:#fff;color:#0b1b3f}.p{width:210mm;min-height:297mm;margin:0 auto;padding:18mm 16mm;text-align:center;background:linear-gradient(#fff7dc,#fff)}h1{margin:0;font-size:44px;letter-spacing:-.02em}.by{display:inline-block;background:#fbbf24;padding:2px 18px;border-radius:99px;font-style:italic;font-weight:800;font-size:26px;margin-top:6px}h2{font-size:30px;margin:24px 0 6px}img{width:90mm;height:90mm;border:6px solid #0b1b3f;border-radius:18px;margin:10px 0;background:#fff}table{margin:14px auto;border-collapse:collapse;font-size:22px}td,th{padding:8px 22px;border-bottom:2px solid #fbbf24}th{text-align:left}.s{display:flex;gap:10px;justify-content:center;margin-top:18px;font-weight:700;font-size:18px}.s div{background:#0b1b3f;color:#fff;padding:12px 16px;border-radius:14px}.w{margin-top:18px;font-size:22px;font-weight:700}button{margin:18px auto;display:block;padding:12px 26px;border:0;border-radius:99px;background:#0b1b3f;color:#fff;font-size:16px;font-weight:600}@media print{.np{display:none}}</style></head><body><div class="p"><h1>Printing Service</h1><span class="by">by Amin</span><h2>Scan. Upload your PDF. Pick up.</h2>'+(qr?'<img src="'+qr+'" alt="QR">':'')+'<table><tr><th></th><th>Single-sided</th><th>Double-sided</th></tr><tr><th>Black &amp; white</th><td>RM0.30 / page</td><td>RM0.60 / sheet</td></tr><tr><th>Colour</th><td>RM0.60 / page</td><td>RM1.20 / sheet</td></tr></table><div class="s"><div>1. Submit PDF</div><div>2. Pay by QR</div><div>3. Pick up</div></div><div class="w">WhatsApp 018-7771477</div></div><button class="np" onclick="window.print()">Print / Save as PDF</button></body></html>');
 w.document.close();
}
const _vs=vShare;
window.vShare=function(c){_vs(c);const card=c.querySelector(".qrbox");if(card)card.append(el("div",{cls:"row",style:"justify-content:center"},el("button",{cls:"y",on:{click:poster}},"Print poster (A4)")))};

/* ----- CSV: richer export (opens correctly in Excel) ----- */
window.csv=function(list){
 const safe=v=>{v=String(v);return /^[=+\-@\t\r]/.test(v)?"'"+v:v};
 const rows=[["Code","Date","Name","Phone","Notes","Files","Total pages","Colour pages","B&W pages","Total (RM)","Status","Paid"],
  ...list.map(o=>{let b=0,k=0;o.files.forEach(f=>{const p=f.pages*f.copies;if(f.colour==="bw")b+=p;else k+=p});
   return[o.code,o.created_at,o.name,o.phone,o.notes||"",o.files.map(f=>f.name).join(" | "),b+k,k,b,Number(o.total).toFixed(2),L(o.state),o.paid?"Yes":"No"]})]
  .map((r,i)=>i?r.map(safe):r);
 const blob=new Blob(["\ufeff"+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(",")).join("\n")],{type:"text/csv;charset=utf-8"});
 const a=el("a",{href:URL.createObjectURL(blob),download:"orders-"+new Date().toISOString().slice(0,10)+".csv"});
 document.body.append(a);a.click();a.remove();
};

/* ----- Deep links: #pay and re-run tracking with live features ----- */
if(location.hash==="#pay")tab("B");
const hm2=location.hash.match(/^#track-([A-Za-z0-9]{6})$/);
if(hm2)check(hm2[1].toUpperCase());
})();
