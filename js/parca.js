/* Yedek Parça ve Malzemeler. Şimdilik yalnız geliştiricinin telefonunda görünür (açılışta logoya 7 kez dokunulur).
   Bu bir güvenlik kilidi değildir: yalnızca bölümü gizler. */
/* Yedek Parça şimdilik herkese açık. Yeniden gizlemek için HERKESE=false yapın (logoya 7 dokunuş açar). */
const HERKESE=true;
const gelistirici=()=>{if(HERKESE)return true;try{return localStorage.getItem("ar_gel")==="1"}catch(e){return false}};
let logoSay=0,logoT=0;
function logoDokun(){if(HERKESE)return;const s=Date.now();logoSay=s-logoT<1500?logoSay+1:1;logoT=s;if(logoSay<7)return;logoSay=0;
 try{localStorage.setItem("ar_gel",gelistirici()?"0":"1")}catch(e){}toast(gelistirici()?"Yedek Parça bölümü açıldı":"Yedek Parça bölümü gizlendi");render()}
/* [anahtar, ad, simge, renk] */
const PGRUP=[
["hirdavat","Teknik Malzeme","tool","turuncu",null],
["beyaz","Beyaz Eşya","fridge","mavi",[["ankastre","Ankastre Fırın","cooker"],["aspirator","Aspiratör ve Davlumbaz","wind"],["bulasik","Bulaşık Makinesi","droplet"],["buzdolabi","Buzdolabı","fridge"],["camasir","Çamaşır Makinesi","wash-machine"],["kurutma","Çamaşır Kurutma Makinesi","wash-dry-1"],["dondurucu","Derin Dondurucu","snowflake"],["firin","Fırın","flame"],["mikrodalga","Mikrodalga Fırın","microwave"],["ocak","Ocak","tools-kitchen-2"]]],
["kucuk","Küçük Ev Aletleri","blender","mor",[["airfryer","Airfryer ve Fritöz","grill"],["supurge","Elektrikli Süpürge (Kablolu)","vacuum-cleaner"],["dikey","Dikey Süpürge","battery-charging"],["robotsupurge","Robot Süpürge","vacuum-cleaner"],["haliyikama","Halı Yıkama Makinesi","bucket-droplet"],["utu","Ütü","ironing-1"],["kahve","Kahve Makinesi","coffee"],["robot","Mutfak Robotu","blender"],["sackurutma","Saç Kurutma Makinesi","wind"],["bakim","Kişisel Bakım Cihazları","cut"]]],
["iklim","Klima ve Isıtma","air-conditioning","cam",[["klima","Klima","air-conditioning"],["kombi","Kombi","flame"],["sofben","Şofben ve Termosifon","temperature"],["isitici","Elektrikli Isıtıcı","sun-high"]]],
["elektronik","Elektronik","cpu","mor",null],
["tv","TV","device-tv","mavi",null],["telefon","Cep Telefonu","device-mobile","cam",null],["bilgisayar","Bilgisayar","device-desktop","mavi",null],
["aletler","El Aletleri Yedek Parçaları","tool","turuncu",null],["tesisat","Tesisat Malzemeleri","pipeline","cam",null]];
const PAD={araba:"Araba",moto:"Motosiklet ve ATV"};PGRUP.forEach(g=>{PAD[g[0]]=g[1];(g[4]||[]).forEach(c=>PAD[c[0]]=c[1])});
const PSIM={};PGRUP.forEach(g=>{PSIM[g[0]]=[g[2],g[3]];(g[4]||[]).forEach(c=>PSIM[c[0]]=[c[2],g[3]])});
const trS=(a,b)=>alfa(a,b);
const pYol=(...a)=>"#/parca/"+a.map(encodeURIComponent).join("/");
const pRozet=ad=>`<span class="badge" aria-hidden="true" style="background:${mrenk(ad)}">${esc(mkisa(ad))}</span>`;
const pSat=(href,sol,ad,alt)=>`<a class="satir" href="${href}">${sol}<span class="s-ad">${esc(ad)}${alt?`<small>${esc(alt)}</small>`:""}</span>${chev}</a>`;
const pSim=(s,r)=>`<span class="ks kucuk r-${r}" aria-hidden="true">${ikn(s,24)}</span>`;
const pBas=(ad,ust)=>`<header class="top">${backBtn}<div>${ust?`<div class="sub">${esc(ust)}</div>`:""}<h1 class="orta">${esc(ad)}</h1></div></header>`;
const pListe=(s,ara)=>`${ara?`<div class="search"><input type="search" placeholder="${ara}" aria-label="${ara}" oninput="AR.pAra(this.value)"></div>`:""}<div class="satirlar">${s}</div>`;
function pAra(q){q=norm(q||"").trim();document.querySelectorAll("#app .satirlar .satir").forEach(e=>{e.hidden=!!q&&!norm(e.textContent).includes(q)});document.querySelectorAll("#app .satirlar details").forEach(d=>{if(q)d.open=true;d.hidden=![...d.querySelectorAll(".satir")].some(e=>!e.hidden)})}
function ParcaSayfa(p){
 if(!gelistirici()){app.innerHTML=pBas("Yakında")+`<div class="empty">Yedek parça bölümü henüz açık değil.</div>`;return}
 const [a,...r]=p;
 if(!a)return pAna();
 if(a==="araba")return pArac(r);
 if(a==="moto")return pMoto(r);
 const g=PGRUP.find(x=>x[0]===a);
 if(g&&g[4])return void(app.innerHTML=pBas(g[1],"Yedek Parça ve Malzemeler")+pListe([...g[4]].sort((x,y)=>trS(x[1],y[1])).map(c=>pSat(pYol(c[0]),pSim(c[2],g[3]),c[1])).join("")));
 if(!PAD[a])return NotFound();
 if(a==="hirdavat"||a==="elektronik"||a==="aletler"||a==="tesisat")return pParca(a,[],r,PAD[a]);
 pUrun(a,r)}
function pAna(){app.innerHTML=pBas("Yedek Parça ve Malzemeler")+'<a class="fbtn big" style="margin-bottom:12px" href="#/kurallar">Video yükle, puan kazan <span class="pill2">Yakında</span></a>'+pListe(
 pSat(pYol("hirdavat"),pSim("tool","turuncu"),"Teknik Malzeme","Bağlantı elemanı, el aleti, elektrik, tesisat, rulman ve daha fazlası")+[["araba","Araba","car","mavi"],["moto","Motosiklet ve ATV","motorbike","turuncu"],...PGRUP.filter(g=>g[0]!=="hirdavat")].sort((x,y)=>trS(x[1],y[1])).map(g=>pSat(pYol(g[0]),pSim(g[2],g[3]),g[1])).join(""))}
/* Cihaz: marka → model → parça */
const DIGER_MARKA={camasir:"camasir",bulasik:"bulasik",buzdolabi:"buzdolabi",kurutma:"kurutma",ankastre:"ankastre",aspirator:"aspirator",dondurucu:"dondurucu",firin:"firin",mikrodalga:"mikrodalga",ocak:"ocak",klima:"klima",kombi:"kombi",sofben:"sofben",isitici:"isitici",supurge:"supurge",dikey:"dikey",robotsupurge:"robotsupurge",haliyikama:"haliyikama",utu:"utu",kahve:"kahve",airfryer:"airfryer",robot:"robot",sackurutma:"",bakim:"",tv:"",telefon:""};
function pMarkalar(c){const l=new Set(Object.keys(PMODEL[c]||{}));(ALTM[DIGER_MARKA[c]]||[]).forEach(m=>l.add(m));
 if(c==="tv")MARKALIST.tv.forEach(m=>l.add(m[1]));if(c==="telefon")MARKALIST.telefon.forEach(m=>l.add(m[1]));
 if(c==="bilgisayar")(ALTM.dizustu||[]).forEach(m=>l.add(m));return [...l].sort(trS)}
function pUrun(c,[marka,model,...r]){const ust=PAD[c];
 if(!marka){const M=PMODEL[c]||{};app.innerHTML=pBas(ust,"Marka seçin")+pListe(pMarkalar(c).map(m=>pSat(pYol(c,m),pRozet(m),m,M[m]&&M[m].length?M[m].length+" model":"")).join(""),"Marka ara");return}
 const L=(PMODEL[c]||{})[marka]||[];
 if(!model){
  const sat=m=>pSat(pYol(c,marka,m),pRozet(marka),m);
  /* Kodlu modeller ilk 4 karakterine göre seri olur */
  const G=new Map();L.forEach(m=>{const t=m.replace(/[^A-Za-z0-9]/g,""),k=/^[A-Z0-9][A-Z0-9 \/.-]*\d/.test(m)&&t.length>=5?t.slice(0,4)+" Serisi":"Diğer Modeller";(G.get(k)||G.set(k,[]).get(k)).push(m)});
  const coklu=L.length>12&&[...G.values()].some(v=>v.length>1);
  let govde=pSat(pYol(c,marka,"tumu"),pSim("tumu","mavi"),"Tümü","Bütün "+marka+" modelleri");
  govde+=coklu?[...G].sort((a,b)=>/^Diğer/.test(a[0])-/^Diğer/.test(b[0])||trS(a[0],b[0])).map(([k,v])=>`<details class="seri"><summary>${esc(k)} <small>(${v.length})</small></summary>${v.sort(trS).map(sat).join("")}</details>`).join(""):[...L].sort(trS).map(sat).join("");
  app.innerHTML=pBas(marka,ust)+pListe(govde,"Model yazın")+(L.length?"":`<p class="sub">Bu markanın model listesi henüz eklenmedi. “Tümü” ile devam edebilirsiniz.</p>`);return}
 const ad=model==="tumu"?"Tümü":model;
 pParca(c,[marka,model],r,[ust,marka,ad].join(", "))}
/* Parça ağacı: her dokunuş bir alt düzeye iner; yaprakta ilan sayfası açılır */
function pParca(c,on,r,yol){let d=PARCA[c]||[];const ad=[];
 for(const x of r){const n=(d||[]).find(e=>(Array.isArray(e)?e[0]:e)===x);if(!n)return NotFound();ad.push(x);d=Array.isArray(n)?n[1]:null}
 const bas=ad.length?ad[ad.length-1]:(on.length?"Parça Seçin":PAD[c]),ust=[yol,...ad.slice(0,-1)].join(", ");
 const ad_=e=>Array.isArray(e)?e[0]:e;if(d&&d.length)d=[...d].sort((a,b)=>/^Diğer/.test(ad_(a))-/^Diğer/.test(ad_(b))||trS(ad_(a),ad_(b)));
 if(d&&d.length){app.innerHTML=pBas(bas,ust===bas?"":ust)+(c==="hirdavat"?hKutu(ad):"")+pListe(d.map(e=>{const n=Array.isArray(e)?e[0]:e,alt=Array.isArray(e)?e[1].length+" çeşit":"";return pSat(pYol(c,...on,...ad,n),pSim((c==="hirdavat"&&HSIM[ad[0]||n])||(PSIM[c]||["car"])[0],(PSIM[c]||["","mavi"])[1]),n,alt)}).join(""),c==="hirdavat"?"":"Parça ara");return}
 if(!ad.length){app.innerHTML=pBas(bas,ust)+`<div class="empty">Bu başlığın parça listesi henüz hazır değil.</div>`;return}
 pIlan(c,on,ad,yol)}
/* Teknik Malzeme araması: bulunulan dalın altındaki her düzeyde arar ("m8 30", "küresel vana 1/2") */
let HDAL=[];
const hKutu=ad=>{HDAL=ad;return '<div class="search"><input type="search" placeholder="Burada ara (örnek: m8 imbus a2)" aria-label="Teknik malzemede ara" oninput="AR.hAra(this.value)"></div><div id="hsonuc" class="satirlar" hidden></div>'};
let HZAMAN=0;
function hAra(q){clearTimeout(HZAMAN);HZAMAN=setTimeout(()=>hBul(q),180)}
/* Kelimelerin hepsi yolun herhangi bir yerinde geçmeli; uyan en üst düzey gösterilir. Sonuçlar A–Z. */
function hBul(q){const k=norm(q||"").split(/\s+/).filter(Boolean),kutu=document.getElementById("hsonuc");if(!kutu)return;const liste=kutu.parentNode.querySelector(".satirlar:not(#hsonuc)");
 liste.hidden=!!k.length;kutu.hidden=!k.length;if(!k.length){kutu.innerHTML="";return}
 let d=PARCA.hirdavat;for(const x of HDAL)d=d.find(e=>Array.isArray(e)&&e[0]===x)[1];
 const s=[],bellek=new Map(),kucult=a=>{let v=bellek.get(a);if(v===undefined)bellek.set(a,v=norm(a));return v};
 /* kalan: yolda henüz geçmemiş kelimeler */
 const gez=(l,yol,kalan)=>{for(const e of l){if(s.length>=500)return;const ad=Array.isArray(e)?e[0]:e,m=kucult(ad),r=kalan.filter(w=>!m.includes(w));
  if(!r.length)s.push([ad,[...yol,ad]]);else if(Array.isArray(e))gez(e[1],[...yol,ad],r)}};gez(d,[],k);
 s.sort((a,b)=>alfa(a[1].join(" "),b[1].join(" ")));
 kutu.innerHTML=s.slice(0,60).map(([ad,y])=>pSat(pYol("hirdavat",...HDAL,...y),pSim("tool","turuncu"),ad,[...HDAL,...y.slice(0,-1)].join(" › "))).join("")+(s.length?s.length>60?`<div class="empty">${s.length>=500?"500’den fazla":s.length} sonuç var, ilk 60 tanesi gösteriliyor. Bir kelime daha yazın.</div>`:"":'<div class="empty">Bulunamadı. Başka bir kelime deneyin.</div>')}
const HSIM={"Bağlantı Elemanları":"bolt","El Aletleri":"hammer","Ölçme ve Kontrol Aletleri":"ruler-2","Elektrikli ve Akülü Aletler":"plug-connected","Kesici Takımlar":"disc","Aşındırıcılar":"disc","Kaynak ve Lehim":"flame","Elektrik Tesisatı":"plug-connected","Pano ve Şalt Malzemeleri":"cpu","Aydınlatma":"bulb","Sıhhi Tesisat":"droplet","Isıtma, Gaz ve İklimlendirme":"air-conditioning","Pompa ve Motor":"engine","Pnömatik ve Hidrolik":"pipeline","Rulman ve Güç Aktarımı":"settings-cog","Sızdırmazlık Elemanları":"droplet-half","Boya ve Boya Malzemeleri":"paint","Yapıştırıcı, Silikon ve Kimyasal":"spray","Yapı Malzemeleri":"home","Kapı, Pencere ve Mobilya":"door","Kaldırma ve Bağlama":"settings-cog","Bahçe ve Sulama":"plant-2","İş Güvenliği":"helmet","Depolama, Merdiven ve Taşıma":"stairs"};
/* İlan sayfası: filtre ve sıralama hazır; satıcılar açılmadığı için ilan yok */
function pIlan(c,on,ad,yol){const v=c==="araba"||c==="moto"?c==="moto"?"#/moto":"#/araba":PGRUP.some(g=>(g[4]||[]).some(x=>x[0]===c))?`#/ev/${c}`:"#/ev";
 app.innerHTML=pBas(ad[ad.length-1],[yol,...ad.slice(0,-1)].join(", "))+`<div class="fsatir"><button class="fbtn2" onclick="AR.pPencere('Filtrele')">Filtrele</button><button class="fbtn2" onclick="AR.pPencere('Sırala')">Sırala</button></div>
 <div class="empty"><b>Henüz ilan yok.</b><br>Mağazalar açıldığında bu modele uyan ürünler burada listelenecek.${c==="hirdavat"?"":`<br><a class="btn ghost" style="margin-top:12px" href="${v}">Tamir videolarına bak</a>`}</div>`}
function pPencere(t){const s=t==="Sırala"?["Önerilen Sıralama","En Düşük Fiyat","En Yüksek Fiyat","En Yeni"]:["Fiyat Aralığı","Durum: Sıfır ya da Çıkma","Orijinal ya da Yan Sanayi","Satıcı Şehri"];
 modal(`<h2>${t}</h2>${s.map(x=>`<div class="row"><div class="t">${x}</div></div>`).join("")}<p class="sub">İlanlar açılınca çalışacak.</p>`)}
/* Araç: marka → model → yıl → motor → parça */
function pArac([mid,oid,yil,mot,...r]){
 if(!mid){app.innerHTML=pBas("Araba","Marka seçin")+pListe(BRANDS.map(b=>pSat(pYol("araba",b.id),badge(b),b.ad)).join(""),"Marka ara");return}
 const b=BRANDS.find(x=>x.id===mid);if(!b)return NotFound();
 if(!oid){app.innerHTML=pBas(b.ad,"Model seçin")+pListe([...b.modeller].sort((x,y)=>trS(x.ad,y.ad)).map(m=>pSat(pYol("araba",b.id,m.id),badge(b),m.ad)).join(""),"Model yazın");return}
 const m=b.modeller.find(x=>x.id===oid);if(!m)return NotFound();
 const V=m.varyant.concat((m.tsb||[]).map(id=>VARS[id])),yilli=V.filter(v=>/\d{4}/.test(v.kasa)),Y=yilli.length?yilli:V;
 if(!yil){const s=[];for(let y=2026;y>=1980;y--){if(Y.some(v=>inYears(v,y)||/\d{4}\+/.test(v.kasa)&&y>=+v.kasa.match(/(\d{4})\+/)[1]))s.push(pSat(pYol("araba",b.id,m.id,y),pSim("car","mavi"),String(y)))}
  app.innerHTML=pBas(b.ad+" "+m.ad,"Model yılı seçin")+pListe(s.join("")||pSat(pYol("araba",b.id,m.id,"tumu"),pSim("car","mavi"),"Bütün Yıllar"));return}
 if(!mot){const M=new Set();V.forEach(v=>{if((yil==="tumu"||inYears(v,+yil)||/\d{4}\+/.test(v.kasa)&&+yil>=+v.kasa.match(/(\d{4})\+/)[1])&&v.motorAd){const k=motorOf(v.motorAd)[0];if(k!=="Diğer")M.add(k)}});
  app.innerHTML=pBas(b.ad+" "+m.ad+(yil==="tumu"?"":" "+yil),"Motor seçin")+pListe([...M].sort(trS).map(x=>pSat(pYol("araba",b.id,m.id,yil,x),pSim("engine","mavi"),x)).join("")+pSat(pYol("araba",b.id,m.id,yil,"Bilmiyorum"),pSim("engine","mavi"),"Bilmiyorum"),"Motor ara");return}
 pParca("araba",[b.id,m.id,yil,mot],r,[b.ad,m.ad,yil==="tumu"?"":yil,mot==="Bilmiyorum"?"":mot].filter(Boolean).join(", "))}
function pMoto([mid,yil,...r]){
 if(!mid){app.innerHTML=pBas("Motosiklet ve ATV","Marka seçin")+pListe(MARKALIST.moto.map(m=>pSat(pYol("moto",m[0]),pRozet(m[1]),m[1])).join(""),"Marka ara");return}
 const m=MARKALIST.moto.find(x=>x[0]===mid);if(!m)return NotFound();
 if(!yil){const s=[];for(let y=2026;y>=1990;y--)s.push(pSat(pYol("moto",mid,y),pSim("motorbike","turuncu"),String(y)));app.innerHTML=pBas(m[1],"Model yılı seçin")+pListe(s.join(""));return}
 pParca("moto",[mid,yil],r,m[1]+", "+yil)}
