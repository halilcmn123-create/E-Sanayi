/* Akıllı arama: kelime sırası önemsiz, Türkçe ekler, eş anlamlı kelimeler ve tek harf hatası tanınır */
const ESLER=[["aku","batarya","battery"],["balata","pads"],["fren","brake"],["yag","oil"],["filtre","filter"],["debriyaj","clutch","kavrama"],["sanziman","vites","gearbox","transmission"],["klima","aircondition"],["buji","sparkplug","spark"],["triger","timing"],["hararet","overheat","overheating"],["antifriz","coolant"],["kayis","belt"],["mars","starter"],["sarj","alternator","charging"],["silecek","wiper"],["far","headlight"],["lastik","tire","tyre"],["amortisor","shock"],["enjektor","injector"],["radyator","radiator"],["ekran","screen","display"],["degisim","degistirme","degisimi","replacement","change"],["tamir","onarim","repair","fix"],["calismiyor","calismama","acilmiyor"],["gurultu","noise"],["sizinti","kacak","akitiyor","leak"],["buzdolabi","fridge"],["camasir","washer","washing"],["bulasik","dishwasher"],["supurge","vacuum"],["motor","engine"]];
const EKLER=/(larinin|lerinin|lari|leri|lar|ler|sinin|nin|nun|dan|den|tirme|tirilir|ilir|mesi|imi|im|si|su|da|de|yi|yu|i|u)$/;
/* Bir harf eksik, fazla, yanlış ya da iki komşu harf yer değiştirmiş */
function tekHata(a,b){const f=a.length-b.length;if(f>1||f<-1)return false;let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 if(f===0)return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
 return f>0?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
/* Hız: her metin bir kez kelime numaralarına çevrilir; her kelime bir aramada yalnız bir kez karşılaştırılır */
const SOZ=new Map(),KEL=[],_kel=new Map();
const dizinle=t=>{let k=_kel.get(t);if(!k){const w=t.split(/[^a-z0-9]+/).filter(Boolean),a=new Int32Array(w.length);
 for(let i=0;i<w.length;i++){let id=SOZ.get(w[i]);if(id===undefined){id=KEL.length;KEL.push(w[i]);SOZ.set(w[i],id)}a[i]=id}k={a,d:w.join("")};_kel.set(t,k)}return k};
let _son=null;
function aramaci(q){const s=norm(q||"").trim();if(_son&&_son.s===s)return _son;
 const T=s.split(/[^a-z0-9]+/).filter(Boolean).map(t=>{const kok=[];let k=t;for(let i=0;i<2;i++){const y=k.replace(EKLER,"");if(y===k||y.length<3)break;k=y;kok.push(k);if(k.endsWith("g"))kok.push(k.slice(0,-1)+"k")}
  const es=[];ESLER.forEach(g=>{if(g.some(x=>x===t||kok.includes(x)))g.forEach(x=>{if(x!==t)es.push(x)})});return{t,kok,es,sayi:/\d/.test(t)}});
 const bellek=new Map();
 const tek=(a,w)=>{const t=a.t;if(w===t)return 10;if(w.startsWith(t))return 8;if(t.length<3)return 0;
  if(a.kok.some(k=>w.startsWith(k)))return 7;if(w.length>=4&&t.startsWith(w))return 5;
  if(a.es.some(e=>w===e||e.length>=4&&w.startsWith(e)))return 5;if(t.length>=4&&w.includes(t))return 4;
  if(!a.sayi&&t.length>=4&&w[0]===t[0]&&(tekHata(t,w)||w.length>t.length&&t.length>=6&&tekHata(t,w.slice(0,t.length))))return 3;return 0};
 const kp=w=>{let p=bellek.get(w);if(!p){p=T.map(a=>tek(a,w));bellek.set(w,p)}return p};
 const no=[],yapisik=s.replace(/[^a-z0-9]+/g,""),en=new Array(T.length),N=T.length;
 /* n = normalleştirilmiş metin; puan: toplam, tutan: kaç kelime tuttu */
 const bak=n=>{const k=dizinle(n),a=k.a;en.fill(0);
  for(let j=0;j<a.length;j++){const id=a[j];let p=no[id];if(p===undefined){p=T.map(x=>tek(x,KEL[id]));no[id]=p=p.some(x=>x)?p:0}
   if(p!==0)for(let i=0;i<N;i++)if(p[i]>en[i])en[i]=p[i]}
  let puan=0,tutan=0;for(let i=0;i<N;i++)if(en[i]){tutan++;puan+=en[i]}
  if(tutan<N&&k.d.includes(yapisik))return{puan:8*N,tutan:N};
  return{puan,tutan}};
 return _son={s,n:T.length,bak,tam:n=>{const r=bak(n);return r.tutan===T.length?r.puan||1:0},kelime:w=>kp(w).some(x=>x>0)}}
/* Metin aramaya uyuyor mu (boş arama her şeye uyar) */
const uyar=(metin,q)=>{const a=aramaci(q);return!a.n||a.bak(norm(metin)).tutan===a.n};
/* Listeyi uyuma göre süzüp sıralar. Tam uyan yoksa en yakınları verir (kismi=true) */
function aramaSuz(liste,metin,q,baslik){const a=aramaci(q);if(!a.n)return{l:liste,kismi:false};const tam=[],yari=[];
 for(const x of liste){const r=a.bak(metin(x));if(!r.tutan)continue;const p=r.puan+(baslik?a.bak(baslik(x)).puan:0);
  if(r.tutan===a.n)tam.push([p,x]);else if(!tam.length&&r.tutan>=Math.ceil(a.n/2))yari.push([r.tutan*100+p,x])}
 const l=tam.length?tam:yari;l.sort((x,y)=>y[0]-x[0]);return{l:l.map(x=>x[1]),kismi:!tam.length&&l.length>0}}
/* Sonuç satırı: kaç video bulunduğu */
const aramaBilgi=(n,kismi)=>`<p class="asonuc" role="status">${kismi?`Tam uyan yok, en yakın <b>${bin(n)}</b> video`:`<b>${bin(n)}</b> video bulundu`}</p>`;
/* Aranan kelimeler başlıklarda sarı işaretlenir */
function isaretle(kok,q){const a=aramaci(q);if(!a.n||!kok)return;kok.querySelectorAll(".vcard .t").forEach(e=>{
 e.innerHTML=e.textContent.split(/([\p{L}\p{N}]+)/u).map((p,i)=>i%2&&a.kelime(norm(p))?`<mark>${esc(p)}</mark>`:esc(p)).join("")})}
/* ---------- Konu ve model seçici: listenin üstünde iki düzgün düğme, dokununca alttan liste açılır ---------- */
let SEC={};
const SEC_IKON={konu:'<path d="M4 6h16M7 12h10M10 18h4"/>',model:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>'};
/* ops: [[değer, ad, sayı]] ; ilk seçenek "hepsi" (boş değer) */
function seciciler(l){SEC={};const d=l.filter(x=>x&&x.ops.length>1);if(!d.length)return "";
 return `<div class="secici">${d.map(x=>{SEC[x.id]=x;const o=x.ops.find(o=>o[0]===x.secili),dolu=o&&o!==x.ops[0];
  return `<button class="secd ${dolu?"on":""}" id="sec-${x.id}" aria-haspopup="dialog" onclick="AR.secAc('${x.id}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SEC_IKON[x.ikon]}</svg><span><small>${esc(x.ad)}</small><b>${esc(dolu?o[1]:"Tümü")}</b></span><i aria-hidden="true">▾</i></button>`}).join("")}</div>`}
function secAc(id){const x=SEC[id];if(!x)return;
 modal(`<h2 style="margin-top:0">${esc(x.ad)} seçin</h2><div class="secl">${x.ops.map((o,i)=>`<button class="secs ${o[0]===x.secili?"on":""}" aria-pressed="${o[0]===x.secili}" onclick="AR.secSec('${id}',${i})"><span>${esc(o[1])}</span><small>${bin(o[2])}</small></button>`).join("")}</div>`)}
function secSec(id,i){const x=SEC[id];if(!x)return;closeModal();x.sec(x.ops[i][0])}
