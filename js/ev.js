/* Açılış ekranı ve video bölümleri: "Evdeki Usta" ile "Motosiklet ve ATV".
   Kategori ağacı, sayılar ve simgeler js/agac.js içindedir. Videolar js/ev-veri.js ve js/moto-veri.js
   dosyalarındadır; bölümün bir listesi ilk kez açılınca yüklenir. app.js'deki yardımcılar yalnızca çağrıldığı anda kullanılır. */
const BOLUM={
 ev:{ad:"Evdeki Usta",sim:"ev",alt:"Beyaz eşya, kombi, tesisat, bahçe, telefon, TV, el aletleri",vit:["camasir","kombi","lamba","bahce","koltuk","alet"],ara:"Kombi, musluk, priz, perde…",liste:"Kategoriler"},
 araba:{ad:"Araba",sim:"araba",alt:"Arızalar, arıza kodları, bakım, ikinci el kontrol, garaj",vit:["b-araba","t-motor","t-aku","m-garaj","t-direksiyon","t-teker"]},
 moto:{ad:"Motosiklet ve ATV",sim:"motor",alt:"Markaya göre tamir ve bakım videoları",vit:["b-moto","t-atv","t-kask","t-scooter","t-anahtar","t-teker"],ara:"Honda debriyaj, zincir, karbüratör…",liste:"Markalar"},
 ismak:{ad:"İş Makineleri",sim:"motor",alt:"Traktör, ekskavatör, beko loder, forklift, vinç, dozer ve hidrolik tamiri",vit:["is-traktor","is-ekskavator","is-bekoloder","is-forklift","is-vinc"]},
 hakkinda:{ad:"Hakkında",sim:"bilgi",vit:["b-hakkinda"],alt:"Bu uygulama nedir, gizlilik, yedek alma"},
 parca:{ad:"Yedek Parça ve Malzemeler",sim:"anahtar",alt:"Marka ve modeli seçin, parçayı bulun",vit:["b-araba","t-motor","camasir","elektronik","t-anahtar","t-teker"]},
 videolar:{ad:"Videolar",sim:"ev",alt:"Ev, araba ve motosiklet için tamir ve kurulum videoları",vit:["wash-machine","flame","car","motorbike","plant-2","tools"]},
 yonetici:{ad:"Yönetim",sim:"kalkan",vit:["b-yonetim"],alt:"Mağaza girişi ve bize yazın"}};
/* Her yerde aynı dört düğme: Hepsi, Arıza ve Tamir, Bakım, Diğer (kurulum, yapım, tanıtım, kutu açılışı da Diğer'dedir) */
const YTIPAD=["","Arıza ve tamir","Bakım","Diğer"],yTip=x=>x.tip||(x.tip=x.tur===1?turSinif(x.ad,0)||3:3);
/* Menü yazılarında her kelime büyük harfle başlar ("ve" hariç). Rakamlı ya da içinde büyük harf olan adlara (i20, iPhone, dCi) dokunulmaz. */
const BASLIK="h1,h2,h3,.ka,.brand>span,.chip,.cipt,.tabs a,.tabs button,.dk>b,.ust-sim";
const basYap=t=>t.replace(/(^|[\s(\/\-–])([a-zçğıöşü][a-zçğıöşü’']*)(?=$|[\s),.:\/?!\-–])/g,(m,o,k)=>k==="ve"||k==="km"||o==="-"&&k.length<3?m:o+k[0].toLocaleUpperCase("tr")+k.slice(1));
function basliklar(){if(location.hash.startsWith("#/parca/hirdavat"))return;document.querySelectorAll(BASLIK).forEach(e=>e.childNodes.forEach(c=>{if(c.nodeType===3){const y=basYap(c.data);if(y!==c.data)c.data=y}}))}
if(typeof MutationObserver!=="undefined")new MutationObserver(basliklar).observe(document.body,{childList:true,subtree:true});
/* Renkli konu logoları (kendi çizimimiz, 48x48). Ad "r-" ile başlar. */
const RENKLI={"tumu":"<rect x=\"5\" y=\"5\" width=\"17\" height=\"17\" rx=\"4\" fill=\"#e53935\"/><rect x=\"26\" y=\"5\" width=\"17\" height=\"17\" rx=\"4\" fill=\"#1e88e5\"/><rect x=\"5\" y=\"26\" width=\"17\" height=\"17\" rx=\"4\" fill=\"#ffc107\"/><rect x=\"26\" y=\"26\" width=\"17\" height=\"17\" rx=\"4\" fill=\"#43a047\"/>","aku":"<rect x=\"9\" y=\"8\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#e53935\"/><rect x=\"31\" y=\"8\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#263238\"/><rect x=\"4\" y=\"13\" width=\"40\" height=\"29\" rx=\"4\" fill=\"#43a047\"/><rect x=\"4\" y=\"13\" width=\"40\" height=\"6\" rx=\"3\" fill=\"#2e7d32\"/><path d=\"M9 29h10M14 24v10M29 29h10\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","bakim":"<rect x=\"7\" y=\"7\" width=\"28\" height=\"37\" rx=\"4\" fill=\"#fb8c00\"/><rect x=\"11\" y=\"12\" width=\"20\" height=\"28\" rx=\"2\" fill=\"#fff\"/><rect x=\"14\" y=\"3\" width=\"14\" height=\"8\" rx=\"3\" fill=\"#263238\"/><path d=\"M15 20l2.5 2.5 4.5-4.5M15 30l2.5 2.5 4.5-4.5\" fill=\"none\" stroke=\"#43a047\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M30 42l9-9c4 1 7-2 6-6l-3.5 3.5-4-1-1-4L40 22c-4-1-7 2-6 6l-9 9a3.6 3.6 0 0 0 5 5z\" fill=\"#90a4ae\" stroke=\"#263238\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","atesleme":"<rect x=\"20\" y=\"2\" width=\"8\" height=\"6\" rx=\"2\" fill=\"#90a4ae\"/><rect x=\"18\" y=\"7\" width=\"12\" height=\"14\" rx=\"3\" fill=\"#fff\" stroke=\"#263238\" stroke-width=\"2\"/><path d=\"M18 11h12M18 16h12\" fill=\"none\" stroke=\"#cfd8dc\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M14 21h20l2 8H12z\" fill=\"#90a4ae\" stroke=\"#263238\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"17\" y=\"29\" width=\"14\" height=\"9\" rx=\"1\" fill=\"#607d8b\"/><path d=\"M17 32h14M17 35h14\" fill=\"none\" stroke=\"#263238\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M24 38v4M31 38v7h-6\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M9 34l5 4-4 1 5 6M39 34l-5 4 4 1-5 6\" fill=\"none\" stroke=\"#ffc107\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","cam":"<path d=\"M9 9q15-5 30 0l6 27q-21-6-42 0z\" fill=\"#b3e5fc\" stroke=\"#263238\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M9 30a17 17 0 0 1 22-13\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 39L31 19\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M25 14l13 11\" fill=\"none\" stroke=\"#263238\" stroke-width=\"4.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"21\" cy=\"39\" r=\"3.2\" fill=\"#263238\"/><path d=\"M35 30q3 4 0 5.5q-3-1.5 0-5.5M14 14q3 4 0 5.5q-3-1.5 0-5.5\" fill=\"#1e88e5\"/>","vites":"<path d=\"M19 28h10l7 16H12z\" fill=\"#263238\"/><rect x=\"22\" y=\"19\" width=\"4\" height=\"12\" rx=\"1\" fill=\"#90a4ae\"/><circle cx=\"24\" cy=\"13\" r=\"11\" fill=\"#37474f\"/><path d=\"M19 9v8M24 9v8M29 9v4M19 13h10\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"9\" y=\"42\" width=\"30\" height=\"4\" rx=\"2\" fill=\"#fb8c00\"/>","teker":"<circle cx=\"24\" cy=\"24\" r=\"18\" fill=\"none\" stroke=\"#263238\" stroke-width=\"6\"/><circle cx=\"24\" cy=\"24\" r=\"18\" fill=\"none\" stroke=\"#1e88e5\" stroke-width=\"1.6\"/><path d=\"M7 22q17-5 34 0M24 28v14\" fill=\"none\" stroke=\"#263238\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"24\" cy=\"24\" r=\"6\" fill=\"#e53935\"/>","egzoz":"<path d=\"M2 32h18\" fill=\"none\" stroke=\"#90a4ae\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"15\" y=\"25\" width=\"17\" height=\"14\" rx=\"7\" fill=\"#607d8b\" stroke=\"#263238\" stroke-width=\"2\"/><rect x=\"30\" y=\"28\" width=\"9\" height=\"8\" rx=\"2\" fill=\"#cfd8dc\" stroke=\"#263238\" stroke-width=\"2\"/><circle cx=\"39\" cy=\"23\" r=\"5\" fill=\"#b0bec5\"/><circle cx=\"36\" cy=\"14\" r=\"6.5\" fill=\"#90a4ae\"/><circle cx=\"43\" cy=\"10\" r=\"4.5\" fill=\"#b0bec5\"/><circle cx=\"27\" cy=\"9\" r=\"5\" fill=\"#cfd8dc\"/>","elektrik":"<path d=\"M20 11C8 11 4 18 4 24s4 13 16 13z\" fill=\"#ffc107\" stroke=\"#263238\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"20\" y=\"11\" width=\"5\" height=\"26\" rx=\"1.5\" fill=\"#90a4ae\" stroke=\"#263238\" stroke-width=\"2\"/><path d=\"M30 15l12-4M31 24h14M30 33l12 4\" fill=\"none\" stroke=\"#fb8c00\" stroke-width=\"3.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","fren":"<circle cx=\"23\" cy=\"25\" r=\"19\" fill=\"#cfd8dc\" stroke=\"#263238\" stroke-width=\"2.4\"/><circle cx=\"23\" cy=\"25\" r=\"8\" fill=\"#90a4ae\" stroke=\"#263238\" stroke-width=\"2\"/><circle cx=\"27.6\" cy=\"25.0\" r=\"1.2\" fill=\"#263238\"/><circle cx=\"24.421478174124758\" cy=\"29.374859974957705\" r=\"1.2\" fill=\"#263238\"/><circle cx=\"19.27852182587524\" cy=\"27.703812160545375\" r=\"1.2\" fill=\"#263238\"/><circle cx=\"19.27852182587524\" cy=\"22.296187839454625\" r=\"1.2\" fill=\"#263238\"/><circle cx=\"24.421478174124758\" cy=\"20.625140025042292\" r=\"1.2\" fill=\"#263238\"/><circle cx=\"32.5\" cy=\"34.5\" r=\"1.7\" fill=\"#607d8b\"/><circle cx=\"23.0\" cy=\"38.5\" r=\"1.7\" fill=\"#607d8b\"/><circle cx=\"13.5\" cy=\"34.5\" r=\"1.7\" fill=\"#607d8b\"/><circle cx=\"9.5\" cy=\"25.0\" r=\"1.7\" fill=\"#607d8b\"/><circle cx=\"13.5\" cy=\"15.5\" r=\"1.7\" fill=\"#607d8b\"/><path d=\"M26 4c11 1 19 10 19 21l-9 0c0-7-5-12-11-13z\" fill=\"#e53935\" stroke=\"#263238\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","hararet":"<rect x=\"18\" y=\"4\" width=\"11\" height=\"29\" rx=\"5.5\" fill=\"#fff\" stroke=\"#263238\" stroke-width=\"2.4\"/><circle cx=\"23.5\" cy=\"34\" r=\"9\" fill=\"#e53935\" stroke=\"#263238\" stroke-width=\"2.4\"/><rect x=\"21\" y=\"13\" width=\"5\" height=\"20\" rx=\"2\" fill=\"#e53935\"/><path d=\"M32 10h7M32 17h5M32 24h7\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3 41q5-4 10 0t10 0 10 0 12 0\" fill=\"none\" stroke=\"#1e88e5\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","alim":"<path d=\"M4 34v-8l5-10q1-3 4-3h15q3 0 4 3l5 10v8z\" fill=\"#1e88e5\" stroke=\"#263238\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M11 25l4-8h11l4 8z\" fill=\"#b3e5fc\"/><circle cx=\"11\" cy=\"35\" r=\"4.5\" fill=\"#263238\"/><circle cx=\"27\" cy=\"35\" r=\"4.5\" fill=\"#263238\"/><circle cx=\"32\" cy=\"27\" r=\"10\" fill=\"rgba(255,255,255,.55)\" stroke=\"#fb8c00\" stroke-width=\"4\"/><path d=\"M39 35l6 8\" fill=\"none\" stroke=\"#263238\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","kaporta":"<path d=\"M3 39v-7l7-2 6-8h13l8 8 8 2v7z\" fill=\"#fb8c00\" stroke=\"#263238\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M17 25h5v6h-10zM25 25h3l6 6h-9z\" fill=\"#b3e5fc\"/><circle cx=\"13\" cy=\"39\" r=\"5\" fill=\"#263238\"/><circle cx=\"13\" cy=\"39\" r=\"2\" fill=\"#cfd8dc\"/><circle cx=\"36\" cy=\"39\" r=\"5\" fill=\"#263238\"/><circle cx=\"36\" cy=\"39\" r=\"2\" fill=\"#cfd8dc\"/><rect x=\"28\" y=\"5\" width=\"14\" height=\"9\" rx=\"3\" fill=\"#90a4ae\" stroke=\"#263238\" stroke-width=\"2\"/><path d=\"M36 14l3 8h-6l-2-8z\" fill=\"#263238\"/><circle cx=\"22\" cy=\"6\" r=\"1.8\" fill=\"#fb8c00\"/><circle cx=\"17\" cy=\"9\" r=\"1.8\" fill=\"#fb8c00\"/><circle cx=\"22\" cy=\"12\" r=\"1.8\" fill=\"#fb8c00\"/><circle cx=\"12\" cy=\"6\" r=\"1.5\" fill=\"#fb8c00\"/><circle cx=\"12\" cy=\"13\" r=\"1.5\" fill=\"#fb8c00\"/>","klima":"<path d=\"M17 6v36M1.5 15l31 18M1.5 33l31-18M12 8l5 5 5-5M12 40l5-5 5 5\" fill=\"none\" stroke=\"#1e88e5\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"35\" cy=\"13\" r=\"8\" fill=\"#ffc107\"/><path d=\"M35 2v2M44 13h2M42 6l2-2M42 20l2 2\" fill=\"none\" stroke=\"#fb8c00\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M34 29q6 4 0 8t0 8M42 29q6 4 0 8t0 8\" fill=\"none\" stroke=\"#e53935\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","ses":"<path d=\"M5 21h4v-5h6v-3h-2v-4h12v4h-3v3h7l5 6h3v14h-4l-4 5H14l-5-6v-4H5z\" fill=\"#7e57c2\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M2 20v14\" fill=\"none\" stroke=\"#263238\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M40 18q4 4 0 9M44 13q8 9 0 19\" fill=\"none\" stroke=\"#e53935\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","yag":"<path d=\"M6 17l8-5h16v-5h7v5h-3v31H6z\" fill=\"#ffc107\" stroke=\"#263238\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M11 17h11\" fill=\"none\" stroke=\"#263238\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"10\" y=\"25\" width=\"20\" height=\"11\" rx=\"2\" fill=\"#263238\"/><path d=\"M41 24q7 10 0 14q-7-4 0-14z\" fill=\"#ef6c00\" stroke=\"#263238\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","rolanti":"<circle cx=\"24\" cy=\"26\" r=\"20\" fill=\"#263238\"/><circle cx=\"24\" cy=\"26\" r=\"16\" fill=\"#fff\"/><path d=\"M12 32a13 13 0 0 1 4-16\" fill=\"none\" stroke=\"#43a047\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M16 16a13 13 0 0 1 16 0\" fill=\"none\" stroke=\"#ffc107\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M32 16a13 13 0 0 1 4 16\" fill=\"none\" stroke=\"#e53935\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M24 28l-9-6\" fill=\"none\" stroke=\"#263238\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"24\" cy=\"28\" r=\"3.6\" fill=\"#e53935\"/>","triger":"<path d=\"M14 3a11 11 0 0 1 11 9l15 16a9 9 0 0 1-9 17a9 9 0 0 1-8-7L5 21A11 11 0 0 1 14 3z\" fill=\"none\" stroke=\"#263238\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M21.5 13.4 L23.5 14.7 L23.3 16.1 L21.0 16.7 L20.5 17.7 L21.3 19.8 L20.3 20.8 L18.2 20.0 L17.2 20.5 L16.6 22.8 L15.2 23.0 L13.9 21.0 L12.9 20.8 L11.1 22.3 L9.8 21.7 L9.9 19.3 L9.2 18.6 L6.8 18.7 L6.2 17.4 L7.7 15.6 L7.5 14.6 L5.5 13.3 L5.7 11.9 L8.0 11.3 L8.5 10.3 L7.7 8.2 L8.7 7.2 L10.8 8.0 L11.8 7.5 L12.4 5.2 L13.8 5.0 L15.1 7.0 L16.1 7.2 L17.9 5.7 L19.2 6.3 L19.1 8.7 L19.8 9.4 L22.2 9.3 L22.8 10.6 L21.3 12.4Z\" fill=\"#90a4ae\"/><path d=\"M37.7 34.5 L39.5 35.7 L39.2 37.1 L37.2 37.6 L36.6 38.6 L37.2 40.7 L36.1 41.6 L34.1 40.7 L33.1 41.0 L32.2 43.0 L30.8 43.0 L29.9 41.0 L28.9 40.7 L26.9 41.6 L25.8 40.7 L26.4 38.6 L25.8 37.6 L23.8 37.1 L23.5 35.7 L25.3 34.5 L25.5 33.4 L24.2 31.6 L24.9 30.4 L27.1 30.6 L27.9 29.9 L28.1 27.7 L29.4 27.3 L31.0 28.8 L32.0 28.8 L33.6 27.3 L34.9 27.7 L35.1 29.9 L35.9 30.6 L38.1 30.4 L38.8 31.6 L37.5 33.4Z\" fill=\"#fb8c00\"/><circle cx=\"14.5\" cy=\"14\" r=\"2.8\" fill=\"#263238\"/><circle cx=\"31.5\" cy=\"35\" r=\"2.6\" fill=\"#263238\"/>","turbo":"<path d=\"M45 5v13H31q10 5 10 15a17 17 0 1 1-17-17q4-11 16-11z\" fill=\"#7e57c2\" stroke=\"#263238\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"39\" y=\"3\" width=\"7\" height=\"17\" rx=\"2\" fill=\"#cfd8dc\" stroke=\"#263238\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"33\" r=\"10.5\" fill=\"#cfd8dc\" stroke=\"#263238\" stroke-width=\"2\"/><path d=\"M24 33q6-2 4-9\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"rotate(0 24 33)\"/><path d=\"M24 33q6-2 4-9\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"rotate(60 24 33)\"/><path d=\"M24 33q6-2 4-9\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"rotate(120 24 33)\"/><path d=\"M24 33q6-2 4-9\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"rotate(180 24 33)\"/><path d=\"M24 33q6-2 4-9\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"rotate(240 24 33)\"/><path d=\"M24 33q6-2 4-9\" fill=\"none\" stroke=\"#263238\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"rotate(300 24 33)\"/><circle cx=\"24\" cy=\"33\" r=\"3\" fill=\"#e53935\"/>"};
const ikn=(n,s=24)=>n.startsWith("l-")&&LOGO[n.slice(2)]?`<svg class="lg" viewBox="0 0 32 32" width="${s+6}" height="${s+6}" aria-hidden="true">${LOGO[n.slice(2)]}</svg>`:n.startsWith("r-")&&RENKLI[n.slice(2)]?`<svg viewBox="0 0 48 48" width="${s+8}" height="${s+8}" aria-hidden="true">${RENKLI[n.slice(2)]}</svg>`:`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IKON[SIMGE[n]||n]||""}</svg>`;
const bin=n=>(+n||0).toLocaleString("tr-TR");
/* ---------- kategori ağacı ---------- */
const DUGUM=Object.create(null);
(function gez(l,ust){l.forEach(([id,ad,s,r,n,c,g])=>{DUGUM[id]={id,ad,s,r,n,c:c||null,g:g||null,ust};if(Array.isArray(c))gez(c,id)})})(AGAC,null);
const markaYap=(k,l)=>l.map(m=>`${k}/${m[0]}`).concat(`${k}/diger`);
/* Bir kategorinin altındaki bütün listeler */
function yapraklari(d){if(d.c==="m")return markaYap(d.id,MARKALIST[d.id]);if(!d.c)return[d.id];return d.c.flatMap(c=>yapraklari(DUGUM[c[0]])).concat(d.g?[d.g[0]]:[])}
const ustAdi=d=>d.ust?DUGUM[d.ust].ad:BOLUM.ev.ad;
/* Alt bölümü olan iki kategoride hiçbir alt bölüme girmeyen genel videolar: liste -> [üst kategori, ad, simge] */
const GENELLISTE={elektrik:["elektriktes","Priz, Anahtar, Sigorta","plug-connected"],insaatgenel:["insaat","Kaba İnşaat ve Proje","shovel"]};
/* Liste adresinden ("kombi", "tv/samsung", "moto/honda") okunur ad */
function listeAd(l){const [a,m]=l.split("/");if(a==="ismak")return (ISMAK.find(x=>x[0]===m)||[0,"İş Makineleri"])[1];if(!m)return DUGUM[a]?DUGUM[a].ad:GENELLISTE[a]?DUGUM[GENELLISTE[a][0]].ad:a;
 const k=m==="atv"?"ATV’ler":m==="diger"?"Diğer":(MARKALIST[a].find(x=>x[0]===m)||[])[1]||m;return a==="moto"?(m==="diger"?"Motosiklet":k):`${DUGUM[a].ad}: ${k}`}
function listeHref(l){const [a,m]=l.split("/");return a==="ismak"?`#/ismak/${m}`:a==="moto"?`#/moto/${m}`:GENELLISTE[a]?`#/ev/${GENELLISTE[a][0]}/genel`:`#/ev/${l}`}
/* ---------- video verisi: bölüme ilk girişte yüklenir ---------- */
/* PeerTube ve Odysee videolarının kapak resmi, özgün adı (ve Odysee sayfa adı): js/ev-veri.js ile gelir */
let MTEK={};
/* Odysee sayfa adı "~37" ise özgün adın sadeleştirilmiş hâlinin ilk 37 harfidir */
function mtekEkle(V){for(const i in V){const m=V[i];if(m[2]&&m[2][0]==="~"){const s=m[1].toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");m[2]=m[2].length>1?s.slice(0,+m[2].slice(1)):s}}MTEK={...MTEK,...V}}
/* Kapak adreslerinin başı (dosya adı veride tutulur). Odysee: l = YouTube'dan aktarılmış kapak, c = Odysee kapağı */
const PKAP={m:"https://media.makertube.net/thumbnails/",z:"https://diode.zone/lazy-static/thumbnails/",t:"https://tube.tchncs.de/lazy-static/thumbnails/",l:"https://tilvids.com/lazy-static/thumbnails/",s:"https://spectra.video/lazy-static/thumbnails/",o:"https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/"};
const kapakAd=(p,t)=>p!=="o"?t:t[0]==="l"?"https://thumbnails.lbry.com/"+t.slice(1):t[0]==="c"?"https://thumbs.odycdn.com/"+t.slice(1)+".webp":t.slice(1);
const YVERI={},_yuk={};
function yCoz(b,V){const v=V.v.split("\n").map(s=>{const [k,sn,dt,ad]=s.split("\t");return{k,p:k[0],id:k.slice(1),sn:+sn,yab:dt[0]==="1",tur:+dt[1],ad}}),kim=new Map();
 const say=new Map();v.forEach(x=>{if(!x.yab)say.set(x.ad,(say.get(x.ad)||0)+1)});v.forEach(x=>{x.cf=!x.yab&&(x.p==="y"||x.p==="d")&&say.get(x.ad)>1});
 v.forEach((x,i)=>{x.b=b;x.l=[];x.dis=VPL[x.p]&&VPL[x.p].dis?1:0;if(VPL[x.p]&&VPL[x.p].re.test(x.id)&&!(x.sn>VMAX))kim.set(x.k,i);else x.yok=1});
 Object.entries(V.l).forEach(([l,a])=>a.forEach(i=>v[i].l.push(l)));
 if(V.m)mtekEkle(V.m);
 return YVERI[b]={v,l:V.l,kim}}
function yVeri(b){if(YVERI[b])return Promise.resolve(YVERI[b]);const g=b.toUpperCase()+"_VERI";if(window[g])return Promise.resolve(yCoz(b,window[g]));
 return _yuk[b]||(_yuk[b]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=`js/${b}-veri.js`;
  s.onload=()=>{window[g]?ok(yCoz(b,window[g])):no()};s.onerror=()=>{s.remove();_yuk[b]=null;no()};document.head.append(s)}))}
/* Veri hazır değilse bekleme yazısını koyar, gelince sayfayı yeniden çizer */
function yBekle(b,ad){if(YVERI[b])return false;const h=location.hash;
 app.innerHTML=`<header class="top">${backBtn}<h1>${esc(ad||BOLUM[b].ad)}</h1></header><div class="empty" id="ybek">Videolar yükleniyor…</div>`;
 yVeri(b).then(()=>{if(location.hash===h){render();kaydirGeri()}},()=>{const e=$("#ybek");if(e)e.innerHTML=`Videolar yüklenemedi. İnternet bağlantınızı kontrol edin.<br><button class="btn ghost" style="margin-top:12px" onclick="AR.yTekrar()">Tekrar dene</button>`});
 return true}
/* Geçişler hızlı olsun: video listeleri açılıştan biraz sonra, ekran boşken hazırlanır */
setTimeout(()=>{const bos=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,200);
 bos(()=>yVeri("ev").catch(()=>{}).then(()=>setTimeout(()=>bos(()=>yVeri("moto").catch(()=>{})),600)))},1200);
/* ---------- açılış ekranı: sanayi sokağındaki dükkânlar ---------- */
const PLAY=`<svg class="play" viewBox="0 0 100 100" aria-hidden="true"><path d="M16 9L94 50L16 91Z" fill="#cc1122" stroke="#cc1122" stroke-width="8" stroke-linejoin="round"/><text x="42" y="56" fill="#fff" font-size="18" font-weight="800" text-anchor="middle">PLAY</text></svg>`;
function Giris(){
 const say={ev:BOLUMSAYI.ev[0],moto:BOLUMSAYI.moto[0],araba:ARABASAYI.t,videolar:BOLUMSAYI.ev[0]+BOLUMSAYI.moto[0]+BOLUMSAYI.ismak[0]+ARABASAYI.t},n=hazir?yaklasanlar().filter(x=>x.gid).length:0;
 const d=k=>{const b=BOLUM[k];return `<a class="dukkan d-${k}" href="#/${k}"><b>${esc(b.ad)}</b><span class="ko">${k==="videolar"?PLAY:`<span class="ik" aria-hidden="true">${b.vit.slice(0,3).map(i=>ikn("l-"+i,30)).join("")}</span>`}${say[k]?`<small>${bin(say[k])} video</small>`:""}</span></a>`};
 app.innerHTML=`<header class="top giris"><img class="logo" src="icons/icon-192.png" alt="" width="40" height="40" onclick="AR.logo()"><h1>E-Sanayi</h1></header>
 <nav class="carsi kareler${gelistirici()?"":" uc"}" aria-label="Bölümler">${[...(gelistirici()?["parca"]:[]),"videolar","hakkinda","yonetici"].map(d).join("")}</nav>
 <a class="yoldabtn" href="#/acil"><svg viewBox="0 0 100 90" aria-hidden="true"><path class="lz" d="M50 5 95 84H5Z"/><path class="lc" d="M50 17 85 78H15Z"/><path class="lu" d="M45.5 36h9L52.5 60h-5Z"/><circle class="lu" cx="50" cy="69" r="5"/></svg><span><b>Yolda mı kaldınız?</b>Kurtarıcı çağır ›</span></a>${installCard()}`}
function Videolar(){const say={ev:BOLUMSAYI.ev[0],moto:BOLUMSAYI.moto[0],araba:ARABASAYI.t,ismak:BOLUMSAYI.ismak[0]},n=hazir?yaklasanlar().filter(x=>x.gid).length:0;
 const d=k=>{const b=BOLUM[k];return `<a class="dukkan d-${k}" href="#/${k}"><span class="tente" aria-hidden="true"></span><span class="dk"><b>${esc(b.ad)}</b><small>${esc(b.alt)}</small><span class="vitrin"><span class="vt-ic" aria-hidden="true">${b.vit.map(i=>ikn("l-"+i,25)).join("")}</span><span class="dk-say">${bin(say[k])} video</span></span></span>${k==="araba"&&n?`<span class="dk-uyari">${n} hatırlatma</span>`:""}</a>`};
 app.innerHTML=`<header class="top">${anaBtn}<h1>Videolar</h1></header><nav class="carsi" aria-label="Video bölümleri">${["ev","araba","ismak","moto"].map(d).join("")}</nav>`}
/* Henüz çalışmayan üyelik ve puan sisteminin planlanan kuralları (sunucu gerektirir) */
function Kurallar(){const b=(t,a)=>`<h2>${t}</h2><div class="card"><ul style="margin:0;padding-left:20px;line-height:1.6">${a.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;
 app.innerHTML=`<header class="top">${backBtn}<h1>Puan kuralları</h1></header>
 <div class="note"><b>Yakında.</b> Üyelik, video yükleme, puan ve satış henüz açık değildir. Aşağıdakiler planlanan kurallardır, açılıştan önce değişebilir.</div>
 ${b("Video yükleyenler için",["Ekranda görünen izlenme sayısı her tıklamayı sayar.","Puan yalnız üyelerin, ileri sarmadan baştan sona izlemesiyle kazanılır.","Her tam izlenme 0,25 puandır. 1 puan 1 TL’dir.","Puanı videoyu yükleyen alır.","Bir üye bir videodan yalnız bir kez puan kazandırır. Kendi izlemeniz sayılmaz.","Bir video en fazla 100 puan kazandırır.","Başkasının videosuna puan verilmez.","Sahte izlenme tespit edilirse puanlar silinir, hesap kapatılabilir."])}
 ${b("Üyelik",["Telefon ve e-posta zorunludur, ikisi de onaylanır.","Bir telefon, tablet veya bilgisayardan günde en fazla 1 hesapla giriş kabul edilir."])}
 ${b("Alışveriş güvenliği",["Ödeme, lisanslı bir ödeme şirketinin korumalı sistemiyle yapılır. E-Sanayi paranızı tutmaz.","Para, ürün teslim edildikten sonra satıcıya geçer.","İade, ödemede kullandığınız karta yapılır."])}`}
/* ---------- her yerde arayan tek arama kutusu ---------- */
let bulQ="",_pdiz=null,_bulT=0;
const BUL_ORNEK=["buzdolabı","fren balatası","kombi","klima","honda","P0300","musluk","triger"];
function parcaDizin(){if(_pdiz)return _pdiz;const m=new Map();
 const gez=(c,d,yol)=>(d||[]).forEach(e=>{const ad=Array.isArray(e)?e[0]:e,y=[...yol,ad],dogru=c!=="hirdavat"&&PDUZ.includes(c);
  const href=dogru?pYol(c,...y):pYol(c),k=c+"|"+ad;if(!m.has(k))m.set(k,{ad,c,href,n:norm(ad+" "+PAD[c])});if(Array.isArray(e))gez(c,e[1],y)});
 Object.keys(PARCA).forEach(c=>{if(PAD[c])gez(c,PARCA[c],[])});
 return _pdiz=[...m.values()]}
function Bul(){app.innerHTML=`<header class="top">${backBtn}<div class="search" style="flex:1;margin:0"><input id="bq" type="search" placeholder="Video, parça, marka veya arıza kodu ara" aria-label="Her yerde ara" value="${esc(bulQ)}"></div></header><div id="bres"></div>`;
 const q=$("#bq");q.oninput=()=>{bulQ=q.value;clearTimeout(_bulT);_bulT=setTimeout(bulYaz,160)};if(!bulQ)q.focus({preventScroll:true});bulYaz();
 ["ev","moto","ismak"].forEach(b=>{if(!YVERI[b])yVeri(b).then(()=>{if($("#bq")===q)bulYaz()},()=>{})})}
function bulYaz(){const e=$("#bres");if(!e)return;const s=norm(bulQ).trim();
 if(s.length<2){e.innerHTML=`<h2>Sık Arananlar</h2><div class="cipler">${BUL_ORNEK.map(x=>`<button class="cipt" onclick="AR.bulSec('${x}')">${esc(x)}</button>`).join("")}</div>`;return}
 const A=aramaci(s),uy=t=>A.tam(t),sirala=(l,m)=>{const r=aramaSuz(l,m,s);return r.kismi?[]:r.l},bolum=(ad,icerik,hepsi)=>`<h2>${ad}</h2>${icerik}${hepsi||""}`,hepsi=(n,git)=>n>5?`<button class="btn ghost" style="margin-top:8px" onclick="${git}">Tümünü gör (${bin(n)})</button>`:"";
 let h="";
 const mm=[];BRANDS.forEach(b=>b.modeller.forEach(m=>{if(mm.length<40&&uy(norm(b.ad+" "+m.ad)))mm.push([b,m])}));
 const mt=MARKALIST.moto.filter(m=>uy(norm(m[1]+" motosiklet")));
 if(mm.length||mt.length)h+=bolum("Marka ve Model",`<div class="satirlar">${mt.slice(0,3).map(m=>pSat(`#/moto/${m[0]}`,pSim("motorbike","turuncu"),m[1],"Motosiklet videoları")).join("")}${mm.slice(0,5).map(([b,m])=>pSat(modelHref(b,m),badge(b),b.ad+" "+m.ad,"Araba")).join("")}</div>`);
 const kat=Object.values(DUGUM).filter(d=>uy(norm(d.ad+" "+(YES[d.id]||""))));
 if(kat.length)h+=bolum("Kategoriler",`<div class="satirlar">${kat.slice(0,5).map(d=>pSat(`#/ev/${d.id}`,pSim(d.s,d.r),d.ad,bin(d.n[0])+" video")).join("")}</div>`);
 let bekle=0;const V4=[];
 [["ev","Evdeki Usta Videoları"],["ismak","İş Makinesi Videoları"],["moto","Motosiklet Videoları"]].forEach(([b,ad])=>{const V=YVERI[b];if(!V){bekle=1;return}
  V.v.forEach(x=>{if(!x.q)x.q=norm(x.ad+" "+x.l.map(l=>listeAd(l)+" "+(YES[l.split("/")[0]]||"")).join(" "))});
  const r=aramaSuz(V.v.filter(x=>!x.yok&&!x.dis),x=>x.q,s,x=>norm(x.ad));r.l.sort((x,y)=>x.yab-y.yab);
  if(r.l.length)V4.push({...r,ad,git:b,kart:x=>yKart(x,listeYol(x.l[0]),listeAd(x.l[0]))})});
 const av=aramaSuz(arabaVideolari(),vMetin,s);av.l.sort((x,y)=>yabanci(x.x)-yabanci(y.x));
 if(av.l.length)V4.push({...av,ad:"Araba Videoları",git:"araba",kart:o=>vcardH(o.x,o.h,o.ad)});
 const tamVar=V4.some(g=>!g.kismi);
 V4.filter(g=>!tamVar||!g.kismi).sort((x,y)=>y.l.length-x.l.length).forEach(g=>h+=bolum(g.ad,`<div class="vlist">${g.l.slice(0,5).map(g.kart).join("")}</div>`,hepsi(g.l.length,`AR.bulGit('${g.git}')`)));
 let son="";
 const kod=sirala(Object.entries(OBD),([k,d])=>norm(k+" "+d));
 if(kod.length)son+=bolum("Arıza Kodları",`<div class="satirlar">${kod.slice(0,5).map(([k,d])=>pSat("#/obd?q="+k,pSim("engine","gri"),k,d)).join("")}</div>`);
 const is=sirala(allIssues(),i=>norm([i.baslik,i.belirti].join(" ")));
 if(is.length)son+=bolum("Arızalar",is.slice(0,4).map(i=>issueCard(i)).join(""));
 const pr=sirala(parcaDizin(),p=>p.n);
 if(pr.length)son+=bolum("Yedek Parça",`<div class="satirlar">${pr.slice(0,6).map(p=>pSat(p.href,pSim((PSIM[p.c]||["car"])[0],"gri"),p.ad,PAD[p.c])).join("")}</div>`);
 h+=son;
 e.innerHTML=h+(bekle?`<div class="empty">Videolar aranıyor…</div>`:h?"":`<div class="empty">“${esc(bulQ)}” için sonuç bulunamadı. Başka bir kelime deneyin.</div>`);isaretle(e,s);ozDoldur(e);a11y(e)}
/* ---------- bölüm ana sayfası ---------- */
const anaBtn=`<button class="back" onclick="AR.ana()" aria-label="Bölümlere dön"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 18l-6-6 6-6"/></svg></button>`;
const bBas=(b)=>`<span class="tente ince" aria-hidden="true"></span><header class="top">${anaBtn}<span class="b-ic" aria-hidden="true">${ikn("l-b-"+b,24)}</span><h1>${esc(BOLUM[b].ad)}</h1></header>`;
let secTur=0;
const kutu=(href,sim,renk,ad,n)=>`<a class="kutu${n?"":" bos"}" href="${href}"><span class="ks r-${renk}" aria-hidden="true">${ikn(sim,28)}</span><span class="ka">${esc(ad)}</span><small>(${bin(n)})</small></a>`;
const mkisa=ad=>{const w=ad.split(/[\s+\-]+/).filter(Boolean);return ad.length<=3?ad.toLocaleUpperCase("tr"):w.length>1?(w[0][0]+w[1][0]).toLocaleUpperCase("tr"):ad.slice(0,2).toLocaleUpperCase("tr")};
const mrenk=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]};
/* Marka satırı her yerde aynı: solda markanın renkli harf logosu, sağında adı */
const mlogo=(slug,ad)=>`<span class="mlogo" aria-hidden="true" style="background:${mrenk(slug)}">${esc(mkisa(ad))}</span>`;
const msatir=(href,slug,ad,n)=>`<a class="kutu${n?"":" bos"}" href="${href}">${mlogo(slug,ad)}<span class="ka">${esc(ad)}</span><small>(${bin(n)})</small></a>`;
const mkutu=(href,[s,ad,n],t)=>msatir(href,s,ad,n[t]);
/* Marka listesi: ilk sırada Tümü, ikinci sırada Diğer, sonra (motosiklette ATV'ler ve) A–Z markalar */
function markaIzgara(k,kok,top,t){return [kutu(`${kok}/tumu`,"tumu","mavi","Tümü",top[t]),kutu(`${kok}/diger`,"digerm","gri","Diğer",DIGERSAYI[k][t])]
 .concat(k==="moto"?[kutu(`${kok}/atv`,"atv","turuncu","ATV’ler",ATVSAYI[t])]:[]).concat(MARKALIST[k].filter(m=>m[2][t]>0).sort((x,y)=>alfa(x[1],y[1])).map(m=>mkutu(`${kok}/${m[0]}`,m,t))).join("")}
function BolumAna(b){const S=BOLUMSAYI[b],t=secTur,B=BOLUM[b];
 app.innerHTML=`${bBas(b)}
 <a class="search" href="#/${b}/ara">${svg("search")}<span class="ph">${esc(B.ara)}</span></a>
 ${b==="moto"?`<h2>${B.liste}</h2>`:""}
 ${b==="moto"?`<div class="izgara">${markaIzgara("moto","#/moto",S,t)}</div>`:evGruplu(S,t)}
 <p class="foot">Sayılar video sayısıdır. Videolar sahiplerinin sayfalarından oynatılır; 33 dakikadan uzun ve canlı videolar alınmaz.</p>`}
/* Ev ana sayfası: uzun liste yerine anlaşılır gruplar */
const EVGRUP=[["Ev Aletleri ve Televizyon","evaletleri tv ses kulaklik projeksiyon uydu radyo kisiselbakim saglik terazi"],
 ["Telefon, Bilgisayar ve Elektronik","telefon bilgisayar elektronik yazici yazici3d teknoloji sarj akilliev guvenlik fotograf kamera drone gamer"],
 ["Evin Tamiri ve Tadilatı","tesisat elektriktes insaat cati gunesel gunessu bahceinsaat dekor mobilya koltuk baza fermuar genel temizlik bocek gozluk"],
 ["Aletler ve Atölye","alet elaletleri hizar kaynak kompresor jenerator supompasi basincli ahsap atolye"],
 ["Bahçe, Tarım ve Akvaryum","bahce capa traktor akvaryum evcil havuz karkureme"],
 ["Bisiklet, Scooter, Spor ve Gezi","bisiklet scooter akuluaraba kaykay paten karavan spor kamp"],
 ["Bebek, Oyuncak ve Hobi","besik puset ahsapoyuncak kompozitoyuncak metaloyuncak plastikoyuncak muzik sanat taki saat koleksiyon antika kendinyap"]];
const EVKAPAK={"saglik":"2fX3BtAPdK0 c5fzNEzwCek VjX3Ow2RQ3E TShWqe3TLXQ","temizlik":"UYBD88sPzq0 XoekN5-o1aw riKuGBhQVX4 HzN8fwc5kZM","bocek":"Csx7usOVLiM D3-JNkAW4qw","gozluk":"https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbnails.lbry.com/7b_Xncr9y3w https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbs.odycdn.com/fa0c673f088b0553d3f7ab64f20f22e8.webp https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbs.odycdn.com/ce768913fa96f102e6c48e694b887aa7.webp https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbs.odycdn.com/ff3979d75038e0cb43f405cbfa15f423.webp","terazi":"-M2L4W2ZeP0 FbBCZsyqvbk rGPnPRY8THk RVnRJFqk6pY","evcil":"34BHR-EPxwo cuz58hH2sVU aFG1s2qrwVI PJAhPRqHbK8","havuz":"8RK-UQX2ZKw rpOtwC3x-lc","karkureme":"https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbnails.lbry.com/15wEKgrALJM https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbnails.lbry.com/oCtw_lAe9gU https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbnails.lbry.com/pPRAeKKLdAg https://thumbnails.odycdn.com/optimize/s:390:220/quality:85/plain/https://thumbnails.lbry.com/--xS6tKPYhw","atolye":"yURPGfwkSJw PFlTb9yEgUU A2OSORupHJE ZwhvbNx_NFs","kendinyap":"RKaxVCMn-44 umroCSl1Zr4 OVIDXHUQjpE 7qG8m2Z8gFs","kamp":"K0M8V5KbY_A BKs37jWJbio 48OVwfsNPmI 3jRK-4NHobk","genel":"tq8fNTIDMKc Iaz1Pvx_TYo uqDG5CN5y5Q zYsgatbtRD0","kompresor":"A4uvikk-NWg V9mQVuHCh1E XDL-Pphsxvg gzGXhRIxYFU","akvaryum":"rBIh-c_p5c4 ioRUYNY7XMg OEUgBuFphFA vWCVmcz-Ujc","fermuar":"Gk16lqUfFSA -q-e-6yWWFE E3zdE3cru4w ilf1_Cr8tuA","traktor":"-oeCaD1vC6M hUqCSsKUEc8 LRPjD1q5iC0 P-9RkZhu4k8","jenerator":"swuSFBf7k9U C7q6iy5H_6I F6SdcXTRQqM zh0mnBtKp6c","supompasi":"u50YGVKXT8k dExw62XX80c eP9deIXfuRA Gb7N5wJ6D0k","kisiselbakim":"KYkm14SePZ0 LjMDvuuBsj4 9XfMsIZ12Mk _RoghgzpZ3Y","puset":"_SVtKhQ1xmU q36FvDS66a0 gHpCofb1euc xaqHD6soGP4","kompozitoyuncak":"TsBCw8BW3F8 eybZ45nC6NM GVXq6FoHrCo k-B9ik6Jwa0","basincli":"HnSbJ3GpWm0 HSRyNCCqGOM hP4bGI0Hpxw CJMXNHxZMmg","gunessu":"FU9el3bH2zw tS8iHq86B-Y woQ2pO7x4ok Q0goZK3ci9Y","besik":"RJlmuiV7K0c PbavMST93Hg 1m061MqEW_Y lz9KifE_O2Y","ahsapoyuncak":"iWvf3dnKwmc wgGd--VwJBk z2KgkGII7WY oRA8_-CMW-A","kaynak":"hFb9ZMAmgBM XU89O88Lmb4 V4AePgZhEz0 VR7HTD_QDEU","antika":"C5LxgeAvmu8 MinTl4zIuiA g25R1g3iYZk rR9ua5ki1eI","koleksiyon":"8R67CCEvKgs 9BWqqH31OOc HA0eP2fFCBc NKGyoy0BM6Y","akuluaraba":"Yne4XTMc8xI CPZld6MUQ3M 0DiIlBPRzBo cef4jbV3uCk","paten":"JahjbA0Lf8Y BEJ9jIE4WV8 Dsx_cKmqP98 N-rpxFcw5iA","uydu":"fal1YPbC32I yDou-2p_xu4 -U1KeAQx9vE QP8r2NbqGmU","kaykay":"xxJCRRdcQ4w 564F0e3YQPo vJ8yYB7TUd0 pCj6Qaf6FGY","baza":"3JIWQz1jXTk JT8dX484tqk Pxk7kP2Knqs Zjes2rYTJBY","capa":"XrF99lxXQV8 WiRqH6QVkpk yT-csoKLbg8 XpsyimY_K_I","spor":"iuTFIZj4Uu4 -Ii6CXdz0yE wDG1TLHZCcI et9MHOzOXsQ","kamera":"Hx-hb-mKd_E 8AfDrIt9uNw -RMEVwuko9o uswT4oNweHg","plastikoyuncak":"q6q_ia2cS9E _OKGviozLTc wYT_Fnaq1ik z78ZBWUCHSs","koltuk":"HBurt64JWbo nb7EFKByqmw f0KhCONLsw8 rgUamN6QXpo","akilliev":"pRROCIWgx3I 6XmW4ANGr0Y ZwgjZSw5x_c jfyLVVIU95U","metaloyuncak":"ZpRCEwV96_w v5Ji7_2MsAI WKYLi3X4ENc 4XOj1kppTFk","gunesel":"kwpDjw3jTH0 Kb9OpuSrxmU 9_elMHRJCdA a9-45QjFI2s","projeksiyon":"eN_-uGheloI --1MVwl90Qo gX16GA-kOnQ nyJWNoa4qIM","guvenlik":"s5UGf2bTMS8 6a38vMgNGO4 2a6Zgp5DcE8 oeuBIyQQA94","radyo":"Mx_vsdamWa8 oD77Nxx0kic 6ttSeR8i82s V0i7oi1sP5k","cati":"GiaGJ9qZ8T8 j5LaChKX2es wSUrHuX7K9U SYDOVJTSxVI","fotograf":"yXr4HbIzAYM O7mYd9FIZQA WTL6surR-D0 keXSlVlOssE","kulaklik":"20TF2jYOAVU uHRP4eTbW0o HYvSV9vv3XA zbXsZE_J8b0","yazici3d":"44w-lx7nSnc Renpq5gNjm0 SMw3HLiFrYI UctZlSFbhOk","scooter":"QCtv8ZizDNA 22NLGgl4dqA l9hiiBBadb4 GyovpIv-uMw","karavan":"Bmsu0rXTfiA JVyQKtJ65kU oh0Jx9PcdQM 5aCrxESHMV8","drone":"63RpcMr5UG4 lfOzs0tIhEI xfpRXF5awWE sw4-eUOmEnc","yazici":"odWLC1ToiSI k-a1-iEOIZY Ke7vBrgrbmA Nbg2V4d-uN8","taki":"EQziyRkv0UM 7CY85eX1pp4 tAC22n_-p48 AidMCdBAehw","sanat":"HP_1OE2WrSg SbU22tWN41g jz0olldL_q4 MNk2ZZ96zXU","teknoloji":"jO2A42AP7Js bt5L4yA5Z44 bpRpfmEt-mw 06AVIxGrXsg","hizar":"7HSnIN2CfhU 2vRSJhf-6uo Nh9k18M1NK0 IM5hCc4DSYs","gamer":"SynKzW1HeFQ L1KStc00FrI lpPW4pN5PEw ZvOjc_p9FN0","sarj":"zzDrGIrGCX0 6K1IyMmBcvA Zw1DmeOkJD8 w5SKoHnvSDw","bisiklet":"1OqcRvpWx1Q nO0fOfPQYPs c62dMRSmyyY 4v08qu0UyHs","ses":"jlOJwJAeqhg IQkpvgHuHrA enoSocF0AP8 vZdhi2QAWHI","muzik":"hYZ658DWGCo 0JYBq49FZl4 FXDQEDwLWwY 2K7hwxP0J08","mobilya":"lWsZAkzX4IA kqoNwXY65MA b8PPiM1QLHI xaNK5KzmLQw","dekor":"0rxlP-roJXM E4yTpcEDbU8 f0eJjp2BlKQ aoRkauudhVQ","diger":"K0M8V5KbY_A BKs37jWJbio -M2L4W2ZeP0 FbBCZsyqvbk","elektriktes":"6vNBzq0eTyQ Bx8k732Th4Y Cgqf3P8zxrs O9zsLso4yF4","ahsap":"PiZP-nnM4RQ QlclYxf0bb0 -Ce9b1gsE9E j9kVwiuOwVQ","saat":"v6O39jX0lRU nXTRo2UtxSU sUN94mJTtvA bef2BbU1s44","bahceinsaat":"z7oNqWTmLaI _JjkErcVq-4 MBDp9FzpyMo SWHTRjKO3bA","tesisat":"SSRdkX5rgBE leWd-qPlo9Q GBAJV5ZfYAo HHHZuGEFDFg","elaletleri":"-z__GHgHSGs 23l3pDxHhaI 3Vvc0jrxxP4 D0098LTcyjg","bahce":"ukR1fE8wEo4 59yP63ayc84 QgCB7Fhe7Wg QsJPFYmvlHg","bilgisayar":"tQhDBFwRIgA CuycZ1KdFIQ duJujfQR-AQ 3e7DNF2iUoY","elektronik":"QuC0fxu4n8w 947CqSZQeUs r2QNggPB17U VqCcUanP-0k","insaat":"9gonYkFiuNs ECNhvDJbrEg m8wOIyXb5T0 GTaM8Ag6qhU","tv":"XpL-drdXi1g QSfaq1IdmT0 Uf_cli0GEnk g6gkVYFtPzk","alet":"tVBO2TGilMk nFYTc8s0t94 QQ0HYoPidBg WyJdCjSGVKY","telefon":"oGJTD9UHEeY RQQosmIhSpo c2kXiisNQrY ZoC9YhiOyJQ","evaletleri":"qI2QKP2_mFw N2GdMBG-Zag HyH_orfjV1I 1YRRNGZlauo","dizustu":"A8opCgaoPko pd1-W8zM9nI f0aUf1j0EGE","masaustu":"RagDtKJUFzw weSb0O2G03s xrWNQgiyzsw","tablet":"aFQtTl6kAG0 hif56vyShXI UMFiP-F6ZZ4","elektrikli":"n5CceI-ktyA mItis2Rv7qo fasvXa9F8FA","manuel":"_HIeuHyCgbM RWvJHv_0amc DRmz7qDnVoc","sarjli":"M-D0kKFRoWs qyvnFmNeTCg 5dbqwlNhTFc","beyaz":"2NGOreF2xwU -z_LuWNj9QQ sEyvK_br6DA","ankastre":"0fPCWYU3A-o 9mLh0ExdQC8 i1EfB5--VV8","aspirator":"K2yBBqHC20s AChdpDgyWJI UmKtng6QNpI","bulasik":"rxlPgMZmZL8 Fnm_2HzK1-U c4pzrhwTYBU","buzdolabi":"fGSfG1-36TY QY8w7CelTTs 95JGpqSvA5U","kurutma":"ImlF7hEhLDw 75zE2Qfpgqs IXtHA_cABRg","camasir":"yzz2lyE-0g4 P32QRneCbEk PfbMitQJyHA","dondurucu":"rBC-CGGcbME 2scmRs0AjX0 S1o-T56czKs","firin":"g5Vtu1gmN8M IJujsifAREs VipEjYz6MXE","mikrodalga":"KmzOcCerJzA c6qlWJd1I3s tk0EvPBWcHs","ocak":"AxaVLmViqy4 4fMy8haEiPQ DaCA_mjNgRw","suaritma":"C_FLrt5RDx8 eeEsGEOtlGU Hv7IZfJbw2U","iklim":"noPv2iiNsYg 58C8dZ1qIZ8 TNX7k1sv-LU","isitici":"C1fCMNFqJPU clMj2hCF_2U Qwh3slnHzcA","klima":"c3pCrtIRX4w fLBIxn0VW5k KwhiFG3LM4Y","kombi":"j7nYbbpL9bk 3mB6PgeDm5g -izcq8o2sgc","sofben":"kgskXPZ6H88 edM4IuJSVNY XWjxOt6y1iI","vantilator":"HLFO89V9E3Y 6A0Y0vuUsn8 55B3j4XN_FU","kucukev":"huS8vCOJl6k PuewimXb9bk c5fzNEzwCek","airfryer":"tnmozvXWBYo 3lOdfb_nCqs 8DesSCxL53I","blender":"FHvJu0mtko4 2pctUgF2u4I xATZvsj9_aM","buharli":"T1MuqCarg-Q 7PGaQ4wqV28 5n-Ht8nGOxw","caymak":"jb1YczRuXyM TlF7-JGcpvg BJ0_6u2vtAM","dikey":"bMQ-PM4jRYY lnCUQKiGaqM 6IIGbkgmSrY","dikis":"18Lac0OOv90 vy2INBuSC7U -I7qffjG6-s","ekmek":"atNl__NqKH4 1D_GsiCCl4o Kjoovmb2cFI","izgara":"VhVddROg60I EJUlpqfk_gs --6c4Q8JIXE","pisirici":"-4GxLkvLqcU zcUq2IkhdNM O6LbpSO8zT8","supurge":"cmk8Zt8DG8g UBBhZfRxWsQ O6uRDmkhGx0","haliyikama":"N6XiApv-mZI zYvA0vH7ScI B9BJOzdDu6Q","hamur":"NFO5h7MnUB8 2pO5nEoIQuI Cc_w69ySUMM","kahve":"P1ZQmuEGdwM qRLgl-Fzvt8 Khf2aKaG12k","meyve":"pppmZ2AKWVM xTrY6IK4vBg Jv5U85nsrpo","kiyma":"YF5fbZwJ_1Y KvmnHbPMjp0 WgigaFyhQ8s","mikser":"IsqhKZLH6Kc ST1Bbr-HJMk StUYmN_YZag","robot":"Jt5RWvo0YSE xzcNHZMNlyI 2gNGf-fv3hQ","robotsupurge":"ueT8o3dhB24 xg8kn_L75U0 BwMtWGNZ4oU","kettle":"bzac1zy8DVk nFv2OMwBQr8 pQyOeI1vfig","tost":"U2hdi34pc3c nO5SrtAxf8Y 0hgNNsaMC1U","utu":"jIJamRJirCk Zd1gQSVYBVo zXrygUvtjKo","yogurt":"X6gsr23E5n8 drsgpa9rTX0 PLKyk5xwG4w","edevre":"LRLSVLX8Tpc YhmBGWqVj-s U4qXDpdyWkA","obd":"_xdxe1RrEAo HGodliCvGRY J0RMhY3uLlo","ecu":"k9Vecxiszkc o4P0STIjT6s rWxRAY1q0Fw","arduino":"RRJ6URZtv4Q IRpq4KycftY fibDGjghyhM","ebulasik":"twJ7gqFQOd0 zRUPaWIfEtU 9w_EoBiXyqo","ebuzdolabi":"XxOD7B_GgP8 4rA0-VtD_d4 jDAs9iJWmKo","ecamasir":"hGuFHFdR1Sw 8BLBA5ep7b0 EK2C5xbkS3s","efirin":"hqn2_QZxTsI NCBY75AsJPc cbpefLR5zEo","ekombi":"lVeN9ABI_VU KS5RwHquSB0 JyYFlzASY-w","avize":"fPF7d0Hz28E HFaPD7CvIBw g1K2imgxFBQ","lamba":"Z2xSM9jqz30 PqUTGp7yo4I GdM6OUrm2TQ","alci":"VdtLkURgtas XvSR7U6j3bg HFgGAGKIA_E","boya":"2T3RPmK05M0 pXd7nh_qlo4 JcHQ8HwjlZM","duvar":"IYGDvYwqoJ8 xCNlac6OBaI LSQGYDp-ySU","fayans":"JF_QFNwNqPU VMorr5RWhbQ g01wXAGbCMc","kapipencere":"usyq-YuUT8w D2QSzloC2PM Bcz4rGmUOW8","merdiven":"mA6Rtgrhztw Mj9gRcrr88s wsE4pcv2r1k","parke":"XuKQ1j5MBhg wKa4pg5eWks 5tc0IL5piUQ","siva":"CZVwUWXfTHs cpjeIW83CTA o6z3SJRmYJo","sap":"yg_v1b8m8aI 4b_DejEDPLw YwOvL5_aHwg","terstavan":"2sRlCuC5CgA 8_LDnajQyHw FpbqF4U8rDU","hizarbenzin":"p-VLtl9-aLA sRLt480nnNo f2TTAtB4Eg0","hizarelektrik":"XyoXWqN1kOA ifz-aO2MRCI PuUwF_bclsU","akillisaat":"CxMs6b4XUFQ Vz1mgXyOcOM F9HQWsoWpGs","dijitalsaat":"TjrQbQZjxfk l7atemCoVko fHeFkIfXP0I","duvarsaati":"qRnJYaV7gtE aIeGl0oXHyI jiwfYlW4UIQ","kolsaati":"dXZkbGuq_ZE GAdQXRRCVuk iS__kacQP-g","masasaati":"Bxh4lpoiCgA mC_R-5WUaj4 9NKjiMAsCpU","ev/tv/altus":"Ne9pMcwsoj8 QBSbeuYTHlQ OtfoAuNe0Vo","ev/tv/arcelik":"jbKxhfy2U1w 4Vru21g_cD4 E_yGaYgncT8","ev/tv/axen":"tiMEpC_v5V0 wR6FNQnKAsY oJW31kAwwMU","ev/tv/beko":"Rdtrnyh8-UQ DhGpVr_Xa1w opmgLeymK90","ev/tv/dijitsu":"tnPpgVSsTQM xqSA_R-kSGY oQcbmJ5I0iQ","ev/tv/finlux":"4oohgDpp4EI Z6auhxWR0q8 EOIG6CS-moE","ev/tv/grundig":"x-kYD5cpEIE 3Np8NOeaBQI QL8QK3ZntaQ","ev/tv/iffalcon":"__tv0-DNjNs","ev/tv/lg":"1Nx_NTVXSSk DpfvSi-nUgE iwMj1I0s-VQ","ev/tv/onvo":"6WfRATvYhLA lj3SkBMWvGA 8ZtxZokPlfM","ev/tv/panasonic":"ig0nv1FGxLY","ev/tv/philips":"6Jq1EburnW8 0FN-toIBs3g fbyCKKmSOT4","ev/tv/profilo":"3Np8NOeaBQI","ev/tv/regal":"LsCnE4E6H-M ZYiJCJ5pebI m8A5v_3ZCSw","ev/tv/saba":"EIxKQ4kGWm4","ev/tv/samsung":"uBlxZSGeKCI pyIGDdmpJ5s So7qkMw0PGQ","ev/tv/seg":"hXvlPBik-9Q DPHJ4NgGy80 SGTxjAy88UI","ev/tv/skytech":"NHSyiy4TQjQ YCuqjmlzW4g 9zRO_GKFp9o","ev/tv/sony":"h75hYOSFay4 b5yypKXpKws cqJLN-X6EqU","ev/tv/sunny":"azRqmfLLS9M ZHjnbtxMqgA sgBCetCClxo","ev/tv/tcl":"mayZH_iH5ZI CRB07-XG_Yc kTrPXOXrPhU","ev/tv/telefunken":"gaMVJTQKEfg 9bR1IeEFMEQ E2nNLAlhbXM","ev/tv/toshiba":"UPl0vxlnLXw 4yh6AZtUUB4 rFx6shfJUQc","ev/tv/vestel":"Z6rVpwT8Cpc j0eJVJ78bso ZYFSm6vC4xE","ev/tv/xiaomi":"xyctTeDiRdY oVokAUuJ6mM h4OX6FlD1xU","ev/telefon/apple":"pXRWyn1Tyhk i-sTJmRoPRo 1YAVcGz_6jY","ev/telefon/honor":"f4gb-OcdEGE kXH7tIFjm6M v-qF1ruHfuU","ev/telefon/huawei":"a52cvCuWgCI FXuJloR3ZIE vcwNJzCKtxE","ev/telefon/infinix":"KNWvkdnvBas td-UyVidkeI GrqbN3bMb2c","ev/telefon/oppo":"ITH71x2J76E LzNDJewvDYU mJHGhM7GoBk","ev/telefon/poco":"ThH2u2qsRgE hskefg82nAE gvAF4_5JOmo","ev/telefon/realme":"D6_gCLJC3OE Ra1GAE7Bng4 uRXDZYH90kw","ev/telefon/redmi":"wXFChykE004 XfehuOfDmKQ E-VlkG2xO6U","ev/telefon/reeder":"WGmUGKU6c4A JQ7jjxiqStI 9l-YqwteVaQ","ev/telefon/samsung":"ziZEbjGF3l0 o5whaPq7njM o5EmBLmq5Ao","ev/telefon/tcl":"2DIaVbJCK9U rVG4nXg0HQg -BUemptCcHQ","ev/telefon/tecno":"OsZ24qJHDuk pPd5wYeeXQI Q67ce5RC0UM","ev/telefon/vivo":"scefKaFka2o OPh7KPtRQx8 28X6UsMVQK8","ev/alet/3m":"W3cRqkoEMAQ Zc83jloreLc vb9g4i7eUMc","ev/alet/aeg":"jThRiGiA97M","ev/alet/akfix":"jj3y9g1tCRE IhE36uSPye8 MLQjdphK9Sg","ev/alet/attlas":"F-uq61Tcdeg kOAIjNWzrHU H7xNYnDIwA0","ev/alet/bay-tec":"KIIUrvFHHAI","ev/alet/black-decker":"IeNeCFVBJJI vJkw8HukyCQ Dqahehvo1J0","ev/alet/bosch":"mpoTSghFAL0 U3YZqxz4p6Q nafIfJZydiY","ev/alet/catpower":"5yTo93tXIa4 Udm5OxvXx_w UuSaiNW9S7A","ev/alet/ceta-form":"-XtRTUfNugM G_eBKed9cdM 01OARd3hZTM","ev/alet/dewalt":"hoLr2FE2DVs C8JJZMmFznI G2y21TVOZoI","ev/alet/dremel":"HNNt5oAlYNk CYhrA1NPgfI h5spoTVBGoQ","ev/alet/einhell":"hdgahFp_BDk Qyq9nhxfHTM wtHab-iiOEw","ev/alet/elta":"Noo67RsBUIg 7v7aMUnu73w","ev/alet/festool":"J8_F3BSXVz0","ev/alet/fischer":"qvHk9m1Qxk4","ev/alet/gedore":"_ZweHltaV_I","ev/alet/hikoki":"3oZmVgmgU4Y Wq9nWFEGR-s MnvMav-37eM","ev/alet/hilti":"u5SQ08Yp-qY O4ACYHHHbXs M9hRBBwBElo","ev/alet/ingco":"R-y1QQWJgZs 8GIJYW1kIF4 n6PgdXcAqKk","ev/alet/izeltas":"ct94MIlGlyw fwrwIfPFs3c dhcsIOyPlPk","ev/alet/kama":"FJIKilwf3pk g4xeXneRJeI ottVraJuwMk","ev/alet/klpro":"XvONsvcD3G4 ywCUzI2Kyns HoNz7WH7wRI","ev/alet/knipex":"pTf6rNj5Wok","ev/alet/karcher":"O-SUk09jVkA E-LbkacoJps VkGqhIvOzF0","ev/alet/makita":"X9KX32kkgrM lxZ4ZqDQ2x0 gZHS6F5xe_Y","ev/alet/max-extra":"4MsoN4hyPUU 2UhnlNs_eH8 SgMlXAKooow","ev/alet/metabo":"TUEHVdDu1As zMtwPf48u1s mpJeTzmvAx0","ev/alet/milwaukee":"07Td4tV_WFc YaXAJBs8sNg 69GJCBKgdHc","ev/alet/norton":"bfyhcQvhN4A N9rExA7zJBc viLsoWEOl0g","ev/alet/piranha":"cw_HGF4Hs_U vlyxJcGCh0w","ev/alet/proter":"Hsk3I0moFnI 5Yp4iGZQ9BQ","ev/alet/proxxon":"7fS__9xQe_s 8NTZ-15itD4 cDdhSZO3I6E","ev/alet/retta":"7v7aMUnu73w","ev/alet/rothenberger":"BFXTIV5kpRo tqOIJuA73O4","ev/alet/rtrmax":"eoW3-O5HaHY GzejxgGgpHs Q9f1oxRZwo4","ev/alet/rubi":"FxlPP_OFf1c -4DMyGPL3rk","ev/alet/ryobi":"KNgQzapNXdY","ev/alet/sgs":"aGXY4XKMoFo aM0UQasuAZU YtKRuk7hNuQ","ev/alet/sika":"7zCRuoWmTUE RhNaT_K_X0Y","ev/alet/skil":"pqke_MLh2Tw rdkbBZ4A6rY -rJspgsDKs4","ev/alet/stanley":"jmJF-B-ZJ9Y RaSeXRIzGLU PnceN-LkYN4","ev/alet/total":"56mEMhBr2z4","ev/alet/wurth":"JOxYeJh1yXM","moto/apec":"pImQzHzZJJY B7jZ0IFQ9LE xGp_L0Q3fOE","moto/aprilia":"e3h0COLkVEo 1-R6oj2PZjg tk3Lmb3n8FU","moto/arora":"SZHwsbxDNB8 rDjvtxrA6II Vd5sy-OiuVg","moto/bajaj":"B5dS2L9CWOw ckpCZoANV0E 7uUPxC85gpk","moto/benelli":"HaxQSDR0IGM 1kz-XGGQqLU Ov98MoNWItY","moto/bmw":"J6cO90xUWeQ TW8RheV2gGw kecW0eG9m_g","moto/cfmoto":"0Kw2iu-Zrf0 AJgeBXQO5Rs 0oQy45b7c3E","moto/ducati":"fxxeaMNwfBQ 7SkFKhHsBXg Zk87iCnOk9Q","moto/falcon":"uvtIAlD9G9s 9rSAtfgUiww ld0SyXtkiBQ","moto/harley-davidson":"pFI2Kd6D2Q8 vInHUiw6MAU wbEq_SWR9u4","moto/hero":"kTpTN_Sswg0 S3w7tQvm5sc nFaacLoL1Qc","moto/honda":"a7X94MsH9-w w3faPTY07Do O3tyF9e63rQ","moto/kanuni":"X57Dd8SejZ0 PgYLE_kAe2M 3c3m0B70Rqg","moto/kawasaki":"vOGyHTaUCs0 2HIqjkMWoUM rPzVhd7R3I4","moto/ktm":"UMO9hKixTT0 N6Hk4XyAizc Wgbnh63BbYo","moto/kuba":"AIQQVUUTq10 r46xzRpQ8-M -jphM-44mMw","moto/kymco":"BOe-GOxZkCk 3ph51Uiyd-A 3x7wsF6DprM","moto/mondial":"dQjDjP1MF1o Ya_5Ghdj21w s0TFplK-k4k","moto/motolux":"BsB80IK657g _O4nTPJBIZE EDaK8X7dw2A","moto/musatti":"NN0aFgGyIgY n2ajpmHM-hE tE6OPUgPNy8","moto/peugeot":"OtU6lC_90p0 mU-eKk-tLbo eOnKiLiTU0E","moto/revolt":"uHl7N2nsheI 3uq_Y5JgF0E hkNQXL6Zfbo","moto/rks":"2DU9eBkG894 r9uZ5pSV9uc CqDZ-1EnMjU","moto/suzuki":"sXaK-mCbt1w ZzA8m8CltXk mvX6DePmzY8","moto/sym":"On-ke9EIaP4 LY-SzHc7AZs liFLEIj57-M","moto/triumph":"BEEbhvG6P-Y 1YNxBGiC2lM iZZPggSer00","moto/tvs":"IHUhMOU_alk hPz_yBjOebE 2ZPdP-bIYJM","moto/vespa":"-hmvyNd-uvg DMDwunhKQSk K1wgh9lxEy4","moto/voge":"VKi_uEh5H3k FvoPHiI9wCg f1rutsmb4K4","moto/yamaha":"ZTWI6tSuFvo abn421Oyyqw HK5bcS3vqCM","moto/yuki":"hl2gyz-4f-8 TMjmucEXEZ0 Wtw4iBSKJ6o","moto/zontes":"9LD03STYTsI gbeoqfRaPvM Yvf4Kb4urx0","moto/tumu":"pF1HSkfaDmU B-rIS-lbqzo 0h7ZpI6JIhA","moto/diger":"YjEDicWD1m8 9tiOhErqWaY V3ma6U54rnk","moto/atv":"Exb1KB8ESkY UPrEt3GQhc0 NtbgBpKypwE","ev/tv/diger":"wtVTkdMxLec 5bSehO2mxvQ xwdJ0BPXwYM","ev/tv/tumu":"DXs0bzx4zRY 6msF8Kz_DKM w_OVqHbTB8I","ev/telefon/diger":"9Z8yeiiaZng aTNSm-xVCYM Lv5EIj_XYtI","ev/telefon/tumu":"NmMH0qaQpI0 VMq68dmm7dI O_a394DFzsA","ev/alet/diger":"R-ZXvNZPmLw j6MY192yfh8 65fo5n4_yvk","ev/alet/tumu":"eoW3-O5HaHY jmJF-B-ZJ9Y R-ZXvNZPmLw","araba/alfa":"9OtT9-bDqFc l49Bs8_TT1E 7dUvQvwv89g","araba/audi":"LRaa0Z0bdhI SqoTsZgG_ps sfts74SJ-Os","araba/bmw":"5_s7dKrPuEs duOnM2Krt4w 52nO4NghSZ4","araba/byd":"URPZm617o5w a6aYzJfgAOU 5KCMMAsSrW4","araba/chery":"RnLOQK_WbjI uEssLDvtFEA -vS8perwffQ","araba/chevrolet":"WOz7nZ65BDI JwzHhk5PPSc v4vef8XQmkE","araba/citroen":"0dFjMvJ2osE IUTfu1lSzCs ZU-RGN1HQl8","araba/cupra":"Vn-vJ0ImCJg 8PvcGmuVdM4 yWr9ltU5Zms","araba/dacia":"PtniBBnQvjY olEsIuGASU0 qs7eEeQ_S2M","araba/ds":"4-V7Sx78iHA I0Xaj_7PmOs dfq6r3TjNY8","araba/fiat":"q3hwPy8cWMk TYxpeEL7b0U 7YJSZT2vFbc","araba/ford":"o24HR5UFVg4 OaOAicCHEi4 MeOl9k8RiiI","araba/geely":"pIdvG-LFleI k81Jrmmyqp0 YQGNM1UQglE","araba/honda":"qr63AvEuCWg rdDrOK5Zw2g A55qSXkf_wk","araba/hyundai":"mOFIqh-M3v8 ZcYnR_4HMs4 Se0fWSTdlyw","araba/isuzu":"gN2XRiK1GqE lmsuq9gXopw _SZL9nTmeuo","araba/jaecoo":"aqeUcAUc_hY ECPQT4DXZzY","araba/jaguar":"SHNB371bYOo","araba/jeep":"eboy7-CHGbc o784pyWToMU Lu7pM8sbm94","araba/kgm":"jbVVFmxWgQ4 DrkRDrJ3fww VnSsZC6X9uQ","araba/kia":"QnqOGY0wCMg DKcWwgtH18g nynfAQhfuyw","araba/lada":"vTdnGLFtLys j1xq_r2FnM0 T7MMSWJxRXw","araba/landrover":"ni-KA4CirwY TRaeWhLQrTQ GjJvG4ueRi0","araba/mazda":"0pjp0RRpPgQ Cc6yd_7LRw4 GrFa9rVOInw","araba/mercedes":"8NURNRWiWr4 2Lqo1AMgPl0 JwoEo-_Pq8o","araba/mg":"d005Io1gJKs","araba/mini":"sWymRQAbEBs CvxO4xgJ03c 5Pik6KN7hWg","araba/mitsubishi":"V2gYmCWkVWc 4ChAVd4glwI 6BTuml2IHjE","araba/nissan":"NTRuhlnITQg JDw2y2Yjmdc lJmxCwLfSaA","araba/omoda":"_fQbiEV7zOc -PoX7ttX63Y AEVKhqyI-Rc","araba/opel":"UxQxlUwyGa0 TEWH2rwE1z4 IGBczARtDow","araba/peugeot":"mBU93p6jZ3Q BK9x8dLY5N4 rXCVdERpQVE","araba/renault":"CyKNM1tSCbY UTiaC0vY3Uc 9KQeLcQQrRA","araba/seat":"Z27belnggbI cp04LWyYMHk ykNQGx2_fdA","araba/skoda":"j7BzUjlB29c 7TEgKN_Pkgk kiM54hSZQZs","araba/subaru":"qUf5W6iqN40 tn-G23GcbP4 05P8hpZMedk","araba/suzuki":"qY8l7SkMoHE 9LrYbnSYpeM X89aW5v4fCM","araba/tesla":"l6R8PCmoiVU X09Momybq8c FyaBQSuozPE","araba/togg":"TCwW4lEpePM jfG3Oq2Dygo 65APWjlKNLk","araba/toyota":"ZcbbremOEXA FNRR9zj4-Xo sJtdULEfrCk","araba/volkswagen":"c7usdI8sTxQ HUn2Mi-Fr8s LG6kSYIh-Vc","araba/volvo":"5er_emE2kDg o0n2Ss3wuxQ GFKyFdZ_EMY","araba/tumu":"s7eqB48QTrM B9kmD_nMdWQ LR6ssOf3Yvo","araba/diger":"dBKO2RWse-k eCKvsYCPXRQ iSBw4uk-1dE"};
/* Resim yüklenmezse (silinmiş video) sıradaki videonun resmi denenir */
const kurl=u=>u.startsWith("https:")?u:`https://i.ytimg.com/vi/${u}/mqdefault.jpg`;
const kapakYedek=(im,id)=>{const l=(EVKAPAK[id]||"").split(" "),i=+im.dataset.i+1;if(i<l.length){im.dataset.i=i;im.src=kurl(l[i])}else im.remove()};
const kapakImg=id=>EVKAPAK[id]?`<img src="${kurl(EVKAPAK[id].split(" ")[0])}" data-i="0" data-k="${id}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="AR.kapak(this)" onload="if(this.naturalWidth<=120)AR.kapak(this)">`:"";
const foto=(href,id,ad,n)=>`<a class="kutu foto${n?"":" bos"}" href="${href}"><span class="ks" aria-hidden="true">${kapakImg(id)}</span><span class="ka">${esc(ad)}</span><small>(${bin(n)})</small></a>`;
function evGruplu(S,t){const M=new Map(AGAC.filter(d=>!t||d[4][t]).map(d=>[d[0],d])),k=([id,ad,s,r,n])=>foto(`#/ev/${id}`,id,ad,n[t]),
 G=EVGRUP.map(([ad,ids])=>[ad,ids.split(" ").map(id=>{const d=M.get(id);M.delete(id);return d}).filter(Boolean)]);
 G.forEach(g=>g[1].sort((x,y)=>alfa(x[1],y[1])));G.sort((x,y)=>alfa(x[0],y[0]));
 G.push(["Diğer",[...M.values()].sort((x,y)=>alfa(x[1],y[1]))]);
 return `<div class="izgara tek">${kutu("#/ev/tumu","tumu","mavi","Tümü",S[t])}</div>${G.filter(g=>g[1].length).map(([ad,l])=>`<h2>${ad}</h2><div class="izgara fotolu">${l.map(k).join("")}</div>`).join("")}`}
/* Seçili çip görünür kalsın */
function cipKay(c){const on=c&&c.querySelector(".on");if(on&&on.offsetLeft+on.offsetWidth>c.clientWidth+c.scrollLeft)c.scrollLeft=on.offsetLeft-16}
/* ---------- alt kategori ve marka seçimi ---------- */
const dBas=(d,alt)=>`<header class="top">${backBtn}<span class="ks kucuk r-${d.r}" aria-hidden="true">${ikn("l-"+d.id,24)}</span><div>${alt?`<div class="sub">${esc(alt)}</div>`:""}<h1 class="orta">${esc(d.ad)}</h1></div></header>`;
/* Alt başlıkların da alt başlığı varsa hepsi tek sayfada, gruplar hâlinde gösterilir */
function altIzgara(d){const t=secTur,s=n=>n[t]||n[0],k=([id,ad,sm,r,n])=>foto(`#/ev/${id}`,id,ad,s(n));
 return `<div class="izgara fotolu">${foto(`#/ev/${d.id}/tumu`,d.id,"Tümü",s(d.n))}${d.c.filter(c=>/^Diğer/.test(c[1])).map(k).join("")}${d.c.filter(c=>!/^Diğer/.test(c[1])).map(c=>[c[1],k(c)]).concat(d.g?[[GENELLISTE[d.g[0]][1],foto(`#/ev/${d.id}/genel`,d.g[0],GENELLISTE[d.g[0]][1],s(d.g[1]))]]:[]).sort((x,y)=>alfa(x[0],y[0])).map(x=>x[1]).join("")}</div>`}
function AltSec(d){const grup=d.c.every(c=>Array.isArray(c[5]));
 app.innerHTML=`${dBas(d,ustAdi(d))}${uyariKart(d.id)}${grup?`<a class="row" href="#/ev/${d.id}/tumu"><span class="ks kucuk r-mavi" aria-hidden="true">${ikn("r-tumu",24)}</span><div class="t">Tümü (${bin(d.n[0])})</div>${chev}</a>${[...d.c].sort((x,y)=>/^Diğer/.test(x[1])-/^Diğer/.test(y[1])||alfa(x[1],y[1])).map(c=>`<h2>${esc(c[1])}</h2>${altIzgara(DUGUM[c[0]])}`).join("")}`:altIzgara(d)}`}
function MarkaSec(d){const cok=MARKALIST[d.id].length>30;
 app.innerHTML=`${dBas(d,ustAdi(d))}${uyariKart(d.id)}${cok?`<div class="search"><input id="mq" type="search" placeholder="Marka yazın" aria-label="Marka ara" oninput="AR.mAra(this.value)"></div>`:""}
 <div class="izgara" id="mizg">${markaIzgara(d.id,`#/ev/${d.id}`,d.n,0)}</div>`;const q=$("#mq");if(q&&q.value)AR.mAra(q.value)}
/* ---------- güvenlik notları (kısa ve yerinde) ---------- */
const UY={
 gaz:"Gaz kokusu alırsanız vanayı kapatın, camları açın, hiçbir elektrik düğmesine dokunmayın, dışarı çıkıp 187’yi arayın. Gaz borusu ve yanma bölümünü yalnızca yetkili servis açmalı.",
 elektrik:"Başlamadan önce sigortayı kapatın ve kontrol kalemiyle elektriğin kesildiğine bakın. Emin değilseniz elektrikçi çağırın.",
 fis:"Kapağını açmadan önce fişi prizden çekin ve cihazın soğumasını bekleyin.",
 mikro:"Mikrodalga fırının içinde, fişi çekilse bile öldürücü elektrik kalabilir. Dış kapağını açmayın; iç tamirini servise bırakın.",
 tv:"Televizyonun güç kartında, fişi çektikten sonra da yüksek elektrik kalabilir. Kart tamirini bilen birine yaptırın.",
 testere:"Gözlük, kulaklık, eldiven ve kesilmeye dayanıklı pantolon kullanın. Zincire dokunmadan önce motoru durdurun; elektriklide fişi çekin.",
 cati:"Çatıya tek başınıza ve ıslak havada çıkmayın. Emniyet kemeri kullanın; büyük işte ustaya başvurun.",
 panel:"Güneş paneli gün ışığında hep elektrik üretir; kablolar elektriklidir. Şebekeye bağlantıyı yalnızca yetkili elektrikçi yapmalı.",
 pil:"Şişmiş, ezilmiş ya da delinmiş pili kullanmayın ve şarj etmeyin; yanabilir.",
 klima:"Fişi çekin ya da sigortayı kapatın. Gaz doldurma ve gaz toplama işini yetkili servise yaptırın.",
 bebek:"Kurduktan sonra bütün kilitlerin yerine oturduğuna bakın. Kılavuzdaki yaş ve kilo sınırına uyun.",
 moto:"Motosikleti sehpaya sağlam alın, motorun ve egzozun soğumasını bekleyin. Fren işinden emin değilseniz ustaya yaptırın.",
 tesisat:"Musluk ve boruyu sökmeden önce ana su vanasını kapatın.",
 jenerator:"Jeneratörü ev, garaj gibi kapalı yerde çalıştırmayın; egzoz gazı zehirler. Bakımdan önce motoru durdurun.",
 pompa:"Pompaya dokunmadan önce elektriği sigortadan kesin. Su ile elektrik bir arada çok tehlikelidir.",
 basinc:"Tamirden önce motoru durdurun, fişi çekin ve içerideki basıncı tamamen boşaltın.",
 kaynak:"Kaynak maskesi ve eldiven kullanın; gözünüzü korumadan arka bakmayın. Yanıcı şeyleri uzaklaştırın.",
 traktor:"Motoru durdurun, el frenini çekin. Kaldırılan parçanın altına takoz koymadan girmeyin."};
const UYL={gaz:["kombi","sofben","ocak","ekombi"],elektrik:["elektriktes","elektrik","avize","lamba","akilliev"],mikro:["mikrodalga"],tv:["tv"],testere:["hizar","hizarelektrik","hizarbenzin"],cati:["cati"],panel:["gunesel","gunessu"],pil:["telefon","sarj","scooter","akuluaraba","drone"],klima:["klima"],bebek:["puset","besik"],moto:["moto"],tesisat:["tesisat"],jenerator:["jenerator"],pompa:["supompasi"],basinc:["kompresor","basincli"],kaynak:["kaynak"],traktor:["traktor"],
 fis:["kisiselbakim","ankastre","aspirator","bulasik","buzdolabi","kurutma","camasir","dondurucu","firin","suaritma","vantilator","isitici","airfryer","blender","buharli","caymak","dikey","dikis","ekmek","izgara","pisirici","supurge","haliyikama","hamur","kahve","meyve","kiyma","mikser","robot","robotsupurge","kettle","tost","utu","yogurt","beyaz","kucukev","iklim","evaletleri","ebulasik","ebuzdolabi","ecamasir","efirin","ses","projeksiyon","yazici"]};
const UYK={};Object.entries(UYL).forEach(([u,l])=>l.forEach(k=>{UYK[k]=u}));
const uyariKart=l=>{const u=UYK[String(l||"").split("/")[0]];return u?`<div class="uyari">${ikn("shield-lock",22)}<span>${UY[u]}</span></div>`:""};
/* ---------- video listesi ---------- */
const YSAYFA=30,YDUR=new Map(),YDILAD=["Türkçe Videolar","Yabancı Videolar"];
let yL=null;
/* Birden çok listeyi sırayla karıştırır: her kategoriden birer video, sonra ikinciler… */
function ySira(b,ls){const V=YVERI[b],a=ls.map(l=>V.l[l]||[]).filter(x=>x.length),gor=new Set(),out=[];if(a.length===1)return a[0].filter(i=>!V.v[i].yok);
 for(let j=0,var_=true;var_;j++){var_=false;for(const l of a)if(j<l.length){var_=true;const i=l[j];if(!gor.has(i)){gor.add(i);if(!V.v[i].yok)out.push(i)}}}return out}
function yKart(x,yol,ek){const P=VPL[x.p],n=vcomments(x.p+":"+x.id).length;
 return `<a class="vcard${x.yab?" yab":""}"${ozVar(x)?` data-oz="${x.k}"`:""} href="#/izle/${x.k}?y=${encodeURIComponent(yol)}"><div class="vt"><div class="t">${esc(x.ad)}</div>${x.yab||x.cf?`<div class="sub oz">${esc(YOZ(x))}</div>`:""}<div class="sub">${YTIPAD[yTip(x)]}${x.dis?" · Dailymotion’da açılır":""}${ek?` · ${esc(ek)}`:""}${n?` · ${n} yorum`:""}${izlendi(x.k)?` · <b class="izl">İzlendi ✓</b>`:""}</div></div><div class="vth">${yKapak(x)}<span class="vsure">${sure(x.sn)}</span></div></a>`}
const yKapak=x=>{const P=VPL[x.p],s=PKAP[x.p]?MTEK[x.id]&&MTEK[x.id][0]&&PKAP[x.p]+kapakAd(x.p,MTEK[x.id][0]):P.img&&P.img(x.id);return s?`<img src="${s}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="AR.vimg(this)" onerror="AR.vimg(this,1)">`:`<div class="vph" aria-hidden="true">▶</div>`};
/* Özgün adı (ve PeerTube kapağı) açılınca okunacak videolar */
const ozVar=x=>(x.yab||x.cf)&&!(PKAP[x.p]&&MTEK[x.id]);
const YOZ=x=>PKAP[x.p]&&MTEK[x.id]?MTEK[x.id][1]:"";
/* Yabancı videonun özgün adı YouTube'dan okunur; kanal adı içinden çıkarılır */
const duz=s=>norm(s).replace(/[^a-z0-9]/g,"");
function kanalsiz(t,a){let s=String(t||"").replace(/(?:%[0-9A-F]{2})+/gi,m=>{try{return decodeURIComponent(m)}catch(e){return m}}).replace(/#\S+|@\w+/g," ");
 const n=duz(a||""),uz=n.length>5;
 if(n){s=s.replace(/\s*[(\[]([^()[\]]{3,60})[)\]]/g,(m,i)=>{const d=duz(i);return d.length>3&&(n.includes(d)||uz&&d.includes(n))?"":m});
  s=s.split(/\s+[|•–—]\s+|\s+-\s+|\s*\|\s*/).filter(p=>{const d=duz(p);return d&&!(d===n||uz&&(d.includes(n)&&d.length<n.length+14||n.includes(d)&&d.length>3))}).join(" | ")||s}
 if(uz){const A=a.trim().replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s+");
  s=s.replace(new RegExp("(^|[^\\p{L}\\p{N}])(?:with|by|from)\\s+"+A+"(?![\\p{L}\\p{N}])","giu"),"$1").replace(new RegExp("^\\s*"+A+"\\s*[:|–—-]+\\s*","iu"),"");
  const k=s.replace(new RegExp("[\\s|:,–—-]+"+A+"\\s*[.!]*\\s*$","iu"),"");if(k.trim().length>11)s=k}
 return ozAd(s).replace(/^[^\p{L}\p{N}"'“‘(\[]+/u,"").replace(/\s*[|\-–—:,]+\s*$/,"").trim()}
/* Aynı başlıklı Türkçe videolar ayırt edilsin diye altlarına sönük özgün ad yazılır: telefon ve emoji çıkarılır, bağıran büyük harfler küçültülür */
function trOz(s){s=s.replace(/\p{Extended_Pictographic}|[\u200d\ufe0f]/gu," ").replace(/\+?9?0?[\s(]*5\d\d[\s).-]*\d{3}[\s.-]*\d\d[\s.-]*\d\d/g," ").replace(/([!?.])[!?.]+/g,"$1").replace(/\s+/g," ").trim();
 const h=s.replace(/[^\p{L}]/gu,""),b=h.replace(/[^\p{Lu}]/gu,"");
 return h.length>8&&b.length>h.length*.6?s.split(" ").map((w,i)=>/\d/.test(w)||!/[AEIİOÖUÜ]/.test(w)||/^(LED|ABS|ATV|USB|ECU|BIOS)$/.test(w)?w:i?w.toLocaleLowerCase("tr"):w[0]+w.slice(1).toLocaleLowerCase("tr")).join(" "):s}
function ozDoldur(root){if(root)root.querySelectorAll("[data-oz]").forEach(el=>vMeta(el.dataset.oz[0],el.dataset.oz.slice(1)).then(m=>{if(!el.isConnected)return;if(m.yok&&el.classList.contains("vcard"))return el.remove();const bos=m.r&&el.querySelector(".vth .vph");if(bos)bos.outerHTML=`<img src="${esc(m.r)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="AR.vimg(this)" onerror="AR.vimg(this,1)">`;const o=el.querySelector(".oz");if(o&&m.t){const k=kanalsiz(m.t,m.a);o.textContent=el.classList.contains("yab")?k:trOz(trTemiz(k))}}))}
/* Marka sayfasında model seçimi: "Honda PCX 125: varyatör…" başlığının iki nokta öncesinden model ailesi çıkarılır */
const YGENEL=/^(Motosiklet|Scooter|ATV|Kros|Elektrikli|Akü|Marş|Cep|Android|LED|LCD|TV|Televizyon|Panel|Tüplü|Evde|Geç|Açılmayan|Bekleme)$/;
function yModelAd(ad,o){
 if(o.kok==="tv"&&!o.diger){const m=/(\d\d) inç/.exec(ad);return m?m[1]+" inç":""}
 const i=ad.indexOf(":");if(i<3||i>46)return "";
 if(o.kok==="urun"){const u=ad.slice(0,i);const v=norm(u);return u.length>34||norm(o.ad).includes(v)||/(^| )(neden|nasil|hata\w*|yapim\w*|tamir\w*|degisim\w*|bakim\w*|temizl\w*|isik|otobus)( |$)|(yor|maz|mez|tir|dir|mek|mak)( |$)/.test(v)?"":u}
 let s=ad.slice(0,i).replace(/ ATV$/,"").replace(/^Xiaomi (?=Redmi|Poco)/,"");
 if(o.diger){s=(/^(General Mobile|Royal Enfield|Arctic Cat|MV Agusta)/.exec(s)||[s.split(" ")[0]])[0];return YGENEL.test(s)?"":s}
 if(o.marka!=="Apple"){if(!s.startsWith(o.marka+" "))return "";s=s.slice(o.marka.length+1)}
 if(o.kok==="alet")return s==="alet"?"":s[0].toLocaleUpperCase("tr")+s.slice(1);
 const w=s.replace(/^Galaxy /,"").split(" "),k=w.findIndex(x=>/^[a-zçğıöşü]/.test(x)&&!/^(iPhone|nineT)$/.test(x));if(k>=0)w.length=k;
 if(o.kok!=="moto")return w.join(" ")==="iPhone"?"":w.join(" ");
 const h=[];for(const x of w){if(/\d/.test(x))break;h.push(x)}
 return h.join("").length>2?h.join(" "):w.slice(0,h.length+1).join(" ").replace(/(\d)[A-Za-z]+$/,h.length?"$1":"$&")}
function yModeller(l,o){const M=new Map(),ad=new Map();l.forEach(x=>{const m=yModelAd(x.ad,o),k=m.toLowerCase();if(m){if(!ad.has(k))ad.set(k,m);M.set(x,ad.get(k))}});if(o.diger||o.kok==="tv"||ad.size<2)return M;
 const R=[...ad.values()].filter(m=>m.length>2).sort((a,b)=>b.length-a.length).map(m=>[m,new RegExp("(^|[^\\p{L}\\d])"+norm(m).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/ /g,"[ -]?")+"(?![\\p{L}\\d])","u")]);
 l.forEach(x=>{if(!M.has(x)){const t=norm(x.ad),r=R.find(r=>r[1].test(t));if(r)M.set(x,r[0])}});return M}
/* Liste içinde arama: "a52", "a 52" ve "A-52" aynı sayılır */
const ySade=s=>s.replace(/[\s.-]+/g,"");
function yUyar(x,q){const a=aramaci(q);if(!a.n)return true;const t=x.nq||(x.nq=norm(x.ad));return !!a.tam(t)||ySade(t).includes(ySade(a.s))}
function yListe(o){if(yBekle(o.b,o.ad))return;
 let D=YDUR.get(o.yol);if(!D){D={dil:null,tur:secTur,n:YSAYFA,m:"",q:"",k:-1,s:0};YDUR.set(o.yol,D)}
 const V=YVERI[o.b],ix=ySira(o.b,o.ls),T=[[],[]];ix.forEach(i=>{const x=V.v[i];if(!o.suz||o.suz(x))T[x.yab?1:0].push(x)});T.forEach(l=>l.sort((x,y)=>!!x.dis-!!y.dis));const k0=o.konu||(o.b==="ismak"?"ismak":o.yol.split("/")[1]),ka=EVKONU[k0]?k0:"";yL={o,T,D,ka,M:o.kok&&!(ka&&o.kok==="urun")?yModeller(T.flat(),o):null};
 if(D.dil===null||!T[D.dil].length)D.dil=Math.max(0,T.findIndex(l=>l.length));
 app.innerHTML=`${o.bas}${o.uy||""}<div id="yblok">${yBlok()}</div>${o.son||""}${yorumKart("bolum-"+o.yol.replace(/\//g,"--"),o.ad)}`;ozDoldur(app);["#ydilc","#yturc"].forEach(c=>cipKay($(c)))}
/* Seçili dil, tür, model ve arama sözcüğüne uyan videolar */
const ySecili=()=>{const {T,D}=yL,M=yL.M||yL.MM;return T[D.dil].filter(x=>(!D.tur||yTip(x)===D.tur)&&(!D.m||M&&M.get(x)===D.m)&&yKonu(x,D.k)&&yUyar(x,D.q))};
const yKonu=(x,k)=>k<0||!yL.ka||konuRe(yL.ka,k).test(norm(x.ad));
function yLst(){const {o,T,D}=yL,g=ySecili(),cok=o.ls.length>1;
 if(!T[D.dil].length)return `<div class="empty">Bu başlıkta ${D.dil?"yabancı":"Türkçe"} video yok; “${YDILAD[1-D.dil]}” bölümüne bakın.</div>`;
 if(!g.length&&!D.q&&(D.k>=0||D.m))return `<div class="empty">Bu seçimde bu dilde video yok.<br><button class="btn ghost" style="margin-top:12px" onclick="AR.yTemizle()">Seçimi temizle</button></div>`;
 if(!g.length)return `<div class="empty">“${esc(D.q)}” için ${D.m?esc(D.m)+" videolarında sonuç":"burada video"} yok.${D.m&&T[D.dil].some(x=>yUyar(x,D.q))?`<br><button class="btn ghost" style="margin-top:12px" onclick="AR.yMod('')">Bütün listede ara</button>`:T[1-D.dil].some(x=>yUyar(x,D.q))?` <b>${YDILAD[1-D.dil]}</b> bölümünde var.`:" Daha kısa yazmayı deneyin."}</div>`;
 return `<div class="vlist">${g.slice(0,D.n).map(x=>yKart(x,o.yol,cok?listeAd(x.l.find(y=>o.ls.includes(y))||x.l[0]):"")).join("")}</div>${g.length>D.n?`<button class="btn ghost" style="margin-top:10px" onclick="AR.yCok()">${bin(Math.min(YSAYFA,g.length-D.n))} video daha göster (kalan ${bin(g.length-D.n)})</button>`:""}`}
function yMarkaHarita(){const {o,T}=yL,u=o.b!=="ismak"&&/\/(tumu|k-\d+)$/.test(o.yol)&&o.yol.split("/")[1];if(!u)return null;const B=ALTM[u],M=new Map();
 T.flat().forEach(x=>{const m=B?B.find(m=>altUyar(x,m)):listeAd(x.l.find(y=>o.ls.includes(y)&&!/diger$/.test(y))||"");if(m)M.set(x,m.split(": ").pop())});return M.size?M:null}
function yModSec(l){const {o,D}=yL;let M=yL.M,marka=false;if(!M){M=yL.MM!==undefined?yL.MM:(yL.MM=yMarkaHarita());marka=!!M}if(!M||l.length<6){D.m="";return null}const c=new Map();l.forEach(x=>{const m=(!D.tur||yTip(x)===D.tur)&&(D.k<0||yKonu(x,D.k))&&M.get(x);if(m)c.set(m,(c.get(m)||0)+1)});
 if(D.m&&!c.has(D.m))c.set(D.m,0);const s=[...c].filter(x=>!(o.diger||o.kok==="urun"&&!marka)||x[1]>1||x[0]===D.m).sort((a,b)=>String(a[0]).localeCompare(String(b[0]),"tr",{numeric:true}));if(!s.length||s.length<2&&!D.m)return null;
 const [ad,hepsi]=marka?["Marka","Bütün markalar"]:o.kok==="urun"?["Çeşit","Bütün çeşitler"]:o.diger?["Marka","Bütün markalar"]:o.kok==="alet"?["Alet","Bütün aletler"]:o.kok==="tv"?["Ekran","Bütün ekranlar"]:["Model","Bütün modeller"];
 return{id:"bol",ikon:"model",ad,secili:D.m,ops:[["",hepsi,l.filter(x=>(!D.tur||yTip(x)===D.tur)&&(D.k<0||yKonu(x,D.k))).length],...s.map(([m,n])=>[m,m,n])],sec:v=>AR.yMod(v)}}
function yKonuSec(l){const {D,ka}=yL;if(!ka||l.length<4){D.k=-1;return null}
 const M=yL.M||yL.MM,yUy=x=>(!D.tur||yTip(x)===D.tur)&&(!D.m||M&&M.get(x)===D.m);
 const c=EVKONU[ka].map(([ad],i)=>[i,ad,l.filter(x=>yUy(x)&&yKonu(x,i)).length]).filter(x=>x[2]&&!konuGizli(x[1]));if(!c.some(x=>x[0]===D.k))D.k=-1;if(!c.length)return null;
 return{id:"konu",ikon:"konu",ad:"Konu",secili:D.k<0?"":D.k,ops:[["","Bütün konular",l.filter(yUy).length],...c.map(([i,ad,n])=>[i,ad,n])],sec:v=>AR.yKon(v===""?-1:v)}}
function yBlok(){const {o,T,D}=yL,l=T[D.dil],c=[l.length,0,0,0];l.forEach(x=>c[yTip(x)]++);if(D.tur&&!c[D.tur])D.tur=0;
 if(!T.some(x=>x.length))return `<div class="empty">Bu başlıkta henüz video yok${o.son?"; aşağıdakiler işinize yarayabilir":""}. İsterseniz yöneticiye yazarak video isteyin.<br><a class="btn ghost" style="margin-top:12px" href="#/yonetici">Yöneticiye yaz</a></div>`;
 const ara=l.length>=30;if(!ara)D.q=""
 if(D.k>=0&&!l.some(x=>(!D.tur||yTip(x)===D.tur)&&yKonu(x,D.k)))D.k=-1;
 const mod=yModSec(l),sec=seciciler([yKonuSec(l),mod]);
 return `<div class="yfil"><div class="chips" id="ydilc" role="tablist" aria-label="Video dili">${YDILAD.map((t,i)=>`<button class="chip ${D.dil===i?"on":""}" role="tab" aria-selected="${D.dil===i}" onclick="AR.yDil(${i})">${t} (${bin(T[i].length)})</button>`).join("")}</div>
 ${ara?`<div class="search ysuz">${svg("search")}<input id="yqs" type="search" placeholder="${o.kok==="moto"||o.kok==="telefon"?"Modelinizi ya da arızayı yazın":"Bu listede ara"}" aria-label="Bu listede ara" value="${esc(D.q)}" oninput="AR.ySuz(this.value)"></div>`:""}
 <div class="chips ince" id="yturc" style="flex-wrap:wrap">${turCipleri(c,D.tur,i=>`AR.yTur(${i})`)}</div></div>
 ${sec}
 <div id="ylst">${yLst()}</div>`}
function yCiz(){const e=$("#yblok");if(!e)return;const s=[...document.querySelectorAll("#yblok .chips")].map(c=>c.scrollLeft);e.innerHTML=yBlok();[...document.querySelectorAll("#yblok .chips")].forEach((c,i)=>{c.scrollLeft=s[i]||0});cipKay($("#ydilc"));ozDoldur(e)}
/* Bölüm hakkında yorum: model yorumlarıyla aynı biçim */
function yorumKart(key,ad){const cm=comments(key);
 return `<h2>${esc(ad)} hakkında yorumlar (${cm.length})</h2><div class="card">
  <label for="cm" style="margin-top:0">Yorumunuz</label><textarea id="cm" placeholder="Neyi nasıl yaptınız? Örn. Evde kendim yaptım, parçayı şuradan aldım."></textarea>
  ${filePick("cp","image/*","Fotoğraf Ekle")}
  <button class="btn" style="margin-top:12px" onclick="AR.addComment('${esc(key)}')">Yorumu kaydet</button>
  <p class="sub" style="margin:8px 0 0">Yorumlar şimdilik yalnızca bu telefonda saklanır.</p>
  ${cm.map((c,k)=>`<div class="comment"><div class="who">${day(c.t)}</div><div style="white-space:pre-wrap">${linkify(c.m)}</div>${c.img?`<img src="${esc(c.img)}" alt="Eklediğiniz fotoğraf">`:""}<button class="link" onclick="AR.delComment('${esc(key)}',${k})">Sil</button></div>`).join("")}</div>`}
/* ---------- bir bölümün marka, arıza kodu ve sık arıza sayfaları ---------- */
function AltMarka(d){if(yBekle("ev",d.ad))return;const a=d.id,V=YVERI.ev,l=ySira("ev",[a]).map(i=>V.v[i]),t=secTur,v=l.filter(x=>!t||x.tur===t),B=ALTM[a]||[],K=KODLAR[a];
 const say=B.map(m=>[m,v.filter(x=>altUyar(x,m)).length]),diger=v.filter(x=>!B.some(m=>altUyar(x,m))).length;
 const kodN=K?Object.values(K.markalar||{}).reduce((n,x)=>n+x.kodlar.length,0):0;
 app.innerHTML=`${dBas(d,ustAdi(d))}${uyariKart(a)}${konuKutu(d,v)}<div class="izgara">${kutu(`#/ev/${a}/tumu`,"tumu","mavi","Tümü",v.length)}${B.length?kutu(`#/ev/${a}/m-diger`,"digerm","gri","Diğer",diger):""}${kodN?kutu(`#/ev/${a}/kodlar`,"kalkan","turuncu","Arıza Kodları",kodN):""}${K&&K.sik.length?kutu(`#/ev/${a}/sik`,"anahtar","turuncu","Sık Arızalar",K.sik.length):""}${say.filter(x=>x[1]).map(([m,n])=>msatir(`#/ev/${a}/m-${altSlug(m)}`,altSlug(m),m,n)).join("")}</div>`}
function konuKutu(d,v){const K=EVKONU[d.id];if(!K)return "";const s=K.map(([ad],i)=>[ad,i,v.filter(x=>konuRe(d.id,i).test(norm(x.ad))).length]).filter(x=>x[2]>2&&!konuGizli(x[0]));if(!s.length)return "";
 return `<h2>Konular</h2><div class="konular">${s.map(([ad,i,n])=>`<a href="#/ev/${d.id}/k-${i}"><b>${esc(ad)}</b><small>${bin(n)} video</small></a>`).join("")}</div><h2>Markalar</h2>`}
function KodSayfa(d){const K=KODLAR[d.id],M=Object.entries(K.markalar).sort((a,b)=>a[0].localeCompare(b[0],"tr"));
 app.innerHTML=`${dBas({...d,ad:"Arıza Kodları"},d.ad)}${uyariKart(d.id)}<p class="sub">Markanıza dokunun. Kodlar seriye göre değişebilir; emin olmak için cihazınızın kılavuzuna bakın.</p>
 <div class="search"><input type="search" placeholder="Kod yazın, örnek: E18" aria-label="Kod ara" oninput="AR.kodAra(this.value)"></div>
 ${M.map(([m,x])=>`<details class="motor kodm"><summary><b>${esc(m)}</b><span class="sub">${x.kodlar.length} kod</span></summary>${x.not?`<p class="sub">${esc(x.not)}</p>`:""}${x.kodlar.map(([k,a,c])=>`<div class="kodsat" data-k="${esc(k.toLowerCase().replace(/\s/g,""))}"><b>${esc(k)}: ${esc(a)}</b><p>${esc(c)}</p><a class="link" href="#/ev/${d.id}/${(ALTM[d.id]||[]).some(b=>m.includes(b))?"m-"+altSlug(ALTM[d.id].find(b=>m.includes(b))):"tumu"}">Videoları gör</a></div>`).join("")}</details>`).join("")}`}
function kodAra(q){q=q.toLowerCase().replace(/\s/g,"");document.querySelectorAll(".kodm").forEach(d=>{let n=0;d.querySelectorAll(".kodsat").forEach(s=>{const u=!q||s.dataset.k.includes(q);s.hidden=!u;if(u)n++});d.hidden=!n;d.open=!!q&&n>0})}
function SikSayfa(d){const K=KODLAR[d.id];
 app.innerHTML=`${dBas({...d,ad:"Sık Arızalar"},d.ad)}${uyariKart(d.id)}<p class="sub">Genel bilgidir. Gaz, kart ya da yüksek elektrik gerektiren işte yetkili servis çağırın.</p>${K.sik.map(([b,be,ne,ya])=>`<details class="motor"><summary><b>${esc(b)}</b></summary><p><b>Belirti:</b> ${esc(be)}</p><p><b>Olası neden:</b> ${esc(ne)}</p><p><b>Ne yapılır:</b> ${esc(ya)}</p></details>`).join("")}<a class="btn ghost" href="#/ev/${d.id}/tumu">Çözüm videolarını gör</a>`}
/* ---------- adresler ---------- */
function EvSayfa(p){const [a,m]=p;if(!a)return BolumAna("ev");if(a==="ara")return yAra("ev");if(a==="kayit")return Kayitlar("ev");
 const tum={id:"tumu",ad:"Tüm videolar",s:"tumu",r:"mavi"};
 if(a==="tumu")return yListe({b:"ev",yol:"ev/tumu",ad:"Tüm videolar",ls:AGAC.flatMap(d=>yapraklari(DUGUM[d[0]])),bas:dBas(tum,BOLUM.ev.ad)});
 const d=DUGUM[a];if(!d)return NotFound();
 if(!m){if(d.c==="m")return MarkaSec(d);if(d.c)return AltSec(d);if(ALTM[a]||KODLAR[a])return AltMarka(d);return yListe({b:"ev",kok:"urun",konu:a,yol:"ev/"+a,ad:d.ad,ls:[a],bas:dBas(d,ustAdi(d)),uy:uyariKart(a)})}
 const g=(ls,ad,yol=`ev/${a}/${m}`,ek)=>yListe({b:"ev",...ek,yol,ad,ls,bas:dBas({...d,ad},d.ad),uy:uyariKart(a)});
 if(!d.c&&(ALTM[a]||KODLAR[a])){if(m==="kodlar"&&KODLAR[a])return KodSayfa(d);if(m==="sik"&&KODLAR[a])return SikSayfa(d);
  if(/^k-\d+$/.test(m)){const i=+m.slice(2),K=(EVKONU[a]||[])[i];if(!K)return NotFound();return yListe({b:"ev",kok:"urun",yol:`ev/${a}/${m}`,ad:K[0],ls:[a],suz:x=>konuRe(a,i).test(norm(x.ad)),bas:dBas({...d,ad:K[0]},d.ad),uy:uyariKart(a)})}
  if(m==="tumu")return yListe({b:"ev",kok:"urun",konu:a,yol:`ev/${a}/tumu`,ad:d.ad,ls:[a],bas:dBas({...d,ad:"Tümü"},d.ad),uy:uyariKart(a)});
  const mk=(ALTM[a]||[]).find(k=>m==="m-"+altSlug(k));
  if(mk||m==="m-diger"){const ad=mk||"Diğer",o={b:"ev",kok:"urun",yol:`ev/${a}/${m}`,ad,ls:[a],suz:x=>mk?altUyar(x,mk):!ALTM[a].some(k=>altUyar(x,k)),bas:dBas({...d,ad},d.ad),uy:uyariKart(a)};return evGrup(o,a,p[2],t=>dBas({...d,ad:t},`${d.ad} · ${ad}`))}}
 if(m==="tumu"&&d.c)return g(yapraklari(d),"Tümü");
 if(m==="genel"&&d.g)return g([d.g[0]],GENELLISTE[d.g[0]][1]);
 if(d.c==="m"){const alt=p[2],k=m==="diger"?null:MARKALIST[a].find(x=>x[0]===m);if(m!=="diger"&&!k)return NotFound();
  const ad=k?k[1]:"Diğer",o={b:"ev",kok:a,yol:`ev/${a}/${m}`,ad,ls:[`${a}/${m}`],uy:uyariKart(a),...(k?{marka:ad,bas:mBas(k,d.ad),son:markaEk(k,a,"ev",`#/ev/${a}/diger`)}:{diger:1,bas:dBas({...d,ad},d.ad)})};
  return evGrup(o,a,alt,t=>dBas({...d,ad:t},ad==="Diğer"?d.ad:`${d.ad} · ${ad}`))}
 NotFound()}
const mBas=(k,ust)=>`<header class="top">${backBtn}<div class="badge" aria-hidden="true" style="background:${mrenk(k[0])};width:42px;height:42px;font-size:14px;margin:0">${esc(mkisa(k[1]))}</div><div><div class="sub">${esc(ust)}</div><h1 class="orta">${esc(k[1])}</h1></div></header>`;
/* Az videosu olan marka: aynı üretici grubunun markaları, markanın öbür videoları ve her markada işe yarayanlar */
const GRUPLAR=[["arcelik","beko","grundig","altus","arctic","blomberg","dawlance","defy","elektrabregenz","flavel","leisure"],["vestel","regal","seg","finlux","vestfrost"],["bosch","siemens","profilo","gaggenau"],["haier","candy","hoover"],["tcl","iffalcon"]];
/* Adı başka bir anlama da gelen markalar başlıkta aranmaz */
const BELIRSIZ=new Set(["nova","beta","force","total","rapid","kama","hans","brio","conti","leisure","sola","hero","falcon","elta","proter","saba","schock","silverline","lenox","norton","fischer","sgs","sym","skil","retta","tesa"]);
function markaEk(k,kok,b,h){if(k[2][0]>=8||!YVERI[b])return "";const V=YVERI[b],ls=`${kok}/${k[0]}`,ad=kok==="moto"?"motosiklet":DUGUM[kok].ad;let o="",ek=[];
 const G=kok==="tv"?GRUPLAR.find(g=>g.includes(k[0])):null,gm=G?G.map(s=>MARKALIST.tv.find(m=>m[0]===s)).filter(m=>m&&m!==k&&m[2][0]):[];
 if(gm.length)o+=`<h2>Aynı üretici grubunun markaları</h2><p class="sub" style="margin:0 0 8px">Aynı gruptan oldukları için onların videoları da işinize yarayabilir.</p><div class="izgara">${gm.map(m=>mkutu(`#/ev/tv/${m[0]}`,m,0)).join("")}</div>`;
 if(!BELIRSIZ.has(k[0])){const re=new RegExp("(^|[^\\p{L}\\d])"+k[1].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}\\d])","u");ek=V.v.filter(x=>!x.yok&&!x.dis&&!x.l.includes(ls)&&re.test(x.ad)).sort((x,y)=>x.yab-y.yab)}
 if(ek.length)o+=`<h2>${esc(k[1])} markasının öbür videoları (${bin(ek.length)})</h2><div class="vlist">${ek.slice(0,8).map(x=>yKart(x,listeYol(x.l[0]),listeAd(x.l[0]))).join("")}</div>${ek.length>8?`<button class="btn ghost" style="margin-top:10px" onclick="AR.yAraGit('${b}','${esc(k[1]).replace(/'/g,"")}')">Hepsini gör (${bin(ek.length)})</button>`:""}`;
 const al=kok==="alet",dl=al?["manuel","sarjli","elektrikli"]:[`${kok}/diger`],T=ySira(b,dl).map(i=>V.v[i]).filter(x=>!x.dis),D=T.filter(x=>!x.yab&&x.tur===1&&!ek.slice(0,8).includes(x));
 if(D.length>3)o+=`<h2>${al?"El aletleri için genel videolar":`Her marka ${esc(kok==="tv"?"TV":ad.toLocaleLowerCase("tr"))} için işe yarayanlar`}</h2><div class="vlist">${D.slice(0,8).map(x=>yKart(x,listeYol(dl.includes(x.l[0])?x.l[0]:dl[0]),"")).join("")}</div><a class="btn ghost" style="margin-top:10px" href="${al?"#/ev/elaletleri/tumu":h}">${al?"El aletleri listesinin":"Diğer listesinin"} hepsi (${bin(T.length)})</a>`;
 return o}
/* Uzun motosiklet listeleri tek sıra hâlinde değil, konu kutularıyla açılır */
const motoMarka=ad=>yModelAd(ad,{kok:"moto",diger:1}).replace(/-\d+$/,"");
function motoKonular(o,a){const V=YVERI.moto,l=ySira("moto",o.ls).map(i=>V.v[i]).filter(x=>!secTur||x.tur===secTur);
 let marka="";
 if(a==="diger"||a==="atv"){const c=new Map();l.forEach(x=>{const m=motoMarka(x.ad);if(m&&!/^(Arazi|Kros|Cub|Spor|Elektrikli|Scooter|Motosiklet|Motor)/.test(m))c.set(m,(c.get(m)||0)+1)});
  const s=[...c].filter(x=>x[1]>4).sort((x,y)=>alfa(x[0],y[0]));
  if(s.length>1)marka=`<h2>${a==="atv"?"ATV Markaları":"Diğer Markalar"}</h2><div class="izgara">${s.map(([m,n])=>msatir(`#/moto/${a}/b-${encodeURIComponent(m)}`,m.toLowerCase(),m,n)).join("")}</div>`}
 return grupSayfa(o,"moto",`#/moto/${a}`,l,marka)}
/* Uzun video listesi: Tümü, konu kutuları ve kalanlar için "Diğer" */
/* Tanıtım başlıkları ayrı kutu olmaz, o videolar "Diğer"e girer */
const konuGizli=ad=>/Tanıtım/.test(ad),konuKalan=a=>x=>{const t=norm(x.ad);return !EVKONU[a].some((k,i)=>!konuGizli(k[0])&&konuRe(a,i).test(t))};
const konuSim=(a,i)=>a==="moto"?["l-mk-"+i,"gri"]:a==="ismak"?[["l-mk-2","l-mk-0","l-mk-5","l-is-hidrolik","l-is-ekskavator","l-mk-10","l-mk-3","l-is-forklift"][i]||"anahtar","gri"]:["anahtar","turuncu"];
function grupSayfa(o,ka,href,l,ek="",enaz=40){const K=EVKONU[ka];if(!K||l.length<enaz)return false;
 const say=K.map((k,i)=>konuGizli(k[0])?0:l.filter(x=>konuRe(ka,i).test(norm(x.ad))).length),kalan=l.filter(konuKalan(ka)).length;
 const kt=(i,ad,n)=>kutu(`${href}/k-${i}`,...konuSim(ka,i),ad,n);
 app.innerHTML=`${o.bas}${o.uy||""}<div class="izgara">${kutu(`${href}/tumu`,"tumu","mavi","Tümü",l.length)}</div><h2>Konular</h2><div class="izgara">${K.map((k,i)=>say[i]?kt(i,k[0],say[i]):"").join("")}${kalan?kt(K.length,"Diğer",kalan):""}</div>${ek}${o.son||""}${yorumKart("bolum-"+o.yol.replace(/\//g,"--"),o.ad)}`;
 a11y(app);return true}
/* Ev listeleri (marka, "Diğer"): aynı konu düzeni; alt adres /tumu ya da /k-<sıra> */
function evGrup(o,ka,alt,basK){if(yBekle("ev",o.ad))return;const K=EVKONU[ka];
 if(!alt){const V=YVERI.ev,l=ySira("ev",o.ls).map(i=>V.v[i]).filter(x=>(!secTur||x.tur===secTur)&&(!o.suz||o.suz(x)));
  if(grupSayfa(o,ka,"#/"+o.yol,l))return;return yListe(o)}
 if(alt==="tumu")return yListe({...o,yol:o.yol+"/tumu",son:""});
 const n=/^k-(\d+)$/.exec(alt);if(!n||!K||+n[1]>K.length)return NotFound();
 const i=+n[1],ad=i<K.length?K[i][0]:"Diğer",kalan=konuKalan(ka),onceki=o.suz;
 return yListe({...o,konu:"",yol:`${o.yol}/${alt}`,ad,son:"",bas:basK(ad),suz:x=>(!onceki||onceki(x))&&(i<K.length?konuRe(ka,i).test(norm(x.ad)):kalan(x))})}
function MotoSayfa(p){const [a,alt]=p;if(!a)return BolumAna("moto");if(a==="ara")return yAra("moto");if(a==="kayit")return Kayitlar("moto");
 let o;const g=(ad,s,r,ls,ek)=>({b:"moto",konu:"moto",...ek,yol:"moto/"+a,ad,ls,bas:dBas({ad,s,r},BOLUM.moto.ad),uy:uyariKart("moto")});
 if(a==="tumu")return yListe(g("Tüm videolar","tumu","mavi",markaYap("moto",MARKALIST.moto).concat("moto/atv")));
 if(a==="diger")o=g("Diğer","digerm","gri",["moto/diger"],{kok:"moto",diger:1});else if(a==="atv")o=g("ATV’ler","atv","turuncu",["moto/atv"],{kok:"moto",diger:1});
 else{const k=MARKALIST.moto.find(x=>x[0]===a);if(!k)return NotFound();
  o={b:"moto",kok:"moto",konu:"moto",marka:k[1],yol:"moto/"+a,ad:k[1],ls:["moto/"+a],bas:mBas(k,BOLUM.moto.ad),uy:uyariKart("moto")};o.son=markaEk(k,"moto","moto","#/moto/diger")}
 if(yBekle("moto",o.ad))return;
 if(!alt){if(motoKonular(o,a))return;return yListe(o)}
 if(alt==="tumu")return yListe({...o,yol:o.yol+"/tumu",son:""});
 const bas=(ad,id="b-moto")=>dBas({ad,id,r:"gri"},o.ad),kon=/^k-(\d+)$/.exec(alt);
 if(kon){const i=+kon[1],K=EVKONU.moto;if(i>K.length)return NotFound();const ad=i<K.length?K[i][0]:"Diğer";
  return yListe({...o,konu:"",yol:`moto/${a}/${alt}`,ad,son:"",bas:bas(ad,"mk-"+i),suz:i<K.length?x=>konuRe("moto",i).test(norm(x.ad)):konuKalan("moto")})}
 if(alt.startsWith("b-")){let ad;try{ad=decodeURIComponent(alt.slice(2))}catch(e){return NotFound()}
  return yListe({...o,yol:`moto/${a}/${alt}`,ad,son:"",bas:bas(ad),suz:x=>motoMarka(x.ad)===ad})}
 NotFound()}
/* ---------- arama ---------- */
const YES={supompasi:"dalgıç pompa su motoru kuyu",kaynak:"elektrik kaynağı argon gazaltı",kisiselbakim:"fön saç kesme sakal tıraş",basincli:"oto yıkama karcher",fermuar:"çanta fermuar",akvaryum:"balık filtre",tv:"televizyon ekran",telefon:"cep telefonu akıllı telefon",dizustu:"laptop notebook",masaustu:"pc bilgisayar kasa",kettle:"su ısıtıcı ketıl",supurge:"elektrik süpürgesi",dikey:"şarjlı süpürge",kapipencere:"kapı pencere pvc sineklik kilit menteşe",tesisat:"musluk batarya sifon klozet boru petek kalorifer lavabo",elektrik:"priz anahtar sigorta kablo",gamer:"oyun konsol playstation xbox joystick klavye",hizar:"testere motorlu ağaç kesme",guvenlik:"alarm kamera kilit",uydu:"çanak anten receiver",capa:"çapa motoru",sofben:"termosifon su ısıtıcı",kompozitoyuncak:"maket model reçine",terstavan:"asma tavan alçıpan",airfryer:"yağsız fritöz",klima:"hava temizleyici nem"};
let yQ={ev:"",moto:""};
function yAra(b){app.innerHTML=`<header class="top">${backBtn}<div class="search" style="flex:1;margin:0"><input id="yq" type="search" placeholder="${esc(BOLUM[b].ara)}" aria-label="${esc(BOLUM[b].ad)} içinde ara" value="${esc(yQ[b])}"></div></header><div id="yres"></div>`;
 const q=$("#yq");q.oninput=()=>{yQ[b]=q.value;yAraYaz(b)};if(!yQ[b])q.focus({preventScroll:true});yAraYaz(b);
 if(!YVERI[b])yVeri(b).then(()=>{if($("#yq")===q)yAraYaz(b)},()=>{const e=$("#yres");if(e&&$("#yq")===q)e.innerHTML=`<div class="empty">Videolar yüklenemedi. İnternet bağlantınızı kontrol edin.</div>`})}
function yAraYaz(b){const e=$("#yres"),s=norm(yQ[b]).trim();if(!e)return;if(s.length<2){e.innerHTML=`<p class="sub">En az iki harf yazın. Örn. ${b==="ev"?"“buzdolabı soğutmuyor”, “musluk”, “samsung tv”":"“zincir”, “CBF 150”, “karbüratör”"}.</p>`;return}
 const w=s.split(/\s+/),uy=t=>w.every(x=>t.includes(x));let kat;
 if(b==="ev")kat=Object.values(DUGUM).filter(d=>uy(norm(d.ad+" "+(YES[d.id]||"")))).map(d=>kutu(`#/ev/${d.id}`,d.s,d.r,d.ad,d.n[0])).concat(["tv","telefon","alet"].flatMap(k=>MARKALIST[k].filter(m=>uy(norm(m[1]+" "+DUGUM[k].ad+" "+(YES[k]||"")))).map(m=>mkutu(`#/ev/${k}/${m[0]}`,[m[0],m[1]+" "+(k==="alet"?"aletleri":DUGUM[k].ad),m[2]],0,`ev/${k}/${m[0]}`))));
 else kat=MARKALIST.moto.filter(m=>uy(norm(m[1]))).map(m=>mkutu(`#/moto/${m[0]}`,m,0)).concat(uy("atv ler")?[kutu("#/moto/atv","atv","turuncu","ATV’ler",ATVSAYI[0])]:[]);
 const V=YVERI[b];let h=kat.length?`<h2>${BOLUM[b].liste}</h2><div class="izgara">${kat.slice(0,9).join("")}</div>`:"";
 if(!V)h+=`<div class="empty">Videolar aranıyor…</div>`;
 else{V.v.forEach(x=>{if(!x.q)x.q=norm(x.ad+" "+x.l.map(l=>listeAd(l)+" "+(YES[l.split("/")[0]]||"")).join(" "))});
  /* Başlığında geçenler önce, yalnızca kategorisinde geçenler sonra */
  const l=V.v.filter(x=>!x.yok&&uy(x.q)),bas=l.filter(x=>uy(norm(x.ad))),son=bas.concat(l.filter(x=>!bas.includes(x))),r=son.filter(x=>!x.yab&&!x.dis).concat(son.filter(x=>x.yab&&!x.dis),son.filter(x=>x.dis)),n=yAn;
  h+=r.length?`<h2>Videolar (${bin(r.length)})</h2><div class="vlist">${r.slice(0,n).map(x=>yKart(x,listeYol(x.l[0]),listeAd(x.l[0])+(x.dis?" · Dailymotion’da açılır":""))).join("")}</div>${r.length>n?`<button class="btn ghost" style="margin-top:10px" onclick="AR.yAraCok('${b}')">Daha fazla göster (kalan ${bin(r.length-n)})</button>`:""}`:kat.length?"":`<div class="empty">“${esc(yQ[b])}” için sonuç bulunamadı. Daha kısa yazmayı deneyin.</div>`}
 e.innerHTML=h;ozDoldur(e)}
let yAn=YSAYFA;
const listeYol=l=>l.startsWith("moto/")||l.startsWith("ismak/")?l:GENELLISTE[l]?`ev/${GENELLISTE[l][0]}/genel`:"ev/"+l;
/* ---------- video sayfası ---------- */
function Izle(k,yol){k=String(k||"");const m=/^([ydmztlso])([\w-]{5,24})$/.exec(k);if(!m||!VPL[m[1]].re.test(m[2]))return NotFound();
 const b=String(yol||"").startsWith("moto")?"moto":String(yol||"").startsWith("ismak")?"ismak":"ev";if(yBekle(b,"Video"))return;let V=YVERI[b],i=V.kim.get(k);
 if(i===undefined){const d=b==="ev"?"moto":"ev";if(yBekle(d,"Video"))return;V=YVERI[d];i=V.kim.get(k);if(i===undefined)return NotFound()}
 const x=V.v[i],P=VPL[x.p],key=x.p+":"+x.id,cm=vcomments(key),l=x.l.find(y=>listeYol(y)===yol)||x.l[0],kay=kayitli(k),
 es=(V.l[l]||[]).map(j=>V.v[j]).filter(y=>!y.yok&&!y.dis&&y!==x&&y.yab===x.yab),
 /* Benzerler: adı en çok benzeyen (aynı model, aynı iş) videolar önce */
 soz=t=>new Set(norm(t).split(/[^\p{L}\d]+/u).filter(w=>w.length>2||/\d/.test(w))),xs=soz(x.ad),benzer=es.map((y,j)=>{let n=0;soz(y.ad).forEach(w=>{if(xs.has(w))n++});return[n,j,y]}).sort((p,q)=>q[0]-p[0]||p[1]-q[1]).slice(0,6).map(p=>p[2]);
 app.innerHTML=`<header class="top${x.yab?" yab":""}"${ozVar(x)?` data-oz="${x.k}"`:""}>${backBtn}<div><div class="sub">${x.yab?"Yabancı video":"Türkçe video"}, ${YTIPAD[yTip(x)].toLocaleLowerCase("tr")}</div><h1 style="font-size:18px">${esc(x.ad)}</h1>${x.yab||x.cf?`<div class="sub oz">${esc(YOZ(x))}</div>`:""}</div></header>
 ${P.dis?`<a class="vframe vdis" href="${esc(P.url(x.id))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(P.ad)}${P.da||"’da"} izle">${P.img?`<img src="${P.img(x.id)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:""}<span class="oyn" aria-hidden="true"></span></a>
 <p class="sub vnot" style="margin:0 0 8px">Bu video uygulamanın içinde oynamaz. Resme dokununca ${esc(P.ad)} sitesinde açılır.</p>`
 :`<div class="vframe"><iframe src="${P.emb(x.id)}" title="${esc(x.ad)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`}
 <div class="btns"><button class="btn${kay?"":" ghost"}" id="kybtn" aria-pressed="${kay}" onclick="AR.kaydet('${k}')">${kay?"Kaydedildi ✓":"Kaydet"}</button>${paylasBtn(k)}<a class="disac" href="${esc(P.url(x.id))}" target="_blank" rel="noopener noreferrer">${esc(P.ad)}${P.da||"’da"} aç</a></div>
 ${uyariKart(l)}
 ${benzer.length?`<h2>${esc(listeAd(l))} videoları</h2><div class="vlist">${benzer.map(y=>yKart(y,listeYol(l),"")).join("")}</div><a class="btn ghost" style="margin-top:10px" href="${listeHref(l)}">Hepsini gör (${bin((V.l[l]||[]).length)})</a>`:""}
 <h2>Bu videonun yorumları (${cm.length})</h2>
 <div class="card"><label for="vcm" style="margin-top:0">Yorumunuz</label><textarea id="vcm" placeholder="İşe yaradı mı? Örn. Aynısını evde yaptım, yarım saat sürdü."></textarea>
  ${filePick("vcp","image/*","Fotoğraf Ekle")}
  <button class="btn" style="margin-top:12px" onclick="AR.addVComment('${key}')">Yorumu kaydet</button>
  <p class="sub" style="margin:8px 0 0">Yorumlar şimdilik yalnızca bu telefonda saklanır.</p>
  ${cm.map((c,j)=>`<div class="comment"><div class="who">${day(c.t)}</div><div style="white-space:pre-wrap">${linkify(c.m)}</div>${c.img?`<img src="${esc(c.img)}" alt="Eklediğiniz fotoğraf">`:""}<button class="link" onclick="AR.delVComment('${key}',${j})">Sil</button></div>`).join("")}</div>`;
 sonEkle(k);ozDoldur(app);const vn=app.querySelector("[data-yk]");if(vn)ytMeta(vn.dataset.yk).then(r=>{if(vn.isConnected&&(r.kapali||r.yok))vn.textContent=r.yok?"Bu video sahibi tarafından kaldırılmış olabilir.":"Video sahibi başka sitelerde oynatılmasına izin vermiyor; “YouTube’da aç” bağlantısıyla izleyebilirsiniz."})}
/* ---------- kaydettiklerim (bütün bölümler) ---------- */
const kayitlar=()=>read("kayit",[]),kayitli=k=>kayitlar().some(x=>x.k===k);
let kayB="";
function Kayitlar(b){const l=kayitlar();if(b)kayB="";const F=kayB||b||"",A={ev:"Evdeki Usta",araba:"Araba",moto:"Motosiklet"},g=F&&F!=="hepsi"?l.filter(x=>x.b===F):l;
 app.innerHTML=`<header class="top">${b==="araba"||!b?backBtn:""}<h1>Kaydettiklerim</h1></header><div id="kybl">${kayBlok(F||"hepsi")}</div>`}
function kayBlok(F){return kayUst(F)+sonBlok()}
function kayUst(F){const l=kayitlar(),A={hepsi:"Hepsi",ev:"Evdeki Usta",araba:"Araba",moto:"Motosiklet"},g=F==="hepsi"?l:l.filter(x=>x.b===F);
 if(!l.length)return `<div class="empty">Henüz video kaydetmediniz.<br>Bir videoyu açıp “Kaydet” düğmesine basın; burada durur.</div>`;
 return `<div class="chips">${Object.entries(A).map(([k,t])=>`<button class="chip ${F===k?"on":""}" onclick="AR.kayF('${k}')">${t} (${k==="hepsi"?l.length:l.filter(x=>x.b===k).length})</button>`).join("")}</div>
 ${g.length?`<div class="vlist">${g.map(x=>{const P=VPL[x.k[0]],id=x.k.slice(1),im=yKapak({p:x.k[0],id});return `<div class="kysat"><a class="vcard" href="${esc(x.h)}"><div class="vt"><div class="t">${esc(x.ad)}</div><div class="sub">${A[x.b]}</div></div><div class="vth">${im}${x.s>0?`<span class="vsure">${sure(x.s)}</span>`:""}</div></a><button class="link" onclick="AR.kaydet('${x.k}',1)" aria-label="${esc(x.ad)} kaydını sil">Sil</button></div>`}).join("")}</div>`:`<div class="empty">Bu bölümden kaydettiğiniz video yok.</div>`}
 <p class="sub" style="margin-top:12px">Kaydettikleriniz yalnızca bu telefonda durur; yedek alınca onlar da yedeklenir.</p>`}
function sonBlok(){const l=sonlar();if(!l.length)return "";
 return `<h2>Son izledikleriniz</h2><div class="vlist">${l.slice(0,10).map(x=>{const P=VPL[x.k[0]];return `<a class="vcard" href="${esc(x.h)}"><div class="vt"><div class="t">${esc(x.ad)}</div></div><div class="vth">${yKapak({p:x.k[0],id:x.k.slice(1)})}${x.s>0?`<span class="vsure">${sure(x.s)}</span>`:""}</div></a>`}).join("")}</div><button class="link" onclick="AR.sonSil()">Geçmişi temizle</button>`}

/* ---------- Garajım: ev eşyaları ---------- */
const esyalar=()=>read("esya",[]);
const esyaTur=k=>k==="moto"?"Motosiklet":(DUGUM[k]||{}).ad||"Eşya";
const esyaKok=k=>{let d=DUGUM[k];while(d&&d.ust)d=DUGUM[d.ust];return d?d.id:""};
const esyaRes=k=>{const d=DUGUM[k];return d?ikn("l-"+d.id,28):ikn("l-b-moto",28)};
const SIKESYA=["camasir","bulasik","buzdolabi","firin","tv","robotsupurge","supurge","mikser","blender","klima","kombi","utu","kahve","telefon","bilgisayar"];
const garSecim=(h,sim,ad)=>`<a class="gsat" href="${h}"><span class="gres">${ikn(sim,28)}</span><span class="gad"><b>${esc(ad)}</b></span></a>`;
function garListe(q){const s=norm(q||"").trim(),l=s?Object.values(DUGUM).filter(d=>!d.c&&norm(d.ad+" "+(YES[d.id]||"")).includes(s)):SIKESYA.map(k=>DUGUM[k]).filter(Boolean);
 return (s?"":garSecim("#/arac-ekle","l-b-araba","Araba")+garSecim("#/garaj/ekle/moto","l-b-moto","Motosiklet"))+l.slice(0,30).map(d=>garSecim(`#/garaj/ekle/${d.id}`,"l-"+d.id,d.ad)).join("")||`<div class="empty">Bulunamadı. Daha kısa yazın.</div>`}
function GarEkle(k){
 if(k&&(k==="moto"||DUGUM[k])){app.innerHTML=`<header class="top">${backBtn}<h1>${esc(esyaTur(k))}</h1></header>
  <label for="gad">Markası ve modeli (yazarsanız birebir video buluruz)</label><input type="text" id="gad" maxlength="40" placeholder="Örn. Arçelik 9123">
  <button class="btn gekle" style="margin-top:14px" onclick="AR.esyaEkle('${k}')">Garajıma ekle</button>`;return}
 app.innerHTML=`<header class="top">${backBtn}<h1>Ne ekleyeceksiniz?</h1></header>
 <div class="search">${svg("search")}<input id="gq" type="search" placeholder="Mikser, ütü, televizyon…" aria-label="Eşya ara" oninput="AR.garAra(this.value)"></div>
 <div class="glist" id="gsec">${garListe("")}</div>`}
/* Eşyaya uyan videolar. Önce birebir (yazılan marka/model adı başlıkta geçen), sonra aynı tür;
   o türde hiç video yoksa ağaçta bir üstteki ailenin videoları. tam: listenin başındaki kaç tanesi birebir */
function esyaVideo(x){const b=x.k==="moto"?"moto":"ev",V=YVERI[b],bos={l:[],tam:0,ust:""};if(!V)return bos;
 const temiz=l=>l.filter(v=>v&&!v.yok&&!v.yab&&!v.dis);let l,ust="";
 if(b==="moto")l=temiz(V.v);else{let d=DUGUM[x.k];if(!d)return bos;l=temiz(ySira(b,yapraklari(d)).map(i=>V.v[i]));
  while(!l.length&&d.ust){d=DUGUM[d.ust];ust=d.ad;l=temiz(ySira(b,yapraklari(d)).map(i=>V.v[i]))}}
 const w=norm(x.ad||"").split(/\s+/).filter(w=>w.length>1);if(!w.length||ust)return{l,tam:0,ust};
 const hep=l.filter(v=>w.every(k=>norm(v.ad).includes(k))),bir=l.filter(v=>!hep.includes(v)&&w.some(k=>k.length>2&&norm(v.ad).includes(k))),m=hep.concat(bir);
 return{l:m.concat(l.filter(v=>!m.includes(v))),tam:m.length,ust}}
const esyaAd=x=>x.ad?x.ad+" · "+esyaTur(x.k):esyaTur(x.k);
const esyaKart=(x,r,v)=>{const i=r.l.indexOf(v);return yKart(v,listeYol(v.l[0]),r.ust?"Benzer: "+r.ust:x.ad&&i>=r.tam?"Benzer: "+esyaTur(x.k):esyaAd(x))};
/* Garajdaki eşyalarla ilgili haberler; birebir haber yoksa o ailenin (bölümün) haberleri */
function esyaHaber(E){const ar=garageIds().map(i=>VARS[i]).filter(Boolean),kel=[];
 E.forEach(x=>{kel.push(norm(esyaTur(x.k)));const d=DUGUM[x.k];if(d&&d.ust)kel.push(norm(DUGUM[d.ust].ad));norm(x.ad||"").split(/\s+/).filter(w=>w.length>2).forEach(w=>kel.push(w))});
 ar.forEach(v=>kel.push(norm(v.brand.ad||v.brand.name||"")));
 const uy=n=>kel.some(k=>k&&new RegExp("(^|[^a-z0-9])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(norm(n.b)));
 const bol=new Set(E.map(x=>x.k==="moto"?"moto":"ev").concat(ar.length?["araba"]:[]));
 const tam=NLIST.filter(uy),aile=NLIST.filter(n=>!tam.includes(n)&&bol.has(n.bol||"araba"));return tam.concat(aile).slice(0,8)}
function GarEsya(i){const x=esyalar().find(e=>e.i===i);if(!x)return NotFound();if(yBekle(x.k==="moto"?"moto":"ev",esyaTur(x.k)))return;
 const r=esyaVideo(x),l=r.l,tum=x.k==="moto"?"#/moto":"#/ev/"+x.k;
 app.innerHTML=`<header class="top">${backBtn}<h1>${esc(x.ad||esyaTur(x.k))}</h1></header>
 <div class="vlist">${l.slice(0,15).map(v=>esyaKart(x,r,v)).join("")||`<div class="empty">Henüz video yok.</div>`}</div>
 <a class="btn ghost" style="margin-top:12px" href="${tum}">Bütün videoları gör</a>
 <button class="link" style="display:block;margin:16px auto;min-height:44px" onclick="AR.esyaSil('${x.i}')">Garajdan çıkar</button>`;ozDoldur(app)}
/* ---------- Keşfet: eşyalarla ilgili videolar döngü hâlinde ---------- */
let kTimer=null,tumHaber=false;
const karis=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
function kesfetVideo(bol){const h=location.hash,E=esyalar(),moto=bol==="moto"&&!E.length;
 const gerek=new Set(E.length?E.map(x=>x.k==="moto"?"moto":"ev"):[moto?"moto":"ev"]);
 Promise.all([...gerek].map(yVeri)).then(()=>{const e=$("#kvid");if(!e||location.hash!==h)return;
  let kart=[];const her=E.length?E:[{k:moto?"moto":"",ad:""}];
  const pay=Math.max(2,Math.ceil(12/(her.length+garageIds().length)));
  if(E.length||!garageIds().length)her.forEach(x=>{if(x.k){const r=esyaVideo(x),n=Math.min(r.tam,pay);
     karis(r.l.slice(0,n).concat(karis(r.l.slice(n,n+20)).slice(0,pay-n))).forEach(v=>kart.push(esyaKart(x,r,v)))}
   else ["camasir","bulasik","buzdolabi","tv","kombi","supurge"].forEach(k=>karis(esyaVideo({k}).l.slice(0,20)).slice(0,2).forEach(v=>kart.push(yKart(v,listeYol(v.l[0]),listeAd(v.l[0])))))});
  if(hazir)garageIds().forEach(id=>{const c=VARS[id];let cl=bVideos(c.brand,c.model).map(p=>p[0]).filter(v=>!yabanci(v));if(!cl.length)cl=tVideos(c.brand,c.model).map(o=>o.x).filter(v=>!yabanci(v));karis(cl.slice(0,30)).slice(0,pay).forEach(v=>kart.push(vcardH(v,`#/video/${v[0]}/${encodeURIComponent(vsid(v))}?b=${encodeURIComponent(c.brand.id+"/"+c.model.id)}`,vname(c))))});
  kart=karis(kart).slice(0,12);
  e.innerHTML=!kart.length?"":`<h2>${E.length||garageIds().length?"Eşyalarınız için videolar":"Videolar"}</h2><div class="vlist kdon" id="kdon">${kart.join("")}</div>${E.length||garageIds().length?"":`<a class="btn ghost" href="#/garaj/ekle">Kendi eşyanızı ekleyin</a>`}`;
  const hb=E.length||garageIds().length?esyaHaber(E):[];if(hb.length)e.insertAdjacentHTML("beforeend",`<h2>Eşyalarınız için haberler</h2><div class="vlist">${hb.map(n=>ncard(n,0)).join("")}</div>`);
  ozDoldur(e);ytFill(e);kDon()},()=>{})}
/* Şerit 4 saniyede bir kayar, sonda başa döner; dokunulunca bir süre durur */
function kDon(){clearInterval(kTimer);const b=$("#kdon");if(!b||b.children.length<2)return;let dur=0;
 const bekle=()=>{dur=Date.now()+8000};b.addEventListener("pointerdown",bekle);b.addEventListener("touchstart",bekle,{passive:true});b.addEventListener("wheel",bekle,{passive:true});
 kTimer=setInterval(()=>{if(!b.isConnected)return clearInterval(kTimer);if(Date.now()<dur||document.hidden)return;const w=b.firstElementChild.offsetWidth+12,son=b.scrollLeft+b.clientWidth>=b.scrollWidth-8;
  b.scrollTo({left:son?0:b.scrollLeft+w,behavior:"smooth"})},4000)}
