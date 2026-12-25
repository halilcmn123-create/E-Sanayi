/* Deneme: arama.js yerine geçer (aramaci / uyar / aramaSuz / isaretle aynı adla) */
/* 1) Yazılanı düzelt */
const AR_BIRLESIK=[[/\bbuz dolab/g,"buzdolab"],[/\bmakina/g,"makine"],[/\b([pbcu]) ?([0-3]\d{3})\b/g,"$1$2"],[/\bsu isitici/g,"kettle"]];
const AR_BOS=new Set("nasil neden niye bir benim bizim icin ve ile mi mu lazim yapilir yapilmali olur ne da de cok".split(" "));
/* Tek başına konu sayılmayan kelimeler: "tam uyan yok" listesinde yalnız bunlar tutarsa gösterme */
const AR_GENEL=/^(degis|tamir|ariza|hata|kod|sorun|cozum|yapim|ayar|temizl|bakim|yok|var|takma|sok)/;
const AR_YARDIMCI=/^(yapiyor|yapiyo|yapar|ediyor|oluyor|geliyor)$/;
/* 2) Ekler. Ad ekleri ve fiil ekleri ayrı: "mars" -> "Marsilya", "cam" -> "çamaşır", "akü" -> "akustik" tutmaz */
const AR_AD="(?:lar|ler|miz|muz|niz|nuz|ndan|nden|nda|nde|dan|den|tan|ten|nin|nun|yla|yle|lik|luk|siz|suz|da|de|ta|te|in|un|im|um|si|su|yi|yu|ya|ye|na|ne|ni|nu|li|lu|ci|cu|ki|le|la|a|e|i|u|m|n)";
const AR_FIIL="(?:iyor|uyor|yor|iyo|uyo|yo|makta|mak|mek|mis|mus|ma|me|di|du|ti|tu|dir|dur|tir|tur|ir|ur|ar|er|il|ul|in|un|t|n|l|r|yi|ni|nu|si|su|i|u|a|e|sa|se|um|sun|lar|ler|k|ik|ki|li|lik|klik|cak|cek|acak|ecek)";
const AR_AD_RE=new RegExp("^"+AR_AD+"*$"),AR_FIIL_RE=new RegExp("^"+AR_FIIL+"*$");
const AR_OLUMSUZ=/^(?:t|n|l|il|ul|in|un)?(?:m[iu]yo|[ae]?m[iu]yo|mama|meme|maz|mez|madi|medi|mayan|meyen)/;
const AR_YASAK={far:/^far(e|k)/,su:/^sus/};
/* Sorgu kelimesi -> {kök, olumsuz, fiil} */
function coz(t){let m;
 if(m=/^(degis(?=$|i|t|m)|temizl)/.exec(t))return{kok:m[1],neg:0,fiil:0,serbest:1};
 if(m=/^(.{2,}?)(?:[iu]?m[iu]yo(?:r.*)?|m[iu]yor.*|mama|meme|mamasi|memesi|maz|mez|madi|medi|miyacak|mayacak)$/.exec(t))return{kok:m[1],neg:1,fiil:1};
 if(m=/^(.{2,}?)(?:[iu]yor.*|[iu]yo|yor)$/.exec(t))return{kok:m[1],neg:0,fiil:1};
 if(m=/^(.{3,}?)(?:di|du|ti|tu|mis|mus)$/.exec(t))return{kok:m[1],neg:0,fiil:1};
 if(m=/^(.{4,}?)(?:ma|me|mak|mek)(?:si)?$/.exec(t))return{kok:m[1],neg:0,fiil:1};
 let k=t;for(const re of[/(lari|leri)(n?in|n?un)?$/,/(lar|ler)(im|um)?(in|un)?$/,/(nin|nun)$/,/(ndan|nden|nda|nde|dan|den|tan|ten)$/,/(da|de|ta|te)$/,/(yi|yu|si|su)$/,/(im|um|in|un)$/,/(i|u)$/]){const y=k.replace(re,"");if(y!==k&&y.length>=(re.source.length<9?4:3))k=y}
 if(k.length>4&&/[aeiou]m$/.test(k))k=k.slice(0,-1);
 return{kok:k,neg:0,fiil:0}}
const yumusak=k=>{const s={k:"g",p:"b",t:"d",g:"k",b:"p",d:"t"}[k.slice(-1)];return s&&k.length>2?[k,k.slice(0,-1)+s]:[k]};
/* kök + geçerli ek mi? 0 değil, 9 uyuyor */
function kokUyar(c,w){if(c.kok==="su")return /^su(yu|yun|ya|da|dan|lu|lar|lari|yla)?$/.test(w);
 if(AR_YASAK[c.kok]&&AR_YASAK[c.kok].test(w))return false;
 if(c.serbest)return w.startsWith(c.kok);
 for(const k of yumusak(c.kok)){if(!w.startsWith(k))continue;const r=w.slice(k.length);if(k!==c.kok&&!/^[aeiou]/.test(r))continue;
  if(c.neg){if(AR_OLUMSUZ.test(r))return true;continue}
  if(c.fiil){if(!AR_OLUMSUZ.test(r)&&AR_FIIL_RE.test(r))return true}else if(AR_AD_RE.test(r))return true}
 return false}
/* 3) Eş anlamlılar: [aranan, karşılıkları]. "-" ile bitenler fiil kökü (olumlu/olumsuz korunur) */
const AR_ES=[
 ["evye",["lavabo"]],["musluk",["armatur"]],["klozet",["tuvalet"]],["sofben",["termosifon"]],
 ["tv",["televizyon"]],["televizyon",["tv"]],["laptop",["dizustu","notebook","macbook"]],["bilgisayar",["pc"]],
 ["aku",["batarya"]],["batarya",["aku","pil"]],["triger",["timing","eksantrik kayis"]],["sanziman",["vites"]],["debriyaj",["kavrama"]],["antifriz",["sogutma suyu"]],
 ["tika",["tikanik","tikanma","tikali"]],["tikanik",["tika","tikali"]],["patla",["patlak","patlag"]],["bozuk",["ariza","bozul","calismiyor"]],
 ["damlat",["damla","akit","kacir","sizinti","kacak"]],["akit",["damlat","kacir","sizinti","kacak"]],["kacir",["akit","kacak","sizinti"]],
 ["isit",["isin"]],["isin",["isit"]],["bit",["bosal","bitik"]],["calis",["acil"]],["hararet",["su kaynat"]]];
const esBul=c=>{const o=[];for(const[a,l]of AR_ES)if(a===c.kok||(!c.fiil&&kokUyar(c,a)))o.push(...l);return o};
function tekHata(a,b){const f=a.length-b.length;if(f>1||f<-1)return false;let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 if(f===0)return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
 return f>0?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
const SOZ=new Map(),KEL=[],_kel=new Map();
const dizinle=t=>{let k=_kel.get(t);if(!k){const w=t.split(/[^a-z0-9]+/).filter(Boolean),a=new Int32Array(w.length);
 for(let i=0;i<w.length;i++){let id=SOZ.get(w[i]);if(id===undefined){id=KEL.length;KEL.push(w[i]);SOZ.set(w[i],id)}a[i]=id}k={a,d:w.join("")};_kel.set(t,k)}return k};
/* Güçlü uyum: 10 aynen, 9 ekli hali, 6 eş anlamlı */
function guclu(a,w){if(w===a.t)return 10;if(a.sayi)return /[a-z]/.test(a.t)&&a.t.length>2&&w.startsWith(a.t)?8:0;
 if(kokUyar(a.c,w))return 9;
 if(a.son&&a.ek&&t_kisa(a.t)&&w.startsWith(a.t))return 5;
 for(const e of a.es){if(e.parca.length>1)continue;if(kokUyar(e.c,w))return 6}return 0}
const t_kisa=t=>t.length<3&&t!=="su";
/* Zayıf uyum: yalnız kelime hiçbir yerde güçlü uymuyorsa (yazım hatası, yarım yazılmış son kelime) */
function zayif(a,w){const t=a.t;if(a.c.neg&&a.c.kok.length>3&&w.startsWith(a.c.kok)&&/^m[ae](si|sinde)?$/.test(w.slice(a.c.kok.length)))return 4;if(a.sayi||t.length<3)return 0;if(a.son&&w.startsWith(t))return 5;
 if(t.length<4||w[0]!==t[0])return 0;if(a.c.neg!==+/m[iu]yo|maz$|mez$/.test(w)&&a.c.fiil)return 0;
 return tekHata(t,w)||t.length>=6&&w.length>t.length&&tekHata(t,w.slice(0,t.length))?3:0}
const _sonlar=new Map(); /* parça araması kelime kelime çağırır: son aramalar saklanır */
function aramaci(q){let s=norm(q||"").trim();for(const[r,y]of AR_BIRLESIK)s=s.replace(r,y);const onceki=_sonlar.get(s);if(onceki)return onceki;
 let ham=s.split(/[^a-z0-9]+/).filter(Boolean);const dolu=ham.filter(t=>!AR_BOS.has(t));if(dolu.length)ham=dolu;
 const oz=ham.filter(t=>!AR_YARDIMCI.test(t));if(oz.length)ham=oz;
 const T=ham.map((t,i)=>{const sayi=/\d/.test(t),c=sayi?{kok:t,neg:0,fiil:0}:coz(t);
  const es=sayi?[]:esBul(c).map(e=>({parca:e.split(" "),c:e.includes("yor")?coz(e):{kok:e,neg:c.neg,fiil:c.fiil}}));
  return{t,c,es,sayi,son:i===ham.length-1,ek:ham.length>1,genel:AR_GENEL.test(t)||c.neg===1,g:false,bakilan:0}});
 const N=T.length,no=new Map(),yapisik=ham.join("");
 /* sözlükte güçlü karşılığı olan kelimede hata toleransı kapalı */
 const hazirla=()=>{for(const a of T){if(a.g)continue;for(let i=a.bakilan;i<KEL.length;i++)if(guclu(a,KEL[i])){a.g=true;no.clear();break}a.bakilan=KEL.length}};
 const puanla=id=>{let p=no.get(id);if(p===undefined){const w=KEL[id];p=T.map(a=>guclu(a,w)||(a.g?0:zayif(a,w)));no.set(id,p=p.some(x=>x)?p:0)}return p};
 const ikili=T.some(a=>a.es.some(e=>e.parca.length>1)),en=new Array(N),bos={puan:0,tutan:0,en:[],kodlar:false};
 const bak=n=>{const k=dizinle(n),a=k.a;en.fill(0);
  for(let j=0;j<a.length;j++){const p=puanla(a[j]);if(p!==0)for(let i=0;i<N;i++)if(p[i]>en[i])en[i]=p[i]}
  /* iki kelimelik eş anlamlı ("su kaynat") */
  if(ikili)for(let i=0;i<N;i++)if(!en[i])for(const e of T[i].es)if(e.parca.length>1&&(" "+n).includes(" "+e.parca.join(" ")))en[i]=6;
  let puan=0,tutan=0,kodlar=true;for(let i=0;i<N;i++){if(en[i]){tutan++;puan+=en[i]}else if(T[i].sayi)kodlar=false}
  /* yan yana ve aynı sırada geçen kelimeler öne; "ses yok" ararken "ses var" hiç gösterilmez */
  if(tutan>1)for(let i=1;i<N;i++){if(!en[i-1]||!en[i])continue;const uzak=T[i].t==="yok"?1:2;let yakin=false,yok=false,vr=false;
   for(let j=0;j<a.length;j++){if(!(puanla(a[j])||0)[i-1])continue;for(let u=1;u<=uzak;u++)if(j+u<a.length&&(puanla(a[j+u])||0)[i])yakin=true;
    if(j+1<a.length){const s=KEL[a[j+1]];if(s==="yok")yok=true;else if(s==="var")vr=true}}
   if(T[i].t==="yok"&&vr&&!yok)return bos;if(yakin)puan+=6}
  if((N>1||/\d/.test(yapisik))&&tutan<N&&yapisik.length>3&&k.d.includes(yapisik))return{puan:8*N,tutan:N,en,kodlar:true};
  return{puan,tutan,en,kodlar}};
 if(_sonlar.size>200)_sonlar.clear();
 const son={s,n:N,T,bak,hazirla,tam:n=>{dizinle(n);hazirla();const r=bak(n);return r.tutan===N?r.puan||1:0},kelime:w=>{dizinle(w);hazirla();return puanla(SOZ.get(w))!==0}};_sonlar.set(s,son);return son}
const uyar=(metin,q)=>{const a=aramaci(q);if(!a.n)return true;const n=norm(metin);dizinle(n);a.hazirla();return a.bak(n).tutan===a.n};
function aramaSuz(liste,metin,q,baslik){const a=aramaci(q);if(!a.n)return{l:liste,kismi:false,en:0};const tam=[],yari=[];
 for(const x of liste)dizinle(metin(x));a.hazirla();
 const konu=a.T.map((t,i)=>t.genel||t.sayi?-1:i).filter(i=>i>=0).slice(0,2);
 for(const x of liste){const r=a.bak(metin(x));if(!r.tutan)continue;const p=r.puan+(baslik?a.bak(baslik(x)).puan:0);
  if(r.tutan===a.n)tam.push([p,x]);else if(!tam.length&&r.kodlar&&konu.length&&konu.every(i=>r.en[i])&&r.tutan>=Math.max(1,a.n-1))yari.push([r.tutan*100+p,x])}
 if(!tam.length&&!yari.length&&a.T.some(t=>t.sayi&&/[a-z]/.test(t.t)))for(const x of liste){const r=a.bak(metin(x));if(a.T.every((t,i)=>!t.sayi||r.en[i]))yari.push([r.puan,x])}
 if(!tam.length&&!yari.length&&konu.length&&!a.T.some(t=>t.sayi))for(const x of liste){const r=a.bak(metin(x));if(r.en[konu[0]])yari.push([r.puan,x])}
 const l=tam.length?tam:yari;l.sort((x,y)=>y[0]-x[0]);return{l:l.map(x=>x[1]),kismi:!tam.length&&l.length>0,en:tam.length?l[0][0]:0}}
const aramaBilgi=(n,kismi)=>`<p class="asonuc" role="status">${kismi?`Tam uyan yok, en yakın <b>${bin(n)}</b> video`:`<b>${bin(n)}</b> video bulundu`}</p>`;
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
