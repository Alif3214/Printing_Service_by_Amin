/* pro.js : Pro upgrades for Printing Service by Amin. Loads AFTER app.js. Nothing in app.js is removed. */
(function(){
"use strict";
if(!window.__appReady)return;

const WA_NUM="60187771477";
let bigBusy=0; /* >0 while a big PDF is being shrunk: Submit stays off */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const flash=t=>{toast(t);clearTimeout(flash.t);flash.t=setTimeout(()=>{const e=$("toast");e&&e.classList.add("hide")},5000)};
const buzz=()=>{try{beep();navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}};
const html=(s,cls)=>{const d=el("div",{cls:cls||""});d.innerHTML=s;return d};

/* ---------- Theme colours, favicon + home-screen icon ---------- */
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function favicon(){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+cssv("--g1")+'"/><stop offset="1" stop-color="'+cssv("--g3")+'"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#g)"/><g transform="translate(9 9) scale(.72)"><rect x="19" y="7" width="26" height="18" rx="3" fill="#fff" stroke="#0b1b3f" stroke-width="2.5"/><rect x="7" y="22" width="50" height="26" rx="9" fill="#0b1b3f"/><rect x="17" y="37" width="30" height="20" rx="3" fill="#fff" stroke="#0b1b3f" stroke-width="2.5"/><circle cx="47" cy="30" r="2.6" fill="'+cssv("--rc-acc")+'"/><path d="M23 44h18M23 50h11" stroke="#0b1b3f" stroke-width="2.5" stroke-linecap="round"/></g></svg>';
 const url="data:image/svg+xml,"+encodeURIComponent(svg);
 document.querySelectorAll("link[data-pro-ic]").forEach(x=>x.remove());
 const ic=document.createElement("link");ic.rel="icon";ic.type="image/svg+xml";ic.href=url;ic.dataset.proIc="1";document.head.append(ic);
 try{const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=c.height=180;c.getContext("2d").drawImage(im,0,0,180,180);const a=document.createElement("link");a.rel="apple-touch-icon";a.href=c.toDataURL("image/png");a.dataset.proIc="1";document.head.append(a)}catch(e){}};im.src=url}catch(e){}
}
function themeMeta(){const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=cssv("--bg")||m.content}
favicon();themeMeta();


/* ---------- Theme picker: every visitor can choose a look (saved on their device) ---------- */
const THEMES=[["aurora","Aurora","#7c3aed","#ec4899"],["ocean","Ocean","#0284c7","#14b8a6"],["emerald","Emerald","#065f46","#84cc16"],["sunset","Sunset","#dc2626","#f59e0b"],["rose","Rose","#9f1239","#fb7185"],["graphite","Graphite","#18181b","#a3e635"]];
const curTheme=()=>{const t=document.documentElement.getAttribute("data-theme");return THEMES.some(x=>x[0]===t)?t:"aurora"};
function setTheme(id){
 try{localStorage.setItem("pa_theme",id)}catch(e){}
 document.documentElement.setAttribute("data-theme",id);favicon();themeMeta();
 document.querySelectorAll(".thm-p button").forEach(b=>b.classList.toggle("cur",b.textContent===(THEMES.find(x=>x[0]===id)||[])[1]));
}
(function(){
 const PAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.1" fill="currentColor"/><circle cx="10.5" cy="7.2" r="1.1" fill="currentColor"/><circle cx="15" cy="7.4" r="1.1" fill="currentColor"/></svg>';
 const box=el("div",{cls:"thm"});
 const close=()=>{box.classList.remove("open");btn.setAttribute("aria-expanded","false")};
 const btn=el("button",{type:"button",cls:"thm-b","aria-label":"Choose theme colour","aria-expanded":"false",on:{click:e=>{e.stopPropagation();const o=box.classList.toggle("open");btn.setAttribute("aria-expanded",String(o))}}});
 btn.innerHTML=PAL;
 const panel=el("div",{cls:"thm-p",role:"group","aria-label":"Theme colours",on:{click:e=>e.stopPropagation()}},
  el("div",{cls:"thm-t"},"Choose your theme"),
  THEMES.map(t=>el("button",{type:"button",cls:t[0]===curTheme()?"cur":"",style:"background:linear-gradient(135deg,"+t[2]+","+t[3]+")",on:{click:()=>{setTheme(t[0]);setTimeout(close,250)}}},t[1])));
 box.append(btn,panel);document.body.append(box);
 document.addEventListener("click",close);
 document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
})();

/* ---------- Confetti ---------- */
function confetti(){
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const cv=el("canvas",{cls:"confetti"});cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);
 const x=cv.getContext("2d"),cols=[cssv("--g1"),cssv("--g3"),"#22c55e","#38bdf8","#f59e0b",cssv("--rc-acc")];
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
 if(files.some(f=>f.bad)||bigBusy)$("go").disabled=true;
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


/* ---------- Big PDFs: shrink in the browser so they fit the server limit ---------- */
/* Every page is drawn and saved as a JPEG inside a new PDF (page size is kept). Text stays sharp enough to print, but can no longer be selected. */
const MBYTES=1048576;
const LEVELS=[{long:1754,q:.75},{long:1400,q:.62},{long:1100,q:.5}]; /* about 150, 120 and 95 dpi on A4 */
async function shrinkPdf(file,L,cap,onPage,st){
 const lib=await loadPdf();
 const doc=await lib.getDocument({data:await file.arrayBuffer()}).promise;
 const N=doc.numPages,enc=new TextEncoder(),parts=[],offs=[];let len=0;
 const put=x=>{const u=typeof x==="string"?enc.encode(x):x;parts.push(u);len+=u.length};
 put("%PDF-1.4\n");put(new Uint8Array([37,226,227,207,211,10]));
 const kids=[];for(let k=0;k<N;k++)kids.push((3+3*k)+" 0 R");
 offs[1]=len;put("1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
 offs[2]=len;put("2 0 obj\n<</Type/Pages/Kids["+kids.join(" ")+"]/Count "+N+">>\nendobj\n");
 const cv=document.createElement("canvas"),ctx=cv.getContext("2d");
 try{
  for(let k=0;k<N;k++){
   if(st.cancel)return null;
   const pg=await doc.getPage(k+1),v1=pg.getViewport({scale:1}),W=v1.width,H=v1.height;
   const vp=pg.getViewport({scale:Math.min(3,L.long/Math.max(W,H))});
   cv.width=Math.max(1,Math.ceil(vp.width));cv.height=Math.max(1,Math.ceil(vp.height));
   ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height); /* white page, otherwise JPEG turns see-through areas black */
   await pg.render({canvasContext:ctx,viewport:vp}).promise;
   const jb=await new Promise(r=>cv.toBlob(r,"image/jpeg",L.q));
   if(!jb)throw new Error("Cannot make the image");
   const jpg=new Uint8Array(await jb.arrayBuffer());
   pg.cleanup&&pg.cleanup();
   const pid=3+3*k,cid=pid+1,iid=pid+2,w=W.toFixed(2),h=H.toFixed(2),cs="q "+w+" 0 0 "+h+" 0 0 cm /Im0 Do Q";
   offs[pid]=len;put(pid+" 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+w+" "+h+"]/Resources<</XObject<</Im0 "+iid+" 0 R>>>>/Contents "+cid+" 0 R>>\nendobj\n");
   offs[cid]=len;put(cid+" 0 obj\n<</Length "+cs.length+">>\nstream\n"+cs+"\nendstream\nendobj\n");
   offs[iid]=len;put(iid+" 0 obj\n<</Type/XObject/Subtype/Image/Width "+cv.width+"/Height "+cv.height+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+jpg.length+">>\nstream\n");put(jpg);put("\nendstream\nendobj\n");
   onPage(k+1,N);
   if(k>=2&&k<N-1&&len/(k+1)*N>cap*1.15)return{over:true}; /* clearly will not fit at this level: try a stronger one */
  }
 }finally{cv.width=cv.height=0;doc.destroy&&doc.destroy()}
 const M=3+3*N-1; /* objects 1..M, plus the free entry 0 */
 const xr=len;let x="xref\n0 "+(M+1)+"\n0000000000 65535 f \n";
 for(let i=1;i<=M;i++)x+=String(offs[i]).padStart(10,"0")+" 00000 n \n";
 put(x+"trailer\n<</Size "+(M+1)+"/Root 1 0 R>>\nstartxref\n"+xr+"\n%%EOF\n");
 return{blob:new Blob(parts,{type:"application/pdf"})};
}
async function handleBig(f){
 const name=f.name,sz=f.size,cap=Math.floor(MAXB*.97);
 if(files.length>=10){msg("sm","Skipped: "+name+" (max 10 files per order)",1);return}
 if(sz>400*MBYTES){msg("sm","Skipped: "+name+" ("+Math.round(sz/MBYTES)+" MB is too big to shrink here. Please send it on WhatsApp.)",1);return}
 const st={cancel:false},bar=el("i"),lab=el("span",{},"Starting..."),stop=el("button",{type:"button",cls:"g",on:{click:()=>{st.cancel=true;stop.disabled=true}}},"Cancel");
 bigBusy++;$("go").disabled=true;
 msg("sm",[el("div",{},el("b",{},"Making "+name+" smaller")),el("div",{cls:"mut"},Math.round(sz/MBYTES)+" MB is over the "+MAXB/MBYTES+" MB limit. Please keep this page open."),el("div",{cls:"pbar run"},bar),el("div",{cls:"mut"},lab),stop]);
 let res=null,err=null;
 try{
  for(let li=0;li<LEVELS.length&&!res&&!st.cancel;li++){
   const r=await shrinkPdf(f,LEVELS[li],cap,(k,N)=>{bar.style.width=Math.round(k/N*100)+"%";lab.textContent="Page "+k+" of "+N+(li?" (pass "+(li+1)+" of "+LEVELS.length+")":"")},st);
   if(r&&r.blob){if(r.blob.size<=cap)res=r.blob;else if(li===LEVELS.length-1)res={tooBig:r.blob.size}}
   else if(r&&r.over&&li===LEVELS.length-1)res={tooBig:cap+1};
  }
 }catch(e){err=e}
 bigBusy--;
 if(st.cancel){renderFiles();msg("sm","Cancelled. "+name+" was not added.",1);return}
 if(err){renderFiles();msg("sm",err&&err.name==="PasswordException"?"Password-protected PDF. Please remove the password and upload again.":"Could not shrink "+name+" on this device. Please send it on WhatsApp, or use a smaller PDF.",1);return}
 if(!res||res.tooBig){renderFiles();msg("sm",name+" is still over "+MAXB/MBYTES+" MB after shrinking. Please send it on WhatsApp (018-7771477) or split the PDF into parts.",1);return}
 const nf=new File([res],name.replace(/\.pdf$/i,"")+" (compressed).pdf",{type:"application/pdf"});
 files.push({file:nf,pages:"",copies:1,colour:"bw",sides:1});
 renderFiles();
 msg("sm",[el("div",{cls:"okh"},ico(CHECK),el("b",{},"Ready to submit")),el("div",{cls:"mut"},name+": "+Math.round(sz/MBYTES)+" MB → "+(res.size/MBYTES).toFixed(1)+" MB. Pages are saved as images, so text cannot be selected, but it prints fine.")]);
}
let bigQ=Promise.resolve();
window.proBig=f=>{bigQ=bigQ.then(()=>handleBig(f)).catch(()=>{bigBusy=Math.max(0,bigBusy)});return bigQ};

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
 if(typeof up==="function")P0.upload=async function(...a){const r=await up.apply(this,a);if(prog.on&&r&&!r.error)prog.add((a[1]&&a[1].size)||0);if(r&&r.error&&/maximum allowed size|payload too large|exceeded|413/i.test(String(r.error.message||r.error.statusCode||""))){try{r.error.message="One file is too big for the server. Please make it under "+MAXB/1048576+" MB, or send it on WhatsApp."}catch(e){}}return r};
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

/* ----- Orders: tidy filter panel, sort, bulk actions ----- */
window.vOrders=function(c){
 const cnt=s=>s==="Semua"?AL.length:AL.filter(o=>o.state===s).length;
 c.append(el("div",{cls:"stats"},stat(AL.length,"Total orders"),stat(AL.filter(o=>o.state!==ST[3]).length,"In progress"),stat(rm(sumT(AL.filter(o=>o.paid))),"Paid"),stat(rm(sumT(AL.filter(o=>!o.paid))),"Unpaid")));
 const SHORT={"Semua":"All","Diterima":"Received","Sedang print":"Printing","Siap, boleh ambil":"Ready","Selesai":"Completed"};
 const st=el("div",{cls:"fst"});
 ["Semua",...ST].forEach(s=>st.append(el("button",{type:"button",cls:q===s?"y":"g",on:{click:()=>{q=s;renderAV()}}},el("span",{},SHORT[s]),el("b",{},String(cnt(s))))));
 const mk=(val,opts,fn,label)=>el("label",{cls:"fsl"},el("small",{},label),el("select",{on:{change:e=>fn(e.target.value)}},opts.map(([v,l])=>el("option",{value:v,selected:v===val},l))));
 const sel=el("div",{cls:"fsel"},
  mk(pPay,[["all","Any"],["unpaid","Unpaid"],["paid","Paid"]],v=>{pPay=v;listOrders()},"Payment"),
  mk(pRng,[["all","All time"],["today","Today"],["7d","Last 7 days"],["month","This month"]],v=>{pRng=v;listOrders()},"Date"),
  mk(pSort,[["new","Newest first"],["old","Oldest first"],["top","Highest total"]],v=>{pSort=v;listOrders()},"Sort"));
 const tools=el("div",{cls:"ftools"},
  el("button",{type:"button",cls:"g",on:{click:refresh}},"Refresh"),
  el("button",{type:"button",cls:"g",on:{click:()=>{shown.forEach(o=>SEL.add(o.code));listOrders()}}},"Select shown"),
  el("button",{type:"button",cls:"g",on:{click:()=>csv(shown.length?shown:AL)}},"Export CSV"));
 const se=el("input",{type:"search",cls:"srch",id:"osrch",placeholder:"Search name, phone, code or notes",value:qs,on:{input:e=>{qs=e.target.value;listOrders()}}});
 const head=el("div",{cls:"fph"},el("b",{},"Orders"),el("button",{type:"button",cls:"linkish",on:{click:async()=>{await sb.auth.signOut();adminAuthed=false;loadAdmin()}}},"Sign out"));
 c.append(el("div",{cls:"card fp"},head,se,el("div",{cls:"fcap"},"Status"),st,el("div",{cls:"fcap"},"Filter"),sel,tools),
  el("div",{id:"bulk",cls:"bulk glass"}),el("div",{id:"ol"}));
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

/* ----- Receipt: shareable link + WhatsApp message ----- */
const b64e=o=>{const by=new TextEncoder().encode(JSON.stringify(o));let s="";by.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64d=t=>{const s=atob(t.replace(/-/g,"+").replace(/_/g,"/"));const by=Uint8Array.from(s,x=>x.charCodeAt(0));return JSON.parse(new TextDecoder().decode(by))};
const maskPh=p=>{const d=String(p||"").replace(/\D/g,"");return d.length>6?d.slice(0,3)+"-***"+d.slice(-4):""};
const rcData=o=>({c:o.code,n:o.name,p:maskPh(o.phone),d:o.created_at,i:new Date().toISOString(),t:Number(o.total)||0,k:o.paid?1:0,
 f:o.files.map(f=>[String(f.name).slice(0,48),f.pages,f.copies,f.colour,f.sides,f.cost])});
const rcUrl=o=>SITE()+"#receipt="+b64e({...rcData(o),k:1}); /* link is only sent once payment is received */
function rcParse(t){
 try{
  const d=b64d(t);if(!d||typeof d!=="object"||!/^[A-Za-z0-9]{6}$/.test(String(d.c))||!Array.isArray(d.f)||d.f.length>30)return null;
  const num=x=>{x=Number(x);return isFinite(x)?x:0};
  return{c:String(d.c).toUpperCase(),n:String(d.n||"").slice(0,80),p:String(d.p||"").slice(0,20),d:String(d.d||""),i:String(d.i||""),t:num(d.t),k:d.k?1:0,
   f:d.f.map(a=>({n:String(a[0]||"file.pdf").slice(0,60),p:Math.max(0,num(a[1])),c:Math.max(1,num(a[2])),col:a[3]==="col"?"col":"bw",s:Number(a[4])===2?2:1,$:num(a[5])}))};
 }catch(e){return null}
}
function waReceiptUrl(o){
 const first=String(o.name||"").trim().split(/\s+/)[0]||"there";
 const when=new Date(o.created_at).toLocaleString("en-MY",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"});
 const lines=["\u{1F9FE} *PAYMENT RECEIPT*","*Printing Service by Amin*","━━━━━━━━━━━━","",
  "Hi "+first+" \u{1F44B} Thank you! Your payment is received ✅","",
  "\u{1F516} Order: *"+o.code+"*","\u{1F4C5} "+when,"",
  ...o.files.map(f=>"\u{1F4C4} *"+f.name+"*\n      "+f.pages+" pages × "+f.copies+" · "+(f.colour==="bw"?"B&W":"Colour")+" · "+sideTxt(f)+"  —  "+rm(f.cost)),"",
  "\u{1F4B0} *TOTAL PAID: "+rm(o.total)+"*","━━━━━━━━━━━━","",
  "\u{1F517} Full receipt (save as PDF):",rcUrl(o),"",
  "\u{1F4CD} Track your order:",SITE()+"#track-"+o.code,"",
  "We'll message you when it's ready for pick-up. Thank you! \u{1F64F}"];
 return "https://wa.me/"+wa(o.phone)+"?text="+encodeURIComponent(lines.join("\n"));
}
const ICON='<svg viewBox="0 0 64 64"><rect x="19" y="7" width="26" height="18" rx="3" fill="#fff" stroke="#0b1b3f" stroke-width="2.5"/><rect x="7" y="22" width="50" height="26" rx="6" fill="#0b1b3f"/><rect x="19" y="38" width="26" height="19" rx="3" fill="#fff" stroke="#0b1b3f" stroke-width="2.5"/><circle cx="48" cy="31" r="2.5" style="fill:var(--rc-acc)"/></svg>';
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function closeRc(){
 const r=$("rcv");if(r)r.remove();document.body.style.overflow="";document.removeEventListener("keydown",rcKey);
 if(/^#receipt=/.test(location.hash))try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
}
function rcKey(e){if(e.key==="Escape")closeRc()}
/* d = receipt data; o = full order (admin only, enables WhatsApp send) */
function showReceipt(d,o){
 closeRc();
 const paid=!!d.k,dt=x=>{const v=new Date(x);return isNaN(v)?"":v.toLocaleString("en-MY",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"})};
 const first=(d.n||"").trim().split(/\s+/)[0]||"there";
 let qr="";try{qr=qrCanvas(SITE()+"#track-"+d.c).toDataURL("image/png")}catch(e){}
 const items=d.f.map(f=>'<div class="rci"><div class="rci1"><b>'+esc(f.n)+'</b><span>'+rm(f.$)+'</span></div><div class="rci2"><i>'+esc(f.p)+' page'+(f.p===1?"":"s")+' × '+esc(f.c)+'</i><i>'+(f.col==="bw"?"B&amp;W":"Colour")+'</i><i>'+esc(sideTxt({sides:f.s,pages:f.p}))+'</i></div></div>').join("");
 const card=html(
  '<div class="rch"><span class="rcic">'+ICON+'</span><div><b>Printing Service</b><span class="rcby">by Amin</span></div><em>'+(paid?"PAYMENT RECEIPT":"ORDER SUMMARY")+'</em></div>'+
  '<div class="rcb">'+
   '<div class="rcst '+(paid?"ok":"wait")+'"><span>'+(paid?TICK:"!")+'</span>'+(paid?"Payment received":"Awaiting payment")+'</div>'+
   '<div class="rcam"><small>'+(paid?"Amount paid":"Amount due")+'</small><b>'+rm(d.t)+'</b></div>'+
   '<p class="rcth">'+(paid?"Thank you, "+esc(first)+"! 🙏":"Hi "+esc(first)+", please pay by QR and show your receipt.")+'</p>'+
   '<dl class="rcd"><div><dt>Receipt no.</dt><dd class="mono">'+esc(d.c)+'</dd></div><div><dt>Order date</dt><dd>'+esc(dt(d.d))+'</dd></div><div><dt>Customer</dt><dd>'+esc(d.n)+'</dd></div>'+(d.p?'<div><dt>Phone</dt><dd>'+esc(d.p)+'</dd></div>':'')+(d.i?'<div><dt>Issued</dt><dd>'+esc(dt(d.i))+'</dd></div>':'')+'</dl>'+
   '<div class="rcsep"></div><div class="rcit">'+items+'</div>'+
   '<div class="rctot"><span>'+(paid?"Total paid":"Total due")+'</span><b>'+rm(d.t)+'</b></div>'+
   (qr?'<div class="rcqr"><img src="'+qr+'" alt="QR to track order"><p><b>Track your order</b>Scan the QR, or open the link sent on WhatsApp. Show this receipt at pick-up.</p></div>':'')+
   '<div class="rcft">Questions? WhatsApp <b>018-7771477</b><br>Thank you for choosing Printing Service by Amin</div>'+
  '</div><div class="rcz"></div>',"rcp");
 const acts=el("div",{cls:"rcv-act"});
 if(o)acts.append(el("a",{cls:"btn wa",href:waReceiptUrl(o),target:"_blank",rel:"noopener"},"Send on WhatsApp"));
 else acts.append(el("a",{cls:"btn wa",href:"#track-"+d.c,on:{click:e=>{e.preventDefault();closeRc();tab("C");$("ck").value=d.c;$("ckb").click()}}},"Track my order"));
 acts.append(el("button",{type:"button",cls:"pr",on:{click:()=>window.print()}},"Save / Print PDF"),el("button",{type:"button",cls:"cl",on:{click:closeRc}},"Close"));
 const wrap=el("div",{id:"rcv",cls:"rcv",role:"dialog","aria-modal":"true","aria-label":"Receipt "+d.c,on:{click:e=>{if(e.target.id==="rcv"||e.target.classList.contains("rcv-in"))closeRc()}}},el("div",{cls:"rcv-in"},card,acts));
 document.body.append(wrap);document.body.style.overflow="hidden";wrap.scrollTop=0;document.addEventListener("keydown",rcKey);
}
window.receipt=function(o){showReceipt(rcParse(b64e(rcData(o))),o)};
/* small sheet used when the browser blocks the WhatsApp pop-up */
function sendSheet(o){
 const w=el("div",{id:"rcv",cls:"rcv sheet",role:"dialog","aria-modal":"true",on:{click:e=>{if(e.target.id==="rcv")closeRc()}}},
  el("div",{cls:"rcv-in"},el("div",{cls:"sheetb"},el("div",{cls:"okh"},ico(CHECK),el("b",{},"Marked as paid")),el("p",{},"Send the receipt to "+o.name+" on WhatsApp?"),
   el("div",{cls:"rcv-act"},el("a",{cls:"btn wa",href:waReceiptUrl(o),target:"_blank",rel:"noopener",on:{click:()=>setTimeout(closeRc,300)}},"Send receipt"),el("button",{type:"button",cls:"cl",on:{click:closeRc}},"Later")))));
 document.body.append(w);
}

/* ----- Order card (tidy layout, customer note highlighted) ----- */
window.orderCard=function(o){
 const idx=ST.indexOf(o.state);
 const upd2=async p=>{const {error}=await sb.from("orders").update(p).eq("code",o.code);if(error)alert(error.message);else refresh()};
 const setPaid=async()=>{
  const will=!o.paid;let w=null;
  if(will){try{w=window.open("","_blank")}catch(e){}}  /* opened inside the tap so the browser allows it */
  const {error}=await sb.from("orders").update({paid:will}).eq("code",o.code);
  if(error){if(w)w.close();alert(error.message);return}
  if(will){if(w){w.location=waReceiptUrl(o)}else sendSheet(o)}
  refresh();
 };
 const chk=el("input",{type:"checkbox",cls:"selchk",title:"Select",checked:SEL.has(o.code),on:{change:e=>{e.target.checked?SEL.add(o.code):SEL.delete(o.code);bulkUI()}}});
 const sel=el("select",{cls:"stsel","aria-label":"Order status",on:{change:e=>upd2({state:e.target.value})}});
 ST.forEach(s=>{const x=el("option",{value:s},L(s));if(s===o.state)x.selected=true;sel.append(x)});
 const due=o.state!==ST[3]&&Date.now()-new Date(o.created_at)>864e5;
 const cell=(k,v,sub)=>el("div",{},el("small",{},k),el("b",{},v),sub?el("em",{},sub):null);
 const placed=new Date(o.created_at).toLocaleString("en-MY",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
 const text="Hi "+o.name+", your order "+o.code+" is now: "+L(o.state)+". Total: "+rm(o.total)+". Track it here: "+SITE()+"#track-"+o.code+" - Printing Service by Amin";
 const rt="Hi "+o.name+", a friendly reminder that order "+o.code+" ("+rm(o.total)+") is not paid yet. You can pay by QR here: "+SITE()+"#pay . Thank you! - Printing Service by Amin";
 const openFile=async f=>{const w=window.open("","_blank");const {data,error}=await sb.storage.from("pdfs").createSignedUrl(f.path,3600);if(error){w&&w.close();alert(error.message)}else if(w)w.location=data.signedUrl};
 return el("div",{cls:"card ord"+(due?" odue":"")},
  el("div",{cls:"oh"},el("div",{cls:"lft"},chk,el("div",{cls:"who"},el("b",{},o.name),el("span",{cls:"codetag mono"},o.code))),el("span",{cls:"pill"+(o.paid?" ok":" bad")},o.paid?"Paid":"Unpaid")),
  el("div",{cls:"om"},cell("Phone",o.phone),cell("Placed",AGE(o.created_at),placed),cell("Pages",String(pagesOf(o)))),
  due?el("div",{},el("span",{cls:"tag"},"Waiting over 24h")):null,
  o.notes?el("div",{cls:"onote"},el("small",{},"Customer note"),el("b",{},o.notes)):null,
  el("div",{cls:"ofiles"},o.files.map(f=>el("div",{cls:"ofile"},
   el("div",{cls:"of1"},el("button",{type:"button",cls:"linkbtn",on:{click:()=>openFile(f)}},f.name),el("b",{},rm(f.cost))),
   el("div",{cls:"of2"},el("i",{},f.pages+" pages × "+f.copies),el("i",{},f.colour==="bw"?"B&W":"Colour"),el("i",{},sideTxt(f)))))),
  el("div",{cls:"otot"},el("span",{},"Total"),el("b",{},rm(o.total))),
  el("div",{cls:"oa"},
   el("div",{cls:"oa1"},sel,idx>-1&&idx<3?el("button",{type:"button",cls:"y big",on:{click:()=>patch([o.code],{state:ST[idx+1]})}},"→ "+L(ST[idx+1])):null),
   el("div",{cls:"oa2"},
    el("button",{type:"button",cls:o.paid?"g":"y",on:{click:setPaid}},o.paid?"Mark as unpaid":"Mark as paid"),
    o.paid?el("a",{cls:"btn wa",href:waReceiptUrl(o),target:"_blank",rel:"noopener"},"Send receipt"):el("a",{cls:"btn t",href:"https://wa.me/"+wa(o.phone)+"?text="+encodeURIComponent(rt),target:"_blank",rel:"noopener"},"Remind"),
    el("a",{cls:"btn t",href:"https://wa.me/"+wa(o.phone)+"?text="+encodeURIComponent(text),target:"_blank",rel:"noopener"},"WhatsApp"),
    el("button",{type:"button",cls:"g",on:{click:()=>receipt(o)}},"Receipt"),
    el("button",{type:"button",cls:"g dng",on:{click:async()=>{if(!confirm("Delete order "+o.code+"?"))return;await sb.storage.from("pdfs").remove(o.files.map(f=>f.path));await sb.from("orders").delete().eq("code",o.code);refresh()}}},"Delete"))));
};

/* ----- Board (stacked top to bottom, drag and drop or arrows) ----- */
window.vBoard=function(c){
 c.append(el("div",{cls:"hint"},"Each status is a section, from top to bottom. Tap the arrows to move an order, or drag a card to another section on a computer."));
 const board=el("div",{cls:"board"});
 ST.forEach((s,i)=>{
  const all=AL.filter(o=>o.state===s),list=i===3?all.slice(0,15):all;
  const col=el("details",{cls:"bcol s"+i,open:i<3});
  col.append(el("summary",{cls:"bh"},el("span",{cls:"dot"}),el("b",{},L(s)),el("span",{cls:"cnt"},String(all.length))));
  col.addEventListener("dragover",e=>{e.preventDefault();col.classList.add("over")});
  col.addEventListener("dragleave",()=>col.classList.remove("over"));
  col.addEventListener("drop",e=>{e.preventDefault();col.classList.remove("over");const code=e.dataTransfer.getData("text/plain"),o=AL.find(x=>x.code===code);if(o&&o.state!==s)patch([code],{state:s})});
  list.forEach(o=>{
   const card=el("div",{cls:"bcard",draggable:true},
    el("div",{cls:"bmain"},
     el("div",{cls:"t1"},el("b",{},o.name),el("span",{cls:"codetag mono"},o.code),el("span",{cls:"pill"+(o.paid?" ok":" bad")},o.paid?"Paid":"Unpaid")),
     el("small",{},o.files.length+" file"+(o.files.length>1?"s":"")+" · "+pagesOf(o)+" pages · "+rm(o.total)+" · "+AGE(o.created_at)),
     o.notes?el("div",{cls:"bnote"},o.notes):null),
    el("div",{cls:"acts"},
     i>0?el("button",{type:"button",cls:"g",title:"Move back",on:{click:()=>patch([o.code],{state:ST[i-1]})}},"← "+L(ST[i-1])):null,
     i<3?el("button",{type:"button",cls:"y",title:"Move forward",on:{click:()=>patch([o.code],{state:ST[i+1]})}},"→ "+L(ST[i+1])):null,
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
 const spark='<svg viewBox="0 0 '+W+' '+Ht+'" preserveAspectRatio="none" class="spark"><polygon points="0,'+Ht+' '+line+' '+W+','+Ht+'" style="fill:var(--ring)"/><polyline points="'+line+'" style="fill:none;stroke:var(--yel);stroke-width:2.5;stroke-linejoin:round"/></svg>';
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
 w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Poster - Printing Service by Amin</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Segoe UI",Inter,sans-serif;background:#fff;color:'+cssv('--rc-dark')+'}.p{width:210mm;min-height:297mm;margin:0 auto;padding:18mm 16mm;text-align:center;background:linear-gradient('+cssv('--rc-soft')+',#fff)}h1{margin:0;font-size:44px;letter-spacing:-.02em}.by{display:inline-block;background:linear-gradient(135deg,'+cssv('--g1')+','+cssv('--g3')+');color:#fff;padding:2px 18px;border-radius:99px;font-style:italic;font-weight:800;font-size:26px;margin-top:6px}h2{font-size:30px;margin:24px 0 6px}img{width:90mm;height:90mm;border:6px solid '+cssv('--rc-dark')+';border-radius:18px;margin:10px 0;background:#fff}table{margin:14px auto;border-collapse:collapse;font-size:22px}td,th{padding:8px 22px;border-bottom:2px solid '+cssv('--rc-line')+'}th{text-align:left}.s{display:flex;gap:10px;justify-content:center;margin-top:18px;font-weight:700;font-size:18px}.s div{background:'+cssv('--rc-dark')+';color:#fff;padding:12px 16px;border-radius:14px}.w{margin-top:18px;font-size:22px;font-weight:700}button{margin:18px auto;display:block;padding:12px 26px;border:0;border-radius:99px;background:'+cssv('--rc-dark')+';color:#fff;font-size:16px;font-weight:600}@media print{.np{display:none}}</style></head><body><div class="p"><h1>Printing Service</h1><span class="by">by Amin</span><h2>Scan. Upload your PDF. Pick up.</h2>'+(qr?'<img src="'+qr+'" alt="QR">':'')+'<table><tr><th></th><th>Single-sided</th><th>Double-sided</th></tr><tr><th>Black &amp; white</th><td>RM0.30 / page</td><td>RM0.60 / sheet</td></tr><tr><th>Colour</th><td>RM0.60 / page</td><td>RM1.20 / sheet</td></tr></table><div class="s"><div>1. Submit PDF</div><div>2. Pay by QR</div><div>3. Pick up</div></div><div class="w">WhatsApp 018-7771477</div></div><button class="np" onclick="window.print()">Print / Save as PDF</button></body></html>');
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
const rcm=location.hash.match(/^#receipt=([A-Za-z0-9_-]+)$/);
if(rcm){const d=rcParse(rcm[1]);if(d)showReceipt(d,null)}
window.addEventListener("hashchange",()=>{const m=location.hash.match(/^#receipt=([A-Za-z0-9_-]+)$/);if(m){const d=rcParse(m[1]);if(d)showReceipt(d,null)}});
const hm2=location.hash.match(/^#track-([A-Za-z0-9]{6})$/);
if(hm2)check(hm2[1].toUpperCase());
})();
