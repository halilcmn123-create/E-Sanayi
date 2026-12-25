"use strict";
/* ================= Yardımcılar ================= */
const $=s=>document.querySelector(s);
const app=$("#app");
const ANDROID_APP=location.hostname==="appassets.androidplatform.net";
/* claude.ai önizlemesinde dosya indirme ve kurulum çalışmaz; ilgili düğmeler gizlenir */
const PREVIEW=!!window.ONIZLEME;
const LS={
 get(k,d){try{const v=localStorage.getItem("ar_"+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem("ar_"+k,JSON.stringify(v));return true}catch(e){return false}},
 del(k){try{localStorage.removeItem("ar_"+k)}catch(e){}},
 keys(){try{return Object.keys(localStorage).filter(k=>k.startsWith("ar_")).map(k=>k.slice(3))}catch(e){return[]}}
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Arama için: büyük/küçük harf, Türkçe I/ı/İ ve aksanlar (ë, é, ç, ş…) farkını yok say */
const _nm=new Map(),TRH={"ç":"c","ğ":"g","ı":"i","ö":"o","ş":"s","ü":"u","â":"a","î":"i","û":"u"},norm=s=>{s=String(s??"");let r=_nm.get(s);if(r===undefined){/* sık Türkçe harfler elle çevrilir: telefonda kat kat hızlı */r=(s.indexOf("İ")<0?s:s.replace(/İ/g,"i")).toLowerCase();if(/[^\x00-\x7f]/.test(r)){r=r.replace(/[çğıöşüâîû]/g,c=>TRH[c]);if(/[\u00c0-\u036f]/.test(r))r=r.normalize("NFD").replace(/[\u0300-\u036f]/g,"")}if(s.length<200)_nm.set(s,r)}return r};
/* Arama kutuları her harfte değil, yazmaya kısa bir ara verince çalışır */
const bekle=(f,ms=180)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const go=h=>{location.hash=h};
const tl=n=>Math.round(n).toLocaleString("tr-TR")+" ₺";
const linkify=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>`);
const day=t=>new Date(t).toLocaleDateString("tr-TR");
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2200)}
function clearCache(){LS.keys().filter(k=>k.startsWith("nh3_")).forEach(k=>LS.del(k))}
/* Her kayıt buradan geçer: başarısızsa kullanıcıya söylenir, "kaydedildi" denmez */
function save(k,v){if(LS.set(k,v))return true;clearCache();if(LS.set(k,v))return true;toast("Kaydedilemedi: cihaz depolaması dolu veya kapalı");return false}

/* ================= Saklanan verinin doğrulanması ================= */
const SEV={guvenlik:"Güvenlik riski",maliyetli:"Maliyetli",kozmetik:"Kozmetik"};
const OBD_RE=/^[PBCU][0-9A-F]{4}$/;
const str=(s,n)=>typeof s==="string"?s.slice(0,n):"";
const num=x=>{const n=Number(x);return Number.isFinite(n)&&n>=0?n:0};
const dateStr=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?s:"";
const numStr=x=>x===""||x==null?"":String(num(x));
const okKey=k=>typeof k==="string"&&/^[A-Za-z0-9-]{1,240}$/.test(k);
const obj=(o,fn)=>Object.fromEntries(Object.entries(o&&typeof o==="object"&&!Array.isArray(o)?o:{}).filter(([k])=>okKey(k)).map(([k,v])=>[k,fn(v)]));
const arr=(a,fn)=>(Array.isArray(a)?a:[]).slice(0,1000).map(fn).filter(Boolean);
function cleanIssue(x){if(!x||!/^u\d+$/.test(x.id)||!str(x.baslik,200))return null;
 const it={id:x.id,baslik:str(x.baslik,200),belirti:str(x.belirti,2000),km:str(x.km,60),obd:arr(x.obd,o=>OBD_RE.test(o)?o:null),sev:Object.keys(SEV).includes(x.sev)?x.sev:"maliyetli",maliyet:Math.min(3,Math.max(1,Math.round(num(x.maliyet))||1)),cozum:arr(x.cozum,c=>str(c,2000)||null),yt:str(x.yt||x.baslik,200),kullanici:true,etiket:[]};
 if(Array.isArray(x.motor))it.motor=x.motor.filter(okKey);else if(okKey(x.varyant))it.varyant=x.varyant;else return null;
 return it}
const VKEY=/^[ydvcmztlso]:[\w-]{1,24}$/;
const CLEAN={
 garaj:v=>[...new Set((Array.isArray(v)?v:[v]).filter(okKey))].slice(0,10),
 aracEklendi:v=>!!v,
 gorunum:v=>obj(v,o=>({web:cleanWeb(o&&o.web),renk:/^#[0-9a-f]{6}$/.test((o&&o.renk)||"")?o.renk:"",foto:/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test((o&&o.foto)||"")?o.foto:""})),
 issues:v=>arr(v,cleanIssue),
 comments:v=>obj(v,l=>arr(l,c=>c&&{m:str(c.m,4000),t:num(c.t),img:/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.img||"")?c.img:null})),
 costs:v=>obj(v,l=>arr(l,c=>c&&num(c.tl)>0?{tl:num(c.tl),yer:str(c.yer,60),sehir:str(c.sehir,60),t:num(c.t)}:null)),
 votes:v=>obj(v,o=>({b:!!(o&&o.b),y:!!(o&&o.y)})),
 bilgi:v=>obj(v,o=>({km:numStr(o&&o.km),yagKm:numStr(o&&o.yagKm),aralik:numStr(o&&o.aralik)})),
 gunlukler:v=>obj(v,l=>arr(l,x=>x&&{n:str(x.n,300),km:numStr(x.km),tl:numStr(x.tl),d:dateStr(x.d),usd:numStr(x.usd),alt:numStr(x.alt),t:num(x.t)})),
 bakim:v=>obj(v,o=>obj(o,x=>({km:numStr(x&&x.km),ar:numStr(x&&x.ar),d:dateStr(x&&x.d)}))),
 gecmis:v=>obj(v,l=>(Array.isArray(l)?l:[]).map(x=>x&&{k:str(x.k,20),km:numStr(x.km),nx:numStr(x.nx),d:dateStr(x.d),tl:numStr(x.tl),usd:numStr(x.usd),alt:numStr(x.alt),t:num(x.t)}).filter(Boolean)),
 symScope:v=>okKey(v)?v:"",
 talepler:v=>arr(v,x=>x&&str(x.m,1500)?{tur:str(x.tur,40),m:str(x.m,1500),t:num(x.t)}:null),
 rehber:v=>{const o=v&&typeof v==="object"?v:{},n=o.numara||{},z=o.ozellik||{};return{plaka:str(o.plaka,12),numara:Object.fromEntries(["sigorta","cekici","usta","yakin"].map(k=>[k,str(n[k],24)])),ozellik:Object.fromEntries(["oto","elektrik","cekis","alcak"].map(k=>[k,!!z[k]]))}},
 tarihler:v=>obj(v,o=>Object.fromEntries(["muayene","egzoz","sigorta","kasko","ruhsat"].map(k=>[k,dateStr(o&&o[k])]))),
 yakit:v=>obj(v,l=>arr(l,x=>x&&dateStr(x.d)&&num(x.lt)>0?{d:x.d,km:numStr(x.km),lt:numStr(x.lt),tl:numStr(x.tl),tur:["Benzin","Motorin","LPG","Elektrik"].includes(x.tur)?x.tur:"Benzin",dolu:!!x.dolu,t:num(x.t)}:null)),
 son:v=>CLEAN.kayit(v).slice(0,30),
 esya:v=>arr(v,x=>x&&/^[a-z0-9]{4,16}$/.test(x.i||"")&&/^[a-z0-9]{2,20}$/.test(x.k||"")?{i:x.i,k:x.k,ad:str(x.ad,40),t:num(x.t)}:null).slice(0,60),
 kayit:v=>arr(v,x=>x&&/^[ydvcmztlso][\w-]{1,24}$/.test(x.k||"")&&["ev","araba","moto","ismak"].includes(x.b)&&/^#\/(izle|video)\/[\w\/%.?=&~-]{1,240}$/.test(x.h||"")?{k:x.k,b:x.b,ad:str(x.ad,240),s:num(x.s),h:x.h,t:num(x.t)}:null),
 vcomments:v=>Object.fromEntries(Object.entries(v&&typeof v==="object"&&!Array.isArray(v)?v:{}).filter(([k])=>VKEY.test(k)).map(([k,l])=>[k,arr(l,c=>c&&str(c.m,4000)?{m:str(c.m,4000),t:num(c.t),img:/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.img||"")?c.img:null}:null)]))
};
const cleanWeb=w=>w&&/^https:\/\/(upload|thumb)\.wikimedia\.org\/[^"'<>\s]+$/.test(w.src||"")&&/^https:\/\/commons\.wikimedia\.org\/[^"'<>\s]+$/.test(w.page||"")?{src:w.src,page:w.page,by:String(w.by||"").slice(0,120)}:null;
const cleanCheck=v=>obj(v,b=>!!b);
const read=(k,d)=>{const v=LS.get(k,null);return v==null?d:CLEAN[k](v)};

/* ================= Katalog ================= */
let BRANDS=[],VARS=Object.create(null),FAM=Object.create(null),FAMCOUNT=Object.create(null),LEGACY=Object.create(null);
const PAL=["#1e3a8a","#9f1239","#166534","#7c2d12","#334155","#0f766e","#a16207","#6b21a8","#b91c1c","#1d4ed8"];
const COL={};RAW.forEach(([id,ad,kisa,renk])=>COL[id]=[kisa,renk]);COL.alfaromeo=COL.alfa;COL.tofas=["TF","#991b1b"];COL.daewoo=["DW","#1d4ed8"];
function pal(id){let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]}
function rawToCatalog(){return{markalar:RAW.map(([id,ad,kisa,renk,ms])=>({id,ad,modeller:ms.map(m=>{const [mad,vs]=Array.isArray(m)?m:[m,null];const g={};(vs||[]).forEach(([kasa,motor,sz])=>{(g[kasa]=g[kasa]||[]).push({ad:ENGINES[motor].ad,aile:motor,yakit:ENGINES[motor].yakit,sanziman:[sz]})});return{ad:mad,nesiller:Object.entries(g).map(([k,ms2])=>{const [a,y]=k.split(" · ");return{ad:y?a:k,yillar:y||"",kasa:[],motorlar:ms2}})}})})),aileler:{}}}
function build(cat){
 FAM=Object.create(null);Object.entries(cat.aileler||{}).forEach(([k,f])=>FAM[k]={...f});
 Object.entries(ENGINES).forEach(([k,e])=>FAM[k]={...(FAM[k]||{}),...e});
 if(typeof ENGINES2!=="undefined")ENGINES2.forEach(e=>{if(e.ad)FAM[e.k]={ad:e.ad,yakit:e.yakit,triger:e.triger,uretici:e.uretici}});
 const used=new Set();LEGACY=Object.create(null);
 BRANDS=cat.markalar.map(b=>{const c=COL[b.id]||[b.ad.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g,"").slice(0,2).toLocaleUpperCase("tr"),pal(b.id)];
  return{id:b.id,ad:b.ad,kisa:c[0],renk:c[1],modeller:b.modeller.map(m=>{const mid=slug(m.ad);const vs=[];
   (m.nesiller||[]).forEach((n,ni)=>(n.motorlar||[]).forEach((e,ei)=>{
    /* Kimlik içerikten üretilir; katalog sırası değişse de garaj başka araca kaymaz */
    let id=[b.id,mid,slug(n.ad+" "+(n.yillar||"")),slug(e.ad),slug((e.sanziman||[]).join(" "))].filter(Boolean).join("-");
    while(used.has(id))id+="-2";used.add(id);LEGACY[`${b.id}-${mid}-${ni}-${ei}`]=id;
    vs.push({id,ni,nesil:n.ad,yillar:n.yillar||"",kasaTip:n.kasa||[],kasa:trKasa(n.ad)+(n.yillar?" · "+n.yillar:""),motor:e.aile||null,motorAd:e.ad,hp:e.hp,yakit:e.yakit||(FAM[e.aile]||{}).yakit||"",sanziman:e.sanziman||[]})}));
   return{id:mid,ad:m.ad,tip:m.tip||"binek",detay:vs.length>0,nesiller:m.nesiller||[],varyant:vs.length?vs:[{id:`${b.id}-${mid}-x`,kasa:"Tüm kasalar",motor:null,sanziman:[],kasaTip:[]}]}})}}).sort((a,b)=>a.ad.localeCompare(b.ad,"tr"));
 VARS=Object.create(null);FAMCOUNT=Object.create(null);
 BRANDS.forEach(b=>b.modeller.forEach(m=>m.varyant.forEach(v=>{VARS[v.id]={...v,brand:b,model:m,q:norm([b.ad,m.ad,v.nesil,v.motorAd,v.motor,famName(v.motor)].join(" "))};if(v.motor)FAMCOUNT[v.motor]=(FAMCOUNT[v.motor]||0)+1})));
}
const trKasa=s=>String(s||"").replace("HB","Beş kapılı").replace(/\bSW\b/,"Steyşın");
const famName=c=>c?((FAM[c]||{}).ad||c):"";
const gearTxt=v=>(v.sanziman||[]).map(g=>GEARS[g]||g).join(" / ");

/* TSB listesindeki marka, model ve alt modelleri kataloğa ekler; kimlik marka ve tip kodundan gelir */
/* Motor ailesi atanmamış alt modelleri, ailenin marka ve ad desenine göre eşleştirir */
function matchEngines(){
 if(typeof ENGINES2==="undefined")return;
 const L=ENGINES2.filter(e=>e.re).map(e=>({...e,r:new RegExp(e.re),h:e.haric&&new RegExp(e.haric),mr:e.m&&new RegExp(e.m),bs:new Set(e.b||[])}));
 Object.values(VARS).forEach(v=>{
  if(!v.tsb||v.motor)return;const t=norm(v.tip),mn=norm(v.model.ad);
  const hit=L.find(e=>e.bs.has(v.brand.id)&&e.r.test(t)&&!(e.h&&e.h.test(t))&&(!e.mr||e.mr.test(mn))&&(!e.y0||v.y0>=e.y0)&&(!e.y1||v.y0<=e.y1));
  if(hit){v.motor=hit.k;v.q+=" "+norm(famName(hit.k));FAMCOUNT[hit.k]=(FAMCOUNT[hit.k]||0)+1}});
}
function addTSB(){
 if(typeof TSB==="undefined")return;
 const key=s=>norm(s).replace(/[^a-z0-9]/g,"");
 const bm=new Map(BRANDS.map(b=>[key(b.ad),b]));
 TSB.forEach(([bad,models])=>{
  let b=bm.get(key(bad));
  if(!b){const id=slug(bad);const c=COL[id]||[bad.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g,"").slice(0,2).toLocaleUpperCase("tr"),pal(id)];b={id,ad:bad,kisa:c[0],renk:c[1],modeller:[]};BRANDS.push(b);bm.set(key(bad),b)}
  const mm=new Map(b.modeller.map(m=>[key(m.ad),m]));
  models.forEach(([mad,trims])=>{
   let m=mm.get(key(mad));
   if(!m){const id=slug(mad)||"m"+b.modeller.length;m={id,ad:mad,tip:"binek",detay:false,nesiller:[],varyant:[{id:`${b.id}-${id}-x`,kasa:"Tüm kasalar",motor:null,sanziman:[],kasaTip:[]}]};
    VARS[m.varyant[0].id]={...m.varyant[0],brand:b,model:m,q:norm(b.ad+" "+mad)};b.modeller.push(m);mm.set(key(mad),m)}
   m.tsb=(m.tsb||[]).concat(trims.map(([code,tip,mask,fam])=>{
    const ys=[];for(let i=0;i<15;i++)if(mask&(1<<i))ys.push(2012+i);
    const id="t-"+code,kasa="Model yılı: "+(ys.length>1?ys[0]+"–"+ys[ys.length-1]:ys[0]);
    const up=m.ad.toLocaleUpperCase("en")+" ";const ad=tip.toLocaleUpperCase("en").startsWith(up)?tip.slice(up.length):tip;
    VARS[id]={id,tsb:true,tip,y0:ys[0],brand:b,model:m,kasa,motor:fam&&FAM[fam]?fam:null,motorAd:ad,sanziman:[],kasaTip:[],yakit:"",q:norm(b.ad+" "+m.ad+" "+tip)};
    if(fam&&FAM[fam])FAMCOUNT[fam]=(FAMCOUNT[fam]||0)+1;
    return id}));
  })});
 BRANDS.sort((a,b)=>a.ad.localeCompare(b.ad,"tr"));
}
/* Eski kuşaklar (2011 ve öncesi): js/eski.js içindeki ESKI_KAT listesinden modele kuşak ve motor seçenekleri eklenir */
const YAKIT={B:"Benzin",D:"Dizel",L:"Benzin / LPG",H:"Hibrit"};
function addEski(){
 if(typeof ESKI_KAT==="undefined")return;
 const key=s=>norm(s).replace(/[^a-z0-9]/g,"");
 ESKI_KAT.forEach(([bid,mad,ks])=>{
  let b=BRANDS.find(x=>x.id===bid);
  if(!b){const e=(typeof ESKI_MARKA!=="undefined"&&ESKI_MARKA[bid])||[bid];const c=COL[bid]||[e[0].slice(0,2).toLocaleUpperCase("tr"),pal(bid)];b={id:bid,ad:e[0],kisa:c[0],renk:c[1],modeller:[]};BRANDS.push(b)}
  let m=b.modeller.find(x=>x.id===slug(mad))||b.modeller.find(x=>key(x.ad)===key(mad));
  if(!m){const id=slug(mad);m={id,ad:mad,tip:"binek",detay:false,nesiller:[],varyant:[{id:`${b.id}-${id}-x`,kasa:"Tüm kasalar",motor:null,sanziman:[],kasaTip:[]}]};
   VARS[m.varyant[0].id]={...m.varyant[0],brand:b,model:m,q:norm(b.ad+" "+mad)};b.modeller.push(m)}
  m.eskiK=(m.eskiK||[]).concat(ks.map(([kod,ad,y0,y1,ms])=>{
   const kisa=norm(ad).startsWith(norm(m.ad)+" ")?ad.slice(m.ad.length+1):ad;
   const ids=ms.map(([mo,yk,hp])=>{const id=["e",b.id,m.id,kod,slug(mo)].join("-");
    VARS[id]={id,eski:true,kusak:kod,kusakAd:ad,kisa,y0,y1,nesil:ad,yillar:`${y0}–${y1}`,kasa:`${ad} · ${y0}–${y1}`,motor:null,motorAd:mo,yakit:YAKIT[yk]||"",hp:hp||0,sanziman:[],kasaTip:[],brand:b,model:m,q:norm([b.ad,m.ad,ad,mo].join(" "))};return id});
   return {kod,ad,y0,y1,ids}}));
  m.eskiK.sort((x,y)=>y.y0-x.y0)});
 BRANDS.sort((a,b)=>a.ad.localeCompare(b.ad,"tr"));
 /* Seçicilerde tek değer de yazılabilir; burada listeye çevrilir */
 const L=x=>x==null?null:Array.isArray(x)?x:[x];
 ISSUES.forEach(i=>{if(i.eski)i.eski=i.eski.map(s=>({b:L(s.b),m:L(s.m),k:L(s.k),e:L(s.e),y:s.y||null}))})}
const eskiIds=m=>(m.eskiK||[]).flatMap(k=>k.ids);
/* Eski kuşak seçimi: kuşak başlığına dokununca motorlar açılır; yr verilirse o yıla uyan kuşaklar */
function eskiBlock(m,act,yr,sade){const ks=(m.eskiK||[]).filter(k=>!yr||yr>=k.y0&&yr<=k.y1);if(!ks.length)return"";const mine=garageIds();
 return `<h2>Eski kuşaklar <span class="sub">(2011 ve öncesi)</span></h2><p class="sub" style="margin-top:-6px">15 yaş ve üstü araçlar: kuşağı açıp motorunuzu seçin.</p>${ks.map(k=>{const n=new Set();k.ids.forEach(id=>issuesFor(VARS[id]).forEach(i=>n.add(i.id)));
  return `<details class="motor" style="margin:0 0 10px"${ks.length===1?" open":""}><summary><b>${esc(k.ad)}</b><span class="sub">${k.y0}–${k.y1}${sade?"":` · Arıza: ${n.size||"-"}`}</span></summary><div class="list">${[...k.ids].sort((x,y)=>alfa(VARS[x].motorAd,VARS[y].motorAd)).map(id=>{const v=VARS[id],c=issueCount(id);
   return `<div class="row" onclick="${act(id)}"><div><div class="t">${esc(v.motorAd)}</div><div class="sub">${esc(v.yakit||"")}${v.hp?" · "+v.hp+" BG":""}</div>${sade?"":`<div class="sub"><b>Arıza: ${c||"-"}</b></div>`}</div>${mine.includes(id)?`<span class="sub" style="margin-left:auto">✓ Garajımda</span>`:chev}</div>`}).join("")}</div></details>`}).join("")}`}
/* Alt model listesi: uzun listeler için süzme kutusu */
function trimList(m,sade){
 return `<h2>Motor ve paket seçin <span class="sub">(${m.tsb.length} alt model)</span></h2><div class="search"><input id="tq" type="search" placeholder="Süz: 1.6, tdi, dsg, yıl…" aria-label="Alt model süz"></div>${sade?"":`<label class="check" style="border:0"><input type="checkbox" id="tonly"><span>Yalnızca arıza kaydı olanlar</span></label>`}<div id="tres" class="list"></div>`}
/* Alt model adını motor (üst grup) ve paket olarak ayırır */
const TEK=/^(T-?GDI|GDI|MPI|CRDI|TDI|TSI|TFSI|FSI|DCI|TCE|SCE|HDI|BLUEHDI|E-HDI|PURETECH|VTI|THP|MULTIJET|MJET|JTD|JTDM|TB|FIRE|CDTI|TDCI|TI-VCT|ECOBOOST|ECOBLUE|DIG-T|I-VTEC|VTEC|I-DTEC|D-4D|D-CAT|HYBRID|SKYACTIV-G|SKYACTIV-D|CDI|ETSI|E-TSI|ETDI|TFSIE|E-TFSI|BLUEDCI|EDCI|E-DCI|MHEV|T-JET|MULTIAIR|DIESEL|TURBO|D|I|T)$/i;
function motorOf(ad){
 const w=ad.split(/\s+/);let i=w.findIndex(x=>/^\d[.,]\d[a-z]{0,4}$/i.test(x)),n=1;
 if(i>=0){if(w[i+1]&&TEK.test(w[i+1]))n=2}else i=w.findIndex(x=>/^[a-z]?\d{3}[a-z]{0,2}$/i.test(x));
 if(i<0)return["Diğer",ad];
 return[w.slice(i,i+n).join(" ").toLocaleUpperCase("en"),w.slice(0,i).concat(w.slice(i+n)).join(" ")||ad]}
function bindTrims(m,action,yr,sade){
 const mine=garageIds(),open=new Set();
 const draw=()=>{const w=norm($("#tq").value).trim().split(/\s+/).filter(Boolean);
  const l=m.tsb.filter(id=>{const v=VARS[id];if(yr&&!inYears(v,yr))return false;if($("#tonly")&&$("#tonly").checked&&!issueCount(id))return false;const t=v.q+" "+v.kasa;return w.every(k=>/^20\d\d$/.test(k)?inYears(v,+k):t.includes(k))});
  const g=new Map();l.forEach(id=>{const [k,p]=motorOf(VARS[id].motorAd);(g.get(k)||g.set(k,[]).get(k)).push([id,p])});
  const keys=[...g.keys()].sort((a,b)=>(a==="Diğer")-(b==="Diğer")||a.localeCompare(b,"tr",{numeric:true}));
  $("#tres").innerHTML=keys.map(k=>`<details class="motor" data-k="${esc(k)}" ${w.length||open.has(k)||keys.length===1?"open":""}><summary><b>${esc(k)}</b><span class="sub">${g.get(k).length} paket${sade?"":` · Arıza: ${Math.max(0,...g.get(k).map(([id])=>issueCount(id)))||"-"}`}</span></summary><div class="list">${g.get(k).sort((x,y)=>x[1].localeCompare(y[1],"tr",{numeric:true})).map(([id,p])=>{const v=VARS[id];return `<div class="row" onclick="${action(id)}"><div><div class="t">${esc(p)}</div><div class="sub">${esc(v.kasa)}</div>${sade?"":`<div class="sub"><b>Arıza: ${issueCount(id)||"-"}</b></div>`}</div>${mine.includes(id)?`<span class="sub" style="margin-left:auto">✓ Garajımda</span>`:chev}</div>`}).join("")}</div></details>`).join("")||`<div class="empty">Sonuç yok.</div>`;
  $("#tres").querySelectorAll("details").forEach(d=>d.ontoggle=()=>{if(w.length)return;d.open?open.add(d.dataset.k):open.delete(d.dataset.k)});a11y($("#tres"))};
 const yaz=bekle(()=>{if($("#tq"))draw()},120);$("#tq").oninput=yaz;if($("#tonly"))$("#tonly").onchange=draw;draw()}
const inYears=(v,y)=>{const n=(v.kasa.match(/\d{4}/g)||[]).map(Number);return !n.length||y>=n[0]&&y<=n[n.length-1]};
const hasYears=v=>/\d{4}/.test(v.kasa||"");

/* Eski sürümün sıra numaralı kimliklerini ve araçtan bağımsız garaj verisini taşır */
function migrate(){
 const g=LS.get("garaj",null);
 if(g){const list=CLEAN.garaj(g).map(x=>!VARS[x]&&LEGACY[x]?LEGACY[x]:x);LS.set("garaj",list);if(list.length)LS.set("aracEklendi",true)}
 const gid=garageIds()[0];
 if(gid&&VARS[gid]){
  const ob=LS.get("garajBilgi",null);if(ob){const all=read("bilgi",{});all[gid]=ob;if(LS.set("bilgi",all))LS.del("garajBilgi")}
  const ol=LS.get("gunluk",null);if(ol){const all=read("gunlukler",{});all[gid]=ol;if(LS.set("gunlukler",all))LS.del("gunluk")}
 }
 const is=LS.get("issues",[]);let changed=false;
 if(Array.isArray(is)){is.forEach(i=>{if(i&&i.varyant&&!VARS[i.varyant]&&LEGACY[i.varyant]){i.varyant=LEGACY[i.varyant];changed=true}});if(changed)LS.set("issues",is)}
}

/* ================= Ortak parçalar ================= */
const userIssues=()=>read("issues",[]);
/* Arıza koduyla kaydı olmayan arızalara, başlığa göre ilgili olabilecek kodları ekler; ilgili kod yoksa boş kalır ("-" gösterilir) */
const OBD_KURAL=[
[/\bdpf\b|partikul filtre/,["P2002","P2463"]],
[/\begr\b/,["P0401","P0402"]],
[/swirl|girdap/,["P2004","P2006"]],
[/adblue|\bscr\b|ure enjekt|redukt/,["P20EE","P204F"]],
[/\bnox\b/,["P2200"]],
[/turbo(nun)? ?(ariz|korug|hortum|kanat|atik|klape|aktuat|yatag|takirti|yag kacag)|turbo\/aktuator|kanatli turbo|turbo vakum|atik gaz|wastegate|atik kapi|kompresor kavra/,["P0299","P0234"]],
[/^(?!.*(adblue|ure )).*(piezo|enjektor|yakit rampa|enjeksiyon hata)/,["P0200","P0087"]],
[/yakit pompa/,["P0230","P0087"]],
[/^(?!.*cvt).*(zincir|triger)/,["P0016","P0017"]],
[/faz ayarlay|eksantrik ayar|valvematic/,["P0011","P0012"]],
[/^(?!.*sanziman).*(yag basinc|yag pompas)/,["P0521","P0522"]],
[/termostat/,["P0128"]],
[/su pompasi|devirdaim|motor.*asiri isin|yetersiz sogutma|sogutma suyu.*(kacag|kayb|silindir)|asiri isinma riski/,["P0217","P0118"]],
[/sogutma fan|radyator fan|fan sigort/,["P0480"]],
[/kapak conta|silindir kapagi.*catlak/,["P0300"]],
[/soguk.*sarsinti|supap.*karbon|karbon.*supap|bobin/,["P0300"]],
[/bobin/,["P0351"]],
[/pcv|karter havalandirma|emme hortum|emme manifoldunda catlak|plastik emme manifold/,["P0171"]],
[/gaz kelebegi|\betm\b/,["P2111","P2112"]],
[/gaz pedal/,["P2122","P2123"]],
[/^(?!.*(manuel|senkro|debriyaj))(?:.*(sanziman|dct|dsg|cvt|powershift|mekatronik|vites).*(ariz|titre|kavrama|mekatronik|gecikme|silk|sert|takilma|vurunt|sarsint)|.*(ariz|titre|silk|sert).*(sanziman|powershift|dct))/,["P0700"]],
[/konvertor titre|konvertor/,["P0741"]],
[/aku.*(bosal|zayif kal|erken zayif|izleme)|akunun (sik|erken)/,["P0562","P0560"]],
[/klima kompresor/,["P0645"]],
[/kizdirma buj/,["P0380","P0670"]],
[/^(?!.*adblue).*(katalizor|katalitik)/,["P0420"]]
];
function obdTahmin(i){const t=norm(i.baslik);const o=[];OBD_KURAL.forEach(([re,cs])=>{if(re.test(t))cs.forEach(c=>{if(!o.includes(c)&&OBD[c])o.push(c)})});return o.slice(0,6)}
ISSUES.forEach(i=>{if(!(i.obd||[]).length){const o=obdTahmin(i);if(o.length)i.obd=o}});
const allIssues=()=>ISSUES.concat(userIssues());
const issueById=id=>allIssues().concat(typeof GENEL==="undefined"?[]:GENEL).find(x=>x.id===id);
/* Marka, model, alt model adı ve yıla göre eşleşme */
const RX=new Map();const rx=s=>RX.get(s)||RX.set(s,new RegExp(s,"i")).get(s);
function hedefte(h,v){
 if(!v.tsb||!h.b.includes(v.brand.id))return false;
 if(h.model&&!rx(h.model).test(v.model.ad)||h.modelHaric&&rx(h.modelHaric).test(v.model.ad))return false;
 const ad=(v.tip||"").toLocaleUpperCase("en");
 if(!rx(h.ad).test(ad)||h.haric&&rx(h.haric).test(ad))return false;
 const y=v.kasa.match(/\d{4}/g).map(Number);return y[0]<=h.yil[1]&&y[y.length-1]>=h.yil[0]}
/* Eski kuşak seçicisi: marka, model, kuşak, motor ve yıl (boş alan = hepsi) */
function eskide(s,v){if(!v.eski||!s.b.includes(v.brand.id))return false;
 if(s.m&&!s.m.includes(v.model.id)||s.k&&!s.k.includes(v.kusak)||s.e&&!s.e.includes(v.motorAd))return false;
 return !s.y||v.y0<=s.y[1]&&v.y1>=s.y[0]}
/* Model geneli kayıt: model, yakıt ve yıl uyuyorsa */
function modelUyar(i,v){if(!v.brand||!i.modeller.includes(v.brand.id+"/"+v.model.id))return false;
 const y=norm((v.yakit||"")+" "+(v.motorAd||"")+" "+((FAM[v.motor]||{}).yakit||"")),d=/dizel|diesel|tdi|dci|hdi|crdi|cdti|tdci|multijet|d-4d|bluedci|\d\.\dd\b/.test(y),b=!d&&/benzin|lpg|tsi|tfsi|t-gdi|ecoboost|hybrid|hibrit/.test(y);
 if(i.yakit==="B"&&d||i.yakit==="D"&&b)return false;
 if(i.yil){const n=(String(v.kasa||"").match(/\d{4}/g)||[]).map(Number);if(n.length&&(n[0]>i.yil[1]||n[n.length-1]<i.yil[0]))return false}
 return true}
/* Araç başına arıza listesi bir kez hesaplanır */
let _if=new WeakMap();
function issuesFor(v,pool){if(pool)return issuesHesap(v,pool);let r=_if.get(v);if(!r)_if.set(v,r=issuesHesap(v));return r.slice()}
function issuesHesap(v,pool){
 /* Bir kayıt tek bir hedefe (hedef) ya da birden çok marka/model/motora (hedefler) bağlanabilir */
 const l=(pool||allIssues()).filter(i=>(v.eski&&(i.eski||[]).some(s=>eskide(s,v)))||(i.hedef&&hedefte(i.hedef,v))||(i.hedefler||[]).some(h=>hedefte(h,v))||(v.motor&&(i.motor||[]).includes(v.motor))||(i.sanziman||[]).some(g=>(v.sanziman||[]).includes(g))||i.varyant===v.id||(i.modeller&&modelUyar(i,v)));
 /* Aynı sorunu anlatan (ayni anahtarlı) kayıtlardan yalnızca kaynağı en çok olanı göster */
 const en=new Map();l.forEach(i=>{if(!i.ayni)return;const b=en.get(i.ayni);if(!b||(i.kaynak||[]).length>(b.kaynak||[]).length)en.set(i.ayni,i)});
 /* Araca özel kayıt varsa aynı konudaki model geneli kaydı gizle */
 const ozel=new Set(l.filter(i=>!i.modeller&&i.ara).map(i=>i.ara[1]).filter(k=>/^(egr|dpf|turbo|zincir|enjektor|mekatronik)$/.test(k)));
 return l.filter(i=>(!i.ayni||en.get(i.ayni)===i)&&!(i.modeller&&i.ara&&ozel.has(i.ara[1])))}
const SEVRANK={guvenlik:3,maliyetli:2,kozmetik:1};
const genelFor=v=>{const y=v?norm((v.yakit||"")+" "+(v.motorAd||"")+" "+((FAM[v.motor]||{}).yakit||"")):"";const d=/dizel|diesel|tdi|dci|hdi|crdi|cdti|tdci|multijet|d-4d/.test(y),b=!d&&/benzin|lpg/.test(y);
 return(typeof GENEL==="undefined"?[]:GENEL).filter(i=>!(d&&i.yakit==="B")&&!(b&&i.yakit==="D"))};
const bySeverity=(a,b)=>alfa(a.baslik,b.baslik);
const siblings=code=>Object.values(VARS).filter(v=>v.motor===code&&!v.tsb);
/* Bir aile adında birden fazla hacim varsa (1.2 / 1.4 TSI) her biri ayrı satır olur */
const famHacim=code=>[...new Set(famName(code).split("(")[0].match(/\d\.\d/g)||[])];
const famBaslik=(code,h)=>h?famName(code).replace(/\d\.\d(?:\s+(?:TCe|SCe))?(?:\s*\/\s*\d\.\d(?:\s+(?:TCe|SCe))?)+/,m=>(m.split("/").find(x=>x.includes(h))||h).trim()):famName(code);
const vHacim=v=>{const m=(String(v.motorAd||"")+" "+String(v.tip||"")).match(/(?:^|\s)([0-6])[.,](\d)(?!\d|\s?M3)/i);return m?m[1]+"."+m[2]:""};
const motorHref=v=>{const h=vHacim(v);return "#/motor/"+encodeURIComponent(v.motor)+(famHacim(v.motor).length>1&&famHacim(v.motor).includes(h)?"/"+h:"")};
const famVars=(code,h)=>Object.values(VARS).filter(v=>v.motor===code&&(!h||(h==="diger"?!famHacim(code).includes(vHacim(v)):vHacim(v)===h)));
const famSatirlar=code=>{const hs=famHacim(code),n=(FAMCOUNT[code]||0);if(hs.length<2)return[[code,"",famName(code),n]];
 const l=hs.map(h=>[code,h,famBaslik(code,h),famVars(code,h).length]),d=famVars(code,"diger").length;if(d)l.push([code,"diger",famName(code)+" · hacmi belirtilmemiş",d]);return l};
/* Motor ailesinin videoları: ortak videolar ve aileyi kullanan modellerin videolarından bu motora uyanlar; A–Z */
function famVideolar(code,h){const hs=h&&h!=="diger"?[h]:famHacim(code),f=FAM[code]||{},diz=/dizel/i.test(f.yakit||""),seen=new Set(),out=[];
 const uyar=(t,tek)=>{const n=norm(t);const hc=(n.match(/(?:^|[^\d])(\d)[.,](\d)(?!\d)/g)||[]).map(x=>x.replace(/[^\d.,]/g,"").replace(",","."));
  if(diz&&/benzin/.test(n))return false;if(!diz&&/dizel|diesel|tdi|dci|hdi|crdi/.test(n))return false;return hc.length?hc.some(x=>hs.includes(x)):tek};
 const add=x=>{const k=vkey(x);if(bOk(x)&&!seen.has(k)){seen.add(k);out.push(x)}};
 (BV.e[code]||[]).forEach(x=>{if(uyar(x[2],true))add(x)});
 BRANDS.forEach(b=>b.modeller.forEach(m=>{const fs=bFams(m);if(fs.includes(code))(BV.m[b.id+"/"+m.id]||[]).forEach(x=>{if(uyar(x[2],fs.length===1&&famHacim(code).length<2))add(x)})}));
 return out.sort((x,y)=>x[2].localeCompare(y[2],"tr",{numeric:true}))}
const famArizaVideolari=(code,issues)=>{const seen=new Set(),out=[];issues.forEach(i=>videosOf(i).forEach(x=>{const k=vkey(x);if(!seen.has(k)){seen.add(k);out.push([x,i])}}));return out.sort((a,b)=>a[0][2].localeCompare(b[0][2],"tr",{numeric:true}))};
let fTab="y",fPick=null;
function FamVideo(code,tur,h){if(!FAM[code]||!(tur==="a"||tur==="b"))return NotFound();const ad=famBaslik(code,h&&h!=="diger"?h:"");
 const all=tur==="a"?famArizaVideolari(code,allIssues().filter(i=>(i.motor||[]).includes(code))):famVideolar(code,h).map(x=>[x,null]);
 const tr=([x])=>!yabanci(x),T={y:all.filter(tr),d:all.filter(p=>!tr(p))};
 const key=code+"/"+tur+"/"+(h||""),o=fTab==="y"?"d":"y",k=fPick===key||T[fTab].length||!T[o].length?fTab:o;
 if(k==="d")T.d.sort((a,b)=>(trAd(a[0])||a[0][2]).localeCompare(trAd(b[0])||b[0][2],"tr",{numeric:true}));
 const cards=T[k].map(([x,i])=>i?vcard(x,i,null):vcardH(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}`,""));
 app.innerHTML=`<header class="top">${backBtn}<div><div class="sub">${tur==="a"?"Tüm arıza videoları":"Tüm bakım videoları"} · A–Z</div><h1 style="font-size:20px">${esc(ad)} Ailesi</h1></div></header>
 <div class="chips" role="tablist" aria-label="Video sekmeleri">${[["y","Türkçe Videolar"],["d","Yabancı Videolar"]].map(([c,t])=>`<button class="chip ${k===c?"on":""}" role="tab" aria-selected="${k===c}" onclick="AR.ftab('${c}','${code}','${tur}','${h||""}')">${t} (${T[c].length})</button>`).join("")}</div>
 ${cards.length?`<div class="vlist">${cards.join("")}</div>`:`<div class="empty">${k==="y"?"Bu motor ailesi için Türkçe video henüz eklenmedi.":"Bu motor ailesi için yabancı video henüz eklenmedi."}</div>`}`;a11y(app);ytFill(app)}
const vname=v=>`${v.brand.ad} ${v.model.ad}${v.eski?" "+v.kisa:""}${v.motorAd?" "+v.motorAd:""}`;
const MAX_ARAC=10;
const garageIds=()=>read("garaj",[]).filter(id=>VARS[id]);
const mine=id=>read("votes",{})[id]||{};
const costs=id=>read("costs",{})[id]||[];
const comments=id=>read("comments",{})[id]||[];
function median(a){if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
/* Marka logoları ticari marka olduğu için harf rozeti kullanılır */
function badge(b,size){const st=size?`width:${size}px;height:${size}px;font-size:${Math.round(size/3.1)}px;margin:0`:"";return `<div class="badge" aria-hidden="true" style="background:${esc(b.renk)};${st}">${esc(b.kisa)}</div>`}
const money=n=>"₺".repeat(n||1);
const backBtn=`<button class="back" onclick="AR.back()" aria-label="Geri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 18l-6-6 6-6"/></svg></button>`;
const chev=`<span class="chev" aria-hidden="true">›</span>`;
const ico={star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>',news:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',kesfet:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5"/>',listara:'<path d="M3 6h18M3 12h6M3 18h6"/><circle cx="15.5" cy="15" r="3.8"/><path d="M18.5 18l2.5 2.5"/>',car:'<path d="M5 16l1.5-5a2 2 0 0 1 2-1.5h7a2 2 0 0 1 2 1.5L19 16"/><rect x="3" y="16" width="18" height="4" rx="1.5"/><circle cx="7" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',tool:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',code:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4M7 14h7"/>',light:'<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.1"/>',wand:'<path d="M4 20L16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.6 1.4L21 13l-1.4.6L19 15l-.6-1.4L17 13l1.4-.6z"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',engine:'<path d="M4 10h3l2-3h6v3h3l2 2v5h-2v-2h-2v3H8l-2-3H4z"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ico[n]}</svg>`;
const isStandalone=()=>ANDROID_APP||PREVIEW||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
/* Ana sayfadaki kurulum önerisi: yalnızca kurulabiliyorsa ve kapatılmadıysa */
function installCard(){
 if(isStandalone()||LS.get("kurKapat",false)||!(installPrompt||isIOS()))return"";
 return `<div class="note"><b>Uygulamayı kurun</b><div>${installPrompt?"Ana ekrandan açın, internetsiz de kullanın.":"Safari’de Paylaş → “Ana Ekrana Ekle”."}</div>${installPrompt?`<button class="link" onclick="AR.install()">Kur</button> `:""}<button class="link" onclick="AR.hideInstall()">Kapat</button></div>`}
const modelHref=(b,m)=>m.detay||m.tsb&&m.tsb.length||m.eskiK?`#/model/${b.id}/${m.id}`:`#/arac/${m.varyant[0].id}`;
/* Kaydın hangi marka ve modellere ait olduğunu kısa bir satırda gösterir */
/* Eski kuşak kaydının ilgili araçları: marka, model ve kuşak adları */
function eskiIlgili(i){const out=[];i.eski.forEach(s=>s.b.forEach(bid=>{const b=BRANDS.find(x=>x.id===bid);if(!b)return;
 b.modeller.filter(m=>m.eskiK&&(!s.m||s.m.includes(m.id))).forEach(m=>{const ks=m.eskiK.filter(k=>(!s.k||s.k.includes(k.kod))&&(!s.y||k.y0<=s.y[1]&&k.y1>=s.y[0])&&(!s.e||k.ids.some(id=>s.e.includes(VARS[id].motorAd))));
  if(ks.length){const t=b.ad+" "+(ks.length<=2?ks.map(k=>k.ad).join(" / "):m.ad);if(!out.includes(t))out.push(t)}})}));
 const e=[...new Set(i.eski.flatMap(s=>s.e||[]))];
 return out.slice(0,4).join(" · ")+(out.length>4?` ve ${out.length-4} model daha`:"")+(e.length&&e.length<=3?" — "+e.join(", "):"")}
function ilgili(i){if(i.eski)return eskiIlgili(i);const hs=i.hedefler||(i.hedef?[i.hedef]:[]);if(!hs.length)return i.ara?i.ara[0]:"";
 const ad=id=>{const b=BRANDS.find(x=>x.id===id);return b?b.ad:id};
 const grup=h=>{const md=(h.model||"").replace(/[\^$()]/g,"").split("|").filter(x=>x&&!/[\\\[\]?*+.]/.test(x));
  return h.b.map(ad).join(" · ")+(md.length&&md.length<=4?" — "+md.join(" / "):"")};
 const l=[...new Set(hs.map(grup))];return l.length>3?l.slice(0,3).join("; ")+" …":l.join("; ")}
function issueCard(i,v,ctx){return `<div class="issue" onclick="AR.go('#/sorun/${i.id}${v?`?v=${v.id}`:""}')"><div class="h"><b>${esc(i.baslik)}</b></div>${ctx&&ilgili(i)?`<div class="sub" style="margin-top:2px">${esc(ilgili(i))}</div>`:""}<div class="sub" style="margin-top:4px">${esc(i.belirti)}</div><div class="meta"><span>Arıza Kodu: ${(i.obd||[]).length?(i.obd||[]).map(esc).join(", "):"-"}</span>${i.kullanici?"<span>Sizin kaydınız</span>":""}</div></div>`}
function riskCard(list){
 if(!list.length)return `<div class="card"><b>Kayıt yok</b><p class="sub">Bu, aracın sorunsuz olduğu anlamına gelmez; uygulamada henüz bilgi bulunmuyor.</p></div>`;
 return `<div class="card"><b>${list.length} arıza kaydı</b><p class="sub">Yalnızca uygulamadaki kayıtları özetler; aracınızın güvenilirliği hakkında bir not değildir.</p></div>`}
function famList(){const q=norm(typeof famQ==="string"?famQ:"").trim().split(/\s+/).filter(Boolean);
 const fams=Object.keys(FAM).filter(k=>{const t=norm(famName(k)+" "+k+" "+(FAM[k].uretici||"")+" "+(FAM[k].yakit||""));return q.every(w=>t.includes(w))}).sort((x,y)=>famName(x).localeCompare(famName(y),"tr",{numeric:true}));
 return `<p class="sub">Aynı motoru kullanan tüm araçlar ve ortak arızalar (A–Z)</p><div class="search"><input id="fq" type="search" placeholder="Motor ara: örn. TSI, dCi, 1.5…" aria-label="Motor ara" value="${esc(typeof famQ==="string"?famQ:"")}" oninput="AR.famFilter(this.value)"></div><div class="list" id="flist">${fams.flatMap(famSatirlar).filter(([k,h,ad,n],_,l)=>n||!h||!l.some(y=>y[0]===k&&y[3])).sort((x,y)=>alfa(x[2],y[2])).map(([k,h,ad,n])=>{const c=allIssues().filter(i=>(i.motor||[]).includes(k)).length;return `<div class="row" onclick="AR.go('#/motor/${encodeURIComponent(k)}${h?"/"+h:""}')"><div><div class="t">${esc(ad)}</div><div class="sub">${[n?`${n} araç seçeneği`:"",FAM[k].yakit||""].filter(Boolean).join(" · ")}</div><div class="sub"><b>Arıza: ${c||"-"}</b></div></div>${chev}</div>`}).join("")||`<div class="empty">Sonuç yok.</div>`}</div>`}
let famQ="";

/* ================= Ekranlar ================= */
/* Üst sekmelerin tek sırası: düğmeler, seçili işareti ve parmakla kaydırma hep buna bakar */
const CIPLER=[["tumu","Markalar"],["bakim","Bakım"],["obd","Arıza Kodları"],["ciddi","Arızalar"],["motor","Motor Aileleri"],["kontrol","2. El Kontrol"]];
let filter="tumu",lastQuery="",installPrompt=null;
function homeBody(){
 let body="";
 if(filter==="ciddi")body=`<h2>Arızalar <span class="sub" id="gc"></span></h2><p class="sub">Tüm arızalar A–Z sıralı. Arıza, parça veya marka yazarak arayın.</p><div class="search"><input id="gq" type="search" placeholder="Arıza ara: örn. triger, turbo, yağ…" aria-label="Arıza ara"></div><div id="glist" class="list"></div>`
 else if(filter==="motor")body=`<h2>Motor Aileleri</h2>${famList()}`;
 else if(filter==="obd")body=`<h2>Arıza Kodları (${Object.keys(OBD).length})</h2>`+obdBody("");
 else if(filter==="kontrol")body=`<h2>2. El Kontrol</h2>${yearBar()}<p class="sub">Önce model yılını seçin (istemezseniz “Tüm yıllar” kalsın), sonra aracın markasını seçin.</p><div class="grid">${BRANDS.map(x=>`<div class="brand" onclick="AR.go('#/kontrol-sec/${x.id}')">${badge(x)}<span>${esc(x.ad)}</span></div>`).join("")}</div>`;
 else if(filter==="bakim")body=bHome();
 else body=`<h2>Markalar <span class="sub">(${BRANDS.length})</span></h2><div class="grid">${aKutu("tumu","Tümü",ARABASAYI.t)}${aKutu("diger","Birçok Araçta Olabilen Arızalar",ARABASAYI.d)}${azMarka().map(b=>`<div class="brand" onclick="AR.go('#/marka/${b.id}')"><span>${esc(b.ad)}</span><small class="bn">(${bin(ARABASAYI.m[b.id])})</small></div>`).join("")}</div>`;
 return body}
/* Marka ızgarasının ilk iki kutusu: bütün videolar ve markaya bağlı olmayanlar */
const aKutu=(k,ad,n)=>`<div class="brand" onclick="AR.go('#/araba/${k}')"><span>${ad}</span><small class="bn">(${bin(n)})</small></div>`;
function bindHome(){if(filter==="ciddi")bindG();if(filter==="obd")bindObd()}
function Home(){
 const gids=garageIds();const body=homeBody();
 app.innerHTML=`${bBas("araba")}
 <div class="search" onclick="AR.go('#/ara')" aria-label="Ara">${svg("search")}<span class="ph">Araç, motor veya OBD kodu ara…</span></div>
 <div class="chips" id="hchips">${CIPLER.map(([k,t])=>`<button class="chip ${filter===k?"on":""}" data-k="${k}" onclick="AR.setFilter('${k}')">${t}</button>`).join("")}</div>
 ${gids.length?"":`<div class="note">Aracınızı Garajım’a ekleyin: arızaları, bakım hatırlatıcısı ve araç günlüğü tek yerde olsun.</div>`}
 ${yaklasanKart()}
 <div id="hbody">${body}</div>
 <p class="foot">Bağımsız bilgi uygulaması · resmi marka uygulaması değildir. Marka adları sahiplerine aittir. Arıza kayıtları internetteki kullanıcı bildirimlerinden derlenmiştir; uzman onayından geçmemiştir.</p>`;
 bindHome();chipFix()}
/* Sekme şeridi en son kaldığı yerde kalır; seçili sekme görünmüyorsa yalnızca görünecek kadar kaydırılır */
function chipFix(){const hc=$("#hchips");if(hc){hc.scrollLeft=chipScroll;hc.onscroll=()=>{chipScroll=hc.scrollLeft};const on=hc.querySelector(".on");if(on){const c=hc.getBoundingClientRect(),o=on.getBoundingClientRect();if(o.left<c.left)hc.scrollLeft-=c.left-o.left+8;else if(o.right>c.right)hc.scrollLeft+=o.right-c.right+8;chipScroll=hc.scrollLeft}}}
let chipScroll=0;
const HOME_TABS=CIPLER.map(c=>c[0]);
/* Ana sayfada parmakla yana kaydırma: içerik parmağı izler, bırakınca hızla yan sekmeye geçer */
function switchTab(k){filter=k;famQ="";const hb=$("#hbody");if(!hb)return render();
 document.querySelectorAll("#hchips .chip").forEach(c=>c.classList.toggle("on",c.dataset.k===k));hb.innerHTML=homeBody();a11y(hb);bindHome();chipFix()}
{let sx=0,sy=0,st=0,mode=0,hb=null,busy=false;const W=()=>innerWidth;
 const tr=(x,ms)=>{hb.style.transition=ms?`transform ${ms}ms cubic-bezier(.2,.7,.3,1)`:"none";hb.style.transform=x?`translate3d(${x}px,0,0)`:""};
 addEventListener("touchstart",e=>{mode=0;hb=null;if(busy||e.touches.length!==1||location.hash!=="#/araba")return;const el=e.target;if(el.closest("input,select,textarea,.chips,#modal"))return;
  hb=$("#hbody");if(!hb||!hb.contains(el)&&!el.closest("#app"))return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=performance.now()},{passive:true});
 addEventListener("touchmove",e=>{if(!hb)return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(!mode){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;mode=Math.abs(dx)>Math.abs(dy)*1.2?1:-1}
  if(mode!==1)return;const i=HOME_TABS.indexOf(filter),edge=(dx>0&&i===0)||(dx<0&&i===HOME_TABS.length-1);tr(edge?dx/4:dx,0)},{passive:true});
 addEventListener("touchend",e=>{if(!hb||mode!==1){hb=null;return}const t=e.changedTouches[0],dx=t.clientX-sx,v=Math.abs(dx)/Math.max(1,performance.now()-st);
  const i=HOME_TABS.indexOf(filter),n=i+(dx<0?1:-1),el=hb;
  if(n<0||n>=HOME_TABS.length||(Math.abs(dx)<W()*0.22&&v<0.35)){tr(0,180);hb=null;return}
  busy=true;const dir=dx<0?-1:1;tr(dir*W(),140);
  setTimeout(()=>{switchTab(HOME_TABS[n]);hb=$("#hbody")||el;window.scrollTo(0,0);tr(-dir*W()*0.35,0);hb.offsetWidth;tr(0,200);setTimeout(()=>{if(hb)hb.style.transition="";busy=false},210)},140)},{passive:true});
 addEventListener("touchcancel",()=>{if(hb&&mode===1)tr(0,180);hb=null},{passive:true})}
function gList(q){const w=norm(q).trim().split(/\s+/).filter(Boolean);
 return allIssues().filter(i=>uyar([i.baslik,i.belirti,i.neden,i.ara?i.ara[0]:"",ilgili(i),(i.obd||[]).join(" ")].join(" "),q)).sort((x,y)=>x.baslik.localeCompare(y.baslik,"tr")||ilgili(x).localeCompare(ilgili(y),"tr"))}
/* Uzun listeler: ilk parça hemen, kalanı sonraki karelerde eklenir; arayüz takılmaz */
let _fillTok=0;
function fillList(el,items,empty){const tok=++_fillTok;if(!items.length){el.innerHTML=empty;return}
 el.innerHTML=items.slice(0,20).join("");a11y(el);let k=20;
 const step=()=>{if(tok!==_fillTok||!el.isConnected||k>=items.length)return;el.insertAdjacentHTML("beforeend",items.slice(k,k+60).join(""));k+=60;a11y(el);requestAnimationFrame(step)};requestAnimationFrame(step)}
function bindG(){const draw=()=>{const l=gList($("#gq").value);fillList($("#glist"),l.map(i=>issueCard(i,null,true)),`<div class="empty">Sonuç yok.</div>`);$("#gc").textContent=`(${l.length})`};const yaz=bekle(()=>{if($("#gq"))draw()});$("#gq").oninput=yaz;draw()}
const _ic=new Map();
const issueCount=id=>{if(!_ic.has(id)){const v=VARS[id];_ic.set(id,v?issuesFor(v).length:0)}return _ic.get(id)};
/* Modelde görülen farklı arıza sayısı */
const _mc=new Map();const modelCount=m=>{if(!_mc.has(m)){const u=new Set();new Set((m.tsb||[]).concat(m.varyant.map(v=>v.id),eskiIds(m))).forEach(id=>{const v=VARS[id];if(v)issuesFor(v).forEach(i=>u.add(i.id))});_mc.set(m,u.size)}return _mc.get(m)};
function Brand(id){const b=BRANDS.find(x=>x.id===id);if(!b)return NotFound();
 app.innerHTML=`<header class="top">${backBtn}${badge(b,42)}<h1>${esc(b.ad)}</h1></header><div class="list">${ARABASAYI.m[b.id]?`<div class="row" onclick="AR.go('#/araba/marka/${b.id}')"><div><div class="t">Tümü</div><div class="sub">${bin(ARABASAYI.m[b.id])} video</div></div>${chev}</div>`:""}<div class="row" onclick="AR.go('#/araba/diger')"><div><div class="t">Birçok Araçta Olabilen Arızalar</div><div class="sub">${bin(ARABASAYI.d)} video</div></div>${chev}</div>${[...b.modeller].map(m=>[m,modelCount(m)]).sort(([x,cx],[y,cy])=>x.ad.localeCompare(y.ad,"tr",{numeric:true})).map(([m,mc])=>bakimMod?`<div class="row" onclick="AR.go('#/arac/${m.varyant[0].id}')"><div><div class="t">${esc(m.ad)}</div></div>${chev}</div>`:`<div class="row" onclick="AR.go('${modelHref(b,m)}')"><div><div class="t">${esc(m.ad)}</div><div class="sub">${[(n=>n?`${bin(n)} video`:"")(tVideos(b,m).length+bCount(b,m)),mc?`${mc} arıza kaydı`:""].filter(Boolean).join(" · ")}</div></div>${chev}</div>`).join("")}</div>`}
function Model(bid,mid){const b=BRANDS.find(x=>x.id===bid),m=b&&b.modeller.find(x=>x.id===mid);if(!m)return NotFound();
 const groups={};m.varyant.forEach(v=>{(groups[v.ni]=groups[v.ni]||[]).push(v)});
 app.innerHTML=`<header class="top">${backBtn}<h1>${esc(b.ad+" "+m.ad)}</h1></header><p class="sub">${m.detay?"Arıza kayıtları için motorunuzu seçin; tüm donanımlar aşağıdaki alt model listesinde.":m.tsb?"Alt modelinizi seçin":"Kuşağınızı ve motorunuzu seçin"}</p>${vidBtn(b,m)}${eskiBlock(m,id=>`AR.go('#/arac/${id}')`)}${m.eskiK&&m.tsb?`<h2 style="margin-bottom:0">2012 ve sonrası</h2>`:""}${(m.detay||!m.tsb&&!m.eskiK?Object.values(groups):[]).map(vs=>{const n=vs[0];return `<h2>${esc(trKasa(n.nesil))} <span class="sub">${esc(n.yillar||"")}</span></h2>${n.kasaTip.length?`<p class="sub" style="margin-top:-6px">${esc(n.kasaTip.join(" · "))}</p>`:""}<div class="list">${[...vs].sort((x,y)=>alfa(x.motorAd||"",y.motorAd||"")).map(v=>{const c=issuesFor(VARS[v.id]).length;return `<div class="row" onclick="AR.go('#/arac/${v.id}')"><div><div class="t">${esc(v.motorAd||m.ad)}</div><div class="sub">${esc(v.yakit||"")}${v.sanziman.length?" · "+esc(gearTxt(v)):""}</div><div class="sub"><b>Arıza: ${c||"-"}</b></div></div>${chev}</div>`}).join("")}</div>`}).join("")}${m.tsb?modelSorunlari(m)+trimList(m):""}`;
 if(m.tsb)bindTrims(m,id=>`AR.go('#/arac/${id}')`)}
/* Model sayfası: alt modellerde geçen arızalar, kaç alt modelde göründüğüyle birlikte */
function modelSorunlari(m){const pool=allIssues(),c=new Map();
 m.tsb.forEach(id=>{const v=VARS[id];if(v)issuesFor(v,pool).forEach(i=>{const e=c.get(i.id)||c.set(i.id,{i,n:0}).get(i.id);e.n++})});
 const l=[...c.values()].sort((a,b)=>bySeverity(a.i,b.i)||b.n-a.n);if(!l.length)return"";
 return `<details class="motor" style="margin:14px 0"><summary><b>Bu modelde bildirilen sorunlar</b><span class="sub">${l.length} kayıt</span></summary><div class="list">${l.map(({i})=>`<div class="row" onclick="AR.go('#/sorun/${i.id}')"><div><div class="t">${esc(i.baslik)}</div></div>${chev}</div>`).join("")}</div></details>`}
let bakimMod=false;
function Vehicle(id){const v=VARS[id];if(!v)return NotFound();const f=v.motor&&FAM[v.motor];const list=issuesFor(v).sort(bySeverity);const inG=garageIds().includes(id);
 if(bakimMod){app.innerHTML=`<header class="top">${backBtn}<h1 style="font-size:22px">${esc(v.brand.ad+" "+v.model.ad)}</h1></header>
 <div class="btns" style="margin-top:10px"><button class="btn ${inG?"ghost":""}" onclick="AR.toggleGarage('${id}')">${inG?"✓ Garajımda":"+ Garajıma ekle"}</button></div>
 <button class="btn fab" onclick="AR.go('#/ekle?v=${id}')">+ Kendi kaydımı ekle</button>`;return}
 const sib=v.motor?[...new Set(siblings(v.motor).filter(s=>s.brand.id!==v.brand.id||s.model.id!==v.model.id).map(s=>s.brand.ad+" "+s.model.ad))]:[];
 app.innerHTML=`<header class="top">${backBtn}<div><h1 style="font-size:22px">${esc(v.brand.ad+" "+v.model.ad)}</h1><div class="sub">${esc(v.kasa)}</div></div></header>
 ${v.tsb?`<div class="card"><div class="spec"><div class="wide"><small>Alt model</small><b>${esc(v.tip)}</b></div>${v.motor?`<div class="wide"><small>Motor ailesi (tahmini)</small><b><a href="${motorHref(v)}">${esc(famBaslik(v.motor,famHacim(v.motor).includes(vHacim(v))?vHacim(v):""))}</a></b></div>`:""}</div></div><div class="note">${v.motor?"Motor ailesi, alt model adı ve yıla göre eşleştirildi. Motor kodunu servisten doğrulayın.":"Bu alt model için motor bilgisi henüz eklenmedi; arıza kaydı bulunmaması sorun olmadığı anlamına gelmez."}</div>`:v.motorAd?`<div class="card"><div class="spec"><div class="wide"><small>Motor</small><b>${esc(v.motorAd)}</b></div><div><small>Motor ailesi</small><b>${v.motor?`<a href="${motorHref(v)}">${esc(famBaslik(v.motor,famHacim(v.motor).includes(vHacim(v))?vHacim(v):""))}</a>`:"-"}</b></div><div><small>Yakıt</small><b>${esc(v.yakit||"-")}</b></div><div><small>Triger</small><b>${esc((f&&f.triger)||"-")}</b></div><div><small>Güç</small><b>${v.hp?esc(v.hp)+" BG":"-"}</b></div><div class="wide"><small>Şanzıman</small><b>${esc(gearTxt(v)||"-")}</b></div>${v.kasaTip.length?`<div class="wide"><small>Kasa</small><b>${esc(v.kasaTip.join(", "))}</b></div>`:""}${f&&f.yag?`<div class="wide"><small>Motor yağı</small><b>${esc(f.yag)}</b></div>`:""}</div></div>`:`<div class="note">Bu model için motor ve kasa detayları henüz eklenmedi. Yaşadığınız sorunu kendi kaydınız olarak ekleyebilirsiniz.</div>`}
 <div class="btns" style="margin-top:10px"><button class="btn ${inG?"ghost":""}" onclick="AR.toggleGarage('${id}')">${inG?"✓ Garajımda":"+ Garajıma ekle"}</button><button class="btn ghost" onclick="AR.go('#/kontrol/${id}')">2. el kontrol</button></div>
 ${vidBtn(v.brand,v.model)}
 ${sib.length?`<div class="note">Aynı motor ailesi: ${esc(sib.slice(0,8).join(", "))}${sib.length>8?` ve ${sib.length-8} model daha`:""}. <a href="${motorHref(v)}">Motor sayfası ›</a></div>`:""}
 <h2>Sık Arızalar (${list.length})</h2>
 <div class="list">${list.length?list.map(i=>issueCard(i,v)).join(""):`<div class="empty">Bu araç için henüz arıza kaydı yok. Kayıtlı araçları görmek için Arızalar listesine ya da model sayfasındaki “Yalnızca arıza kaydı olanlar” seçeneğine bakın.</div>`}</div>
 <details class="motor basit" style="margin:14px 0"><summary><b>Birçok Araçta Olabilen Arızalar</b><span class="sub">${genelFor(v).length}</span></summary><div class="list">${[...genelFor(v)].sort(bySeverity).map(i=>issueCard(i,v)).join("")}</div></details>
 ${NMAP[`${v.brand.id}|${v.model.ad}`]&&v.motorAd&&!v.tsb?`<h2>ABD verisi (NHTSA)</h2><div class="card" id="nht"></div>`:""}
 <button class="btn fab" onclick="AR.go('#/ekle?v=${id}')">+ Kendi kaydımı ekle</button>`;
 if($("#nht"))loadNHTSA(v)}
function MotorList(){famQ="";app.innerHTML=`<header class="top">${backBtn}<h1>Motor Aileleri</h1></header>${famList()}`}
function MotorPage(code,h){const f=FAM[code];if(!f)return NotFound();if(h&&h!=="diger"&&!famHacim(code).includes(h))h="";const vs=famVars(code,h),ad=famBaslik(code,h&&h!=="diger"?h:"");const list=allIssues().filter(i=>(i.motor||[]).includes(code)).sort(bySeverity);
 const grup=new Map();vs.forEach(v=>{const k=v.brand.id+"/"+v.model.id;(grup.get(k)||grup.set(k,[]).get(k)).push(v)});
 const models=[...grup.values()].sort((x,y)=>(x[0].brand.ad+" "+x[0].model.ad).localeCompare(y[0].brand.ad+" "+y[0].model.ad,"tr",{numeric:true}));
 const na=famArizaVideolari(code,list).length,nb=famVideolar(code,h).length,q=h?"/"+h:"";
 app.innerHTML=`<header class="top">${backBtn}<div><div class="sub">Motor ailesi · ${esc(code)}</div><h1 style="font-size:22px">${esc(ad)}</h1></div></header>
 <div class="card"><div class="spec"><div><small>Yakıt</small><b>${esc(f.yakit||"-")}</b></div><div><small>Triger</small><b>${esc(f.triger||"-")}</b></div>${f.uretici?`<div class="wide"><small>Üretici</small><b>${esc(f.uretici)}</b></div>`:""}${f.yag?`<div class="wide"><small>Motor yağı</small><b>${esc(f.yag)}</b></div>`:""}</div>${f.not?`<p class="sub" style="margin-top:8px">${esc(f.not)}</p>`:""}</div>
 ${famHacim(code).length>1?`<p class="sub">Bu aile aynı tasarımın farklı boydaki motorlarını içerir. Sizinkini seçin:</p><div class="chips" aria-label="Motor boyu">${[["","Hepsi"],...famHacim(code).filter(x=>famVars(code,x).length).map(x=>[x,x])].map(([k,t])=>`<button class="chip ${(h||"")===k?"on":""}" onclick="location.replace('#/motor/${encodeURIComponent(code)}${k?"/"+k:""}')">${t}</button>`).join("")}</div>`:""}
 <h2>Motorun Arızaları (${list.length})</h2><div class="list">${list.map(i=>issueCard(i)).join("")||`<div class="empty">Bu motor ailesi için henüz kayıt yok.</div>`}</div>
 <h2>Bu motoru kullanan modeller (${models.length})</h2>
 <div class="fbtns">${na?`<a class="fbtn" href="#/fvideo/${encodeURIComponent(code)}/a${q}">▶ ${esc(ad)} Motor Ailesi Tüm Arıza Videoları (${na})</a>`:""}${nb?`<a class="fbtn" href="#/fvideo/${encodeURIComponent(code)}/b${q}">▶ ${esc(ad)} Motor Ailesi Tüm Bakım Videoları (${nb})</a>`:""}</div>
 <p class="sub">${vs.length} araç seçeneğinin hepsi burada. Modele dokunun.</p>
 ${models.map(l=>{const v=l[0];return `<details class="motor mm" style="margin:0 0 8px"><summary>${badge(v.brand,36)}<b>${esc(v.brand.ad+" "+v.model.ad)}</b><span class="sub">${l.length} seçenek · <b>${new Set(l.flatMap(x=>issuesFor(x).map(i=>i.id))).size||"-"} arıza kaydı</b></span></summary><div class="list">${l.map(x=>`<div class="row" onclick="AR.go('#/arac/${x.id}')"><div><div class="t">${esc(x.motorAd||x.model.ad)}</div><div class="sub">${esc(x.kasa)}</div><div class="sub"><b>${issueCount(x.id)||"-"} arıza kaydı</b></div></div>${chev}</div>`).join("")}</div></details>`}).join("")||`<div class="empty">Kayıtlı araç yok.</div>`}`}
const filePick=(id,accept,text)=>`<label class="file btn ghost"><span>${text}</span><input type="file" id="${id}" accept="${accept}" onchange="this.previousElementSibling.textContent=this.files[0]?this.files[0].name:'${text}'"></label>`;
/* ================= Videolar: YouTube ve diğer siteler ================= */
/* Her video: [site, kimlik, sitedeki adı, dil]. Kapak resmi ve oynatıcı ilgili siteden gelir. */
const VPL={
 y:{ad:"YouTube",re:/^[\w-]{11}$/,img:id=>`https://i.ytimg.com/vi/${id}/mq2.jpg`,emb:id=>`https://www.youtube-nocookie.com/embed/${id}?rel=0&hl=tr`,url:id=>`https://www.youtube.com/watch?v=${id}`},
 /* Dailymotion, oynatıcısını başka uygulamalarda yalnızca ücretli üyelere açıyor; videoları kendi sitesinde açılır (dis) */
 d:{ad:"Dailymotion",dis:1,re:/^x[0-9a-z]{4,12}$/i,img:id=>`https://www.dailymotion.com/thumbnail/video/${id}`,emb:null,url:id=>`https://www.dailymotion.com/video/${id}`},
 /* Odysee: kimliğin ilk 8 harfi; sayfa adı, kapağı ve özgün adı videoyla birlikte gelir (MTEK) */
 o:{ad:"Odysee",da:"’de",re:/^[0-9a-f]{8}$/,img:null,emb:id=>`https://odysee.com/$/embed/${encodeURIComponent((MTEK[id]||[])[2]||"v")}/${id}`,url:id=>`https://odysee.com/${encodeURIComponent((MTEK[id]||[])[2]||"v")}:${id}`},
 ...Object.fromEntries([["m","MakerTube","makertube.net"],["z","diode.zone","diode.zone"],["t","tchncs","tube.tchncs.de","’te"],["l","TILvids","tilvids.com","’te"],["s","spectra.video","spectra.video"]].map(([k,ad,h,da])=>[k,{ad,da,re:/^[A-Za-z0-9]{20,24}$/,img:null,emb:id=>`https://${h}/videos/embed/${id}?title=0&warningTitle=0&peertubeLink=0&p2p=0`,url:id=>`https://${h}/w/${id}`}])),
 v:{ad:"Vimeo",re:/^\d{5,12}$/,img:null,emb:id=>`https://player.vimeo.com/video/${id}`,url:id=>`https://vimeo.com/${id}`},
 c:{ad:"CarCareKiosk",dis:1,re:/^\d{4}_[\w.\-]+\/[a-z_]+\/[a-z_]+$/,img:id=>`https://d2n97g4vasjwsk.cloudfront.net/${id.split("/")[0].replace(/_/g,"+")}%2FOpen+Hood%20-%20480p.webp`,emb:null,url:id=>`https://www.carcarekiosk.com/video/${id}`}};
/* Dış sitedeki videonun ne gösterdiği (Türkçe) ve ABD'de başka adla satılan araçlar */
const VIS={"coolant_antifreeze/check_coolant_level":"Soğutma suyu seviyesi nasıl kontrol edilir","oil/check_oil_level":"Motor yağı seviyesi nasıl kontrol edilir","oil/add_oil":"Motora yağ nasıl eklenir","battery/replace_battery":"Akü nasıl değiştirilir","brake_fluid/check_fluid_level":"Fren hidroliği seviyesi nasıl kontrol edilir",
 "oil/change_oil_and_oil_filter":"Motor yağı ve yağ filtresi nasıl değiştirilir","coolant_antifreeze/flush_coolant":"Antifriz (soğutma suyu) nasıl yenilenir","air_filter_engine/replace":"Motor hava filtresi nasıl değiştirilir","air_filter_cabin/replace":"Polen (kabin) filtresi nasıl değiştirilir","windshield_wiper_blade_front/replace_wiper_blades":"Ön silecek lastikleri nasıl değiştirilir","air_conditioner/recharge_freon":"Klima gazı nasıl doldurulur","power_steering_fluid/check_fluid_level":"Direksiyon hidroliği seviyesi nasıl kontrol edilir","transmission_fluid/check_fluid_level":"Şanzıman yağı seviyesi nasıl kontrol edilir","spark_plugs/replace":"Bujiler nasıl değiştirilir","tires_and_wheels/check_tire_pressure":"Lastik basıncı nasıl kontrol edilir"};
const VAD=[[/_Ford_Escape_/,"Ford Escape, Kuga’nın ABD’deki adıdır"],[/_Golf_SportWagen_/,"Golf SportWagen, Golf Variant’ın ABD’deki adıdır"],[/_Ford_Fusion_/,"Ford Fusion, Mondeo’nun ABD’deki adıdır"],[/_Nissan_Rogue_Sport_/,"Rogue Sport, Qashqai’nin ABD’deki adıdır"],[/_Nissan_Rogue_(?!Sport)/,"Rogue, X-Trail’in ABD’deki adıdır"],[/_Kia_Forte_/,"Forte, Cerato’nun ABD’deki adıdır"],[/_Hyundai_Elantra_GT_/,"Elantra GT, i30’un ABD’deki adıdır"],[/_Honda_Fit_/,"Fit, Jazz’ın ABD’deki adıdır"],[/_Nissan_Versa_Note_/,"Versa Note, Note’un ABD’deki adıdır"],[/_Volkswagen_Atlas_/,"Atlas, Teramont’un ABD’deki adıdır"],[/_Nissan_Frontier_/,"Frontier, Navara’nın ABD’deki adıdır"],[/_Mercedes-Benz_C300_/,"C300, C Serisi’nin bir motor seçeneğidir"]];
const DIL_AD=Object.fromEntries([["tr","Türkçe"],["uk","Ukraynaca"],["nl","Felemenkçe"],["zh","Çince"]].concat(DILLER));
const DIL_SIRA=["tr"].concat(DILLER.map(d=>d[0]));
const VLIST=typeof VIDEOS==="object"&&VIDEOS?VIDEOS:{};
/* 33 dakikadan uzun videolar ve canlı yayınlar gösterilmez */
const VMAX=33*60;
const videosOf=i=>(VLIST[i.id]||[]).filter(x=>Array.isArray(x)&&VPL[x[0]]&&VPL[x[0]].re.test(x[1])&&typeof x[2]==="string"&&!(x[4]>VMAX||x[4]<0));
/* Süre yalnızca dakika olarak biliniyorsa (tam dakika) "23 dk" yazılır */
const sure=t=>!(t>0)?"":t%60===0?`${t/60} dk`:`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`;
/* Adresinde "/" olan videolar (CarCareKiosk) için kısa, sabit bir anahtar */
const vhash=t=>{let h=2166136261;for(let k=0;k<t.length;k++){h^=t.charCodeAt(k);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
const vsid=x=>VPL[x[0]]&&VPL[x[0]].dis?vhash(x[1]):x[1];
const vkey=x=>x[0]+":"+vsid(x);
const vsame=(x,p,id)=>x[0]===p&&vsid(x)===id;
const findVideo=(p,id,i)=>(i?videosOf(i):[]).find(x=>vsame(x,p,id))||Object.keys(VLIST).reduce((f,k)=>f||(VLIST[k]||[]).find(x=>VPL[x[0]]&&VPL[x[0]].re.test(x[1])&&vsame(x,p,id)),null);
const vcomments=k=>read("vcomments",{})[k]||[];
let vidTab="y",vctx=null,vpick=null;
/* YouTube'daki güncel adı (oEmbed). Bağlantı yoksa kayıtlı ad kalır; silinmiş video gizlenir. */
const YTMETA=new Map();
/* Aynı anda en çok 4 başlık sorgusu: telefonu ve ağı yormasın */
let YTQ=[],YTN=0;function ytLimit(f,id){return new Promise(ok=>{const run=()=>{YTN++;f().then(ok,()=>ok({})).finally(()=>{YTN--;const n=YTQ.shift();if(n)n()})};run.id=id;YTN<4?run():YTQ.push(run)})}
/* Sayfa değişince sırada bekleyen sorgular bırakılır; yeni sayfanın başlıkları beklemeden gelir */
const ytBosalt=()=>{YTQ.forEach(r=>YTMETA.delete(r.id));YTQ=[]};
function ytMeta(id){if(!YTMETA.has(id))YTMETA.set(id,ytLimit(()=>fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v="+id)}`,{credentials:"omit",referrerPolicy:"no-referrer"}).then(r=>r.ok?r.json().then(j=>({t:str(j.title,300),a:str(j.author_name,120)})):{yok:r.status===404||r.status===400,kapali:r.status===401||r.status===403}).catch(()=>({})),id));return YTMETA.get(id)}
/* Dailymotion ve PeerTube sitelerindeki yabancı videoların özgün adı, PeerTube'da küçük kapağı da, sitenin herkese açık bilgisinden okunur */
const PTH={m:"makertube.net",z:"diode.zone",t:"tube.tchncs.de",l:"tilvids.com",s:"spectra.video"};
function ptKapak(p,j){const h=PTH[p],ok=u=>new RegExp("^https://(media\\.)?"+h.replace(/\./g,"\\.")+"/[\\w\\-/.]+$").test(u),l=(Array.isArray(j.thumbnails)?j.thumbnails:[]).filter(x=>x&&x.width>199&&x.height<x.width&&ok(x.fileUrl)).sort((a,b)=>a.width-b.width)[0],u=l?l.fileUrl:j.thumbnailPath?"https://"+h+j.thumbnailPath:"";return ok(u)?u:""}
function vMeta(p,id){if(p==="y")return ytMeta(id);const k=p+id;if(!YTMETA.has(k))YTMETA.set(k,ytLimit(()=>fetch(p==="d"?`https://api.dailymotion.com/video/${id}?fields=title,owner.screenname`:`https://${PTH[p]}/api/v1/videos/${id}`,{credentials:"omit",referrerPolicy:"no-referrer"}).then(r=>r.ok?r.json().then(j=>p==="d"?{t:str(j.title,300),a:str(j["owner.screenname"],120)}:{t:str(j.name,300),a:str((j.channel||{}).displayName,120),r:ptKapak(p,j)}):{yok:r.status===404}).catch(()=>({})),k));return YTMETA.get(k)}
function ytFill(root){if(!root)return;root.querySelectorAll("[data-yt]").forEach(el=>ytMeta(el.dataset.yt).then(m=>{if(!el.isConnected)return;
 if(m.yok&&el.classList.contains("vcard"))return el.remove();
 const yb=el.classList.contains("yab");
 if(m.t&&yb){const o=el.querySelector(".oz");if(o&&!o.textContent.trim())o.textContent=ozAd(m.t)}
 if(m.t&&!yb&&!el.dataset.sb){const t=el.querySelector(".t,h1");if(t)t.textContent=trTemiz(m.t)}
 if(m.kapali){const n=el.querySelector(".vnot");if(n)n.textContent="Video sahibi başka sitelerde oynatılmasına izin vermiyor; aşağıdaki düğmeyle YouTube’da izleyebilirsiniz."}}))}
/* Yabancı videolar: kalın yazıda Türkçe başlık, altında sönük özgün ad; kanal adı yazılmaz */
const yabanci=x=>x[3]!=="tr";
const trAd=x=>yabanci(x)&&typeof VTR==="object"&&VTR[x[0]+":"+x[1]]||"";
const ozAd=t=>t.replace(/\[TUTORIAL AUTODOC\]|\(Andy[’']s Garage:[^)]*\)|\s*(\|\s*|-\s*)(AUTODOC|GRAMPZQUAD|Snap-on Training Solutions®?|eEuroparts|CarMAN|Girlie Garage|Dodgy Garage|The Car Edition|At The Wheel|MAMBA)\b|\s+at (Schmiedmann|www\.\S+)|@\w+|#\S+/gi,"").replace(/\s+/g," ").trim();
/* Türkçe başlığın içine yazılmış kanal/işletme adları da gösterilmez */
const trTemiz=t=>t.replace(/\s*[|\-–\/]?\s*(Otomobil Günlüklerim|PaylaşıYorum|Tokat-Ayhan Usta|Epçin Oto Antalya|asya auto garage|Yön Otomotiv Servis|Mobilize Oto Servis(\s*\|\s*MOS)?|\[ATCO\]|[şŞ]eref Özer|Watch and Work Tutorial|Sanayi Günlükleri)/gi,"").replace(/^Otomer İzmir\s+/i,"").replace(/^\s*(Euro Servis|Zf Otomotiv|Uludağ Otomotiv|Nisa Oto Servis|Bergama Can ?Oto|Tamirhane)\s*[-|:]+\s*/i,"").replace(/\s*[-–|/•]\s*[^-–|/•]{0,34}(Garaj|Garage|Otomotiv|Oto Servis|Özel Servis|Tamirhane|Motors|Oto Tamir|Epçin Volvo|Bsg)[^-–|/•]{0,24}$/iu,"").replace(/\s+(Epçin (Oto|Volvo).*|Hakem Garaj.*)$/i,"").replace(/@[\p{L}\p{N}_.]+/gu,"").replace(/(\s*\|)+\s*(\||$)/g,"$2").replace(/\s+/g," ").trim();
/* Video kartı: solda adı, sağda küçük kapak resmi. href: kartın açtığı video sayfası, ek: kartın altına yazılan kısa not */
function vcardH(x,href,ek){const [p,id,ad,dil,t]=x,P=VPL[p],n=vcomments(vkey(x)).length;
 /* Her video kendi sayfasına açılır; yorum oradan yapılır. Dış siteli videolarda sayfa "siteye git" düğmesi verir. */
 const is=P.dis&&VIS[id.split("/").slice(1).join("/")],ad2=P.dis&&(VAD.find(([re])=>re.test(id))||[])[1];
 const tr=trAd(x),yb=yabanci(x);
 return `<a class="vcard${yb?" yab":""}"${p==="y"?` data-yt="${id}"${x[5]?` data-sb="1"`:""}`:""} href="${href}"><div class="vt"><div class="t">${esc(tr||trTemiz(ad))}</div>${tr?`<div class="sub oz">${esc(ozAd(ad))}</div>`:is?`<div class="sub w">${esc(is)}</div>`:""}<div class="sub">${esc(DIL_AD[dil]||"")}${n?` · ${n} yorum`:""}</div>${ad2?`<div class="sub w">${esc(ad2)}</div>`:""}${ek?`<div class="sub w">${esc(ek)}</div>`:""}</div><div class="vth">${yKapak({p,id})}${t>0?`<span class="vsure">${sure(t)}</span>`:""}</div></a>`}
function vcard(x,i,v){return vcardH(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?s=${encodeURIComponent(i.id)}${v?`&v=${encodeURIComponent(v.id)}`:""}`)}
function videoList(l,i,v,k){
 if(!l.length)return `<div class="empty">${k==="y"?"Bu arıza için Türkçe video henüz eklenmedi.":"Bu arıza için yabancı video henüz eklenmedi."}</div>`;
 const o=k==="y"?l:l.slice().sort((a,b)=>DIL_SIRA.indexOf(a[3])-DIL_SIRA.indexOf(b[3]));
 return `<div class="vlist">${o.map(x=>vcard(x,i,v)).join("")}</div>`}
function videoBlock(i,v){const all=videosOf(i),T={y:all.filter(x=>!yabanci(x)),d:all.filter(yabanci)};vctx={i,v};
 const o=vidTab==="y"?"d":"y",k=vpick===i.id||T[vidTab].length||!T[o].length?vidTab:o;
 return `<div id="vblock"><div class="chips" role="tablist" aria-label="Video sekmeleri">${[["y","Türkçe Videolar"],["d","Yabancı Videolar"]].map(([c,t])=>`<button class="chip ${k===c?"on":""}" role="tab" aria-selected="${k===c}" onclick="AR.vtab('${c}')">${t} (${T[c].length})</button>`).join("")}</div>${videoList(T[k],i,v,k)}</div>`}
function VideoPage(p,id,sid,vid,bk){const P=VPL[p];if(!P||!/^[\w-]{1,24}$/.test(id||""))return NotFound();
 const i=sid?issueById(sid):null;let bm=bModel(bk),x=null;
 /* Bakım videosu: önce geldiği modelin listesinde, sonra arıza videolarında, en son tüm bakım videolarında aranır */
 let tm=false;
 if(bm){x=(bVideos(bm.b,bm.m).find(([y])=>vsame(y,p,id))||[])[0]||null;if(!x){x=(tVideos(bm.b,bm.m).find(o=>vsame(o.x,p,id))||{}).x||null;tm=!!x}if(!x)bm=null}
 if(!x)x=findVideo(p,id,i);
 if(!x){const f=bFind(p,id);if(f){x=f.x;bm=bModel(f.k)}}
 if(!x){const f=tFind(p,id);if(f){x=f.x;bm=bModel(f.k);tm=true}}
 if(!x)return NotFound();
 acikVideo={k:p+id,b:"araba",ad:trAd(x)||trTemiz(x[2]),s:x[4]>0?x[4]:0,h:location.hash.slice(0,250)};
 const rid=x[1],ad=x[2],dil=x[3],key=vkey(x),cm=vcomments(key),v=VARS[vid]||null,gc=i?comments(i.id).length:0,bc=bm?comments(bKey(bm.b,bm.m)).length:0;
 const tr=trAd(x),yb=yabanci(x),is=!tr&&P.dis&&VIS[rid.split("/").slice(1).join("/")],ad2=P.dis&&(VAD.find(([re])=>re.test(rid))||[])[1];
 app.innerHTML=`<header class="top${yb?" yab":""}"${p==="y"?` data-yt="${rid}"${x[5]?` data-sb="1"`:""}`:""}>${backBtn}<div><div class="sub">${yb?"Yabancı video":"Türkçe video"}</div><h1 style="font-size:18px">${esc(tr||trTemiz(ad))}</h1>${tr?`<div class="sub oz">${esc(ozAd(ad))}</div>`:""}</div></header>
 ${P.dis?`<div class="vframe vdis"><img src="${P.img(rid)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()"></div>${is?`<p style="margin:0 0 4px"><b>${esc(is)}</b></p>`:""}${ad2?`<p class="sub" style="margin:0 0 6px">${esc(ad2)}</p>`:""}<p class="sub vnot" style="margin:0 0 8px">${esc(DIL_AD[dil]||"")} · Bu video ${esc(P.ad)} sitesindedir ve burada oynatılamaz. Aşağıdaki düğmeyle sitesinde açılır.</p>`
 :`<div class="vframe"><iframe src="${P.emb(rid)}" title="${esc(tr||trTemiz(ad))}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`}
 <div class="btns"><button class="btn${kayitli(p+id)?"":" ghost"}" id="kybtn" aria-pressed="${kayitli(p+id)}" onclick="AR.kaydet('${p+id}')">${kayitli(p+id)?"Kaydedildi ✓":"Kaydet"}</button>${paylasBtn(p+id)}<a class="disac" href="${esc(P.url(rid))}" target="_blank" rel="noopener noreferrer">${esc(P.ad)}${P.da||"’da"} aç</a></div>
 ${i?`<div class="note" style="margin-top:12px">İlgili arıza: <a href="#/sorun/${encodeURIComponent(i.id)}${v?`?v=${encodeURIComponent(v.id)}`:""}">${esc(i.baslik)}</a>${gc?` · <a href="#/sorun/${encodeURIComponent(i.id)}${v?`?v=${encodeURIComponent(v.id)}`:""}">Arızanın genel yorumları (${gc})</a>`:""}</div>`:""}
 ${bm?`<div class="note" style="margin-top:12px">İlgili model: <a href="#/${tm?"tamir":"bakim"}/${bm.b.id}/${bm.m.id}">${esc(bm.b.ad+" "+bm.m.ad)} ${tm?"tamir":"bakım"} videoları</a>${bc&&!tm?` · <a href="#/bakim/${bm.b.id}/${bm.m.id}">Modelin bakım yorumları (${bc})</a>`:""}</div>`:""}
 <h2>Bu videonun yorumları (${cm.length})</h2>
 <div class="card">
  <label for="vcm" style="margin-top:0">Yorumunuz</label><textarea id="vcm" placeholder="${bm&&!i&&!tm?"Bakımı nasıl yaptınız? Örn. Evin önünde kendim yaptım. İlgili link paylaş.":"Sorunu nasıl çözdünüz? Örn. Evin önünde kendim yaptım. İlgili link paylaş."}"></textarea>
  ${filePick("vcp","image/*","Fotoğraf Ekle")}
  <button class="btn" style="margin-top:12px" onclick="AR.addVComment('${key}')">Yorumu kaydet</button>
  <p class="sub" style="margin:8px 0 0">Yorumlar şimdilik yalnızca bu telefonda saklanır.</p>
  ${cm.map((c,k)=>`<div class="comment"><div class="who">${day(c.t)}</div><div style="white-space:pre-wrap">${linkify(c.m)}</div>${c.img?`<img src="${esc(c.img)}" alt="Eklediğiniz fotoğraf">`:""}<button class="link" onclick="AR.delVComment('${key}',${k})">Sil</button></div>`).join("")}
 </div>`;sonEkle(p+id);ytFill(app)}
/* ================= Bakım videoları (arıza videosu değil) ================= */
/* Yalnızca marka ve model düzeyinde tutulur. Motor ailesine yazılmış videolar o motoru kullanan tüm modellerde görünür. */
const BV=typeof BVIDEO==="object"&&BVIDEO&&BVIDEO.m&&BVIDEO.e?BVIDEO:{m:{},e:{}};
const bOk=x=>Array.isArray(x)&&!!VPL[x[0]]&&VPL[x[0]].re.test(x[1])&&typeof x[2]==="string"&&!(x[4]>VMAX||x[4]<0);
/* Modele göre tamir ve bakım videoları (js/araba-video.js). Bakım olanlar bakım sayfalarına, kalanlar modelin "Tamir videoları" sayfasına gider. */
const TV={};
if(typeof MVV==="string")(()=>{if(typeof MVO==="object")mtekEkle(MVO);const v=MVV.split("\n").map((s,i)=>{const a=s.indexOf(" "),b=s.indexOf(" ",a+1),c=s.indexOf(" ",b+1),en=i>=MVT,o=s[1]===":",p=o?s[0]:"y",id=s.slice(o?2:0,a),ad=s.slice(c+1);if(en&&typeof VTR==="object")VTR[p+":"+id]=ad;return{k:+s.slice(b+1,c),x:[p,id,en?o&&(MTEK[id]||[])[1]||"":ad,en?o&&(MTEK[id]||[])[3]||"en":"tr",+s.slice(a+1,b)]}});
 Object.entries(MVM).forEach(([m,l])=>l.split(",").forEach(n=>{const o=v[+n];if(!o)return;if(o.k)(TV[m]=TV[m]||[]).push(o);else(BV.m[m]=BV.m[m]||[]).push(o.x)}));
 /* Her araçta görülen arızaların ve "Diğer" sayfasının Odysee videoları */
 if(typeof MVG==="object")for(const g in MVG){const l=VLIST[g]=VLIST[g]||[];MVG[g].forEach(([id,sn,en,ad])=>{if(en&&typeof VTR==="object")VTR["o:"+id]=ad;l.push(["o",id,en?(MTEK[id]||[])[1]||"":ad,en?(MTEK[id]||[])[3]||"en":"tr",sn])})}})();
/* Kardeş modeller: aynı gövdeyi ya da altyapıyı kullanan araçlar. hedef: [kaynak model, kapsam ("g": motor dışındaki işler), başlıkta aranan kuşak] */
const KARDES=(()=>{const K={},ek=(h,k,g,r)=>(K[h]=K[h]||[]).push([k,g,r]),grup=(l,g)=>l.forEach(h=>l.forEach(k=>{if(h!==k)ek(h,k,g)})),yon=(k,l,g,r)=>l.forEach(h=>ek(h,k,g,r));
 yon("volkswagen/transporter",["volkswagen/caravelle","volkswagen/multivan","volkswagen/california"]);yon("volkswagen/sharan",["seat/alhambra"]);yon("dacia/duster",["renault/duster"]);
 grup(["renault/trafic","opel/vivaro","nissan/primastar"]);grup(["renault/master","opel/movano"]);grup(["fiat/fiorino","peugeot/bipper","citroen/nemo"]);
 grup(["peugeot/boxer","citroen/jumper"]);yon("fiat/ducato",["peugeot/boxer","citroen/jumper"],"g");grup(["peugeot/expert","citroen/jumpy","fiat/scudo","toyota/proace"]);grup(["peugeot/traveller","citroen/spacetourer"]);yon("peugeot/expert",["peugeot/traveller","citroen/spacetourer"]);yon("citroen/jumpy",["peugeot/traveller","citroen/spacetourer"]);
 grup(["peugeot/partner","citroen/berlingo"]);grup(["peugeot/107","citroen/c1","toyota/aygo"]);grup(["citroen/saxo","peugeot/106"]);yon("fiat/marea",["fiat/brava"]);grup(["fiat/500x","jeep/renegade"]);yon("mitsubishi/l200",["fiat/fullback"]);grup(["ford/ranger","mazda/bt-50"]);grup(["ford/s-max","ford/galaxy"]);
 grup(["hyundai/starex","hyundai/h-1"]);grup(["hyundai/ix20","kia/venga"]);yon("kia/ceed",["kia/proceed"]);yon("chevrolet/captiva",["opel/antara"]);yon("opel/mokka",["chevrolet/trax"]);yon("chevrolet/aveo",["chevrolet/kalos"]);grup(["chevrolet/spark","chevrolet/matiz"]);
 yon("audi/a4",["seat/exeo"],"",/A4 B7/);yon("audi/a4",["audi/a5"],"",/A4 B8/);yon("mercedes/e-serisi",["mercedes/cls"],"",/W211/);yon("mercedes/vito",["mercedes/viano"],"",/W639/);yon("bmw/3-serisi",["bmw/4-serisi"],"",/F30/);yon("bmw/1-serisi",["bmw/2-serisi"],"",/F20/);yon("bmw/x3",["bmw/x4"],"",/F25/);yon("bmw/x5",["bmw/x6"],"",/E70/);yon("opel/astra",["opel/cascada"],"",/Astra J/);
 yon("mini/cooper",["mini/clubman","mini/mini-clubman","mini/mini-cabrio","mini/mini-cooper-one","mini/mini-coupe","mini/mini-roadster"]);yon("mini/countryman",["mini/mini-countryman","mini/paceman","mini/mini-paceman"]);
 ["2","3","5","6"].forEach(n=>yon("mazda/mazda"+n,["mazda/"+n]));grup(["ds/ds-3","citroen/ds3"]);grup(["ds/ds-4","citroen/ds4"]);grup(["ds/ds-5","citroen/ds5"]);yon("nissan/navara",["nissan/np300"]);yon("nissan/x-trail",["nissan/rogue"]);grup(["mg/hs","mg/ehs"]);
 grup(["seat/ateca","skoda/karoq","cupra/ateca"]);yon("skoda/kodiaq",["seat/tarraco"]);grup(["volkswagen/t-cross","seat/arona","skoda/kamiq"]);grup(["skoda/scala","skoda/kamiq"]);grup(["volkswagen/t-cross","volkswagen/taigo"]);yon("seat/arona",["volkswagen/taigo"]);
 yon("alfa/147",["alfa/156"]);grup(["alfa/giulia","alfa/stelvio"],"g");yon("fiat/punto",["alfa/mito"],"g");yon("audi/a6",["audi/a7"],"",/C7/);yon("bmw/5-serisi",["bmw/6-serisi"],"",/E6[01]/);yon("bmw/x1",["bmw/x2"],"",/F48/);
 grup(["volkswagen/up","skoda/citigo","seat/mii","volkswagen/e-up"]);yon("seat/ibiza",["seat/cordoba"]);yon("volkswagen/golf",["volkswagen/scirocco","volkswagen/eos"],"g",/Golf [56]\b/);yon("volkswagen/passat",["volkswagen/cc"],"g",/Passat B[67]/);yon("volkswagen/passat",["volkswagen/arteon"],"",/Passat B8/);
 yon("kia/shuma",["kia/sephia"]);yon("kia/sportage",["hyundai/ix35"],"g");yon("hyundai/i20",["hyundai/bayon"],"",/\b202\d/);yon("kia/rio",["kia/stonic"],"",/\b(201[7-9]|202\d)/);yon("kia/ceed",["kia/xceed"],"",/\b(201[89]|202\d)/);grup(["kia/niro","hyundai/ioniq"]);grup(["kia/ev6","hyundai/ioniq-5","hyundai/ioniq-6"]);
 yon("ford/fiesta",["ford/b-max"],"g");yon("ford/fiesta",["ford/puma"],"",/\b(201[7-9]|202\d)/);grup(["dacia/lodgy","dacia/dokker"]);yon("dacia/logan",["renault/taliant"],"",/\b202\d/);yon("nissan/x-trail",["renault/koleos"],"g");yon("nissan/qashqai",["renault/kadjar"],"g",/J11|\b(201[4-9]|202\d)/);yon("renault/clio",["renault/modus"],"g",/Clio 3\b/);
 yon("peugeot/rifter",["toyota/proace-city"]);yon("suzuki/splash",["opel/agila"]);yon("suzuki/vitara",["suzuki/s-cross"],"",/\b(201[5-9]|202\d)/);grup(["toyota/gt86","subaru/brz"]);yon("toyota/yaris",["toyota/yaris-cross"],"",/\b202\d/);yon("toyota/corolla",["toyota/corolla-cross"],"",/hibrit|\b202\d/);
 yon("volvo/v50",["volvo/c30","volvo/c70"],"g");yon("volvo/s60",["volvo/v60"],"",/\b(201\d|202\d)/);yon("mercedes/vito",["mercedes/v-serisi"],"",/W447/);yon("mercedes/gl-serisi",["mercedes/gls"]);yon("landrover/range-rover-evoque",["landrover/discovery-sport"],"g");yon("mercedes/gla",["infiniti/q30","infiniti/qx30"],"g");
 /* Spor sürümler: gövde aynı, motor farklı */
 [["audi/a3","s3 rs3"],["audi/a4","rs4"],["audi/a5","s5 rs5"],["audi/a6","s6 rs6"],["audi/a7","s7 rs7"],["audi/a8","s8"],["audi/q5","sq5"],["audi/q7","sq7"],["bmw/1-serisi","1m"],["bmw/2-serisi","m2"],["bmw/3-serisi","m3"],["bmw/4-serisi","m4"],["bmw/5-serisi","m5"],["bmw/6-serisi","m6"]].forEach(([k,l])=>yon(k,l.split(" ").map(x=>k.split("/")[0]+"/"+x),"g"));
 yon("mitsubishi/canter",["mitsubishi/fuso"]);yon("lada/niva",["lada/4x4"]);grup(["chery/tiggo-7-pro","chery/tiggo-8-pro"],"g");
 grup(["togg/t10x","togg/t10f"]);grup(["tesla/model-3","tesla/model-y"]);grup(["subaru/xv","subaru/impreza","subaru/crosstrek"]);grup(["subaru/legacy","subaru/outback"]);grup(["mercedes/sprinter","volkswagen/crafter"],"g");return K})();
const GOVDE=/fren|balata|silecek|polen|ampul|far |lamba|akü|sinyal|brake|pollen|cabin|wiper|bulb|battery/i,vAdi=x=>(typeof VTR==="object"&&VTR[x[0]+":"+x[1]])||x[2]||"";
const kAd=k=>{const bm=bModel(k);return bm?bm.b.ad+" "+bm.m.ad:""};
const _tv=new Map();
function tVideos(b,m){const id=b.id+"/"+m.id;if(_tv.has(id))return _tv.get(id);const out=(TV[id]||[]).filter(o=>bOk(o.x)),s=new Set(out.map(o=>vkey(o.x)));
 (KARDES[id]||[]).forEach(([k,g,r])=>(TV[k]||[]).forEach(o=>{const v=vkey(o.x);if(!bOk(o.x)||s.has(v)||g&&o.k<4||r&&!r.test(vAdi(o.x)))return;s.add(v);out.push({...o,kr:kAd(k)})}));_tv.set(id,out);return out}
const tFind=(p,id)=>{for(const k in TV)for(const o of TV[k])if(bOk(o.x)&&vsame(o.x,p,id))return{x:o.x,k};return null};
/* Model ve araç sayfasındaki iki düğme: tamir ve bakım videoları */
const vidBtn=(b,m)=>{const t=tVideos(b,m).length,n=bCount(b,m);return t||n?`<div class="vbtns">${t?`<a class="fbtn" href="#/tamir/${b.id}/${m.id}">▶ Tüm videolar <span>(${bin(mVideos(b,m).length)})</span></a>`:""}${n?`<a class="fbtn" href="#/bakim/${b.id}/${m.id}">▶ Bakım videoları <span>(${bin(n)})</span></a>`:""}</div>`:ARABASAYI.m[b.id]?`<p class="sub" style="margin:10px 0 0">Bu modele özel video henüz yok. Aynı markanın videolarına bakabilirsiniz.</p><div class="vbtns"><a class="fbtn" href="#/araba/marka/${b.id}">▶ Tüm ${esc(b.ad)} videoları <span>(${bin(ARABASAYI.m[b.id])})</span></a></div>`:""};
/* Genel yorum anahtarı: yorum deposu yalnızca harf, rakam ve tire kabul eder */
const bKey=(b,m)=>"bakim-"+b.id+"--"+m.id;
function bModel(k){if(typeof k!=="string"||!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(k))return null;const [bi,mi]=k.split("/"),b=BRANDS.find(x=>x.id===bi),m=b&&b.modeller.find(x=>x.id===mi);return m?{b,m}:null}
/* Modelin motor aileleri: motor seçenekleri ve alt modellerinden */
const _bfam=new Map();
function bFams(m){if(!_bfam.has(m)){const s=new Set();m.varyant.concat((m.tsb||[]).map(id=>({id}))).forEach(v=>{const x=VARS[v.id];if(x&&x.motor&&FAM[x.motor])s.add(x.motor)});_bfam.set(m,[...s])}return _bfam.get(m)}
/* Modelin bakım videoları: önce modele özel olanlar, sonra motor ailesi videoları; aynı video iki kez gösterilmez */
function bVideos(b,m){const seen=new Set(),out=[],add=(x,f)=>{if(!bOk(x))return;const k=vkey(x);if(seen.has(k))return;seen.add(k);out.push([x,f])};
 (BV.m[b.id+"/"+m.id]||[]).forEach(x=>add(x,null));(KARDES[b.id+"/"+m.id]||[]).forEach(([k,g,r])=>(BV.m[k]||[]).forEach(x=>{if((!g||GOVDE.test(vAdi(x)))&&(!r||r.test(vAdi(x))))add(x,"~"+kAd(k))}));bFams(m).forEach(f=>(BV.e[f]||[]).forEach(x=>add(x,f)));return out}
const ortakAd=f=>f?f[0]==="~"?"Kardeş model: "+f.slice(1):"Aynı motor ailesi: "+famName(f):"";
const bOwn=(b,m)=>(BV.m[b.id+"/"+m.id]||[]).filter(bOk).length;
const _bc=new Map();
const bCount=(b,m)=>{const k=b.id+"/"+m.id;if(!_bc.has(k))_bc.set(k,bVideos(b,m).length);return _bc.get(k)};
const _bbc=new Map();
function bBrandCount(b){if(!_bbc.has(b.id)){const s=new Set();b.modeller.forEach(m=>bVideos(b,m).forEach(([x])=>s.add(vkey(x))));_bbc.set(b.id,s.size)}return _bbc.get(b.id)}
function bFind(p,id){for(const s of ["m","e"])for(const k in BV[s])for(const x of BV[s][k]||[])if(bOk(x)&&vsame(x,p,id))return {x,k:s==="m"?k:null};return null}
/* ================= Araba: bütün videolar ve markaya bağlı olmayanlar ================= */
let acikVideo=null;
/* Son izlenenler: yalnızca bu telefonda */
const sonlar=()=>read("son",[]),izlendi=k=>sonlar().some(x=>x.k===k);
function sonEkle(k){const x=kayitVeri(k);if(!x)return;LS.set("son",[{...x,t:Date.now()},...sonlar().filter(y=>y.k!==k)].slice(0,30))}
const paylasBtn=k=>`<button class="btn ghost paylas" onclick="AR.paylas('${k}')">Paylaş</button>`;
const kayitVeri=k=>{if(/^#\/izle\//.test(location.hash)){for(const b of["ev","moto","ismak"]){const V=YVERI[b],i=V&&V.kim.get(k);if(i!==undefined)return{k,b,ad:V.v[i].ad,s:V.v[i].sn,h:`#/izle/${k}?y=${encodeURIComponent(listeYol(V.v[i].l[0]))}`}}}return acikVideo&&acikVideo.k===k?acikVideo:null};
let _av=null;const aT={yol:"",dil:0,tur:0,n:40};
/* Her video bir kez; arıza videosu önce geldiği arızaya, bakım videosu modeline bağlanır */
function arabaVideolari(){if(_av)return _av;const m=new Map(),gz=new Set(ARABASAYI.g);
 const ek=(x,h,t,ad,gen)=>{const k=vkey(x),o=m.get(k);if(o){if(gen)o.gen=1;return}m.set(k,{x,h,t,ad,gen})};
 GENEL.forEach(i=>videosOf(i).forEach(x=>ek(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?s=${encodeURIComponent(i.id)}`,1,i.baslik,1)));
 GENELKONU.forEach(k=>k[4].forEach(b=>{if(b[0]==="d")videosOf({id:b}).forEach(x=>ek(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}`,b==="d-motor"||b==="d-triger"?1:2,GENELAD[b],1))}));
 ISSUES.forEach(i=>{if(!gz.has(i.id))videosOf(i).forEach(x=>ek(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?s=${encodeURIComponent(i.id)}`,1,i.baslik))});
 BRANDS.forEach(b=>b.modeller.forEach(md=>bVideos(b,md).forEach(([x])=>ek(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?b=${encodeURIComponent(b.id+"/"+md.id)}`,2,b.ad+" "+md.ad))));
 BRANDS.forEach(b=>b.modeller.forEach(md=>tVideos(b,md).forEach(({x})=>ek(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?b=${encodeURIComponent(b.id+"/"+md.id)}`,1,b.ad+" "+md.ad))));
 return _av=[...m.values()]}
/* "Diğer" sayfasının bir konusundaki videolar (her video bir kez) */
const konuVid=k=>{const s=new Set(k[4].flatMap(b=>videosOf({id:b}).map(vkey)));return arabaVideolari().filter(o=>s.has(vkey(o.x)))};
/* Bir markanın bütün videoları: önce modellerin tamir ve bakım videoları, sonra o markada görülen arızaların videoları */
const _mv={};
function markaVid(b){if(_mv[b.id])return _mv[b.id];const m=new Map(),ek=(x,q,t,ad)=>{const k=vkey(x);if(!m.has(k))m.set(k,{x,h:`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?${q}`,t,ad})},bq=md=>"b="+encodeURIComponent(b.id+"/"+md.id);
 b.modeller.forEach(md=>tVideos(b,md).forEach(({x})=>ek(x,bq(md),1,md.ad)));
 b.modeller.forEach(md=>bVideos(b,md).forEach(([x])=>ek(x,bq(md),2,md.ad)));
 const is=new Set();b.modeller.forEach(md=>new Set((md.tsb||[]).concat(md.varyant.map(v=>v.id),eskiIds(md))).forEach(id=>{const v=VARS[id];if(v)issuesFor(v).forEach(i=>is.add(i))}));
 is.forEach(i=>videosOf(i).forEach(x=>ek(x,"s="+encodeURIComponent(i.id),1,i.baslik)));
 return _mv[b.id]=[...m.values()]}
function ArabaTum(k,alt){
 if(k==="marka"){const b=BRANDS.find(x=>x.id===alt);if(!b)return NotFound();const yol="marka/"+b.id;if(aT.yol!==yol)Object.assign(aT,{ara:"",konu:"",bol:"",yol,k:null,b,dil:markaVid(b).length&&markaVid(b).every(o=>yabanci(o.x))?1:0,tur:0,n:40});
  app.innerHTML=`<header class="top">${backBtn}${badge(b,42)}<div><div class="sub">${esc(b.ad)}</div><h1 class="orta">Tümü</h1></div></header><div id="ablok"></div>`;aTumCiz();return}
 if(k==="bakim-tumu"){if(aT.yol!==k)Object.assign(aT,{ara:"",konu:"",bol:"",yol:k,k:null,b:null,dil:0,tur:0,n:40});
  app.innerHTML=`<header class="top">${backBtn}<div><div class="sub">Bakım</div><h1 class="orta">Tümü</h1></div></header><div id="ablok"></div>`;aTumCiz();return}
 if(k!=="tumu"&&k!=="diger")return NotFound();
 const K=k==="diger"&&alt&&alt!=="tumu"?GENELKONU.find(x=>x[0]===alt):null;if(alt&&!(k==="diger"&&(alt==="tumu"||K)))return NotFound();
 const bas=(ad,sm,rk,ust)=>`<header class="top">${backBtn}<span class="ks kucuk r-${rk}" aria-hidden="true">${ikn(sm==="digerm"?"l-b-araba":sm,24)}</span><div><div class="sub">${ust}</div><h1 class="orta">${esc(ad)}</h1></div></header>`;
 if(k==="diger"&&!alt){app.innerHTML=`${bas("Birçok Araçta Olabilen Arızalar","digerm","gri","Araba")}
 <div class="izgara">${kutu("#/araba/diger/tumu","r-tumu","mavi","Tümü",arabaVideolari().filter(o=>o.gen).length)}${[...GENELKONU].sort((a,b)=>/^Diğer/.test(b[1])-/^Diğer/.test(a[1])||a[1].localeCompare(b[1],"tr")).map(x=>kutu(`#/araba/diger/${x[0]}`,"r-"+x[0],x[3],x[1],konuVid(x).length)).join("")}</div>`;return}
 const yol=k+(alt?"/"+alt:"");if(aT.yol!==yol)Object.assign(aT,{ara:"",konu:"",bol:"",yol,k:K,b:null,dil:0,tur:0,n:40});
 const ar=K?K[4].map(issueById).filter(Boolean):[];
 app.innerHTML=`${k==="tumu"?bas("Tüm videolar","tumu","mavi","Araba"):K?bas(K[1],K[2],K[3],"Birçok Araçta Olabilen Arızalar"):bas("Tümü","tumu","mavi","Birçok Araçta Olabilen Arızalar")}<div id="ablok"></div>
 ${ar.length?`<h2>Bu konudaki arızalar</h2><div class="list">${ar.map(i=>`<a class="row" href="#/sorun/${encodeURIComponent(i.id)}"><div><div class="t">${esc(i.baslik)}</div><div class="sub">Belirtisi, nedeni ve çözümü</div></div>${chev}</a>`).join("")}</div>`:""}`;aTumCiz()}
/* Videonun amacı başlıktan okunur: 1 arıza ve tamir, 2 bakım, 0 ikisi de değil. Başlık açık değilse videonun geldiği liste geçerli kalır */
const TUR_ARIZA=/ariza|hatasi|\bp[0-3]\d{3}\b|\bses(i|ler|leri)?\b(?! sistemi)|gicirt|takirt|guc (dusuklug|kayb)|dalgalan|tikanma|gec calisiyor|gitmeme|yag yakma|uyarisi|tamir|onar(?!im yili)|calismiyor|calismama|calismaz|ses (yapiyor|geliyor)|vuruntu|duman|hararet (yap|sorun|yuksel)|titre|sarsinti|tekle|stop etme|stop ediyor|cekis dusuk|cekmiyor|acilmiyor|kapanmiyor|isinmiyor|su aliyor|lamba(si)? yan|sorun|cozum|kacak|kacag|kacir|akitiyor|eksilt|kirik|kirild|catlak|patlak|kopt|bozul|sikis|hata kodu|yapmiyor|etmiyor|almiyor|belirti|agir bakim|motor yenileme|rektifiye|baski balata|debriyaj (seti )?degis|\b(fix|fixed|repair|problem|fault|failure|noise|knock|leak|leaking|broken|cracked|chipped|overheat\w*|vibration|no start|not starting|not working|diagnos\w*|symptom\w*)\b/;
const TUR_BAKIM=/periyodik|bakim|yag(i)? (ve filtre )?degis|yag ve filtre|filtre(si|sini|leri|lerini)? (nasil )?(degis|temizl)|buji(leri)? (nasil )?degis|antifriz (nasil )?degis|(^|[^i] )balata (nasil )?degis|triger (kayisi |seti )?(nasil )?degis|silecek (degis|lastig)|hidroli(k|gi)( yagi)? degis|yag (seviye|kontrol)|\b(maintenance|service (light|reset)|oil (and filter )?change|filter (change|replacement)|spark plugs? (change|replacement)|brake (pads?|discs?|fluid)( and pads)? (change|replacement)|flush|wiper blades?|checking .{0,20}fluid)\b/;
const TUR_DIS=/multimedya|multimedia|bluetooth|teyp montaj|muzik sistem|ses sistemi|nasil paslan|neden paslan|sasede islem|ikinci el|yakit tuketimi|how it works|comment ca marche/;
/* Sarf malzemesi + değiştirme/kontrol sözü bakım; başka bir parçanın değiştirilmesi veya sökülmesi tamir; hiçbiri değilse "Diğer" */
const TUR_SARF=/\byag(i|lari|in)?\b|filtre|filter|filtro|filtr|фильтр|\boil\b|huile|olio|aceite|oleo|olwechsel|масл|buji|spark ?plug|bougie|candele|bujia|\bvelas?\b|zundkerz|свеч|balata|brake ?(pad|disc|rotor|fluid)|\bdisk(i|leri)?\b|plaquette|pastill|pastiglie|klock|колод|bremsbel|bremsscheib|antifriz|coolant|refrigerante|sogutma suyu|silecek|wiper|balais|escobilla|wischer|\baku\b|battery|batterie|bateria|аккумулятор|ampul|\bbulb|ampoule|lampad|triger|timing (belt|chain)|distribution|distribucion|correia dentada|zahnriemen|rozrzad|грм|v ?kayis|serpentine|drive belt|polen|pollen|cabin air|hidroli|transmission fluid|power steering fluid|fluid/;
const TUR_IS=/degis|degistir|yenile|replac|chang|\bswap|remplac|sostitu|cambi|troca|trocar|substitu|wechsel|ersetzen|wymian|замен|замін/;
const TUR_BKM=/hava al|sifirla|yaglama|kirec|parlatma|kontrol|temizl|ayari?\b|\bcheck|\bclean|flush|bleed|purge|level|nivel|controll|проверк|чистк|промывк/;
const TUR_TMR=/sokul|sokme|duzeltme|toplama|yapimi|\bremov|\brebuild|overhaul|demont|desmont|ремонт|repar|ripar|napraw|rust|dent\b|weld/;
const TUR_ELLE={"u-7ddk-CMwo":1,"ZA3Dt96IS98":1,"h7KUIvzlZUY":1,"NmMjY5-73Lc":1,"seA9PeKhvcE":1,"8PLUE_iwvRw":1,"65qahASWY0c":1,"MZ0YIv9JLPc":1,"uxMDpKulqv4":1,"HpV4FW5wrPI":1,"4FsI5IMTHqM":1,"4UzzaSQRUGM":1,"2UyKFHlPoNs":1,"XXmpxuqGcCU":1,"JC_MG0Rp0tY":1,"457aeivPmcQ":1,"uJgG4HuG5a8":1,"vELKBY6IMmA":1,"I2Myto7yKrE":1,"tDwaSFYYwhU":1,"cle0L5GfmQI":1,"5u9k8G1HSfw":1,"Koa6vVZgsfw":1,"mpwAYkHP4ng":1,"o1nrX4C16-I":1,"kw4W7lRkj8U":1,"-iDtQNNl7xA":1,"rBSfixsaSXo":1,"GPkkQKF5nFQ":1,"8a2e6b66":1,"1045447b":1,"m7Ita7ycsr0":2,"I_KmO-KaR4A":2};
/* Başlıktan tür: 1 arıza ve tamir, 2 bakım, 0 belli değil. Bütün bölümler aynı kuralı kullanır */
function turSinif(baslik,kaynak){const s=String(baslik).replace(/İ/g,"i").toLowerCase().replace(/ı/g,"i").normalize("NFD").replace(/[\u0300-\u036f]/g,""),a=TUR_ARIZA.test(s),b=TUR_BAKIM.test(s);
 if(a!==b)return a?1:2;if(a)return kaynak;if(TUR_DIS.test(s))return 0;
 if(TUR_SARF.test(s)&&(TUR_IS.test(s)||TUR_BKM.test(s)))return 2;
 if(TUR_IS.test(s)||TUR_TMR.test(s))return 1;return TUR_BKM.test(s)?2:0}
const _tur=new Map();
function vidTur(o){const k=vkey(o.x);let t=_tur.get(k);if(t!==undefined)return t;
 t=TUR_ELLE[o.x[1]]||turSinif((trAd(o.x)||"")+" "+(o.x[2]||""),o.t);
 _tur.set(k,t);return t}
const vMetin=o=>o.s||(o.s=norm((trAd(o.x)||o.x[2]||"")+" "+(o.ad||"")));
/* Video arama dizini, boş zamanlarda parça parça hazırlanır; ilk harfte bekleme olmaz */
let _dizin=new Set();
/* Sırayla, küçük parçalar halinde: araba videoları, diğer bölümlerin videoları, parça adları */
function dizinHazirla(){if(!BRANDS.length)return;const isler=[];
 const ekle=(ad,liste,is)=>{if(!_dizin.has(ad)){_dizin.add(ad);isler.push([liste,is])}};
 ekle("araba",()=>arabaVideolari(),o=>{dizinle(vMetin(o));vidTur(o);arabaKonu(o)});
 for(const b of["ev","ismak","moto"])if(typeof YVERI==="object"&&YVERI[b])ekle(b,()=>YVERI[b].v,x=>{if(!x.q)x.q=norm(x.ad+" "+x.l.map(l=>listeAd(l)+" "+(YES[l.split("/")[0]]||"")).join(" "));dizinle(x.q);dizinle(norm(x.ad))});
 if(!isler.length)return;ekle("parca",()=>parcaDizin(),p=>dizinle(norm(p.n)));
 ekle("kod",()=>Object.entries(OBD),([k,d])=>dizinle(norm(k+" "+d)));ekle("sorun",()=>allIssues(),i=>dizinle(norm([i.baslik,i.belirti].join(" "))));
 /* en son: marka sayfalarındaki arıza eşleşmeleri */
 ekle("ariza",()=>Object.values(VARS),v=>issuesFor(v));
 let l,i=0,n=0;const adim=()=>{const[liste,is]=isler[n];l=l||liste();const son=performance.now()+10;while(i<l.length&&performance.now()<son)is(l[i++]);if(i>=l.length){l=null;i=0;n++}if(n<isler.length)setTimeout(adim,25)};setTimeout(adim,30)}
addEventListener("focusin",e=>{if(e.target.type==="search")dizinHazirla()});
/* Açılıştan sonra boş zamanda hazırla: liste sayfaları ve arama beklemesin */
[1500,5000].forEach(t=>setTimeout(dizinHazirla,t));
function aTumCiz(){const e=$("#ablok");if(!e)return;if(!$("#aq")){e.innerHTML=`<div id="adil"></div><div class="search"><input id="aq" type="search" placeholder="Videolarda ara (örnek: triger, balata)" aria-label="Videolarda ara" autocomplete="off" value="${esc(aT.ara||"")}"></div><div id="aliste"></div>`;const q=$("#aq"),yaz=bekle(()=>{if(q.isConnected&&aT.ara!==q.value){aT.ara=q.value;aT.n=40;aTumCiz()}},220);q.oninput=yaz;dizinHazirla()}const bakim=aT.yol==="bakim-tumu",l=bakim?bakimVideolari():aT.b?markaVid(aT.b):aT.k?konuVid(aT.k):arabaVideolari().filter(o=>aT.yol==="tumu"||o.gen),ar=aramaSuz(l,vMetin,aT.ara),ara=!!aramaci(aT.ara).n,T=[ar.l.filter(o=>!yabanci(o.x)),ar.l.filter(o=>yabanci(o.x))],s=T[aT.dil],c=[s.length,s.filter(o=>vidTur(o)===1).length,s.filter(o=>vidTur(o)===2).length,s.filter(o=>vidTur(o)===0).length];
 let g=aT.tur?s.filter(o=>vidTur(o)===aT.tur%3):s;
 /* Konu ve model (ya da marka) seçicileri; sayılar öteki seçime göre hesaplanır */
 const bolumAl=o=>aT.b?o.ad:(BRANDS.find(b=>b.id===(/[?&]b=([^%&]+)%2F/.exec(o.h)||[])[1])||{}).ad,
  konuUy=o=>!aT.konu||arabaKonu(o)===aT.konu,bolUy=o=>!aT.bol||bolumAl(o)===aT.bol,say=(liste,f)=>{const m=new Map();liste.forEach(o=>{const k=f(o);if(k)m.set(k,(m.get(k)||0)+1)});return m};
 const K=say(g.filter(bolUy),arabaKonu),adlar=aT.b?new Set(aT.b.modeller.map(m=>m.ad)):null,B=say(g.filter(konuUy),o=>{const k=bolumAl(o);return !adlar||adlar.has(k)?k:""});
 if(aT.konu&&!K.has(aT.konu))K.set(aT.konu,0);if(aT.bol&&!B.has(aT.bol))B.set(aT.bol,0);
 const sec=seciciler([{id:"konu",ikon:"konu",ad:"Konu",secili:aT.konu||"",ops:[["","Bütün konular",g.filter(bolUy).length],...KONU_ARABA.filter(x=>K.has(x[0])).map(x=>[x[0],x[0],K.get(x[0])])],sec:v=>{aT.konu=v;aT.n=40;aTumCiz()}},
  {id:"bol",ikon:"model",ad:aT.b?"Model":"Marka",secili:aT.bol||"",ops:[["",aT.b?"Bütün modeller":"Bütün markalar",g.filter(konuUy).length],...[...B].sort((x,y)=>x[0].localeCompare(y[0],"tr",{numeric:true})).map(([k,n])=>[k,k,n])],sec:v=>{aT.bol=v;aT.n=40;aTumCiz()}}]);
 g=g.filter(o=>konuUy(o)&&bolUy(o));
 $("#adil").innerHTML=`<div class="chips">${["Türkçe Videolar","Yabancı Videolar"].map((t,i)=>`<button class="chip ${aT.dil===i?"on":""}" onclick="AR.aTum('dil',${i})">${t} (${bin(T[i].length)})</button>`).join("")}</div>`;
 const d=$("#aliste");d.innerHTML=` ${bakim?"":`<div class="chips ince" style="flex-wrap:wrap">${turCipleri(c,aT.tur,i=>`AR.aTum('tur',${i})`)}</div>`}${sec}
 ${g.length?(ara?aramaBilgi(g.length,ar.kismi):""):ara?`<p class="sub">Aradığınız kelimeyle video bulunamadı${T[1-aT.dil].length?`. ${aT.dil?"Türkçe":"Yabancı"} videolarda ${bin(T[1-aT.dil].length)} sonuç var`:""}.</p>`:`<p class="sub">Bu seçimde video yok.</p>${aT.konu||aT.bol?`<button class="btn ghost" onclick="AR.aTemizle()">Seçimi temizle</button>`:""}`}
 <div class="vlist">${g.slice(0,aT.n).map(o=>vcardH(o.x,o.h,o.ad)).join("")}</div>${g.length>aT.n?`<button class="btn ghost" style="margin-top:10px" onclick="AR.aTumCok()">Daha fazla göster (kalan ${bin(g.length-aT.n)})</button>`:""}`;isaretle(d,aT.ara);ytFill(d)}
/* Araba videosunun konusu başlığından okunur */
const KONU_ARABA=[["Motor","motor|triger|conta|supap|segman|krank|eksantrik|yag yak|turbo|enjektor|buji|bobin|yakit|mazot|benzin|egzoz|atesleme|engine|spark|timing"],["Soğutma ve Klima","hararet|radyator|termostat|devirdaim|antifriz|sogutma|klima|kalorifer|fan |coolant|radiator"],["Debriyaj ve Vites","debriyaj|sanziman|vites|volan|aks |diferansiyel|clutch|gearbox|transmission"],["Fren","\\bfren|balata|\\bdisk|\\babs\\b|brake"],["Ön Takım ve Tekerlek","amortisor|\\brot\\b|rotil|salincak|rulman|lastik|jant|direksiyon|helezon|suspans|on takim|tekerlek|tire|wheel|shock"],["Elektrik ve Lamba","\\baku|mars|sarj|alternator|elektri|sensor|lamba|\\bfar|sigorta|role|beyin|ariza kodu|korna|battery|light|fuse"],["Kapı, Cam ve Kaporta","kapi|\\bcam\\b|kilit|tampon|camur|kaporta|boya|gocuk|ayna|koltuk|tavan|bagaj|kaput|silecek|door|window|mirror|wiper"]].map(([ad,re])=>[ad,new RegExp(re)]);
const arabaKonu=o=>{if(o.kn===undefined){const t=vMetin(o),k=KONU_ARABA.find(x=>x[1].test(t));o.kn=k?k[0]:""}return o.kn};
/* Diğer video sitelerinde bu model için arama bağlantıları */
const azMarka=()=>[...BRANDS].sort((x,y)=>x.ad.localeCompare(y.ad,"tr"));
/* Bütün bakım videoları: modellerin bakım listeleri ve başlığı bakım olanlar */
let _bak=null;
function bakimVideolari(){if(_bak)return _bak;const k=new Set();BRANDS.forEach(b=>b.modeller.forEach(m=>bVideos(b,m).forEach(([x])=>k.add(vkey(x)))));return _bak=arabaVideolari().filter(o=>k.has(vkey(o.x))||vidTur(o)===2)}
function bHome(){return `<h2>Bakım <span class="sub">(${BRANDS.length})</span></h2><div class="grid"><div class="brand" onclick="AR.go('#/araba/bakim-tumu')"><span>Tümü</span><small class="bn">(${bin(bakimVideolari().length)})</small></div>${azMarka().map(b=>`<div class="brand" onclick="AR.go('#/bmarka/${b.id}')"><span>${esc(b.ad)}</span><small class="bn">(${bin(bBrandCount(b))})</small></div>`).join("")}</div>`}
function BakimBrand(bid){const b=BRANDS.find(x=>x.id===bid);if(!b)return NotFound();
 const ms=b.modeller.map(m=>[m,bCount(b,m)]).sort(([x],[y])=>x.ad.localeCompare(y.ad,"tr",{numeric:true})),var_=ms.filter(([,n])=>n),yok=ms.filter(([,n])=>!n);
 const row=([m,n])=>`<div class="row" onclick="AR.go('#/bakim/${b.id}/${m.id}')"><div><div class="t">${esc(m.ad)}</div><div class="sub">${n?`<b>${n} bakım videosu</b>`:bFams(m).some(f=>famVideolar(f).length)?'<span class="pill2">Motor videoları var ›</span>':"Henüz bakım videosu yok"}</div></div>${chev}</div>`;
 app.innerHTML=`<header class="top">${backBtn}${badge(b,42)}<div><div class="sub">Bakım</div><h1>${esc(b.ad)}</h1></div></header>
 
 <div class="list">${var_.map(row).join("")||`<div class="empty">Bu marka için henüz bakım videosu eklenmedi. Aşağıdan modelinizi seçerseniz aynı motora ait video varsa gösterilir.</div>`}</div>
 ${yok.length?`<details class="motor" style="margin:14px 0"${var_.length?"":" open"}><summary><b>Kendi videosu henüz olmayan modeller</b><span class="sub">${yok.length} model</span></summary><p class="sub">Modelinize dokunun; aynı motora ait video varsa gösterilir.</p><div class="list">${yok.map(row).join("")}</div></details>`:""}`}
/* ================= Modelin tamir videoları ================= */
const tT={m:"",dil:0,k:0,tur:0,n:30};
/* Modelin tamir ve bakım videoları tek listede */
function mVideos(b,m){const t=tVideos(b,m),s=new Set(t.map(o=>vkey(o.x)));
 return t.map(o=>({...o,tur:vidTur({x:o.x,t:1})})).concat(bVideos(b,m).filter(([x])=>!s.has(vkey(x))).map(([x,f])=>({x,k:0,f,tur:vidTur({x,t:2})})))}
/* Boş kalan düğmede 0 yazılmaz, düğme soluk olur */
const turCipleri=(c,secili,is)=>["Hepsi","Arıza ve tamir","Bakım","Diğer"].map((t,i)=>`<button class="cipt ${secili===i?"on":""}" ${c[i]||secili===i?"":"disabled"} onclick="${is(i)}">${t}${c[i]?` (${bin(c[i])})`:""}</button>`).join("");
const PARCA_KUTU=[["clipboard-check","yesil"],["engine","mor"],["temperature","kirmizi"],["manual-gearbox","mavi"],["disc","kirmizi"],["steering-wheel","gri"],["bulb","sari"],["paint","turuncu"]];
/* Modelin videoları: önce bölüm kutuları, kutunun içinde "Hepsi / Arıza ve tamir / Bakım" */
function TamirModel(bid,mid,bolum){const b=BRANDS.find(x=>x.id===bid),m=b&&b.modeller.find(x=>x.id===mid);if(!m)return NotFound();
 const k=bolum===undefined?null:bolum==="tumu"?-1:MVK[+bolum]?+bolum:undefined;if(k===undefined)return NotFound();
 const id=bid+"/"+mid,l=mVideos(b,m);if(tT.m!==id)Object.assign(tT,{m:id,k:null,dil:l.length&&l.every(o=>yabanci(o.x))?1:0,tur:0,n:30});
 if(tT.k!==k)Object.assign(tT,{k,tur:0,n:30});
 app.innerHTML=`<header class="top">${backBtn}${badge(b,42)}<div><div class="sub">${k===null?"Tamir ve bakım videoları":esc(b.ad+" "+m.ad)}</div><h1 style="font-size:22px">${esc(k===null?b.ad+" "+m.ad:k<0?"Tümü":MVK[k])}</h1></div></header>
 ${l.some(o=>o.kr)&&k===null?`<p class="sub" style="margin-top:-2px"><b>Kardeş model:</b> aynı gövdeyi ya da altyapıyı kullanan araç. İşlem çok benzer, ama parçayı kendi aracınızın numarasıyla isteyin.</p>`:""}
 ${l.some(o=>/\((Buick|Dodge|Escape|Forte|Frontier|Rogue|Outlander Sport|Crosstrek|Fit|Sonic|Liberty|Montero|Mirage|LR[234]|Rondo|Sedona|WRX)\b/.test(vAdi(o.x)))?`<p class="sub" style="margin-top:-2px">Parantezdeki ad, bu arabanın Amerika’da satıldığı addır.</p>`:""}
 ${l.length?`<div id="tblok"></div>`:`<div class="empty">Bu model için henüz video eklenmedi.</div>`}`;tCiz()}
function tCiz(){const e=$("#tblok"),bm=bModel(tT.m);if(!e||!bm)return;const h=mVideos(bm.b,bm.m),T=[h.filter(o=>!yabanci(o.x)),h.filter(o=>yabanci(o.x))],s=T[tT.dil],bk=encodeURIComponent(tT.m);
 const diller=`<div class="chips">${["Türkçe Videolar","Yabancı Videolar"].map((t,i)=>{const n=(tT.k>=0&&tT.k!==null?T[i].filter(o=>o.k===tT.k):T[i]).length;return `<button class="chip ${tT.dil===i?"on":""}" onclick="AR.tamir('dil',${i})">${t}${n?` (${bin(n)})`:""}</button>`}).join("")}</div>`;
 if(tT.k===null){const kt=(yol,i,ad,n)=>kutu(`#/tamir/${tT.m}/${yol}`,PARCA_KUTU[i][0],PARCA_KUTU[i][1],ad,n);
  e.innerHTML=`${diller}${s.length?`<div class="izgara">${kutu(`#/tamir/${tT.m}/tumu`,"r-tumu","mavi","Tümü",s.length)}${MVK.map((ad,i)=>[ad,i,s.filter(o=>o.k===i).length]).filter(x=>x[2]).sort((x,y)=>x[0].localeCompare(y[0],"tr")).map(([ad,i,n])=>kt(i,i,ad,n)).join("")}</div>`:`<div class="empty">${tT.dil?"Bu model için yabancı video henüz eklenmedi.":"Bu model için Türkçe video henüz eklenmedi."}</div>`}`;return}
 const u=tT.k<0?s:s.filter(o=>o.k===tT.k),c=[u.length,u.filter(o=>o.tur===1).length,u.filter(o=>o.tur===2).length,u.filter(o=>o.tur===0).length],g=tT.tur?u.filter(o=>o.tur===tT.tur%3):u;
 e.innerHTML=`${diller}<div class="chips ince" id="turler" style="flex-wrap:wrap">${turCipleri(c,tT.tur,i=>`AR.tamir('tur',${i})`)}</div>
 ${g.length?`<div class="vlist">${g.slice(0,tT.n).map(({x,kr,f})=>vcardH(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?b=${bk}`,kr?"Kardeş model: "+kr:ortakAd(f))).join("")}</div>${g.length>tT.n?`<button class="btn ghost" style="margin-top:10px" onclick="AR.tamirCok()">Daha fazla göster (kalan ${bin(g.length-tT.n)})</button>`:""}`:`<div class="empty">Bu bölümde henüz video yok.</div>`}`;ytFill(e)}
let bTab="y",bPick=null;
function bBlock(b,m){const all=bVideos(b,m),T={y:all.filter(([x])=>!yabanci(x)),d:all.filter(([x])=>yabanci(x))};
 const o=bTab==="y"?"d":"y",k=bPick===b.id+"/"+m.id||T[bTab].length||!T[o].length?bTab:o;
 const l=k==="y"?T.y:T.d.slice().sort((a,c)=>DIL_SIRA.indexOf(a[0][3])-DIL_SIRA.indexOf(c[0][3])),bk=encodeURIComponent(b.id+"/"+m.id);
 return `<div id="bblock"><div class="chips" role="tablist" aria-label="Video sekmeleri">${[["y","Türkçe Videolar"],["d","Yabancı Videolar"]].map(([c,t])=>`<button class="chip ${k===c?"on":""}" role="tab" aria-selected="${k===c}" onclick="AR.btab('${c}','${b.id}','${m.id}')">${t} (${T[c].length})</button>`).join("")}</div>${l.length?`<div class="vlist">${l.map(([x,f])=>vcardH(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?b=${bk}`,ortakAd(f))).join("")}</div>`:`<div class="empty">${k==="y"?"Bu model için Türkçe bakım videosu henüz eklenmedi.":"Bu model için yabancı bakım videosu henüz eklenmedi."}</div>`}</div>`}
function BakimModel(bid,mid){const b=BRANDS.find(x=>x.id===bid),m=b&&b.modeller.find(x=>x.id===mid);if(!m)return NotFound();
 const key=bKey(b,m),cm=comments(key),fams=bFams(m),n=bCount(b,m);
 app.innerHTML=`<header class="top">${backBtn}${badge(b,42)}<div><div class="sub">Bakım videoları</div><h1 style="font-size:22px">${esc(b.ad+" "+m.ad)}</h1></div></header>
 <p class="sub">Periyodik bakım, yağ ve filtre değişimi, fren balatası ve hidroliği, antifriz, buji gibi bakım işlemleri. Söküm ve onarım videoları burada yer almaz: ${tVideos(b,m).length?`onlar <a href="#/tamir/${b.id}/${m.id}">tamir videolarında (${bin(tVideos(b,m).length)})</a>, arızalar <a href="${modelHref(b,m)}">model sayfasında</a>.`:`arızalar için <a href="${modelHref(b,m)}">model sayfasına</a> bakın.`}</p>
 ${fams.length?`<p class="sub" style="margin-top:-4px">Motor ailesi: ${fams.map(f=>`<a href="#/motor/${encodeURIComponent(f)}">${esc(famName(f))}</a>`).join(", ")}</p>`:""}
 ${n?bBlock(b,m):`<div class="dikkat"><b>Bu modelin kendi bakım videosu henüz yok.</b>${fams.some(f=>famVideolar(f).length)?"<br>Aynı motoru kullanan araçların videoları var: aşağıdaki düğmeye dokunun.":""}</div>`}
 ${fams.some(f=>famVideolar(f).length)?`<h2>Aynı motorun videoları</h2><p class="sub" style="margin:0 0 6px">Bu motora ait olduğu belli olan bütün bakım videoları tek listede. Düğmedeki sayı, listedeki video sayısıdır.</p>${fams.filter(f=>famVideolar(f).length).map(f=>`<a class="fbtn big" href="#/fvideo/${encodeURIComponent(f)}/b">▶ ${esc(famName(f))} Motor Videoları (${famVideolar(f).length})</a>`).join("")}`:""}
 <div class="note">Bakım zamanını unutmamak için aracınızı <a href="#/arac-ekle/${b.id}/${m.id}">Garajım’a ekleyin</a>; bakım hatırlatıcısı ve bakım günlüğü orada.</div>
 <h2>Bu modelin bakımı hakkında yorumlar (${cm.length})</h2>
 <p class="sub" style="margin:0 0 6px">Videodan bağımsız; bakımda neler yaptırdığınızı, hangi yağı ve parçayı kullandığınızı, ne kadar tuttuğunu yazabilirsiniz. Yorumlar şimdilik yalnızca bu telefonda saklanır.</p>
 <div class="card">
  <label for="cm" style="margin-top:0">Yorumunuz</label><textarea id="cm" placeholder="Örn. 15.000 km bakımında yağ, hava ve polen filtresi değişti. Evin önünde kendim yaptım. İlgili link paylaş."></textarea>
  ${filePick("cp","image/*","Fotoğraf Ekle")}
  <button class="btn" style="margin-top:12px" onclick="AR.addComment('${key}')">Yorumu kaydet</button>
  ${cm.map((c,k)=>`<div class="comment"><div class="who">${day(c.t)}</div><div style="white-space:pre-wrap">${linkify(c.m)}</div>${c.img?`<img src="${esc(c.img)}" alt="Eklediğiniz fotoğraf">`:""}<button class="link" onclick="AR.delComment('${key}',${k})">Sil</button></div>`).join("")}
 </div>`;ytFill($("#bblock"))}
const kaynakSayisi=i=>new Set((i.kaynak||[]).map(([,u])=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}})).size;
function Issue(id,vid){const i=issueById(id);if(!i)return NotFound();
 /* Adresten gelen değer asla doğrudan kullanılmaz; yalnızca katalogdaki araç */
 const v=VARS[vid]||null;const m=mine(id);const cm=comments(id);const cs=costs(id);const vals=cs.map(c=>c.tl);
 app.innerHTML=`<header class="top">${backBtn}<div><div class="sub">${v?esc(vname(v)):"Arıza"}</div><h1 style="font-size:21px">${esc(i.baslik)}</h1></div></header>
  <p style="margin:0 0 4px"><b>Arıza Kodu:</b> ${(i.obd||[]).length?i.obd.map(o=>`<a href="#/obd?q=${encodeURIComponent(o)}">${esc(o)}</a>`).join(", "):"-"}</p>
  <h2>Belirti</h2><p>${esc(i.belirti)}</p>
 ${i.neden?`<h2>Olası kök neden</h2><p>${esc(i.neden)}</p>`:""}
 ${i.not?`<p class="sub" style="margin-top:6px">Not: ${esc(i.not)}</p>`:""}
 ${i.cozum?.length?`<h2>Çözüm yolu</h2><div class="card"><ol class="steps">${i.cozum.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>`:""}
 <h2>Çözüm Videoları</h2>${videoBlock(i,v)}
 <h2>Bu arıza hakkında yorumlar (${cm.length})</h2>
 <p class="sub" style="margin:0 0 6px">Videodan bağımsız; bu arızayla ilgili deneyiminizi, çözümünüzü ya da sorunuzu yazabilirsiniz. Yorumlar şimdilik yalnızca bu telefonda saklanır.</p>
 <div class="card">
  <label for="cm" style="margin-top:0">Nasıl çözdünüz?</label><textarea id="cm" placeholder="Hangi parça çıktı, kaç km’de? Örn. Evin önünde kendim yaptım. İlgili link paylaş."></textarea>
  ${filePick("cp","image/*","Fotoğraf Ekle")}
  <button class="btn" style="margin-top:12px" onclick="AR.addComment('${id}')">Yorumu kaydet</button>
  ${cm.map((c,k)=>`<div class="comment"><div class="who">${day(c.t)}</div><div style="white-space:pre-wrap">${linkify(c.m)}</div>${c.img?`<img src="${esc(c.img)}" alt="Eklediğiniz fotoğraf">`:""}<button class="link" onclick="AR.delComment('${id}',${k})">Sil</button></div>`).join("")}
 </div>
 ${i.kullanici?`<button class="btn ghost" style="margin-top:14px;color:var(--red)" onclick="AR.delIssue('${id}')">Bu kaydımı sil</button>`:""}`;ytFill($("#vblock"))}
function Add(vid){const v=VARS[vid];if(!v)return NotFound();
 app.innerHTML=`<header class="top">${backBtn}<div><div class="sub">${esc(vname(v))}</div><h1 style="font-size:22px">Kendi kaydımı ekle</h1></div></header>
 <label for="fb">Sorun başlığı</label><input type="text" id="fb" maxlength="200" placeholder="Örn. Soğukta marş geç basıyor">
 <label for="fbel">Belirti</label><textarea id="fbel" maxlength="2000" placeholder="Ne oluyor, ne zaman oluyor?"></textarea>
 <label for="fkm">Kaç km’de oldu?</label><input type="text" id="fkm" maxlength="60" placeholder="Örn. 95.000 km">
 <label for="fobd">OBD arıza kodu (varsa)</label><input type="text" id="fobd" maxlength="5" autocapitalize="characters" placeholder="Örn. P0299">
 <label for="fcoz">Çözüm (biliyorsanız)</label><textarea id="fcoz" maxlength="2000"></textarea>
 ${v.motor?`<label class="check" style="border:0"><input type="checkbox" id="fmotor" checked><span>Aynı motoru kullanan tüm araçlarda göster</span></label>`:""}
 <button class="btn" style="margin-top:16px" onclick="AR.saveIssue('${vid}')">Kaydet</button>
 <p class="foot">Kayıtlar yalnızca bu cihazda tutulur, başkalarıyla paylaşılmaz.</p>`}
/* 2. el kontrol: marka → model → motor/paket; her adımda listeye geçilebilir */
let chkYear=0;
const yearBar=()=>{const now=new Date().getFullYear();return `<label for="cy" style="margin-top:0">Model yılı</label><select id="cy" onchange="AR.setYear(this.value)" aria-label="Model yılı"><option value="0">Tüm yıllar</option>${Array.from({length:now-1989},(_,k)=>now-k).map(y=>`<option value="${y}" ${chkYear===y?"selected":""}>${y}</option>`).join("")}</select>`};
const modelYear=m=>{if(!chkYear)return true;const l=(m.tsb||[]).map(id=>VARS[id]).concat(m.varyant.filter(v=>hasYears(v)),eskiIds(m).map(id=>VARS[id]));return !l.length||l.some(v=>inYears(v,chkYear))};
function CheckPick(bid,mid){
 const b=bid&&BRANDS.find(x=>x.id===bid),m=b&&mid&&b.modeller.find(x=>x.id===mid);
 if(bid&&!b||mid&&!m)return NotFound();
 const head=t=>`<header class="top">${backBtn}<h1>2. el kontrol</h1></header>${yearBar()}<p class="sub">${t}${chkYear?` · ${chkYear} model yılına uygun seçenekler`:""}</p>`;
 if(!b){app.innerHTML=head("Önce model yılını seçin (istemezseniz “Tüm yıllar” kalsın), sonra aracın markasını seçin.")+`<div class="grid">${BRANDS.map(x=>`<div class="brand" onclick="AR.go('#/kontrol-sec/${x.id}')">${badge(x)}<span>${esc(x.ad)}</span></div>`).join("")}</div>`;return}
 const all=(id,t)=>`<button class="btn" style="margin-bottom:12px" onclick="AR.go('#/kontrol/${id}')">${esc(t)}</button>`;
 if(!m){app.innerHTML=head(esc(b.ad)+" · isterseniz model seçerek daraltın")+all("mk--"+b.id,b.ad+" için kontrol listesi")+`<div class="list">${[...b.modeller].filter(modelYear).sort((x,y)=>x.ad.localeCompare(y.ad,"tr",{numeric:true})).map(y=>`<div class="row" onclick="AR.go('#/kontrol-sec/${b.id}/${y.id}')"><div><div class="t">${esc(y.ad)}</div></div>${chev}</div>`).join("")||`<div class="empty">Bu yıl için model bulunamadı.</div>`}</div>`;return}
 const vs=(m.detay||!m.tsb?m.varyant.filter(v=>v.motor):[]).filter(v=>!chkYear||inYears(v,chkYear));
 app.innerHTML=head(esc(b.ad+" "+m.ad)+" · isterseniz motor ve paket seçerek daraltın")+all(`md--${b.id}--${m.id}`,m.ad+" için kontrol listesi")+eskiBlock(m,id=>`AR.go('#/kontrol/${id}')`,chkYear,true)+
  (vs.length?`<h2>Motorlar</h2><div class="list">${[...vs].sort((x,y)=>alfa(x.motorAd||"",y.motorAd||"")).map(v=>`<div class="row" onclick="AR.go('#/kontrol/${v.id}')"><div><div class="t">${esc(v.motorAd)}</div><div class="sub">${esc(v.kasa)}${v.sanziman.length?" · "+esc(gearTxt(VARS[v.id])):""}</div></div>${chev}</div>`).join("")}</div>`:"")+(m.tsb?trimList(m,true):"");
 if(m.tsb)bindTrims(m,id=>`AR.go('#/kontrol/${id}')`,chkYear,true)}
/* Kontrol listesinin kapsamı: tek araç, bir modelin tümü ya da bir markanın tümü */
function checkScope(id){
 if(VARS[id]){const v=VARS[id];return{ad:vname(v),issues:issuesFor(v),genel:false}}
 const [tip,bid,mid]=String(id||"").split("--");const b=BRANDS.find(x=>x.id===bid);
 const models=!b?[]:tip==="mk"?b.modeller:tip==="md"?b.modeller.filter(x=>x.id===mid):[];
 if(!models.length)return null;
 const found=new Map();
 models.forEach(m=>m.varyant.map(v=>v.id).concat(m.tsb||[],eskiIds(m)).forEach(vid=>issuesFor(VARS[vid]).forEach(i=>{if(!found.has(i.id))found.set(i.id,[i,new Set()]);found.get(i.id)[1].add(m.ad)})));
 const issues=[...found.values()].map(([i,set])=>{const l=[...set];return{...i,kontrol:(i.kontrol||i.belirti)+(tip==="mk"?` (İlgili: ${l.slice(0,4).join(", ")}${l.length>4?" ve diğerleri":""})`:"")}});
 return{ad:tip==="mk"?b.ad:b.ad+" "+models[0].ad,issues,genel:true}}
const BASE_CHECKS=[["b-servis","Servis/bakım geçmişi","Faturalar ve servis kayıtları eksiksiz mi?"],["b-ekspertiz","Ekspertiz","Boya-değişen ve şasi kontrolü yaptırıldı mı?"],["b-obd","Arıza kodları","OBD ile kayıtlı arıza kodu var mı?"]];
const checkItems=sc=>BASE_CHECKS.concat([...sc.issues].sort(bySeverity).map(i=>[i.id,i.baslik,i.kontrol||i.belirti]));
const checkState=vid=>cleanCheck(LS.get("check_"+vid,{}));
function Check(vid){const sc=checkScope(vid);if(!sc)return NotFound();const st=checkState(vid);const items=checkItems(sc);const done=items.filter(([k])=>st[k]).length;
 app.innerHTML=`<header class="top">${backBtn}<div><div class="sub">${esc(sc.ad)}</div><h1 style="font-size:22px">2. el kontrol listesi</h1></div></header>
 ${sc.genel?`<p class="sub">Genel liste: maddelerin hepsi her motor ve pakette geçerli değildir. Daraltmak için geri dönüp seçim yapın.</p>`:""}
 <div class="note">${done} / ${items.length} madde kontrol edildi</div><div class="bar" style="margin-bottom:12px"><i style="width:${done/items.length*100}%;background:var(--blue)"></i></div>
 <div class="card">${items.map(([k,t,d])=>`<label class="check"><input type="checkbox" ${st[k]?"checked":""} onchange="AR.ck('${vid}','${k}',this.checked)"><div><b>${esc(t)}</b><div class="sub">${esc(d)}</div></div></label>`).join("")}</div>
 <button class="btn ghost" style="margin-top:12px" onclick="AR.shareCheck('${vid}')">Listeyi kopyala</button>`}
function Search(){app.innerHTML=`<header class="top">${backBtn}<div class="search" style="flex:1;margin:0"><input id="q" type="search" placeholder="Örn. golf tdi, P2002, DSG" aria-label="Ara" value="${esc(lastQuery)}"></div></header><div id="res" class="list"></div>`;
 const q=$("#q");const ara=bekle(()=>{if(q.isConnected)doSearch(q.value)},220);q.oninput=()=>{lastQuery=q.value;ara()};if(!lastQuery)q.focus();doSearch(lastQuery)}
function doSearch(s){const n=norm(s).trim();const res=$("#res");if(!n){res.innerHTML=`<p class="sub">Marka, model, motor (1.6 tdi, K9K…) veya arıza kodu (P2002…) yazın.</p>`;return}
 const words=n.split(/\s+/);const all=t=>{const x=norm(t);return words.every(w=>x.includes(w))};
 const ms=[];BRANDS.forEach(b=>b.modeller.forEach(m=>{if(all(b.ad+" "+m.ad))ms.push([b,m])}));
 const vs=Object.values(VARS).filter(v=>(v.motor||v.tsb||v.eski)&&words.every(w=>v.q.includes(w))).slice(0,20);
 const is=allIssues().filter(i=>all([i.baslik,i.belirti,(i.obd||[]).join(" ")].join(" "))).slice(0,12);
 const codes=Object.entries(OBD).filter(([k,d])=>all(k+" "+d)).slice(0,6);
 const vd=n.length>2?arabaVideolari().filter(o=>{const t=vMetin(o);return words.every(w=>t.includes(w))}):[];
 res.innerHTML=(ms.length?`<h2>Modeller</h2>`+ms.slice(0,12).map(([b,m])=>`<div class="row" onclick="AR.go('${modelHref(b,m)}')">${badge(b,40)}<div><div class="t">${esc(b.ad+" "+m.ad)}</div><div class="sub">${m.detay?`${m.nesiller.length} kuşak · ${m.varyant.length} motor seçeneği`:m.tsb?`${m.tsb.length} alt model`:m.eskiK?`${m.eskiK.length} eski kuşak`:"Motor detayları hazırlanıyor"}</div></div>${chev}</div>`).join(""):"")+(vs.length?`<h2>Motor seçenekleri</h2>`+vs.map(v=>`<div class="row" onclick="AR.go('#/arac/${v.id}')">${badge(v.brand,40)}<div><div class="t">${esc(vname(v))}</div><div class="sub">${esc(v.kasa)}</div></div>${chev}</div>`).join(""):"")+(codes.length?`<h2>OBD kodları</h2>`+codes.map(([k,d])=>`<div class="row" onclick="AR.go('#/obd?q=${k}')"><div><div class="t">${k}</div><div class="sub">${esc(d)}</div></div>${chev}</div>`).join(""):"")+(is.length?`<h2>Arızalar</h2>`+is.map(i=>issueCard(i)).join(""):"")+(vd.length?`<h2>Videolar (${bin(vd.length)})</h2><div class="vlist">${vd.slice(0,12).map(o=>vcardH(o.x,o.h,o.ad)).join("")}</div>${vd.length>12?`<p class="sub">İlk 12 video gösteriliyor. Daha azını görmek için bir kelime daha yazın.</p>`:""}`:"")+(!ms.length&&!vs.length&&!is.length&&!codes.length&&!vd.length?`<div class="empty">Sonuç bulunamadı.</div>`:"");a11y(res)}
function Tools(){const T=[["hesap","Hesap makineleri","Yol yakıt parası, lastik ölçüsü","#/hesap"],["ikaz","İkaz ışıkları","Hangi lamba yanarken sürülür?","#/ikaz"],["belirti","Belirti sihirbazı","Belirtiyi seç, olası arızaları gör","#/belirti"],["kayit","Kaydettiklerim","Sonra izlemek için ayırdığınız videolar","#/kayit"]];
 app.innerHTML=`<header class="top"><h1>Yardımcılar</h1></header><div class="tiles">${T.map(([i,t,d,h])=>`<div class="tile" onclick="AR.go('${h}')"><div class="ic">${ikn("l-t-"+i,26)}</div><b>${t}</b><div class="sub">${d}</div></div>`).join("")}</div>`}
function ObdPage(q0){app.innerHTML=`<header class="top">${backBtn}<h1>OBD kod sözlüğü (${Object.keys(OBD).length})</h1></header>`+obdBody(q0);bindObd()}
const obdBody=q0=>`<div class="search"><input id="oq" placeholder="Kod ya da açıklama, örn. P0299" value="${esc(q0||"")}" aria-label="OBD kodu"></div><div id="ores" class="list"></div><p class="foot">Açıklamalar standart (P0xxx/P2xxx) kod anlamlarıdır; B, C ve U kodları ile üreticiye özel kodlar markaya göre farklı olabilir.</p>`;
function bindObd(){
 const draw=()=>{const n=norm($("#oq").value).trim();const ents=Object.entries(OBD).sort((x,y)=>x[0].localeCompare(y[0])).filter(([k,d])=>uyar(k+" "+d,n));
  const by={};allIssues().forEach(i=>(i.obd||[]).forEach(o=>(by[o]=by[o]||[]).push(i)));
  fillList($("#ores"),ents.map(([k,d])=>{const rel=by[k]||[];return `<div class="card"><h3>${k}</h3><div>${esc(d)}</div>${rel.length?`<div class="list" style="margin-top:10px">${rel.map(i=>issueCard(i)).join("")}</div>`:""}</div>`}),`<div class="empty">Bu kod sözlükte yok. Aracınızın sayfasından kendi kaydınız olarak ekleyebilirsiniz.</div>`)};
 const yaz=bekle(()=>{if($("#oq"))draw()});$("#oq").oninput=yaz;draw()}
const LIC=['<path d="M3 11h11l2 2h4"/><path d="M3 11v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3"/><path d="M6 8h5M8.5 8v3"/><path d="M21 15.5c-1 1.4-1.4 1.9-1.4 2.5a1.4 1.4 0 0 0 2.8 0c0-.6-.4-1.1-1.4-2.5z"/><path d="M3 11.5L1.5 10"/>', '<path d="M8 4v9.5a3.2 3.2 0 1 0 4 0V4a2 2 0 0 0-4 0z"/><path d="M10 8v6"/><path d="M15 7h5M15 11h5"/><path d="M3 20c1.7-2 3.3 2 5 0s3.3 2 5 0 3.3 2 5 0"/>', '<circle cx="12" cy="12" r="5"/><path d="M12 9.5v3M12 14.8v.1"/><path d="M5.5 6.5a8 8 0 0 0 0 11M18.5 6.5a8 8 0 0 1 0 11"/>', '<rect x="3" y="8" width="18" height="11" rx="1.5"/><path d="M6.5 8V5.5h3V8M14.5 8V5.5h3V8"/><path d="M6.5 13.5h4M16.5 11.5v4M14.5 13.5h4"/>', '<circle cx="8" cy="5.5" r="2"/><path d="M8 8.5c-1.7.5-2.3 2-2.3 4l.8 5h3"/><path d="M8 8.5l3.2 3.8h2"/><circle cx="17" cy="14.5" r="4"/>', '<circle cx="10" cy="12" r="7.5"/><circle cx="10" cy="12" r="1.8"/><path d="M2.8 10l5.6 1.2M17.2 10l-5.6 1.2M10 13.8V19.4"/><path d="M21 6.5v5M21 15v.1"/>', '<path d="M7 9h3V7h5v2h2l2 2h2v5h-2l-1.5 2.5H9L6 15.5V13H4v-3h3z"/><path d="M2 11.5v3"/>', '<path d="M7 9h3V7h5v2h2l2 2h2v5h-2l-1.5 2.5H9L6 15.5V13H4v-3h3z"/><path d="M2 11.5v3"/><path d="M5.2 3.5L3.5 5.2M12 2.5v2M18.8 3.5l1.7 1.7"/>', '<circle cx="12" cy="12" r="8"/><text x="12" y="14.8" font-size="5.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">ABS</text><path d="M4.5 6.5a9 9 0 0 0 0 11M19.5 6.5a9 9 0 0 1 0 11"/>', '<path d="M5.5 19c-1.2-3.2-1.2-9.8 1.5-12.5C8.5 5 15.5 5 17 6.5c2.700 2.700 2.700 9.300 1.500 12.500h-3c-.7-1.500-1.200-3-3-3H11.500c-1.800 0-2.300 1.500-3 3z"/><path d="M12 8.5v4M12 14v.1"/>', '<rect x="5.5" y="6.5" width="13" height="11" rx="2.5"/><path d="M2.5 12h3M18.5 12h3"/><circle cx="9.500" cy="10" r=".7"/><circle cx="12.500" cy="10" r=".7"/><circle cx="15" cy="10" r=".7"/><circle cx="9.500" cy="14" r=".7"/><circle cx="12.500" cy="14" r=".7"/><circle cx="15" cy="14" r=".7"/>', '<path d="M4 15c0-5 3-5 3 0s3 5 3 0 3-5 3 0 3 5 3 0"/><path d="M17 15h3"/><path d="M4 20h16"/><path d="M7 4v3M12 4v3M17 4v3"/>', '<path d="M12 3c-3.800 4.800-6 7.700-6 10.600a6 6 0 0 0 12 0C18 10.700 15.800 7.800 12 3z"/><text x="12" y="16.300" font-size="5.500" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">Ad</text>', '<path d="M4 14l1.800-4.200A2 2 0 0 1 7.600 8.500h6.800a2 2 0 0 1 1.800 1.300L18 14"/><path d="M3.500 14h15v3h-15z"/><circle cx="7" cy="17.500" r="1.300"/><circle cx="15" cy="17.500" r="1.300"/><path d="M4 21c2-1.200 3 1.200 5 0s3 1.200 5 0 3 1.200 5 0"/>','<circle cx="12" cy="5" r="2"/><path d="M9 21l1-9 4-3M10 12h5l2 9M8 10l8 8"/>','<path d="M6 20V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v12z"/><path d="M6 12h12M14 5l4-2"/>','<circle cx="12" cy="12" r="7"/><path d="M10 16V8h3a2.2 2.2 0 0 1 0 4.4h-3"/><path d="M4 7a10 10 0 0 0 0 10M20 7a10 10 0 0 1 0 10"/>','<circle cx="12" cy="12" r="8"/><path d="M12 7v6"/><circle cx="12" cy="16" r=".7"/>','<path d="M12 3l10 17H2z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".7"/>','<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/><path d="M12 10.5v1.5"/>','<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>','<path d="M3 17c3-10 15-10 18 0z"/><path d="M12 17V9M8 17l-2-6M16 17l2-6"/>','<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3"/><path d="M7 8h5"/>','<path d="M8 3h8M9 3v3M15 3v3M7 6h10v9a5 5 0 0 1-10 0z"/><path d="M12 10c-1.5 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.5-2-2-4z"/>','<circle cx="12" cy="10" r="4"/><path d="M10 15h4M10 18h4M12 2v2M4 10H2M22 10h-2M5 3l1.5 1.5M19 3l-1.5 1.5"/>','<circle cx="12" cy="12" r="6.5" stroke-dasharray="3 2"/><path d="M4 8a9 9 0 0 0 0 8M20 8a9 9 0 0 1 0 8"/>','<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17 12v3M20 12v2"/>','<path d="M8 21L10 3M16 21l-2-18"/><path d="M12 19v-2M12 14v-2M12 9V7"/>','<path d="M3 17l2-5h8l3 3v2z"/><circle cx="7" cy="18" r="1.4"/><circle cx="14" cy="18" r="1.4"/><path d="M17 5l1 3M21 8l-3 1M20 4l-2 3"/>','<path d="M3 13h4M17 13h4"/><rect x="7" y="9" width="10" height="8" rx="3"/><path d="M10 6c0 1-1 1-1 2M14 6c0 1-1 1-1 2"/>','<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>','<path d="M3 15a9 9 0 0 1 18 0z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>','<path d="M7 20l2-9h6l2 9z"/><path d="M4 4l16 16"/>','<rect x="7" y="4" width="10" height="14" rx="2"/><path d="M9 8h6M9 11h6M9 14h6"/>','<path d="M13 5a7 7 0 0 1 0 14z"/><path d="M10 6H3M10 10H3M10 14H3M10 18H3"/>','<path d="M2 12l6-6v4h3v4H8v4z"/><path d="M22 12l-6-6v4h-3v4h3v4z"/>','<path d="M13 5a7 7 0 0 1 0 14z"/><path d="M10 7L3 9M10 12H3M10 17l-7-2"/>','<path d="M13 5a7 7 0 0 1 0 14z"/><path d="M10 7c-2 1-5-1-7 0M10 12c-2 1-5-1-7 0M10 17c-2 1-5-1-7 0"/>','<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>','<circle cx="12" cy="12" r="8"/><path d="M9 16l3-8 3 8M10 14h4"/>','<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/>','<path d="M5 20V5h5a3.5 3.5 0 0 1 0 7H5"/><path d="M15 8a5 5 0 0 1 0 6M18 5a9 9 0 0 1 0 12"/>','<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/>','<circle cx="12" cy="12" r="8"/><path d="M9 8v8M15 8v8M9 12h6"/>','<path d="M13 5a7 7 0 0 1 0 14z"/><path d="M10 7H3M10 12H3M10 17H3"/>','<path d="M10 4a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0z"/><path d="M12 8v6"/>'];
let lightQ="";
const LGRP=[["#dc2626","Kırmızı: ciddi uyarı (mümkünse durun)"],["#d97706","Sarı / turuncu: en kısa sürede kontrol ettirin"],["#16a34a","Yeşil: sistem çalışıyor"],["#2563eb","Mavi: bilgi"]];
function lightsBody(){const q=norm(lightQ),re=new RegExp("(^|[^a-z0-9])"+q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));let h="";
 LGRP.forEach(([c,gt])=>{const it=LIGHTS.map((x,k)=>[x,k]).filter(([x])=>x[0]===c&&(!q||re.test(norm(x[1]+" "+x[2]))));
 if(!it.length)return;
 h+=`<h2 style="color:${c}">${gt}</h2><div class="card">${it.map(([[cc,t,d],k])=>`<div class="light"><span class="lic" style="color:${cc}" role="img" aria-label="${esc(t)} simgesi"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LIC[k]||""}</svg></span><div><b>${esc(t)}</b><div class="sub">${esc(d)}</div></div></div>`).join("")}</div>`});
 return h||`<div class="empty">Eşleşen ışık yok.</div>`}
function Lights(){lightQ="";app.innerHTML=`<header class="top">${backBtn}<h1>İkaz ışıkları</h1></header><p class="sub">Simgelerin görünümü marka ve modele göre değişebilir. Aracınızın kullanım kılavuzu her zaman önceliklidir. Işık sürekli yanıyorsa aracı en kısa sürede servise götürün.</p><div class="search"><input id="lq" type="search" placeholder="Işık ara (örnek: yağ, fren, sis)" aria-label="İkaz ışığı ara" oninput="AR.lq(this.value)"></div><div id="lbody">${lightsBody()}</div>`}
let symSel=[];
function symScore(i){if(i.genel)return symSel.filter(k=>i.etiket.includes(k)).length;const T=norm([i.baslik,i.belirti,i.neden].join(" "));return symSel.filter(k=>(i.etiket||[]).includes(k)||(()=>{const p=(SYMPTOMS.find(s=>s[0]===k)||[])[2];return p&&new RegExp(p).test(T)})()).length}
function Symptom(){const gids=garageIds();let scope=LS.get("symScope",null);if(scope===null)scope=gids[0]||"";const sv=VARS[scope]||null;
 const pool=sv?issuesFor(sv):allIssues();const res=symSel.length?pool.map(i=>[i,symScore(i)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||bySeverity(a[0],b[0])):[];
 const gen=symSel.length?genelFor(sv).map(i=>[i,symScore(i)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||a[0].maliyet-b[0].maliyet):[];
 app.innerHTML=`<header class="top">${backBtn}<h1>Belirti sihirbazı</h1></header>
 <label for="sv">Araç</label><select id="sv" onchange="AR.setScope(this.value)"><option value="">Tüm araçlar</option>${gids.map(x=>`<option value="${x}" ${scope===x?"selected":""}>Garajım: ${esc(vname(VARS[x]))}</option>`).join("")}</select>
 <label>Ne hissediyorsunuz?</label><div class="chips wrap">${[...SYMPTOMS].sort((x,y)=>/^Diğer/.test(x[1])-/^Diğer/.test(y[1])||alfa(x[1],y[1])).map(([k,t])=>`<button class="chip ${symSel.includes(k)?"on":""}" aria-pressed="${symSel.includes(k)}" onclick="AR.sym('${k}')">${t}</button>`).join("")}</div>
 <h2>${symSel.length?`Olası arızalar (${res.length+gen.length})`:"Belirti seçin"}</h2>${symSel.length&&gen.length?`<details class="motor basit" style="margin:14px 0"><summary><b>Birçok Araçta Olabilen Arızalar</b><span class="sub">${gen.length}</span></summary><p class="sub">Önce bunlara bakın.</p><div class="list">${gen.map(([i])=>issueCard(i,sv)).join("")}</div></details>${res.length?`<h3 style="margin-top:16px">${sv?"Bu araca özel kayıtlar":"Araçlara özel kayıtlar"} (${res.length})</h3>`:""}`:""}<div class="list">${res.slice(0,100).map(([i])=>issueCard(i,sv)).join("")||(symSel.length&&!gen.length?`<div class="empty">Eşleşen kayıt yok.</div>`:"")}</div>
 <p class="foot">Bu bir teşhis değildir; olası arızaları gösterir. Kesin teşhis için arıza kodlarını okutun.</p>`}
const BAKIM=[["yag","Motor yağı ve yağ filtresi",10000],["triger","Triger kayışı / zinciri ve seti",90000],["polen","Polen (kabin) filtresi",15000],["hava","Hava filtresi",15000],["yakit","Yakıt filtresi",30000],["buji","Buji",40000],["balata","Fren balatası",40000],["hidrolik","Fren hidroliği",40000],["antifriz","Antifriz (soğutma suyu)",60000],["sanziman","Şanzıman yağı",60000],["lastik","Lastik değişimi",50000]];
function bakimKayit(vid,k){const g=read("bilgi",{})[vid]||{},b=(read("bakim",{})[vid]||{})[k]||{};
 if(k==="yag")return{km:b.km||g.yagKm||"",ar:b.ar||g.aralik||"10000",d:b.d||""};
 return{km:b.km||"",ar:b.ar||String((BAKIM.find(x=>x[0]===k)||[])[2]||""),d:b.d||""}}
function sonraki(r,cur){if(!r.km||!r.ar)return"";const due=+r.km+ +r.ar,kal=cur?due-cur:null;return`Sonraki: ${due.toLocaleString("tr-TR")} km${kal==null?"":kal>0?` · ${kal.toLocaleString("tr-TR")} km kaldı`:" · zamanı geldi"}`}
function nextService(vid){const g=read("bilgi",{})[vid]||{};if(!g.km)return"";const l=BAKIM.map(([k,n])=>{const r=bakimKayit(vid,k);if(!r.km||!r.ar)return null;return[n,+r.km+ +r.ar-(+g.km)]}).filter(Boolean).sort((x,y)=>x[1]-y[1]);if(!l.length)return"";const[n,kal]=l[0];return kal<=0?`${n}: zamanı geldi`:`${n}: ${kal.toLocaleString("tr-TR")} km kaldı`}
let logEdit=null;
/* Hatırlatıcı, geçmişteki en yüksek km’li kayda göre ayarlanır */
function bakimGuncelle(gid){const l=read("gecmis",{})[gid]||[],m={};
 l.forEach(x=>{if(!x.km)return;const e=m[x.k];if(!e||+x.km>=+e.km)m[x.k]={km:x.km,ar:x.nx&&+x.nx>+x.km?String(x.nx-x.km):"",d:x.d}});
 const all=read("bakim",{});all[gid]=m;save("bakim",all);const b=read("bilgi",{}),y=m.yag||{};b[gid]={...b[gid],yagKm:y.km||"",aralik:y.ar||""};save("bilgi",b)}
const tarih=x=>x.d?new Date(x.d+"T12:00:00").toLocaleDateString("tr-TR"):day(x.t);
/* Araç görünümü: kullanıcının fotoğrafı, yoksa seçtiği renkte temsili çizim */
const RENKLER=[["#f4f4f2","Beyaz"],["#17181a","Siyah"],["#b9bec4","Gümüş"],["#6b7078","Gri"],["#b3141c","Kırmızı"],["#1d4ea8","Mavi"],["#14284b","Lacivert"],["#1f5c43","Yeşil"],["#6a1f2b","Bordo"],["#c9b99a","Bej"],["#5a3d2b","Kahverengi"],["#e8b30c","Sarı"],["#e0661f","Turuncu"]];
function bodyType(v){const t=(v.model.ad+" "+(v.tip||v.kasa||"")).toLocaleUpperCase("en");
 if(/RANGER|HILUX|L200|AMAROK|NAVARA|D-MAX|MUSSO|FULLBACK/.test(t))return"pikap";
 if(/TRANSIT|COURIER|CONNECT|DOBLO|FIORINO|DUCATO|SCUDO|CADDY|CRAFTER|TRANSPORTER|CARAVELLE|SPRINTER|VITO|KANGOO|MASTER|TRAFIC|BERLINGO|PARTNER|BOXER|JUMPER|JUMPY|EXPERT|RIFTER|COMBO|VIVARO|DOKKER|PROACE|BIPPER|NEMO|PRATICO/.test(t))return"ticari";
 if(/SEDAN|FLUENCE|SYMBOL|LINEA|PASSAT|JETTA|SUPERB|ELANTRA|COROLLA(?! CROSS)/.test(t)&&!/\bHB\b|\bSW\b|VARIANT|COMBI/.test(t))return"sedan";
 if(/QASHQAI|TIGUAN|TUCSON|SPORTAGE|DUSTER|3008|2008|5008|CAPTUR|KADJAR|AUSTRAL|T-ROC|T-CROSS|TAIGO|KODIAQ|KAROQ|KAMIQ|ATECA|ARONA|KUGA|PUMA|C-HR|RAV4|CROSS|SUV|DISCOVERY|DEFENDER|RANGE|T10X|X[1-7]\b|Q[2-8]\b|XC\d|GL[A-Z]\b|AIRCROSS|MOKKA|GRANDLAND|JUKE|X-TRAIL|BAYON|KONA|STONIC|SORENTO|TIGGO|RENEGADE|COMPASS/.test(t))return"suv";
 return"hb"}
const BODY={hb:"M14 72V52l12-4 26-24q4-4 12-4h62q9 0 15 7l20 23 27 7q8 3 8 11v4z",sedan:"M10 72V54l30-7 30-22q5-4 14-4h48q8 0 14 5l28 22 20 5q6 2 6 9v10z",suv:"M14 72V44l12-5 22-22q4-4 12-4h78q9 0 14 7l17 25 25 7q6 2 6 10v10z",ticari:"M12 72V18q0-6 8-6h112q9 0 15 7l23 26 24 8q6 2 6 9v10z",pikap:"M10 72V46h72l12-24q3-5 11-5h34q8 0 13 6l17 23 23 7q8 3 8 10v9z"};
let photoList=[];
const look=id=>read("gorunum",{})[id]||{};
function carArt(v,cls){const g=look(v.id);
 const src=g.foto||(g.web&&g.web.src);
 if(src)return`<img class="art ${cls}" src="${esc(src)}" alt="${esc(vname(v))}">`;
 const c=g.renk||"#b9bec4",t=bodyType(v),cam={hb:"M62 29q2-3 7-3h24v20H45zM99 26h26q6 0 10 5l13 15H99z",sedan:"M76 30q3-3 9-3h19v20H53zM110 27h21q5 0 9 3l20 17h-50z",suv:"M57 23q2-3 7-3h32v22H39zM102 20h35q6 0 9 5l11 17h-55z",ticari:"M116 20h15q5 0 9 5l19 21h-43z",pikap:"M101 26q2-3 6-3h14v22H92zM127 23h11q5 0 8 4l13 18h-32z"}[t];
 return`<svg class="art ${cls}" viewBox="0 0 200 96" role="img" aria-label="Temsili araç çizimi"><path d="${BODY[t]}" fill="${c}" stroke="#64748b" stroke-width="1.5"/><path d="${cam}" fill="#334a63"/>${[50,154].map(x=>`<circle cx="${x}" cy="73" r="17" fill="#111827"/><circle cx="${x}" cy="73" r="8" fill="#cbd5e1"/>`).join("")}</svg>`}
function lookCard(id){const g=look(id);return`<div class="card">${carArt(VARS[id],"big")}
 ${g.foto?`<button class="btn ghost" onclick="AR.setLook('${id}','foto','')">Fotoğrafı kaldır</button>`:g.web?`<p class="sub">Fotoğraf: ${esc(g.web.by)} · <a href="${esc(g.web.page)}" target="_blank" rel="noopener">Wikimedia Commons kaynağı</a></p><button class="btn ghost" onclick="AR.findPhoto('${id}')">Başka fotoğraf seç</button><button class="btn ghost" style="margin-top:8px" onclick="AR.setLook('${id}','web',null)">Fotoğrafı kaldır</button>`:`<button class="btn" style="margin-bottom:10px" onclick="AR.findPhoto('${id}')">Aracımın gerçek fotoğrafını bul</button><p class="sub">Temsili çizimdir. Aracınızın rengini seçin ya da kendi fotoğrafını ekleyin.</p><div class="swatches">${RENKLER.map(([c,n])=>`<button class="swatch ${g.renk===c?"on":""}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${g.renk===c}" onclick="AR.setLook('${id}','renk','${c}')"></button>`).join("")}</div><label class="btn ghost file">Aracımın fotoğrafını ekle<input type="file" accept="image/*" onchange="AR.setPhoto('${id}',this.files[0])"></label>`}</div>`}
const addCarBtn=n=>n<MAX_ARAC?`<button class="btn" onclick="AR.go('#/arac-ekle')">+ Yeni Araç Ekle</button>`:`<p class="sub" style="text-align:center">En fazla ${MAX_ARAC} araç ekleyebilirsiniz.</p>`;
function Garage(id){const ids=garageIds();
 if(id==="ekle")return GarEkle(dec(location.hash.split("/")[3]||""));
 if(id&&id.startsWith("e-"))return GarEsya(id.slice(2));
 if(id&&ids.includes(id))return GarageCar(id);
 const E=esyalar();
 const sat=(h,res,ad,alt)=>`<a class="gsat" href="${h}"><span class="gres">${res}</span><span class="gad"><b>${esc(ad)}</b>${alt?`<span>${esc(alt)}</span>`:""}</span></a>`;
 app.innerHTML=`<header class="top"><h1>Garajım</h1></header>
 <a class="btn gekle" href="#/garaj/ekle">+ Ekle</a>
 ${ids.length+E.length?`<div class="glist">${ids.map(x=>{const v=VARS[x],ns=nextService(x);return sat(`#/garaj/${x}`,carArt(v,"thumb"),vname(v),ns||v.kasa)}).join("")}${E.map(x=>sat(`#/garaj/e-${x.i}`,esyaRes(x.k),x.ad||esyaTur(x.k),x.ad?esyaTur(x.k):"")).join("")}</div>`:`<div class="empty">Garajınız boş.<br>Evde ne varsa ekleyin: çamaşır makinesi, televizyon, süpürge, arabanız.</div>`}`}
/* ===== Bakım geçmişi: her kayıt saklanır; maliyet o günün dolar ve gram altın karşılığıyla ===== */
const bugun=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const bakimAd=k=>(BAKIM.find(x=>x[0]===k)||[])[1]||"Bakım";
/* İlk açılışta eski tek kayıtlar geçmişe aktarılır */
function gecmisOf(gid){const all=read("gecmis",{});if(all[gid])return all[gid];
 const l=Object.entries(read("bakim",{})[gid]||{}).filter(([,r])=>r.km||r.d).map(([k,r],n)=>({k,km:r.km,nx:r.km&&r.ar?String(+r.km+ +r.ar):"",d:r.d,tl:"",usd:"",alt:"",t:Date.now()-n}));
 if(l.length){all[gid]=l;save("gecmis",all)}return l}
/* Kur: 1 doların ve 1 gram altının TL fiyatı (uluslararası piyasa) */
const KUR=new Map();
async function kurAl(d){const gun=d&&d<bugun()?d:"latest";if(KUR.has(gun))return KUR.get(gun);
 for(const u of [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${gun}/v1/currencies/try.json`,`https://${gun}.currency-api.pages.dev/v1/currencies/try.json`]){
  try{const r=await fetch(u);if(!r.ok)continue;const t=(await r.json()).try;if(t&&t.usd>0&&t.xau>0){const k={usd:(1/t.usd).toFixed(2),alt:(1/(t.xau*31.1035)).toFixed(2)};KUR.set(gun,k);return k}}catch(e){}}
 return null}
const sayi=(n,h=2)=>n.toLocaleString("tr-TR",{minimumFractionDigits:h,maximumFractionDigits:h});
const paraUc=x=>x.tl?`<b>${tl(+x.tl)}</b><span>${+x.usd>0?sayi(x.tl/x.usd)+" $":"$ —"}</span><span>${+x.alt>0?sayi(x.tl/x.alt)+" gr altın":"altın —"}</span>`:`<span>—</span>`;
const eksikKur=x=>x.tl&&!(+x.usd>0&&+x.alt>0);
/* Kuru alınamamış kayıtlar internet gelince tamamlanır */
async function kurTamamla(gid){let n=0;
 for(const[depo,liste]of[["gecmis",gecmisOf(gid)],["gunlukler",read("gunlukler",{})[gid]||[]]])
  for(const x of liste.filter(eksikKur)){const k=await kurAl(x.d);if(!k)continue;const all=read(depo,{}),y=(all[gid]||[]).find(z=>z.t===x.t);if(y&&y.d===x.d&&y.tl){y.usd=k.usd;y.alt=k.alt;save(depo,all);n++}}
 if(n&&location.hash===`#/garaj/${gid}`)render()}
function gecmisTablo(gid){const g=gecmisOf(gid),log=read("gunlukler",{})[gid]||[];
 const l=g.map(x=>({...x,ad:bakimAd(x.k),g:true})).concat(log.map((x,i)=>({...x,ad:x.n||"İşlem",usd:x.usd,alt:x.alt,i})));
 if(!l.length)return`<div class="empty">Henüz kayıt yok. Yukarıdan bir bakım kaydedin.</div>`;
 const gun=x=>x.d||new Date(x.t-new Date(x.t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
 l.sort((x,y)=>gun(y).localeCompare(gun(x))||y.t-x.t);
 const yillar=new Map();l.forEach(x=>{const y=gun(x).slice(0,4);(yillar.get(y)||yillar.set(y,[]).get(y)).push(x)});
 const top=s=>{const t=s.reduce((o,x)=>{const v=+x.tl||0;o.tl+=v;if(+x.usd>0)o.u+=v/x.usd;if(+x.alt>0)o.a+=v/x.alt;return o},{tl:0,u:0,a:0});return`<b>${tl(t.tl)}</b><span>${sayi(t.u)} $</span><span>${sayi(t.a)} gr altın</span>`};
 return[...yillar].map(([y,s])=>`<details class="motor yil" style="margin:0 0 8px" open><summary><b>${y}</b><span class="sub">${s.length} kayıt</span></summary>
 <table class="tbl"><thead><tr><th>Bakım</th><th>Maliyet</th></tr></thead><tbody>${s.map(x=>`<tr><td><b>${esc(x.ad)}</b><span>${new Date(gun(x)+"T12:00:00").toLocaleDateString("tr-TR")}${x.km?" · "+(+x.km).toLocaleString("tr-TR")+" km":""}</span>${x.nx?`<span>Bir sonraki: ${(+x.nx).toLocaleString("tr-TR")} km</span>`:""}<span><button class="link" onclick="${x.g?`AR.gecmisDuzenle('${gid}',${x.t})`:`AR.editLog('${gid}',${x.i})`}">Düzenle</button> <button class="link" onclick="${x.g?`AR.gecmisSil('${gid}',${x.t})`:`AR.delLog('${gid}',${x.i})`}">Sil</button></span></td><td class="para">${paraUc(x)}</td></tr>`).join("")}<tr class="top3"><td><b>${y} toplamı</b></td><td class="para">${top(s)}</td></tr></tbody></table></details>`).join("")+
 `<div class="card kv3"><span>Aldığınız günden bugüne toplam</span><div class="para">${top(l)}</div></div>`}
let gTab="yap";const acikBk=new Set();
let gLang="y",gPick=null;
function GarageCar(gid){const v=VARS[gid];
 const g=read("bilgi",{})[gid]||{};const log=read("gunlukler",{})[gid]||[];const ns=nextService(gid);const le=logEdit&&logEdit.gid===gid?log[logEdit.k]:null;
 const gec=gecmisOf(gid);
 const ariza=(()=>{const seen=new Set(),out=[];issuesFor(v).sort(bySeverity).forEach(i=>videosOf(i).forEach(x=>{const k=vkey(x);if(!seen.has(k)){seen.add(k);out.push([x,vcard(x,i,v)])}}));tVideos(v.brand,v.model).forEach(({x})=>{const k=vkey(x);if(!seen.has(k)){seen.add(k);out.push([x,vcardH(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?b=${encodeURIComponent(v.brand.id+"/"+v.model.id)}`,"")])}});return out})();
 const bak=bVideos(v.brand,v.model);
 const gAll=gTab==="ariza"?ariza:bak,trMi=p=>!yabanci(p[0]),gT={y:gAll.filter(trMi),d:gAll.filter(p=>!trMi(p))};
 const gk=gPick===gid+"/"+gTab||gT[gLang].length||!gT[gLang==="y"?"d":"y"].length?gLang:(gLang==="y"?"d":"y");
 const gSek=`<div class="chips" role="tablist" aria-label="Video dili">${[["y","Türkçe Videolar"],["d","Yabancı Videolar"]].map(([c,t])=>`<button class="chip ${gk===c?"on":""}" role="tab" aria-selected="${gk===c}" onclick="AR.gdil('${c}','${gid}')">${t} (${gT[c].length})</button>`).join("")}</div>`;
 const gBos=`<div class="empty">Bu sekmede henüz video yok.</div>`;
 const govde=gTab==="tarih"?tarihGovde(gid):gTab==="yakit"?yakitGovde(gid):gTab==="ariza"?`<p class="sub">Aracınızın arızalarıyla ilgili videolar. Videoya dokunup yorum ve fotoğraf ekleyebilirsiniz.</p>${ariza.length?gSek+(gT[gk].length?`<div class="vlist">${gT[gk].map(p=>p[1]).join("")}</div>`:gBos):`<div class="empty">Bu araç için henüz arıza videosu yok.</div>`}`
 :gTab==="bakim"?`<p class="sub">Aracınızın bakım videoları. Videoya dokunup yorum ve fotoğraf ekleyebilirsiniz. <a href="#/bakim/${v.brand.id}/${v.model.id}">Tüm bakım sayfası ›</a></p>${bak.length?gSek+(gT[gk].length?`<div class="vlist">${gT[gk].map(([x,f])=>vcardH(x,`#/video/${x[0]}/${encodeURIComponent(vsid(x))}?b=${encodeURIComponent(v.brand.id+"/"+v.model.id)}`,ortakAd(f))).join("")}</div>`:gBos):`<div class="dikkat"><b>Bu model için henüz bakım videosu yok.</b></div>`}${bFams(v.model).filter(f=>famVideolar(f).length).map(f=>`<a class="fbtn big" href="#/fvideo/${encodeURIComponent(f)}/b">▶ ${esc(famName(f))} Motor Videoları (${famVideolar(f).length})</a>`).join("")}`
 :`${ns?`<div class="note" style="margin-top:0">${esc(ns)}</div>`:""}
 <div class="card"><label for="gkm" style="margin-top:0">Güncel km</label><input type="number" min="0" id="gkm" inputmode="numeric" value="${esc(g.km||"")}"><button class="btn ghost" style="margin-top:8px" onclick="AR.kmKaydet('${gid}')">Güncel km’yi kaydet</button></div>
 <p class="sub">Bakıma dokunun, bilgileri yazın, Kaydet’e basın. Her kayıt aşağıdaki geçmiş tablosuna eklenir.</p>
 ${BAKIM.map(([k,n,ar])=>{const r=bakimKayit(gid,k),son=gec.filter(x=>x.k===k).sort((x,y)=>y.t-x.t)[0];return `<details class="motor bkd" data-k="${k}" style="margin:0 0 8px"${acikBk.has(k)?" open":""} ontoggle="AR.bkAcik('${k}',this.open)"><summary><b>${n}</b><span class="sub">${esc(sonraki(r,+g.km||0).replace(/^Sonraki: /,""))}</span></summary><div class="bkg">
 <label for="bk_${k}_km">Bakım km</label><input type="number" min="0" id="bk_${k}_km" inputmode="numeric" placeholder="${son&&son.km?"Son: "+esc(son.km):"Örn. 110000"}">
 <label for="bk_${k}_nx">Bir Sonraki Bakım km</label><input type="number" min="0" id="bk_${k}_nx" inputmode="numeric" placeholder="Boş bırakırsanız +${ar.toLocaleString("tr-TR")} km">
 <label for="bk_${k}_d">Tarih</label><input type="date" id="bk_${k}_d" value="${bugun()}">
 <label for="bk_${k}_tl">Maliyet (TL)</label><input type="number" min="0" id="bk_${k}_tl" inputmode="numeric" placeholder="Örn. 2500">
 <button class="btn" style="margin-top:12px" onclick="AR.bakimEkle('${gid}','${k}')">Kaydet</button></div></details>`}).join("")}
 <h2>Diğer bakım ve masraflar</h2><div class="card">
 <label for="lnote" style="margin-top:0">Yapılan işlem</label><input type="text" id="lnote" maxlength="300" placeholder="Örn. Akü, lastik, silecek" value="${esc(le?le.n:"")}">
 <label for="ld">Tarih</label><input type="date" id="ld" value="${esc(le?le.d:bugun())}">
 <label for="lkm">Bakım km</label><input type="number" min="0" id="lkm" inputmode="numeric" value="${esc(le?le.km:g.km||"")}">
 <label for="ltl">Maliyet (TL)</label><input type="number" min="0" id="ltl" inputmode="numeric" value="${esc(le?le.tl:"")}">
 <div class="btns" style="margin-top:10px"><button class="btn ghost" onclick="AR.addLog('${gid}')">${le?"Güncelle":"Ekle"}</button>${le?`<button class="btn ghost" onclick="AR.cancelLog()">Vazgeç</button>`:""}</div></div>
 <h2>Bakım geçmişi</h2>${gecmisTablo(gid)}
 <p class="foot">Dolar ve gram altın, bakım tarihindeki uluslararası kurla hesaplanır; Türkiye’deki kuyumcu fiyatından biraz farklı olabilir. Düzenle ile kuru kendiniz de yazabilirsiniz.</p>`;
 app.innerHTML=`<header class="top">${backBtn}<h1>Aracım</h1></header>
 <div class="garage" onclick="AR.go('#/arac/${gid}')"><div><span class="tag">ARACIM</span><b>${esc(vname(v))}</b><span class="sub">${issuesFor(v).length} arıza kaydı · arızalara git</span></div><div class="go">›</div></div>
 ${lookCard(gid)}
 <div class="chips gtabs" role="tablist">${[["yap","Yaptığım Bakımlar"],["tarih","Tarihler"],["yakit","Yakıt ve Masraf"],["ariza",`Arıza Videoları (${ariza.length})`],["bakim",`Bakım Videoları (${bak.length})`]].map(([k,t])=>`<button class="chip ${gTab===k?"on":""}" role="tab" aria-selected="${gTab===k}" onclick="AR.gtab('${k}')">${t}</button>`).join("")}</div>
 ${govde}
 <button class="btn ghost" style="margin-top:14px" onclick="AR.toggleGarage('${gid}')">Aracı garajdan çıkar</button>
 <p class="foot">Kayıtlar araca bağlı olarak bu telefonda saklanır.</p>`;
 ytFill(app);if(gTab==="yap")kurTamamla(gid)}
/* ================= Araç ekleme (ilk giriş ve Garajım) ================= */
let pickBase=null,pickQuery="",pending=null;
function AddCar(bid,mid){
 const b=bid&&BRANDS.find(x=>x.id===bid),m=b&&mid&&b.modeller.find(x=>x.id===mid);
 if(bid&&!b||mid&&!m)return NotFound();
 const ilk=!garageIds().length;
 const head=`<header class="top">${b?backBtn:""}<h1>Araç Ekle</h1><button class="back" style="margin-left:auto" onclick="AR.pickClose()" aria-label="Kapat">✕</button></header>`;
 if(!b){app.innerHTML=head+`<p class="sub">${ilk?"Aracınızı ekleyin; arızalarını, bakım hatırlatıcısını ve günlüğünü tek yerde görün.":"Eklemek istediğiniz aracın markasını seçin."}</p>
  <div class="search"><input id="pq" type="search" placeholder="Marka veya model ara" aria-label="Marka veya model ara" value="${esc(pickQuery)}"></div><div id="pres"></div>`;
  const draw=()=>{pickQuery=$("#pq").value;const w=norm(pickQuery).trim().split(/\s+/).filter(Boolean);
   if(!w.length)$("#pres").innerHTML=`<div class="grid">${BRANDS.map(x=>`<div class="brand" onclick="AR.go('#/arac-ekle/${x.id}')">${badge(x)}<span>${esc(x.ad)}</span></div>`).join("")}</div>`;
   else{const ms=[];BRANDS.forEach(x=>x.modeller.forEach(y=>{const t=norm(x.ad+" "+y.ad);if(w.every(k=>t.includes(k)))ms.push([x,y])}));
    $("#pres").innerHTML=`<div class="list">${ms.slice(0,40).map(([x,y])=>`<div class="row" onclick="AR.go('#/arac-ekle/${x.id}/${y.id}')">${badge(x,40)}<div><div class="t">${esc(x.ad+" "+y.ad)}</div></div>${chev}</div>`).join("")||`<div class="empty">Sonuç yok.</div>`}</div>`}
   a11y($("#pres"))};
  const yaz=bekle(()=>{if($("#pq"))draw()},120);$("#pq").oninput=yaz;draw();return}
 if(!m){app.innerHTML=head+`<p class="sub">${esc(b.ad)} · modelinizi seçin</p><div class="list">${[...b.modeller].sort((x,y)=>x.ad.localeCompare(y.ad,"tr",{numeric:true})).map(y=>`<div class="row" onclick="AR.go('#/arac-ekle/${b.id}/${y.id}')"><div><div class="t">${esc(y.ad)}</div></div>${chev}</div>`).join("")}</div>`;return}
 const groups={};m.varyant.forEach(v=>{(groups[v.ni]=groups[v.ni]||[]).push(v)});const mevcut=garageIds();
 const row=v=>`<div class="row" onclick="AR.pickCar('${v.id}')"><div><div class="t">${esc(v.motorAd||"Bu modeli ekle")}</div><div class="sub">${m.detay?esc(v.yakit||"")+(v.sanziman.length?" · "+esc(gearTxt(VARS[v.id])):""):"Motor bilgisi henüz yok"}</div></div>${mevcut.includes(v.id)?`<span class="sub" style="margin-left:auto">✓ Garajımda</span>`:chev}</div>`;
 app.innerHTML=head+`<p class="sub">${esc(b.ad+" "+m.ad)} · ${m.detay||m.eskiK?"kasa kuşağını ve motorunuzu seçin":"aracı ekleyin"}</p>`+eskiBlock(m,id=>`AR.pickCar('${id}')`)+(m.detay||!m.tsb&&!m.eskiK?Object.values(groups):[]).map(vs=>{const n=vs[0];return `${m.detay?`<h2>${esc(trKasa(n.nesil))} <span class="sub">${esc(n.yillar||"")}</span></h2>`:""}<div class="list">${vs.map(row).join("")}</div>`}).join("")+(m.tsb?trimList(m):"");
 if(m.tsb)bindTrims(m,id=>`AR.pickCar('${id}')`)}
function addToGarage(id){const ids=garageIds();
 if(ids.includes(id)){toast("Bu araç zaten garajınızda");return true}
 if(ids.length>=MAX_ARAC){toast(`Garaj dolu: en fazla ${MAX_ARAC} araç`);return false}
 if(!save("garaj",ids.concat(id)))return false;
 LS.set("aracEklendi",true);toast("Garajınıza eklendi");return true}
/* Seçim adımlarını geçmişten çıkarıp hedef sayfaya geçer: geri tuşu seçiciye dönmez */
function replaceWith(h){try{history.replaceState({d:depth},"",h)}catch(e){location.hash=h}render();window.scrollTo(0,0)}
function leavePicker(target){const n=pickBase===null?0:depth-pickBase+(pickBase>0?1:0);pickQuery="";
 if(n>0){pending=target;history.go(-n)}else replaceWith(target)}

const SURUM="166";
function About(){
 const standalone=isStandalone(),A=ARABASAYI,E=BOLUMSAYI.ev[0],M=BOLUMSAYI.moto[0],I=BOLUMSAYI.ismak[0];
 app.innerHTML=`<span class="tente ince" aria-hidden="true"></span><header class="top">${anaBtn}<span class="b-ic" aria-hidden="true">${ikn("l-b-hakkinda",24)}</span><h1>Hakkında</h1></header>
 <div class="card"><b>E-Sanayi nedir?</b><p class="sub">Evdeki cihazınızı, arabanızı, iş makinenizi ya da motosikletinizi tanımanız, kurmanız ve onarmanız için hazırlanmış bir video ve bilgi rehberidir. Hesap açmanız gerekmez, reklam yoktur.</p>
 <div class="ozet" style="margin-top:12px"><div><small>Evdeki Usta</small><b>${bin(E)}</b></div><div><small>Araba</small><b>${bin(A.t)}</b></div><div><small>Motosiklet</small><b>${bin(M)}</b></div><div><small>İş Makineleri</small><b>${bin(I)}</b></div></div><p style="text-align:center;margin:12px 0 0;border-top:1px solid var(--line);padding-top:10px">Toplam<br><b style="font-size:28px;font-weight:800">${bin(E+A.t+M+I)} video</b></p></div>
 <h2>Model Listeleri</h2><div class="card"><p>Yedek parçadaki model adları açık listelerden alınır: Google’ın Android cihaz listesi (androidtrackers), MobileModels, Linux donanım kayıtları (linuxhw/DMI, CC BY 4.0), OpenPrinting yazıcı veritabanı ve Lensfun kamera veritabanı (CC BY-SA 3.0).</p></div><h2>Videolar nereden geliyor?</h2><div class="card"><p class="sub">Videolar burada oynar ve yedi siteden gelir: YouTube, Odysee, MakerTube, diode.zone, tchncs, TILvids ve spectra.video. Her video, sahibinin o sitedeki sayfasından oynatılır; uygulamaya kopyalanmaz. Dailymotion, videolarının başka uygulamaların içinde oynamasına izin vermiyor; o videolar listelerde “Dailymotion’da açılır” notuyla durur ve kendi sitesinde açılır. 33 dakikadan uzun videolar, canlı yayınlar ve kısa dikey videolar alınmaz. Araba bölümünde bazı videolar CarCareKiosk sitesinde açılır.</p><p class="sub">Yabancı videolarda kalın yazı bizim Türkçe açıklamamız, soluk yazı videonun kendi adıdır.</p></div>
 <h2>Bilmeniz gerekenler</h2><div class="card"><p class="sub">Bağımsız bir uygulamadır; hiçbir markanın resmi uygulaması değildir, marka adları sahiplerine aittir. Renkli resimlerin bir bölümü Microsoft Fluent Emoji’dir (MIT lisansı). Araba arıza kayıtları internetteki kullanıcı bildirimlerinden derlenmiştir; uzman onayından geçmemiştir ve sizin aracınızda görüleceği anlamına gelmez.</p><p class="sub">Gaz, elektrik ve fren gibi tehlikeli işlerde emin değilseniz yetkili servise başvurun.</p><p class="sub">Araba alt model listesi: Türkiye Sigorta Birliği kasko değer listesi, Aralık 2026 (model yılı 2012–2026).</p></div>
 <h2>Gizlilik</h2><div class="card"><p class="sub">Garajınız, notlarınız, kaydettiğiniz videolar ve masraf kayıtlarınız yalnızca bu cihazda saklanır. Hesap yoktur, reklam veya analiz aracı kullanılmaz. Video kapak resimleri ve oynatıcılar YouTube gibi ilgili sitelerden yüklenir; resmi kayıt bağlantıları ilgili siteyi açar.</p><a href="gizlilik.html">Gizlilik metnini oku ›</a></div>
 ${standalone?"":`<h2>Uygulamayı kur</h2><div class="card">${installPrompt?`<button class="btn" onclick="AR.install()">Cihazıma kur</button>`:`<p class="sub"><b>iPhone/iPad:</b> Safari’de Paylaş → “Ana Ekrana Ekle”.<br><b>Android / bilgisayar:</b> Tarayıcı menüsünden “Uygulamayı yükle” veya “Ana ekrana ekle”.</p>`}</div>`}
 ${BILDIRIMLI||isIOS()?"":`<h2>Bildirimli Android uygulaması</h2><div class="card"><p class="sub">Muayene, sigorta ve vergi günü gelince telefona bildirim gönderir. Eski uygulamadaki kayıtlarınızı taşımak için: 1) aşağıdan Yedek al → Kopyala, 2) yeni uygulamayı indirip kurun, 3) yeni uygulamada Geri yükle’ye yapıştırın. Sonra eskisini silebilirsiniz.</p><a class="fbtn big" href="https://halilcmn123-create.github.io/E-Sanayi/E-Sanayi.apk" target="_blank" rel="noopener">Yeni uygulamayı indir</a></div>`}
 <h2>Verilerim</h2><div class="card"><p class="sub">Tarayıcı verisi silinirse kayıtlarınız da silinir. Ara sıra yedek alın.</p>
 <div class="btns" style="margin-top:8px"><button class="btn ghost" onclick="AR.backup()">Yedek al</button><button class="btn ghost" onclick="AR.restoreForm()">Geri yükle</button></div>
 <button class="btn ghost" style="margin-top:8px;color:var(--red)" onclick="AR.wipe()">Tüm verilerimi sil</button></div>
 <p class="foot">Sürüm ${SURUM}. Çizgi simgeler: Tabler Icons (MIT lisansı).</p>`}
function NotFound(){app.innerHTML=`<header class="top">${backBtn}<h1>Bulunamadı</h1></header><div class="empty">Bu sayfa yok.<br><a class="btn" style="margin-top:12px;text-decoration:none" href="#/">Ana sayfaya dön</a></div>`}

/* ================= NHTSA (ABD) — data/nhtsa-map.json varsa görünür ================= */
let NMAP={},nOff=false,nFail=0;const NSNAPS={};
async function getSnap(bid){if(bid in NSNAPS)return NSNAPS[bid];try{const r=await fetch(`data/nhtsa/${encodeURIComponent(bid)}.json`);NSNAPS[bid]=r.ok?await r.json():null}catch(e){NSNAPS[bid]=null}return NSNAPS[bid]}
const NCOMP={"AIR BAGS":"Hava yastıkları","ENGINE":"Motor","ENGINE AND ENGINE COOLING":"Motor ve soğutma","POWER TRAIN":"Şanzıman / aktarma","ELECTRICAL SYSTEM":"Elektrik sistemi","STEERING":"Direksiyon","SERVICE BRAKES":"Frenler","SERVICE BRAKES, HYDRAULIC":"Frenler (hidrolik)","SERVICE BRAKES, ELECTRIC":"Frenler (elektrikli)","SERVICE BRAKES, AIR":"Frenler (havalı)","TRAILER HITCHES":"Çeki demiri","INTERIOR LIGHTING":"İç aydınlatma","PARKING BRAKE":"El freni","SUSPENSION":"Süspansiyon","FUEL/PROPULSION SYSTEM":"Yakıt / tahrik sistemi","FUEL SYSTEM, GASOLINE":"Yakıt sistemi (benzin)","FUEL SYSTEM, DIESEL":"Yakıt sistemi (dizel)","FUEL SYSTEM, OTHER":"Yakıt sistemi","HYBRID PROPULSION SYSTEM":"Hibrit / elektrikli tahrik","ELECTRONIC STABILITY CONTROL (ESC)":"ESP","VEHICLE SPEED CONTROL":"Hız kontrolü","STRUCTURE":"Gövde / şasi","VISIBILITY":"Görüş / cam / silecek","VISIBILITY/WIPER":"Görüş / silecek","LATCHES/LOCKS/LINKAGES":"Kapı kilitleri / mandallar","SEATS":"Koltuklar","SEAT BELTS":"Emniyet kemerleri","TIRES":"Lastikler","WHEELS":"Jantlar","EXTERIOR LIGHTING":"Dış aydınlatma","BACK OVER PREVENTION":"Geri görüş / park","FORWARD COLLISION AVOIDANCE":"Çarpışma önleme","LANE DEPARTURE":"Şerit takip","EQUIPMENT":"Ekipman","CHILD SEAT":"Çocuk koltuğu","UNKNOWN OR OTHER":"Diğer / belirsiz","EXHAUST SYSTEM":"Egzoz sistemi","COMMUNICATION":"İletişim / multimedya","AIR CONDITIONING":"Klima","BRAKES":"Frenler"};
const trComp=c=>{const k=String(c||"").split(":")[0].trim().toUpperCase();return NCOMP[k]||"Diğer"};
const splitComps=s=>String(s||"").split(/,(?! )/).map(x=>x.trim()).filter(Boolean);
function genYears(v){const m=String(v.yillar||"").match(/(\d{4})(?:\D+(\d{4}))?/);if(!m)return[];const a=+m[1],b=m[2]?+m[2]:(/\+/.test(v.yillar)?new Date().getFullYear():a);const ys=[];for(let y=Math.max(a,1995);y<=Math.min(b,new Date().getFullYear());y++)ys.push(y);return ys}
const nurl="https://api.nhtsa.gov";
async function njson(u,t=2){for(let i=0;i<t;i++){const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),30000);try{const r=await fetch(u,{signal:ac.signal});if(r.status===400||r.status===404){try{return await r.json()}catch(_){return{results:[]}}}if(!r.ok)throw new Error("http "+r.status);return await r.json()}catch(e){if(i===t-1)throw e}finally{clearTimeout(tm)}}}
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
async function nYear(mk,phrase,exc,y,snap){
 const key=`${mk}|${phrase}|${y}`;
 if(snap&&snap.d&&snap.d[key])return snap.d[key];
 const ck="nh3_"+key,c=LS.get(ck,null);if(c&&Date.now()-c.t<7*864e5)return c.d;
 if(nOff)throw new Error("offline");
 const re=new RegExp("(^|[^A-Z0-9])"+reEsc(phrase)+"($|[^A-Z0-9])","i"),ex=exc?new RegExp(exc,"i"):null;
 const names=async t=>{const j=await njson(`${nurl}/products/vehicle/models?modelYear=${y}&make=${encodeURIComponent(mk)}&issueType=${t}`);return [...new Set([phrase.toUpperCase(),...(j.results||[]).map(r=>String(r.model).toUpperCase())])].filter(n=>re.test(n)&&!(ex&&ex.test(n.replace(new RegExp(reEsc(phrase),"i"),""))))};
 const nc=await names("c"),nr=[];
 const d={c:0,comp:{},crash:0,fire:0,inj:0,r:[]};const seen=new Set();
 for(const n of nc){const j=await njson(`${nurl}/complaints/complaintsByVehicle?make=${encodeURIComponent(mk)}&model=${encodeURIComponent(n)}&modelYear=${y}`);(j.results||[]).forEach(x=>{d.c++;if(x.crash)d.crash++;if(x.fire)d.fire++;d.inj+=x.numberOfInjuries||0;splitComps(x.components).forEach(k=>d.comp[k]=(d.comp[k]||0)+1)})}
 for(const n of nr){const j=await njson(`${nurl}/recalls/recallsByVehicle?make=${encodeURIComponent(mk)}&model=${encodeURIComponent(n)}&modelYear=${y}`);(j.results||j.Results||[]).forEach(x=>{if(seen.has(x.NHTSACampaignNumber))return;seen.add(x.NHTSACampaignNumber);d.r.push([x.NHTSACampaignNumber,x.Component,String(x.Summary||"").slice(0,420),x.ReportReceivedDate])})}
 LS.set(ck,{t:Date.now(),d});return d}
function nhtsaFor(v){const items=NMAP[`${v.brand.id}|${v.model.ad}`];if(!items)return null;const gy=genYears(v);const jobs=[];items.forEach(([mk,ph,f,t,exc])=>gy.filter(y=>y>=f&&y<=t).forEach(y=>jobs.push([mk,ph,exc||"",y])));return{items,jobs}}
const dmy=s=>String(s||"").split("/").reverse().join("");
async function loadNHTSA(v){const box=$("#nht");if(!box)return;const N=nhtsaFor(v);
 const fail=`<p class="sub">NHTSA verisine şu an ulaşılamadı. İnternet bağlantınızı kontrol edip daha sonra tekrar deneyin.</p>`;
 if(!N.jobs.length){box.innerHTML=`<p class="sub">Bu kuşak (${esc(v.yillar)}) ABD’de satılmadığı için NHTSA kaydı yok. ABD’deki karşılığı: ${esc(N.items.map(i=>i[0]+" "+i[1]+" ("+i[2]+"–"+i[3]+")").join(", "))}.</p>`;return}
 const snap=await getSnap(v.brand.id);if($("#nht")!==box)return;let done=0,fails=0;const res=new Array(N.jobs.length);box.innerHTML=`<p class="sub" id="nhp">ABD verisi yükleniyor… 0/${N.jobs.length} model yılı</p>`;
 try{let i=0;const worker=async()=>{while(i<N.jobs.length){const k=i++;const [mk,ph,ex,y]=N.jobs[k];try{res[k]=[y,await nYear(mk,ph,ex,y,snap)];nFail=0}catch(e){res[k]=null;fails++;if(++nFail>=3){nOff=true;setTimeout(()=>{nOff=false;nFail=0},60000)}}done++;const p=$("#nhp");if(p)p.textContent=`ABD verisi yükleniyor… ${done}/${N.jobs.length} model yılı`}};await Promise.all([worker(),worker(),worker()])}
 catch(e){if($("#nht")===box)box.innerHTML=fail;return}
 if($("#nht")!==box)return;
 const ok=res.filter(Boolean);if(!ok.length){box.innerHTML=fail;return}
 const byY={};const comp={};let tot=0,crash=0,fire=0;const rec=new Map();
 ok.forEach(([y,d])=>{byY[y]=(byY[y]||0)+d.c;tot+=d.c;crash+=d.crash;fire+=d.fire;Object.entries(d.comp).forEach(([k,n])=>{const t=trComp(k);comp[t]=(comp[t]||0)+n});d.r.forEach(r=>{if(!rec.has(r[0]))rec.set(r[0],{r,ys:[y]});else rec.get(r[0]).ys.push(y)})});
 const ys=Object.keys(byY).map(Number).sort();const maxY=Math.max(1,...Object.values(byY));const comps=Object.entries(comp).sort((a,b)=>b[1]-a[1]).slice(0,7);const maxC=Math.max(1,...comps.map(c=>c[1]));
 const recs=[...rec.values()].sort((a,b)=>dmy(b.r[3]).localeCompare(dmy(a.r[3])));
 box.innerHTML=`<div class="spec"><div><small>Şikâyet</small><span class="big">${tot.toLocaleString("tr-TR")}</span></div><div><small>Kaza bildirilen</small><b>${+crash}</b></div><div><small>Yangın bildirilen</small><b>${+fire}</b></div></div>
 <h3 style="margin-top:14px">Yıllara göre şikâyet</h3>${ys.map(y=>`<div class="kv" style="border:0;padding:3px 0"><span style="width:44px">${y}</span><div class="bar" style="flex:1;margin:6px 8px 0"><i style="width:${byY[y]/maxY*100}%;background:var(--blue)"></i></div><b style="width:42px;text-align:right">${+byY[y]}</b></div>`).join("")}
 ${comps.length?`<h3 style="margin-top:14px">En çok şikâyet edilen sistemler</h3>${comps.map(([k,n])=>`<div style="margin:6px 0"><div class="kv" style="border:0;padding:0"><span>${esc(k)}</span><b>${+n}</b></div><div class="bar"><i style="width:${n/maxC*100}%;background:var(--amber)"></i></div></div>`).join("")}`:""}
 ${fails?`<p class="sub">${fails} model yılı yüklenemedi; gösterilen veriler eksik olabilir.</p>`:""}<p class="foot" style="text-align:left">${snap&&snap.t?`Veri tarihi: ${esc(snap.t)}. `:""}Kaynak: NHTSA (ABD). Veriler ABD’de satılan ${esc(N.items.map(i=>i[1]).join(" / "))} modeline aittir; Türkiye’deki motor ve donanım seçenekleri farklı olabilir.</p>`}

/* ================= Eylemler ================= */
let lastFocus=null,confirmFn=null;
function modal(html){lastFocus=document.activeElement;$("#modal").innerHTML=`<div class="modal" onclick="if(event.target===this)AR.close()"><div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`;$("#modal .sheet").focus()}
function closeModal(){if(!$("#modal").innerHTML)return;$("#modal").innerHTML="";confirmFn=null;if(lastFocus&&lastFocus.isConnected)lastFocus.focus()}
function ask(text,yes,fn){modal(`<p>${esc(text)}</p><div class="btns" style="margin-top:14px"><button class="btn ghost" onclick="AR.close()">Vazgeç</button><button class="btn danger" onclick="AR.yes()">${esc(yes)}</button></div>`);confirmFn=fn}
const val=id=>{const e=$("#"+id);return e?e.value.trim():""};
const clearFields=(...ids)=>ids.forEach(id=>{const e=$("#"+id);if(e)e.value=""});
function backupText(){const data={};LS.keys().filter(k=>k in CLEAN||k.startsWith("check_")).forEach(k=>data[k]=LS.get(k,null));return JSON.stringify({app:"arac-rehberi",v:1,data})}
function restore(text){
 let j;try{j=JSON.parse(text)}catch(e){return toast("Bu metin geçerli bir yedek değil")}
 if(!j||j.app!=="arac-rehberi"||!j.data||typeof j.data!=="object")return toast("Bu metin geçerli bir yedek değil");
 let ok=true;Object.entries(j.data).forEach(([k,v])=>{if(v==null)return;
  if(Object.prototype.hasOwnProperty.call(CLEAN,k))ok=save(k,CLEAN[k](v))&&ok;
  else if(k.startsWith("check_")&&okKey(k.slice(6)))ok=save(k,cleanCheck(v))&&ok});
 migrate();closeModal();render();if(ok)toast("Yedek geri yüklendi")}
const AR={go,toast,secAc,secSec,
 back(){if(depth>0)history.back();else go(sonBolum&&location.hash!=="#/"+sonBolum?"#/"+sonBolum:"#/")},
 /* Bölüm ana sayfasından açılış ekranına: geçmişte varsa oraya geri gider, yoksa yeni açar */
 ana(){const h=/^\/(ev|araba|moto|ismak)$/.test(YOLLAR[depth]||"")?"/videolar":"/";for(let d=depth-1;d>=0;d--)if(YOLLAR[d]===h)return history.go(d-depth);go("#"+h)},
 bulSec(t){bulQ=t;const q=$("#bq");if(q){q.value=t;bulYaz()}},
 bulGit(b){if(b==="araba"){lastQuery=bulQ;go("#/ara")}else{yQ[b]=bulQ;go(`#/${b}/ara`)}},
 sTur(i){secTur=i;const y=$("#tchips"),s=y?y.scrollLeft:0;render();const c=$("#tchips");if(c){c.scrollLeft=s;cipKay(c)}},
 yDil(i){if(!yL)return;yL.D.dil=i>1?2:i?1:0;yL.D.n=YSAYFA;yCiz()},
 kapak(im){kapakYedek(im,im.dataset.k)},
 tumHaber(){tumHaber=true;render()},
 garAra:bekle(q=>{const e=$("#gsec");if(e)e.innerHTML=garListe(q)},150),
 esyaEkle(k){const l=esyalar();if(l.length>=60)return toast("Garaj dolu");const i=Date.now().toString(36);if(!save("esya",l.concat({i,k,ad:val("gad"),t:Date.now()})))return;toast("Garajınıza eklendi");history.go(-2)},
 esyaSil(i){if(!save("esya",esyalar().filter(x=>x.i!==i)))return;toast("Garajdan çıkarıldı");AR.back()},

 yTur(i){if(!yL)return;yL.D.tur=+i||0;yL.D.n=YSAYFA;yCiz()},
 yKon(i){if(!yL)return;yL.D.k=+i;yL.D.n=YSAYFA;yCiz()},
 yTemizle(){if(!yL)return;yL.D.k=-1;yL.D.m="";yL.D.n=YSAYFA;yCiz()},
 aTemizle(){aT.konu=aT.bol="";aT.n=40;aTumCiz()},
 yMod(m){if(!yL)return;yL.D.m=String(m||"");yL.D.n=YSAYFA;yCiz()},
 ySuz:bekle(q=>{if(!yL)return;yL.D.q=String(q||"").slice(0,60);yL.D.n=YSAYFA;const e=$("#ylst");if(e){e.innerHTML=yLst();ozDoldur(e)}},220),
 yCok(){if(!yL)return;const y=window.scrollY;yL.D.n+=YSAYFA;yCiz();window.scrollTo(0,y)},
 yAraCok(b){yAn+=YSAYFA*2;const y=window.scrollY;yAraYaz(b);window.scrollTo(0,y)},
 yAraGit(b,ad){if(b!=="ev"&&b!=="moto")return;yQ[b]=ad;yAn=YSAYFA;AR.go(`#/${b}/ara`)},
 yTekrar(){render()},
 fSec(m){fSec=m;render();},
 fUrun(i,m){fUrun(i,m)},
 mAra(v){const n=norm(v).trim();document.querySelectorAll("#mizg .kutu").forEach(k=>{k.hidden=!!n&&!norm(k.querySelector(".ka").textContent).includes(n)})},
 kaydet(k,yenile){const l=kayitlar(),i=l.findIndex(x=>x.k===k);if(i>=0)l.splice(i,1);else{const x=kayitVeri(k);if(!x)return;l.unshift({...x,t:Date.now()})}
  if(!save("kayit",l))return;toast(i>=0?"Kayıtlardan çıkarıldı":"Kaydettiklerim’e eklendi");if(yenile)return AR.kayF(kayB||"hepsi");
  const b=$("#kybtn");if(b){b.textContent=i>=0?"Kaydet":"Kaydedildi ✓";b.classList.toggle("ghost",i>=0);b.setAttribute("aria-pressed",i<0)}},
 paylas(k){const x=kayitVeri(k);if(!x)return;const u="https://halilcmn123-create.github.io/E-Sanayi/"+x.h,elle=()=>modal(`<h2 style="margin-top:0">Videoyu paylaş</h2><p class="sub">Bağlantıyı kopyalayıp gönderin.</p><input readonly value="${esc(u)}" aria-label="Video bağlantısı" onfocus="this.select()">`),kopya=()=>navigator.clipboard?navigator.clipboard.writeText(u).then(()=>toast("Bağlantı kopyalandı"),elle):elle();
  if(navigator.share)navigator.share({title:x.ad,text:x.ad,url:u}).catch(e=>{if(!e||e.name!=="AbortError")kopya()});else kopya()},
 sonSil(){LS.del("son");const e=$("#kybl");if(e)e.innerHTML=kayBlok(kayB||"hepsi")},
 ySira(v){if(!yL)return;yL.D.s=+v||0;yL.D.n=YSAYFA;const e=$("#ylst");if(e){e.innerHTML=yLst();ozDoldur(e)}},
 kayF(F){kayB=F;const e=$("#kybl");if(e)e.innerHTML=kayBlok(F)},
 aTum(k,v){aT[k]=v;aT.n=40;aTumCiz()},
 tamir(k,v){tT[k]=v;if(k==="dil")tT.tur=0;tT.n=30;tCiz()},
 tamirCok(){const y=window.scrollY;tT.n+=30;tCiz();window.scrollTo(0,y)},
 aTumCok(){const y=window.scrollY;aT.n+=40;aTumCiz();window.scrollTo(0,y)},
 close:closeModal,
 yes(){const f=confirmFn;closeModal();if(f)f()},
 setFilter(k){if($("#hbody")&&location.hash==="#/araba")return switchTab(k);filter=k;famQ="";render()},
 setYear(v){chkYear=+v||0;render()},
 famFilter:(()=>{const ciz=bekle(()=>{const el=$("#flist");if(!el)return;const h=document.createElement("div");h.innerHTML=famList();el.innerHTML=h.querySelector("#flist").innerHTML;a11y(el)});return v=>{famQ=v;ciz()}})(),
 seg(btn){btn.parentNode.querySelectorAll("button").forEach(b=>b.classList.remove("on"));btn.classList.add("on")},
 toggleGarage(id){const ids=garageIds();
  if(!ids.includes(id)){if(addToGarage(id))render();return}
  if(!save("garaj",ids.filter(x=>x!==id)))return;toast("Garajdan çıkarıldı");
  if(location.hash.startsWith("#/garaj/"))replaceWith("#/garaj");else render()},
 setLook(id,k,val){const all=read("gorunum",{});all[id]={...all[id],[k]:val};if(save("gorunum",all))render()},
 async setPhoto(id,f){if(!f)return;const img=await shrink(f);if(!img)return toast("Fotoğraf okunamadı");AR.setLook(id,"foto",img)},
 async findPhoto(id){const v=VARS[id];if(!v)return;
  modal(`<h2 style="margin-top:0">${esc(v.brand.ad+" "+v.model.ad)}</h2><div id="ph"><p class="sub">Fotoğraflar aranıyor…</p></div><button class="btn ghost" style="margin-top:10px" onclick="AR.close()">Kapat</button>`);
  const box=$("#ph");
  try{
   const q=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrnamespace:"6",gsrlimit:"20",gsrsearch:`${v.brand.ad} ${v.model.ad} filetype:bitmap`,prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"800",iiextmetadatafilter:"Artist|LicenseShortName"});
   const j=await (await fetch("https://commons.wikimedia.org/w/api.php?"+q)).json();
   const list=Object.values((j.query||{}).pages||{}).sort((a,b)=>a.index-b.index).map(p=>{const i=(p.imageinfo||[])[0]||{},m=i.extmetadata||{};
    const lic=(m.LicenseShortName||{}).value||"",who=new DOMParser().parseFromString((m.Artist||{}).value||"","text/html").body.textContent.trim();
    return /^(CC0|CC BY|Public domain)/i.test(lic)&&cleanWeb({src:i.thumburl,page:i.descriptionurl,by:(who||"Bilinmiyor")+" · "+lic})}).filter(Boolean);
   if(!box.isConnected)return;
   photoList=list;
   box.innerHTML=list.length?`<p class="sub">Aracınıza ve renginize en çok benzeyeni seçin.</p><div class="photos">${list.map((w,i)=>`<button onclick="AR.pickPhoto('${id}',${i})"><img src="${esc(w.src)}" alt="Fotoğraf ${i+1}" loading="lazy"><span>${esc(w.by)}</span></button>`).join("")}</div>`:`<div class="empty">Bu model için serbest lisanslı fotoğraf bulunamadı. Kendi fotoğrafınızı ekleyebilirsiniz.</div>`;
  }catch(e){if(box.isConnected)box.innerHTML=`<div class="empty">Fotoğraflar alınamadı. İnternet bağlantınızı kontrol edin.</div>`}},
 pickPhoto(id,i){if(!photoList[i])return;closeModal();AR.setLook(id,"web",photoList[i])},
 pickCar(id){if(addToGarage(id))leavePicker("#/garaj")},
 /* Çıkış: Garajım'dan gelindiyse oraya, ilk girişte ana sayfaya döner */
 pickClose(){leavePicker(pickBase>0?"#/garaj":"#/araba")},
 vote(id,k,btn){const all=read("votes",{});all[id]=all[id]||{};all[id][k]=!all[id][k];if(!save("votes",all))return;
  /* Sayfa yeniden çizilmez; yazılmakta olan not kaybolmaz */
  btn.classList.toggle("on",all[id][k]);btn.setAttribute("aria-pressed",all[id][k])},
 async addComment(id){const m=val("cm");if(m.length<5)return toast("Biraz daha detay yazın");const f=$("#cp").files[0];const img=f?await shrink(f):null;
  if(f&&!img)return toast("Fotoğraf okunamadı");
  const all=read("comments",{});(all[id]=all[id]||[]).unshift({m,img,t:Date.now()});if(!save("comments",all))return;
  clearFields("cm","cp");toast("Notunuz kaydedildi");render()},
 btab(k,bid,mid){if(!(k in {y:1,d:1}))return;const bm=bModel(bid+"/"+mid);if(!bm)return;bTab=k;bPick=bid+"/"+mid;const el=$("#bblock");if(el){el.outerHTML=bBlock(bm.b,bm.m);a11y($("#bblock"));ytFill($("#bblock"))}},
 ftab(k,code,tur,h){if(!(k in {y:1,d:1}))return;fTab=k;fPick=code+"/"+tur+"/"+h;FamVideo(code,tur,h||undefined)},
 gdil(k,gid){if(!(k in {y:1,d:1}))return;gLang=k;gPick=gid+"/"+gTab;GarageCar(gid)},
 vtab(k){if(!(k in {y:1,d:1})||!vctx)return;vidTab=k;vpick=vctx.i.id;const b=$("#vblock");if(b){b.outerHTML=videoBlock(vctx.i,vctx.v);a11y($("#vblock"));ytFill($("#vblock"))}},
 vimg(im,err){const c=im.closest(".vcard");if(!c)return;
  /* Videodan alınan kare yoksa yükleyenin kapağına dönülür */
  if(im.src.endsWith("/mq2.jpg")&&(err||im.naturalWidth&&im.naturalWidth<=120)){im.src=im.src.replace("/mq2.jpg","/mqdefault.jpg");return}
  /* Odysee kapağı ilk istekte hazırlanırken gecikebilir: bir kez daha denenir */
  if(err&&!im.dataset.yn&&im.src.includes(".odycdn.com/")){im.dataset.yn="1";const u=im.src;setTimeout(()=>{if(im.isConnected)im.src=u},1800);return}
  /* Silinmiş YouTube videosu 120 piksellik gri resim döndürür: kart gizlenir. Bağlantı yoksa yer tutucu gösterilir. */
  if(err){const d=document.createElement("div");d.className="vph";d.textContent="▶";im.replaceWith(d)}else if(im.naturalWidth&&im.naturalWidth<=120)c.remove()},
 async addVComment(key){if(!VKEY.test(key))return;const m=val("vcm");if(m.length<3)return toast("Biraz daha yazın");const f=$("#vcp").files[0];const img=f?await shrink(f):null;
  if(f&&!img)return toast("Fotoğraf okunamadı");
  const all=read("vcomments",{});(all[key]=all[key]||[]).unshift({m,img,t:Date.now()});if(!save("vcomments",all))return;clearFields("vcm","vcp");toast("Yorumunuz kaydedildi");render()},
 delVComment(key,k){ask("Bu yorum silinsin mi?","Sil",()=>{const all=read("vcomments",{});(all[key]||[]).splice(k,1);if(save("vcomments",all))render()})},
 delComment(id,k){ask("Bu not silinsin mi?","Sil",()=>{const all=read("comments",{});(all[id]||[]).splice(k,1);if(save("comments",all))render()})},
 costForm(id){modal(`<h2 style="margin-top:0">Masraf ekle</h2><p class="sub">Toplam ne ödediniz? (parça + işçilik)</p><label for="ctl">Tutar (₺)</label><input type="number" min="0" id="ctl" inputmode="numeric"><label for="cyer">Nerede yaptırdınız?</label><select id="cyer"><option>Özel servis / sanayi</option><option>Yetkili servis</option><option>Kendim yaptım</option></select><label for="csehir">Şehir</label><input type="text" id="csehir" maxlength="60" placeholder="Örn. Bursa"><div class="btns" style="margin-top:14px"><button class="btn ghost" onclick="AR.close()">Vazgeç</button><button class="btn" onclick="AR.saveCost('${id}')">Kaydet</button></div>`)},
 saveCost(id){const v=+val("ctl");if(!(v>0))return toast("Tutar girin");const all=read("costs",{});(all[id]=all[id]||[]).push({tl:v,yer:val("cyer"),sehir:val("csehir"),t:Date.now()});if(!save("costs",all))return;closeModal();toast("Masraf kaydedildi");render()},
 delCost(id,k){ask("Bu masraf kaydı silinsin mi?","Sil",()=>{const all=read("costs",{});(all[id]||[]).splice(k,1);if(save("costs",all))render()})},
 shopNote(id,vid){const i=issueById(id),v=VARS[vid];if(!i)return;const t=`SANAYİ NOTU\nAraç: ${v?vname(v)+" ("+v.kasa+")":"-"}\nSorun: ${i.baslik}\nBelirti: ${i.belirti}\n${(i.obd||[]).length?"Arıza kodları: "+i.obd.join(", ")+"\n":""}\nUstaya soracaklarım:\n• Arıza kodları okundu mu, kayıt verebilir misiniz?\n• Kök neden nedir, sadece belirtiyi mi gideriyoruz?\n• Parça orijinal mi, muadil mi? Marka ve kodu nedir?\n• Parça ve işçilik ayrı ayrı ne kadar?\n• Yapılan işin garantisi ne kadar?\n• Değişen parçayı görebilir miyim?`;
  modal(`<h2 style="margin-top:0">Sanayi notu</h2><p class="sub">Servise giderken yanınızda olsun.</p><pre class="note-text" id="sn">${esc(t)}</pre><div class="btns"><button class="btn ghost" onclick="AR.close()">Kapat</button><button class="btn" onclick="AR.copy(document.getElementById('sn').textContent)">Kopyala</button></div>`)},
 async copy(t){try{await navigator.clipboard.writeText(t);toast("Kopyalandı")}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch(_){}a.remove();toast(ok?"Kopyalandı":"Kopyalanamadı, metni seçip kopyalayın")}},
 saveIssue(vid){const v=VARS[vid];if(!v)return;const b=val("fb"),bel=val("fbel");if(b.length<5||bel.length<5)return toast("Başlık ve belirti en az 5 karakter olmalı");
  const obd=val("fobd").toUpperCase();if(obd&&!OBD_RE.test(obd))return toast("OBD kodu P0299 biçiminde olmalı");
  const coz=val("fcoz");const sev="maliyetli";
  const it={id:"u"+Date.now(),baslik:b,belirti:bel,km:val("fkm")||"Belirtilmedi",obd:obd?[obd]:[],sev,maliyet:1,cozum:coz?[coz]:[],yt:b,kullanici:true,etiket:[]};
  if(v.motor&&$("#fmotor")?.checked)it.motor=[v.motor];else it.varyant=vid;
  const all=userIssues();all.push(it);if(!save("issues",all))return;_if=new WeakMap();toast("Kaydınız eklendi");const hedef=`#/sorun/${it.id}?v=${vid}`;
  /* Form geçmişte kalmaz: aynı girdinin yerine kayıt sayfası konur */
  try{history.replaceState({d:depth},"",hedef);render();window.scrollTo(0,0)}catch(e){go(hedef)}},
 delIssue(id){ask("Bu kaydınız kalıcı olarak silinsin mi?","Sil",()=>{if(save("issues",userIssues().filter(i=>i.id!==id))){_if=new WeakMap();toast("Silindi");AR.back()}})},
 ck(vid,k,on){const st=checkState(vid);st[k]=on;if(save("check_"+vid,st))render()},
 shareCheck(vid){const sc=checkScope(vid);if(!sc)return;const st=checkState(vid);AR.copy(`${sc.ad} almadan önce kontrol listesi:\n`+checkItems(sc).map(([k,t,d])=>`${st[k]?"[x]":"[ ]"} ${t}: ${d}`).join("\n"))},
 sym(k){symSel=symSel.includes(k)?symSel.filter(x=>x!==k):[...symSel,k];render()},
 setScope(v){if(save("symScope",v))render()},
 gtab(k){gTab=k;render()},
 bkAcik(k,o){o?acikBk.add(k):acikBk.delete(k)},
 kmKaydet(gid){if(!garageIds().includes(gid))return;const all=read("bilgi",{});all[gid]={...all[gid],km:numStr(val("gkm"))};if(save("bilgi",all)){toast("Kaydedildi");render()}},
 bakimEkle(gid,k){if(!garageIds().includes(gid))return;const km=numStr(val(`bk_${k}_km`)),d=dateStr(val(`bk_${k}_d`))||bugun(),tl$=numStr(val(`bk_${k}_tl`)),ar=(BAKIM.find(x=>x[0]===k)||[])[2];
  if(!km)return toast("Bakım km yazın");const nx=numStr(val(`bk_${k}_nx`))||String(+km+ar);
  if(+nx<=+km)return toast("Bir sonraki bakım km, bakım km’den büyük olmalı");
  gecmisOf(gid);
  const all=read("gecmis",{});(all[gid]=all[gid]||[]).unshift({k,km,nx,d,tl:tl$,usd:"",alt:"",t:Date.now()});
  if(!save("gecmis",all))return;bakimGuncelle(gid);
  [`bk_${k}_km`,`bk_${k}_nx`,`bk_${k}_tl`].forEach(id=>{const e=$("#"+id);if(e)e.value=""});toast("Bakım geçmişe eklendi");render()},
 gecmisDuzenle(gid,t){const x=gecmisOf(gid).find(y=>y.t===t);if(!x)return;const f=(id,l,v,tip="number")=>`<label for="${id}">${l}</label><input type="${tip}" ${tip==="number"?'min="0" step="any"':""} id="${id}" value="${esc(v)}">`;
  modal(`<h2 style="margin-top:0">${esc(bakimAd(x.k))}</h2>${f("e_km","Bakım km",x.km)}${f("e_nx","Bir Sonraki Bakım km",x.nx)}${f("e_d","Tarih",x.d,"date")}${f("e_tl","Maliyet (TL)",x.tl)}${f("e_usd","Dolar kuru (1 $ kaç TL, boşsa otomatik)",x.usd)}${f("e_alt","Gram altın (TL, boşsa otomatik)",x.alt)}<div class="btns" style="margin-top:14px"><button class="btn ghost" onclick="AR.close()">Vazgeç</button><button class="btn" onclick="AR.gecmisKaydet('${gid}',${t})">Kaydet</button></div>`)},
 async gecmisKaydet(gid,t){const all=read("gecmis",{}),x=(all[gid]||[]).find(y=>y.t===t);if(!x)return;const d=dateStr(val("e_d")),degisti=d!==x.d;
  let usd=numStr(val("e_usd")),alt=numStr(val("e_alt"));if(degisti&&usd===x.usd&&alt===x.alt){usd="";alt=""}
  Object.assign(x,{km:numStr(val("e_km")),nx:numStr(val("e_nx")),d,tl:numStr(val("e_tl"))});
  if(x.tl&&!(usd&&alt)){const k=await kurAl(d);if(k){usd=usd||k.usd;alt=alt||k.alt}}
  x.usd=usd;x.alt=alt;if(!save("gecmis",all))return;bakimGuncelle(gid);closeModal();toast("Güncellendi");render()},
 gecmisSil(gid,t){ask("Bu bakım kaydı silinsin mi?","Sil",()=>{const all=read("gecmis",{});all[gid]=(all[gid]||[]).filter(x=>x.t!==t);if(save("gecmis",all)){bakimGuncelle(gid);render()}})},
 addLog(gid){if(!garageIds().includes(gid))return;const n=val("lnote"),d=dateStr(val("ld")),km=numStr(val("lkm")),t$=numStr(val("ltl"));if(!n&&!t$)return toast("Yapılan işlemi ya da maliyeti yazın");
  const eski=logEdit&&logEdit.gid===gid?(read("gunlukler",{})[gid]||[])[logEdit.k]:null,k$=eski&&eski.d===d?{usd:eski.usd,alt:eski.alt}:{usd:"",alt:""};
  const all=read("gunlukler",{});const l=all[gid]=all[gid]||[];
  if(logEdit&&logEdit.gid===gid&&l[logEdit.k])l[logEdit.k]={...l[logEdit.k],n,km,tl:t$,d,...k$};else l.unshift({n,km,tl:t$,d,t:Date.now(),...k$});
  logEdit=null;if(!save("gunlukler",all))return;clearFields("lnote","ltl");toast("Kaydedildi");render()},
 editLog(gid,k){logEdit={gid,k};render();setTimeout(()=>{const e=$("#lnote");if(e)e.scrollIntoView({block:"center"})},50)},
 cancelLog(){logEdit=null;render()},
 delLog(gid,k){ask("Bu günlük kaydı silinsin mi?","Sil",()=>{const all=read("gunlukler",{});(all[gid]||[]).splice(k,1);if(save("gunlukler",all))render()})},
 backup(){const t=backupText();modal(`<h2 style="margin-top:0">Yedek</h2><p class="sub">Bu metni kopyalayıp güvenli bir yere kaydedin.</p><textarea id="bk" readonly aria-label="Yedek metni">${esc(t)}</textarea><div class="btns" style="margin-top:10px"><button class="btn ghost" onclick="AR.close()">Kapat</button><button class="btn" onclick="AR.copy(document.getElementById('bk').value)">Kopyala</button></div>${ANDROID_APP||PREVIEW?"":`<button class="btn ghost" style="margin-top:8px" onclick="AR.download()">Dosya olarak indir</button>`}`)},
 download(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([backupText()],{type:"application/json"}));a.download="e-sanayi-yedek.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},
 restoreForm(){modal(`<h2 style="margin-top:0">Geri yükle</h2><p class="sub">Aynı başlıktaki mevcut kayıtların üzerine yazılır.</p><label for="rt">Yedek metni</label><textarea id="rt"></textarea><label>ya da yedek dosyası</label>${filePick("rf",".json,application/json","Dosya seç")}<div class="btns" style="margin-top:14px"><button class="btn ghost" onclick="AR.close()">Vazgeç</button><button class="btn" onclick="AR.doRestore()">Geri yükle</button></div>`)},
 async doRestore(){const f=$("#rf").files[0];const t=f?await f.text():val("rt");if(!t)return toast("Yedek metni ya da dosyası seçin");restore(t)},
 wipe(){ask("Garajınız, notlarınız, masraflarınız ve eklediğiniz kayıtlar bu cihazdan kalıcı olarak silinecek. Bu geri alınamaz.","Hepsini sil",()=>{LS.keys().forEach(k=>LS.del(k));lastQuery="";symSel=[];toast("Verileriniz silindi");render()})},
 hideInstall(){LS.set("kurKapat",true);render()},
 async install(){if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;render()}
};
AR.lq=v=>{lightQ=v;const e=$("#lbody");if(e)e.innerHTML=lightsBody()};
Object.assign(AR,{logo:logoDokun,pAra,hAra,pPencere,kodAra,yolHesap,lastikHesap,
 talep(yol){const m=val("ymesaj"),tur=val("ytur2");if(m.length<5)return toast("Biraz daha yazın");
  const l=read("talepler",[]);l.unshift({tur,m,t:Date.now()});if(!save("talepler",l))return;
  const metin=`E-Sanayi · ${tur}\n${m}`;
  if(yol==="whatsapp"&&YONETICI.whatsapp)window.open(`https://wa.me/${YONETICI.whatsapp}?text=${encodeURIComponent(metin)}`,"_blank");
  else if(yol==="eposta"&&YONETICI.eposta)location.href=`mailto:${YONETICI.eposta}?subject=${encodeURIComponent("E-Sanayi: "+tur)}&body=${encodeURIComponent(m)}`;
  else AR.copy(metin);
  clearFields("ymesaj");render()},
 talepSil(t){ask("Bu mesaj silinsin mi?","Sil",()=>{if(save("talepler",read("talepler",[]).filter(x=>x.t!==t)))render()})},
 sorunSec(k){sorun=sorun===k?"":k;kurtarCiz()},
 ozellik(k,v){const r=rehber();r.ozellik[k]=!!v;if(save("rehber",r))kurtarCiz()},
 konumBul(){konumBul()},
 kurtarKopya(){AR.copy(kurtariciMesaji())},
 rehberKaydet(){const r=rehber();NUMARALAR.forEach(([k])=>r.numara[k]=val("n_"+k));r.plaka=val("n_plaka").toLocaleUpperCase("tr-TR");if(save("rehber",r)){toast("Kaydedildi");render()}},
 ilYaz(){const a=document.querySelector("a.tarife");if(a)a.href=yakinTarife(val("il"))},
 tarihAc(gid){gTab="tarih";if(location.hash===`#/garaj/${gid}`)render();else go(`#/garaj/${gid}`)},
 tarihKaydet(gid){if(!garageIds().includes(gid))return;const all=read("tarihler",{});all[gid]=Object.fromEntries(TARIH_TUR.map(([k])=>[k,dateStr(val("t_"+k))]));if(save("tarihler",all)){toast("Tarihler kaydedildi");render()}},
 yakitEkle(gid){if(!garageIds().includes(gid))return;const d=dateStr(val("yd"))||bugun(),km=numStr(val("ykm")),lt=numStr(val("ylt")),t$=numStr(val("ytl"));
  if(!(+km>0))return toast("Kilometreyi yazın");if(!(+lt>0))return toast("Litreyi yazın");if(!(+t$>0))return toast("Tutarı yazın");
  const all=read("yakit",{});(all[gid]=all[gid]||[]).unshift({d,km,lt,tl:t$,tur:val("ytur"),dolu:$("#ydolu").checked,t:Date.now()});if(!save("yakit",all))return;
  const b=read("bilgi",{});if(+km>+((b[gid]||{}).km||0)){b[gid]={...b[gid],km};save("bilgi",b)}
  clearFields("ykm","ylt","ytl");toast("Yakıt kaydedildi");render()},
 yakitSil(gid,t){ask("Bu yakıt kaydı silinsin mi?","Sil",()=>{const all=read("yakit",{});all[gid]=(all[gid]||[]).filter(x=>x.t!==t);if(save("yakit",all))render()})}
});
window.AR=AR;
function shrink(file){return new Promise(res=>{const r=new FileReader();r.onerror=()=>res(null);r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,800/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.max(1,im.width*s);c.height=Math.max(1,im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.7))};im.onerror=()=>res(null);im.src=r.result};r.readAsDataURL(file)})}

/* ================= Yönlendirme ve erişilebilirlik ================= */
function a11y(root){root.querySelectorAll(".row[onclick],.issue,.brand,.tile,.garage,.search[onclick]").forEach(e=>{e.tabIndex=0;e.setAttribute("role","button")})}
document.addEventListener("keydown",e=>{
 if(e.key==="Escape")return closeModal();
 if((e.key==="Enter"||e.key===" ")&&e.target.getAttribute&&e.target.getAttribute("role")==="button"&&!/^(BUTTON|A|INPUT|TEXTAREA)$/.test(e.target.tagName)){e.preventDefault();e.target.click()}});
/* Alt sekmeler her bölümde aynı: aynı ad, aynı sıra */
const ortakMenu=h=>[["#/","tumu","Ana Sayfa"],["#/bul","ara","Ara"],["#/garaj","garaj","Garajım"],["#/araclar","araclar","Yardımcılar"],[h,"kesfet","Keşfet"]];
const MENU={araba:ortakMenu("#/haberler"),ev:ortakMenu("#/haberler/ev"),moto:ortakMenu("#/haberler/moto"),ismak:ortakMenu("#/haberler"),parca:ortakMenu("#/haberler/parca")};
function tabs(b,cur){const n=$("#tabs"),T=MENU[b];n.style.display=T?"":"none";n.innerHTML=T?`<div>${T.map(([h,i,t])=>`<a href="${h}" class="${cur===h?"on":""}" ${cur===h?'aria-current="page"':""}>${ikn("l-m-"+i,20)}${t}</a>`).join("")}</div>`:""}
const dec=s=>{try{return decodeURIComponent(s)}catch(e){return s}};
/* Uygulamanın her yerinde aynı sıra: A–Z, sayılar büyüklüğüne göre ("1/2" < "3/4" < "1"). "Tümü" ve "Diğer" gibi başlıklar ayrıca yerleştirilir. */
const alfaK=s=>String(s).replace(/(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)|\d+(,\d+)?/g,(v,a,b,c,d,e)=>(a?+a+b/c:d?d/e:parseFloat(v.replace(",","."))).toFixed(3).padStart(12,"0"));
function alfa(a,b){return alfaK(a).localeCompare(alfaK(b),"tr")}
let lastRoute=null,depth=0,sonBolum="",hazir=false;
/* Her derinlikteki adres ve kaydırma yeri: geri dönünce liste kaldığı yerde açılır */
const YOLLAR=[],KAY=[];let kayHedef=null;
if("scrollRestoration" in history)history.scrollRestoration="manual";
addEventListener("scroll",()=>{if(kayHedef===null)KAY[depth]=window.scrollY},{passive:true});
function kaydirGeri(){if(kayHedef!==null){window.scrollTo(0,kayHedef);kayHedef=null}}
/* Araç kataloğu gerekmeyen sayfalar beklemeden açılır */
const KATALOGSUZ=new Set(["ev","moto","ismak","izle","hakkinda","yonetici","videolar","kurallar","haberler","kayit","araclar"]);
const bolumu=(r,q)=>!r||r==="bul"?"":r==="ev"||r==="moto"||r==="ismak"||r==="hakkinda"||r==="videolar"||r==="parca"||r==="yonetici"?r:r==="kurallar"?"parca":r==="izle"?(String(q.get("y")||"").startsWith("moto")?"moto":String(q.get("y")||"").startsWith("ismak")?"ismak":"ev"):"araba";
function render(){
 const h=location.hash.slice(1)||"/";const [path,qs]=h.split("?");const p=path.split("/").filter(Boolean).map(dec);const q=new URLSearchParams(qs||"");
 const r=p[0];
 clearInterval(kTimer);clearInterval(nTimer);
 /* Marka sayfalarında video resimlerinin köşesine marka adı yazılır */
 const mid=r==="araba"?p[1]==="marka"&&p[2]:["marka","model","tamir","bakim","bmarka"].includes(r)&&p[1],mrk=mid&&BRANDS.find(b=>b.id===mid);
 if(mrk)document.body.style.setProperty("--marka",JSON.stringify(mrk.ad.toLocaleUpperCase("tr")));else document.body.style.removeProperty("--marka");
 /* Bakım sekmesi artık kendi sayfalarını kullanır (#/bmarka, #/bakim); eski bakım görünümü kapalı */
 bakimMod=false;
 /* Aynı sayfa yeniden çizilirken yazılmış ama kaydedilmemiş alanlar korunur */
 const keep=h===lastRoute?[...app.querySelectorAll("input[id]:not([type=file]):not([type=checkbox]),textarea[id]")].map(e=>[e.id,e.value]):[];
 closeModal();
 if(r==="arac-ekle"&&!p[1])pickBase=depth;
 const bl=r==="haberler"&&NBOL[p[1]]?p[1]:r==="garaj"&&sonBolum==="ev"?"ev":bolumu(r,q);if(MENU[bl])sonBolum=bl;document.body.dataset.bolum=bl;document.body.classList.toggle("bana",r===bl&&!p[1]&&!!MENU[bl]);YOLLAR[depth]=path;
 tabs(r==="arac-ekle"||bl==="parca"&&!gelistirici()?"":bl||(r==="bul"?sonBolum||"araba":""),r==="bul"?"#/bul":r==="garaj"?"#/garaj":r==="haberler"?(bl==="araba"||bl==="ismak"?"#/haberler":`#/haberler/${bl}`):["araclar","acil","hesap","obd","ikaz","belirti","kontrol","kontrol-sec","motorlar","kayit"].includes(r)||p[1]==="kayit"?"#/araclar":p[1]==="ara"?"#/bul":"");
 if(r&&!hazir&&!KATALOGSUZ.has(r)){app.innerHTML=`<header class="top"><h1>E-Sanayi</h1></header><div class="empty">Katalog yükleniyor…</div>`;return}
 ytBosalt();if(!r)Giris();else if(r==="videolar")Videolar();else if(r==="parca")ParcaSayfa(p.slice(1));else if(r==="ev")EvSayfa(p.slice(1));else if(r==="moto")MotoSayfa(p.slice(1));else if(r==="ismak")IsMakSayfa(p.slice(1));else if(r==="izle")Izle(p[1],q.get("y"));else if(r==="kayit")Kayitlar("");else if(r==="araba")p[1]?ArabaTum(p[1],p[2]):Home();else if(r==="marka")Brand(p[1]);else if(r==="model")Model(p[1],p[2]);else if(r==="arac")Vehicle(p[1]);else if(r==="motor")MotorPage(p[1]||"",p[2]);else if(r==="fvideo")FamVideo(p[1]||"",p[2],p[3]);else if(r==="motorlar")MotorList();else if(r==="sorun")Issue(p[1],q.get("v"));else if(r==="video")VideoPage(p[1],p[2],q.get("s"),q.get("v"),q.get("b"));else if(r==="bmarka")BakimBrand(p[1]);else if(r==="bakim")BakimModel(p[1],p[2]);else if(r==="tamir")TamirModel(p[1],p[2],p[3]);else if(r==="haberler")News(p[1]);else if(r==="ekle")Add(q.get("v"));else if(r==="kontrol")p[1]?Check(p[1]):CheckPick();else if(r==="kontrol-sec")CheckPick(p[1],p[2]);else if(r==="ara")Search();else if(r==="garaj")Garage(p[1]);else if(r==="arac-ekle")AddCar(p[1],p[2]);else if(r==="araclar")Tools();else if(r==="obd")ObdPage(q.get("q"));else if(r==="ikaz")Lights();else if(r==="acil")Acil();else if(r==="yonetici")Yonetici();else if(r==="hesap")Hesap();else if(r==="belirti")Symptom();else if(r==="hakkinda")About();else if(r==="kurallar")Kurallar();else if(r==="bul")Bul();else NotFound();
 keep.forEach(([id,v])=>{const e=document.getElementById(id);if(e)e.value=v});
 a11y(app);lastRoute=h;if(hazir)bildirimGonder()}
/* Geri düğmesi için uygulama içi derinlik: doğrudan bağlantıyla gelen kullanıcı uygulamadan atılmaz */
const mark=d=>{try{history.replaceState({d},"")}catch(e){}};
function onHash(){const eski=depth;if(history.state&&typeof history.state.d==="number")depth=history.state.d;else{depth++;mark(depth)}
 if(pending){const t=pending;pending=null;return replaceWith(t)}
 const hedef=depth<eski?KAY[depth]||0:0;kayHedef=hedef;render();window.scrollTo(0,hedef);if(!$("#ybek"))kayHedef=null}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;if(BRANDS.length&&["","#/","#/hakkinda"].includes(location.hash))render()});
addEventListener("appinstalled",()=>{installPrompt=null;toast("Uygulama kuruldu");if(BRANDS.length)render()});
/* Tarayıcıdan, depolama temizlenirken kullanıcı kayıtlarını silmemesini iste */
if(!PREVIEW&&navigator.storage&&navigator.storage.persist&&read("garaj",[]).length)navigator.storage.persist().catch(()=>{});

/* ================= Başlangıç ================= */
const getJ=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});
Promise.all([getJ("data/catalog.json").catch(()=>null),getJ("data/nhtsa-map.json").catch(()=>({}))]).then(([c,m])=>{
 NMAP=m;try{if(!c||!Array.isArray(c.markalar))throw 0;build(c)}catch(e){build(rawToCatalog())}
 /* Geri çağırma kayıtları gösterilmez */
 {const GC=/geri çağır/i,KEEP=new Set(["kuga-tdci15-dpf-egr","ranger-10at","volvo-16-sogutma","b1-b37-egr"]);for(let k=ISSUES.length-1;k>=0;k--){const i=ISSUES[k];if(!KEEP.has(i.id)&&(i.id.endsWith("-gc")||GC.test(i.baslik)||GC.test(i.km||"")))ISSUES.splice(k,1);else if(KEEP.has(i.id)){i.baslik=i.baslik.replace(/\s*\([^)]*geri çağır[^)]*\)/i,"").replace(/\s+geri çağırması$/i," arızası");if(GC.test(i.km||""))i.km="Belirtilmedi"}}}
 addTSB();matchEngines();addEski();
 {const GIZLI=new Set(["lancia","leapmotor","lexus","porsche","smart"]);BRANDS=BRANDS.filter(b=>!GIZLI.has(b.id));Object.keys(VARS).forEach(k=>{if(GIZLI.has(VARS[k].brand.id))delete VARS[k]})}
 hazir=true;migrate();
 /* İlk girişte araç ekleme ekranı; bir kez araç eklendikten sonra bir daha çıkmaz */
 render()});
if("serviceWorker" in navigator&&!ANDROID_APP&&(location.protocol==="https:"||location.hostname==="localhost")){const sw=navigator.serviceWorker;let kurulu=!!sw.controller,dokundu=false;
 for(const o of ["pointerdown","keydown"])addEventListener(o,()=>{dokundu=true},{capture:true,passive:true});
 /* Yeni sürüm inince: henüz bir yere dokunulmadıysa sayfa kendisi yenilenir; kullanım sürüyorsa bölmemek için düğme çıkar */
 sw.addEventListener("controllerchange",()=>{if(!kurulu){kurulu=true;return}
  if(!dokundu)return location.reload();
  if($("#yenile"))return;const b=document.createElement("button");b.id="yenile";b.type="button";b.textContent="Yeni sürüm hazır · Yenilemek için dokunun";b.onclick=()=>location.reload();document.body.appendChild(b)});
 sw.register("sw.js",{updateViaCache:"none"}).then(r=>{
  /* Arkada açık kalan uygulama öne gelince yeniden bakılır */
  addEventListener("visibilitychange",()=>{if(!document.hidden){dokundu=false;r.update().catch(()=>{})}})}).catch(()=>{})}

/* Haberler: js/haberler.js içindeki NEWS listesinden okunur */
const NKAT={ev:"Elektrikli araç",sanayi:"Sanayi",ariza:"Arıza ve geri çağırma",kampanya:"Sıfır araç indirim ve kampanyaları",haber:"Haberler"};
const NBOL={araba:{alt:"Sıfır araç kampanyası, elektrikli araç, sanayi ve parça arızası haberleri.",kat:["kampanya","ev","sanayi","ariza"]},ev:{alt:"Beyaz eşya, klima ve ev aletlerinde indirimler ve haberler.",kat:["kampanya","haber"]},moto:{alt:"Motosiklet kampanyaları ve haberleri.",kat:["kampanya","haber"]},parca:{alt:"Yedek parça haberleri.",kat:["kampanya","haber"]}};
const nAd=n=>n.k==="kampanya"&&n.bol?"İndirim ve Kampanyalar":NKAT[n.k];
const NGUN=31*864e5;
/* Yalnızca son 1 ayın, tarihi belli ve kaynağı olan haberleri; en yeni başta */
const NLIST=typeof NEWS==="object"&&Array.isArray(NEWS)?NEWS.filter(n=>n&&n.r&&n.u&&/^https:\/\//.test(n.u)&&NKAT[n.k]&&n.d&&Date.now()-Date.parse(n.d)<=NGUN&&Date.parse(n.d)<=Date.now()+864e5&&!(n.son&&Date.now()>Date.parse(n.son)+864e5)).map(n=>({...n,t:n.g||n.d.split("-").reverse().join(".")})).sort((x,y)=>Date.parse(y.d)-Date.parse(x.d)):[];
/* Haber resmi kaynak sayfanın kapak resmidir (r); yoksa ya da açılmazsa çizilmiş simge görünür */
const NIMG={haber:'<path d="M4 5h13v14H5a1 1 0 0 1-1-1zM17 9h3v9a1 1 0 0 1-2 0M7 9h7M7 13h7"/>',kampanya:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',ev:'<path d="M5 15l1.5-5h11L19 15v3H5z"/><circle cx="8" cy="18" r="1.5"/><circle cx="16" cy="18" r="1.5"/><path d="M12 4v3M10 5.5h4"/>',sanayi:'<path d="M3 20V10l5 3V10l5 3V8l5-4v16z"/><path d="M3 20h18"/>',ariza:'<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>'};
function nsvg(k,big,r){return `<div class="${big?"nimg":"nth"}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${NIMG[k]||""}</svg>${r&&/^https:\/\//.test(r)?`<img src="${esc(r)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="nSil(this)">`:""}</div>`}
/* Resmi açılmayan haber gösterilmez; boşalan başlık ve nokta da kaldırılır */
function nSil(im){if(!navigator.onLine){im.remove();return}const c=im.closest(".ncard");if(!c)return;const p=c.parentElement;
 if(p.classList.contains("nslide")){p.remove();const d=$("#ndots");d&&d.lastElementChild&&d.lastElementChild.remove()}
 else{c.remove();if(p.classList.contains("vlist")&&!p.children.length){p.previousElementSibling&&p.previousElementSibling.remove();p.remove()}}}
function ncard(n,big){return `<a class="ncard${big?" big":""}" href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">${big?nsvg(n.k,1,n.r):""}<div class="nt"><div class="t">${esc(n.b)}</div><div class="sub">${esc(nAd(n))} · ${esc(n.s)}${n.t?" · "+esc(n.t):""}</div></div>${big?"":nsvg(n.k,0,n.r)}</a>`}
function News(bol){if(bol==="firsat")return Firsatlar();
 const B=NBOL[bol]||NBOL.araba,L=NLIST.filter(n=>(n.bol||"araba")===(NBOL[bol]?bol:"araba")),g=k=>L.filter(n=>n.k===k);
 setTimeout(()=>kesfetVideo(bol),0);
 /* Garajında eşya olan kullanıcı yalnızca kendi eşyalarıyla ilgili videoları ve haberleri görür */
 if(!tumHaber&&(read("garaj",[]).length||esyalar().length)){app.innerHTML=`<header class="top">${bol&&bol!=="araba"?backBtn:""}<h1>Keşfet</h1></header>
  ${firsatKart(bol)}
  <div id="kvid"><div class="empty">Yükleniyor…</div></div>
  <button class="btn ghost" style="margin-top:14px" onclick="AR.tumHaber()">Bütün haberleri göster</button>`;return}
 setTimeout(nAuto,0);
 const one=L;
 app.innerHTML=`<header class="top">${bol&&bol!=="araba"?backBtn:""}<h1>Keşfet</h1></header>
 ${firsatKart(bol)}<div id="kvid"></div>
 <h2>Haberler</h2>
 <p class="sub">${B.alt} Son 1 ay.</p>
 ${one.length?`<div class="nbigs" id="nbigs">${one.map(n=>`<div class="nslide">${ncard(n,1)}</div>`).join("")}</div>${one.length>1?`<div class="ndots" id="ndots">${one.map((_,k)=>`<span class="${k?"":"on"}"></span>`).join("")}</div>`:""}`:""}
 ${B.kat.map(k=>g(k).length?`<h2>${nAd(g(k)[0])}</h2><div class="vlist">${g(k).map(n=>ncard(n,0)).join("")}</div>`:"").join("")}
 ${L.length?"":`<div class="empty">Son 1 ayda doğrulanmış haber yok.</div>`}
 <p class="foot">Haberler bağımsız kaynaklardan derlenmiştir. Kaynak sitelerin içeriği kendi sahiplerine aittir.</p>`}

/* Haberler şeridi: her 3 saniyede bir sonraki haber, sonda başa döner. Dokunulunca bir süre durur. */
let nTimer=null;
function nAuto(){const box=$("#nbigs");if(!box||box.children.length<2)return;const dots=$("#ndots");let k=0,pause=0;
 const go=i=>{const w=box.clientWidth;box.scrollTo({left:i*w,behavior:"smooth"})};
 box.addEventListener("touchstart",()=>{pause=Date.now()+4000},{passive:true});
 box.addEventListener("scroll",()=>{const i=Math.round(box.scrollLeft/box.clientWidth);if(dots)[...dots.children].forEach((d,j)=>d.classList.toggle("on",j===i));k=i},{passive:true});
 nTimer=setInterval(()=>{if(Date.now()<pause)return;k=(k+1)%box.children.length;if(k===0)box.scrollTo({left:0,behavior:"smooth"});else go(k)},3000)}
/* Açılış ekranı ve video bölümleri araç kataloğunu beklemeden açılır */
mark(0);addEventListener("hashchange",onHash);render();
