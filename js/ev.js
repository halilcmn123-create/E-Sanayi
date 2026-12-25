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
const INCELEME=/incele|tanıtım|kutu açılış|karşılaştır|denemesi/i,TAMIRLI=/tamir|onarım|değişim|arıza|söküm|sökme|bakım|kurulum|montaj|temizl|yenile/i;
const YTIPAD=["","Arıza ve tamir","Bakım","Diğer","İnceleme ve Tanıtım"],yTip=x=>x.tip||(x.tip=INCELEME.test(x.ad)&&!TAMIRLI.test(x.ad)?4:x.tur===1?turSinif(x.ad,0)||3:3);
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
 /* hiçbir bölümde olmayan (alakasız bulunup çıkarılan) video hiçbir yerde görünmez */
 v.forEach(x=>{if(!x.l.length){x.yok=1;kim.delete(x.k)}});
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
 ${araKutu()}
 <nav class="carsi kareler${gelistirici()?"":" uc"}" aria-label="Bölümler">${[...(gelistirici()?["parca"]:[]),"videolar","hakkinda","yonetici"].map(d).join("")}</nav>
 <a class="yoldabtn" href="#/acil"><svg viewBox="0 0 100 90" aria-hidden="true"><path class="lz" d="M50 5 95 84H5Z"/><path class="lc" d="M50 17 85 78H15Z"/><path class="lu" d="M45.5 36h9L52.5 60h-5Z"/><circle class="lu" cx="50" cy="69" r="5"/></svg><span><b>Yolda mı kaldınız?</b>Kurtarıcı çağır ›</span></a>${installCard()}`}
function Videolar(){const say={ev:BOLUMSAYI.ev[0],moto:BOLUMSAYI.moto[0],araba:ARABASAYI.t,ismak:BOLUMSAYI.ismak[0]},n=hazir?yaklasanlar().filter(x=>x.gid).length:0;
 const d=k=>{const b=BOLUM[k];return `<a class="dukkan d-${k}" href="#/${k}"><span class="tente" aria-hidden="true"></span><span class="dk"><b>${esc(b.ad)}</b><small>${esc(b.alt)}</small><span class="vitrin"><span class="vt-ic" aria-hidden="true">${b.vit.map(i=>ikn("l-"+i,25)).join("")}</span><span class="dk-say">${bin(say[k])} video</span></span></span>${k==="araba"&&n?`<span class="dk-uyari">${n} hatırlatma</span>`:""}</a>`};
 app.innerHTML=`<header class="top">${anaBtn}<h1>Videolar</h1></header>${araKutu()}<nav class="carsi" aria-label="Video bölümleri">${["ev","araba","ismak","moto"].map(d).join("")}</nav>`}
/* Henüz çalışmayan üyelik ve puan sisteminin planlanan kuralları (sunucu gerektirir) */
function Kurallar(){const b=(t,a)=>`<h2>${t}</h2><div class="card"><ul style="margin:0;padding-left:20px;line-height:1.6">${a.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;
 app.innerHTML=`<header class="top">${backBtn}<h1>Puan kuralları</h1></header>
 <div class="note"><b>Yakında.</b> Üyelik, video yükleme, puan ve satış henüz açık değildir. Aşağıdakiler planlanan kurallardır, açılıştan önce değişebilir.</div>
 ${b("Video yükleyenler için",["Ekranda görünen izlenme sayısı her tıklamayı sayar.","Puan yalnız üyelerin, ileri sarmadan baştan sona izlemesiyle kazanılır.","Her tam izlenme 0,25 puandır. 1 puan 1 TL’dir.","Puanı videoyu yükleyen alır.","Bir üye bir videodan yalnız bir kez puan kazandırır. Kendi izlemeniz sayılmaz.","Bir video en fazla 100 puan kazandırır.","Başkasının videosuna puan verilmez.","Sahte izlenme tespit edilirse puanlar silinir, hesap kapatılabilir."])}
 ${b("Üyelik",["Telefon ve e-posta zorunludur, ikisi de onaylanır.","Bir telefon, tablet veya bilgisayardan günde en fazla 1 hesapla giriş kabul edilir."])}
 ${b("Alışveriş güvenliği",["Ödeme, lisanslı bir ödeme şirketinin korumalı sistemiyle yapılır. E-Sanayi paranızı tutmaz.","Para, ürün teslim edildikten sonra satıcıya geçer.","İade, ödemede kullandığınız karta yapılır."])}`}
/* ---------- tek arama: üstteki kutu her şeyi arar ---------- */
let bulQ="",_pdiz=null,_bulT=0,_bulAc={};
const BUL_ORNEK=["buzdolabı soğutmuyor","fren balatası","kombi","musluk","samsung tv","P0300","triger"];
const sonAramalar=()=>LS.get("son_ara",[]);
function bulKaydet(){const q=bulQ.trim();if(q.length>1)LS.set("son_ara",[q,...sonAramalar().filter(x=>norm(x)!==norm(q))].slice(0,5))}
/* Eski bölüm aramalarının adresleri tek aramaya gelir */
const bulYonlen=()=>location.replace("#/bul");
/* Uygulamadaki tek arama: üstteki büyük kutu */
const araKutu=()=>`<button class="ustara" onclick="AR.yeniAra();AR.go('#/bul')">${svg("search")}<span>Ne arıyorsunuz?</span></button>`;
function Bul(){app.innerHTML=`<header class="top">${backBtn}<div class="search" style="flex:1;margin:0"><input id="bq" type="search" placeholder="Ne arıyorsunuz?" aria-label="Her yerde ara" value="${esc(bulQ)}"></div></header><div id="bres"></div>`;
 const q=$("#bq");q.oninput=()=>{bulQ=q.value;_bulAc={};clearTimeout(_bulT);_bulT=setTimeout(bulYaz,160)};q.onkeydown=e=>{if(e.key==="Enter"){bulKaydet();q.blur()}};$("#bres").onclick=e=>{if(e.target.closest("a,.row,.card"))bulKaydet()};if(!bulQ)q.focus({preventScroll:true});bulYaz();
 ["ev","moto","ismak"].forEach(b=>{if(!YVERI[b])yVeri(b).then(()=>{if($("#bq")===q)bulYaz()},()=>{})})}
function bulYaz(){const e=$("#bres");if(!e)return;const s=norm(bulQ).trim();
 const cip=x=>`<button class="cipt" data-q="${esc(x)}" onclick="AR.bulSec(this.dataset.q)">${esc(x)}</button>`;
 if(s.length<2){const son=sonAramalar();e.innerHTML=`<p class="sub">Araba, ev, motosiklet ve iş makinesi: hepsini buradan arayabilirsiniz.</p>${son.length?`<h2>Son aradıklarınız</h2><div class="cipler">${son.map(cip).join("")}</div><button class="btn ghost" style="margin-top:8px" onclick="AR.bulSil()">Temizle</button>`:""}<h2>Örnek aramalar</h2><div class="cipler">${BUL_ORNEK.map(cip).join("")}</div>`;return}
 const A=aramaci(s),uy=t=>A.tam(t),sirala=(l,m)=>{const r=aramaSuz(l,m,s);return r.kismi?[]:r.l},bolum=(ad,icerik,hepsi)=>`<h2>${ad}</h2>${icerik}${hepsi||""}`;
 let h="";
 const mm=[];BRANDS.forEach(b=>b.modeller.forEach(m=>{if(mm.length<40&&uy(norm(b.ad+" "+m.ad)))mm.push([b,m])}));
 const mt=MARKALIST.moto.filter(m=>uy(norm(m[1]+" motosiklet")));
 const me=["tv","telefon","alet"].flatMap(k=>MARKALIST[k].filter(m=>{const h=norm(m[1]+" "+DUGUM[k].ad+" "+(YES[k]||"")),w=h.split(/[^a-z0-9]+/);return m[2][0]&&s.split(/\s+/).every(q=>w.some(x=>x.startsWith(q))||(q.length>4&&uy(h)))}).map(m=>[k,m]));
 const kel=s.split(/\s+/),vs=kel.length>1||/\d/.test(s)?Object.values(VARS).filter(v=>(v.motor||v.tsb||v.eski)&&kel.every(w=>v.q.includes(w))).slice(0,4):[];
 const git=[...mt.slice(0,3).map(m=>pSat(`#/moto/${m[0]}`,pSim("motorbike","turuncu"),m[1],"Motosiklet videoları")),...mm.slice(0,5).map(([b,m])=>pSat(modelHref(b,m),badge(b),b.ad+" "+m.ad,"Araba")),...vs.map(v=>pSat(`#/arac/${v.id}`,badge(v.brand),vname(v),"Araba motoru")),...me.slice(0,6).map(([k,m])=>pSat(`#/ev/${k}/${m[0]}`,pSim(DUGUM[k].s,DUGUM[k].r),m[1],DUGUM[k].ad+" videoları")),...(uy("atv atvler")?[pSat("#/moto/atv",pSim("car-suv","turuncu"),"ATV’ler","Motosiklet ve ATV")]:[])];
 if(git.length)h+=bolum("Marka ve Model",`<div class="satirlar">${git.join("")}</div>`);
 const kod=sirala(Object.entries(OBD),([k,d])=>norm(k+" "+d)),kodH=kod.length?bolum("Arıza Kodları",`<div class="satirlar">${kod.slice(0,5).map(([k,d])=>pSat("#/obd?q="+k,pSim("engine","gri"),k,d)).join("")}</div>`):"",kodMu=/^[pbcu]\d{4}$/.test(s);
 if(kodMu)h=kodH+h;
 const kat=Object.values(DUGUM).filter(d=>uy(norm(d.ad+" "+(YES[d.id]||""))));
 if(kat.length)h+=bolum("Kategoriler",`<div class="satirlar">${kat.slice(0,5).map(d=>pSat(`#/ev/${d.id}`,pSim(d.s,d.r),d.ad,bin(d.n[0])+" video")).join("")}</div>`);
 let bekle=0;const V4=[];
 [["ev","Evdeki Usta Videoları"],["ismak","İş Makinesi Videoları"],["moto","Motosiklet Videoları"]].forEach(([b,ad])=>{const V=YVERI[b];if(!V){bekle=1;return}
  V.v.forEach(x=>{if(!x.q)x.q=norm(x.ad+" "+x.l.map(l=>listeAd(l)+" "+(YES[l.split("/")[0]]||"")).join(" "))});
  const r=aramaSuz(V.v.filter(x=>!x.yok),x=>x.q,s,x=>norm(x.ad));r.l.sort((x,y)=>!!x.dis-!!y.dis||x.yab-y.yab);
  if(r.l.length)V4.push({...r,ad,git:b,kart:x=>yKart(x,listeYol(x.l[0]),listeAd(x.l[0]))})});
 const av=aramaSuz(arabaVideolari(),vMetin,s);av.l.sort((x,y)=>yabanci(x.x)-yabanci(y.x));
 if(av.l.length)V4.push({...av,ad:"Araba Videoları",git:"araba",kart:o=>vcardH(o.x,o.h,o.ad)});
 const tamVar=V4.some(g=>!g.kismi);
 /* Sabit sıra: önce son gezilen bölüm, sonra hep aynı */
 const niyet=/\b(araba|arac|otomobil)/.test(s)?"araba":/\b(motosiklet|scooter|atv)/.test(s)?"moto":/\b(traktor|ekskavator|forklift|kepce)/.test(s)?"ismak":"";
 const sira=[niyet,sonBolum,"araba","ev","moto","ismak"];
 V4.filter(g=>!tamVar||!g.kismi).sort((x,y)=>sira.indexOf(x.git)-sira.indexOf(y.git)).forEach(g=>{const n=_bulAc[g.git]||3;h+=bolum(g.ad,`<div class="vlist">${g.l.slice(0,n).map(g.kart).join("")}</div>`,g.l.length>n?`<button class="btn ghost" style="margin-top:8px" onclick="AR.bulDaha('${g.git}')">${n===3?`Tümünü gör (${bin(g.l.length)})`:`Daha fazla göster (kalan ${bin(g.l.length-n)})`}</button>`:"")});
 let son=kodMu?"":kodH;
 const is=sirala(allIssues(),i=>norm([i.baslik,i.belirti].join(" ")));
 if(is.length)son+=bolum("Arızalar",is.slice(0,4).map(i=>issueCard(i)).join(""));
 const pr=pTara(s.split(/\s+/),"",[]).sort((a,b)=>a[1].length-b[1].length||alfa(a[0],b[0]));
 const prH=pr.length?bolum("Yedek Parça",`<div class="satirlar">${pr.slice(0,_bulAc.parca||6).map(x=>pSatir("",x)).join("")}</div>`,pr.length>(_bulAc.parca||6)?`<button class="btn ghost" style="margin-top:8px" onclick="AR.bulDaha('parca')">Daha fazla göster (kalan ${bin(pr.length-(_bulAc.parca||6))})</button>`:""):"";
 if(tamVar||!V4.length)son+=prH;
 h+=son;
 if(!tamVar&&V4.length)h=prH+'<p class="sub">Tam uyan video yok. En yakınları:</p>'+h;
 e.innerHTML=h+(bekle?`<div class="empty">Videolar aranıyor…</div>`:h?"":`<div class="empty">“${esc(bulQ)}” için sonuç bulunamadı. Başka bir kelime deneyin.</div>`);isaretle(e,s);ozDoldur(e);a11y(e)}
/* ---------- bölüm ana sayfası ---------- */
const anaBtn=`<button class="back" onclick="AR.ana()" aria-label="Bölümlere dön"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 18l-6-6 6-6"/></svg></button>`;
const bBas=(b)=>`<span class="tente ince" aria-hidden="true"></span><header class="top">${anaBtn}<span class="b-ic" aria-hidden="true">${ikn("l-b-"+b,24)}</span><h1>${esc(BOLUM[b].ad)}</h1></header>`;
let secTur=0;
const kutu=(href,sim,renk,ad,n)=>`<a class="kutu${n?"":" bos"}" href="${href}"><span class="ks r-${renk}" aria-hidden="true">${ikn(sim,28)}</span><span class="ka">${esc(ad)}</span><small>(${bin(n)})</small></a>`;
const mkisa=ad=>{const w=ad.split(/[\s+\-]+/).filter(Boolean);return (ad.length<=3?ad:w.length>1?w[0][0]+w[1][0]:ad.slice(0,2)).toLocaleUpperCase(/[çğöşüÇĞİÖŞÜ]/.test(ad)?"tr":"en")};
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
 ${araKutu()}
 ${b==="moto"?`<h2>${B.liste}</h2>`:""}
 ${b==="moto"?`<div class="izgara">${markaIzgara("moto","#/moto",S,t)}</div>`:evGruplu(S,t)}
 <p class="foot">Sayılar video sayısıdır. Videolar sahiplerinin sayfalarından oynatılır; 33 dakikadan uzun ve canlı videolar alınmaz.</p>`}
/* Ev ana sayfası: uzun liste yerine anlaşılır gruplar */
const EVGRUP=[["Ev Aletleri ve Televizyon","evaletleri tv ses kulaklik projeksiyon uydu radyo kisiselbakim saglik terazi"],
 ["Telefon, Bilgisayar ve Elektronik","telefon bilgisayar elektronik yazici yazici3d teknoloji sarj akilliev guvenlik fotograf kamera drone gamer"],
 ["Evin Tamiri ve Tadilatı","tesisat elektriktes insaat cati gunesel gunessu bahceinsaat dekor mobilya koltuk baza fermuar genel temizlik bocek gozluk"],
 ["Aletler ve Atölye","alet elaletleri hizar kaynak kompresor jenerator supompasi basincli ahsap atolye"],
 ["Bahçe, Tarım ve Akvaryum","bahce cimbicme aricilik mangal capa traktor akvaryum evcil havuz karkureme"],
 ["Bisiklet, Scooter, Spor ve Gezi","bisiklet scooter akuluaraba kaykay paten karavan spor kamp"],
 ["Bebek, Oyuncak ve Hobi","besik puset ahsapoyuncak kompozitoyuncak metaloyuncak plastikoyuncak muzik sanat taki saat koleksiyon antika kendinyap"]];
/* Evdeki Usta'da resim yok: her başlık kendi simgesiyle gösterilir */
const foto=(href,id,ad,n)=>kutu(href,"l-"+id,(DUGUM[id]||{}).r||"mavi",ad,n);
function evGruplu(S,t){const M=new Map(AGAC.filter(d=>d[0]!=="alet"&&(!t||d[4][t])).map(d=>[d[0],d])),k=([id,ad,s,r,n])=>foto(`#/ev/${id}`,id,ad,n[t]),
 G=EVGRUP.map(([ad,ids])=>[ad,ids.split(" ").map(id=>{const d=M.get(id);M.delete(id);return d}).filter(Boolean)]);
 G.forEach(g=>g[1].sort((x,y)=>alfa(x[1],y[1])));G.sort((x,y)=>alfa(x[0],y[0]));
 G.push(["Diğer",[...M.values()].sort((x,y)=>alfa(x[1],y[1]))]);
 return `<div class="izgara tek">${kutu("#/ev/tumu","tumu","mavi","Tümü",S[t])}</div>${G.filter(g=>g[1].length).map(([ad,l])=>`<h2>${ad}</h2><div class="izgara">${l.map(k).join("")}</div>`).join("")}`}
/* Seçili çip görünür kalsın */
function cipKay(c){const on=c&&c.querySelector(".on");if(on&&on.offsetLeft+on.offsetWidth>c.clientWidth+c.scrollLeft)c.scrollLeft=on.offsetLeft-16}
/* ---------- alt kategori ve marka seçimi ---------- */
const dBas=(d,alt)=>`<header class="top">${backBtn}<span class="ks kucuk r-${d.r}" aria-hidden="true">${ikn("l-"+d.id,24)}</span><div>${alt?`<div class="sub">${esc(alt)}</div>`:""}<h1 class="orta">${esc(d.ad)}</h1></div></header>`;
/* Alt başlıkların da alt başlığı varsa hepsi tek sayfada, gruplar hâlinde gösterilir */
function altIzgara(d){const t=secTur,s=n=>n[t]||n[0],k=([id,ad,sm,r,n])=>foto(`#/ev/${id}`,id,ad,s(n));
 return `<div class="izgara">${foto(`#/ev/${d.id}/tumu`,d.id,"Tümü",s(d.n))}${d.c.filter(c=>/^Diğer/.test(c[1])).map(k).join("")}${d.c.filter(c=>!/^Diğer/.test(c[1])).map(c=>[c[1],k(c)]).concat(d.g?[[GENELLISTE[d.g[0]][1],foto(`#/ev/${d.id}/genel`,d.g[0],GENELLISTE[d.g[0]][1],s(d.g[1]))]]:[]).sort((x,y)=>alfa(x[0],y[0])).map(x=>x[1]).join("")}</div>`}
function AltSec(d){const grup=d.c.every(c=>Array.isArray(c[5]));
 app.innerHTML=`${dBas(d,ustAdi(d))}${uyariKart(d.id)}${grup?`<a class="row" href="#/ev/${d.id}/tumu"><span class="ks kucuk r-mavi" aria-hidden="true">${ikn("r-tumu",24)}</span><div class="t">Tümü (${bin(d.n[0])})</div>${chev}</a>${[...d.c].sort((x,y)=>/^Diğer/.test(x[1])-/^Diğer/.test(y[1])||alfa(x[1],y[1])).map(c=>`<h2>${esc(c[1])}</h2>${altIzgara(DUGUM[c[0]])}`).join("")}`:altIzgara(d)}`}
function MarkaSec(d){const cok=MARKALIST[d.id].length>30;
 app.innerHTML=`${dBas(d,ustAdi(d))}${uyariKart(d.id)}${cok?`<div class="search"><input id="mq" type="search" placeholder="Listede bul: marka adı" aria-label="Marka ara" oninput="AR.mAra(this.value)"></div>`:""}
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
 return `<a class="vcard${x.yab?" yab":""}"${ozVar(x)?` data-oz="${x.k}"`:""} href="#/izle/${x.k}?y=${encodeURIComponent(yol)}"><div class="vt"><div class="t">${esc(x.ad)}</div>${x.yab||x.cf?`<div class="sub oz">${esc(YOZ(x))}</div>`:""}${(l=>l.length?`<div class="sub">${l.join(" · ")}</div>`:"")([x.dis&&"Dailymotion’da açılır",ek&&esc(ek),n&&`${n} yorum`,izlendi(x.k)&&`<b class="izl">İzlendi ✓</b>`].filter(Boolean))}</div><div class="vth">${yKapak(x)}<span class="vsure">${sure(x.sn)}</span></div></a>`}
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
const ySecili=()=>{const {T,D}=yL,M=yL.M||yL.MM;return T[D.dil].filter(x=>(!D.tur||yTip(x)===D.tur)&&(!D.m||M&&M.get(x)===D.m)&&yKonu(x,D.k)&&yUyar(x,D.q)).sort((a,b)=>(yTip(a)===4)-(yTip(b)===4))};
const yKonu=(x,k)=>k<0||!yL.ka||konuRe(yL.ka,k).test(norm(x.ad));
function yLst(){const {o,T,D}=yL,g=ySecili(),cok=o.ls.length>1;
 if(!T[D.dil].length)return `<div class="empty">Bu başlıkta ${D.dil?"yabancı":"Türkçe"} video yok; “${YDILAD[1-D.dil]}” bölümüne bakın.</div>`;
 if(!g.length&&!D.q&&(D.k>=0||D.m))return `<div class="empty">Bu seçimde bu dilde video yok.<br><button class="btn ghost" style="margin-top:12px" onclick="AR.yTemizle()">Seçimi temizle</button></div>`;
 if(!g.length)return `<div class="empty">“${esc(D.q)}” için ${D.m?esc(D.m)+" videolarında sonuç":"burada video"} yok.${D.m&&T[D.dil].some(x=>yUyar(x,D.q))?`<br><button class="btn ghost" style="margin-top:12px" onclick="AR.yMod('')">Bütün listede ara</button>`:T[1-D.dil].some(x=>yUyar(x,D.q))?` <b>${YDILAD[1-D.dil]}</b> bölümünde var.`:""}<br><button class="btn" style="margin-top:12px" data-q="${esc(D.q)}" onclick="AR.herYerde(this.dataset.q)">Her yerde ara: ${esc(D.q)}</button></div>`;
 return `<div class="vlist">${g.slice(0,D.n).map(x=>yKart(x,o.yol,cok&&!o.el?listeAd(x.l.find(y=>o.ls.includes(y))||x.l[0]):"")).join("")}</div>${g.length>D.n?`<button class="btn ghost" style="margin-top:10px" onclick="AR.yCok()">${bin(Math.min(YSAYFA,g.length-D.n))} video daha göster (kalan ${bin(g.length-D.n)})</button>`:""}`}
/* El aletlerinde marka: videonun marka listesinden, yoksa başlığında geçen marka adından */
function elMarka(T){const M=new Map(),B=MARKALIST.alet.filter(m=>!BELIRSIZ.has(m[0])).map(m=>[m[1],new RegExp("(^| )"+norm(m[1]).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($| |['’:,])")]);
 T.flat().forEach(x=>{const l=x.l.find(y=>y.startsWith("alet/")&&!/diger$/.test(y)),t=norm(x.ad),m=l?(MARKALIST.alet.find(k=>"alet/"+k[0]===l)||[])[1]:(B.find(b=>b[1].test(t))||[])[0];if(m)M.set(x,m)});return M.size?M:null}
function yMarkaHarita(){const {o,T}=yL;if(o.el)return elMarka(T);const u=o.b!=="ismak"&&/\/(tumu|k-\d+)$/.test(o.yol)&&o.yol.split("/")[1];if(!u)return null;const B=ALTM[u],M=new Map();
 T.flat().forEach(x=>{const m=B?B.find(m=>altUyar(x,m)):listeAd(x.l.find(y=>o.ls.includes(y)&&!/diger$/.test(y))||"");if(m)M.set(x,m.split(": ").pop())});return M.size?M:null}
function yModSec(l){const {o,D}=yL;let M=yL.M,marka=false;if(!M){M=yL.MM!==undefined?yL.MM:(yL.MM=yMarkaHarita());marka=!!M}if(!M||l.length<6){D.m="";return null}const c=new Map();l.forEach(x=>{const m=(!D.tur||yTip(x)===D.tur)&&(D.k<0||yKonu(x,D.k))&&M.get(x);if(m)c.set(m,(c.get(m)||0)+1)});
 if(D.m&&!c.has(D.m))c.set(D.m,0);const s=[...c].filter(x=>!(o.diger||o.kok==="urun"&&!marka)||x[1]>1||x[0]===D.m).sort((a,b)=>String(a[0]).localeCompare(String(b[0]),"tr",{numeric:true}));if(!s.length||s.length<2&&!D.m)return null;
 const [ad,hepsi]=marka?["Marka","Bütün markalar"]:o.kok==="urun"?["Çeşit","Bütün çeşitler"]:o.diger?["Marka","Bütün markalar"]:o.kok==="alet"?["Alet","Bütün aletler"]:o.kok==="tv"?["Ekran","Bütün ekranlar"]:["Model","Bütün modeller"];
 return{id:"bol",ikon:"model",ad,secili:D.m,ops:[["",hepsi,l.filter(x=>(!D.tur||yTip(x)===D.tur)&&(D.k<0||yKonu(x,D.k))).length],...s.map(([m,n])=>[m,m,n])],sec:v=>AR.yMod(v)}}
function yKonuSec(l){const {D,ka}=yL;if(!ka||l.length<4){D.k=-1;return null}
 const M=yL.M||yL.MM,yUy=x=>(!D.tur||yTip(x)===D.tur)&&(!D.m||M&&M.get(x)===D.m);
 const c=EVKONU[ka].map(([ad],i)=>[i,ad,l.filter(x=>yUy(x)&&yKonu(x,i)).length]).filter(x=>x[2]&&!konuGizli(x[1]));if(!c.some(x=>x[0]===D.k))D.k=-1;if(!c.length)return null;
 return{id:"konu",ikon:"konu",ad:"Konu",secili:D.k<0?"":D.k,ops:[["","Bütün konular",l.filter(yUy).length],...c.map(([i,ad,n])=>[i,ad,n])],sec:v=>AR.yKon(v===""?-1:v)}}
function yBlok(){const {o,T,D}=yL,l=T[D.dil],c=[l.length,0,0,0,0];l.forEach(x=>c[yTip(x)]++);if(D.tur&&!c[D.tur])D.tur=0;
 if(!T.some(x=>x.length))return `<div class="empty">Bu başlıkta henüz video yok${o.son?"; aşağıdakiler işinize yarayabilir":""}. İsterseniz yöneticiye yazarak video isteyin.<br><a class="btn ghost" style="margin-top:12px" href="#/yonetici">Yöneticiye yaz</a></div>`;
 const ara=l.length>1;if(!ara)D.q="";
 if(D.k>=0&&!l.some(x=>(!D.tur||yTip(x)===D.tur)&&yKonu(x,D.k)))D.k=-1;
 const mod=yModSec(l),sec=seciciler([yKonuSec(l),mod]);
 return `<div class="yfil"><div class="chips" id="ydilc" role="tablist" aria-label="Video dili">${YDILAD.map((t,i)=>`<button class="chip ${D.dil===i?"on":""}" role="tab" aria-selected="${D.dil===i}" onclick="AR.yDil(${i})">${t} (${bin(T[i].length)})</button>`).join("")}</div>
 ${ara?`<div class="search ysuz">${svg("search")}<input id="yqs" type="search" placeholder="${o.kok==="moto"||o.kok==="telefon"?"Listede bul: model, arıza":"Listede bul: bir kelime yazın"}" aria-label="Bu listede ara" value="${esc(D.q)}" oninput="AR.ySuz(this.value)"></div>`:""}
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
 <div class="search"><input type="search" placeholder="Listede bul: E18" aria-label="Kod ara" oninput="AR.kodAra(this.value)"></div>
 ${M.map(([m,x])=>`<details class="motor kodm"><summary><b>${esc(m)}</b><span class="sub">${x.kodlar.length} kod</span></summary>${x.not?`<p class="sub">${esc(x.not)}</p>`:""}${x.kodlar.map(([k,a,c])=>`<div class="kodsat" data-k="${esc(k.toLowerCase().replace(/\s/g,""))}"><b>${esc(k)}: ${esc(a)}</b><p>${esc(c)}</p><a class="link" href="#/ev/${d.id}/${(ALTM[d.id]||[]).some(b=>m.includes(b))?"m-"+altSlug(ALTM[d.id].find(b=>m.includes(b))):"tumu"}">Videoları gör</a></div>`).join("")}</details>`).join("")}`}
function kodAra(q){q=q.toLowerCase().replace(/\s/g,"");document.querySelectorAll(".kodm").forEach(d=>{let n=0;d.querySelectorAll(".kodsat").forEach(s=>{const u=!q||s.dataset.k.includes(q);s.hidden=!u;if(u)n++});d.hidden=!n;d.open=!!q&&n>0})}
function SikSayfa(d){const K=KODLAR[d.id];
 app.innerHTML=`${dBas({...d,ad:"Sık Arızalar"},d.ad)}${uyariKart(d.id)}<p class="sub">Genel bilgidir. Gaz, kart ya da yüksek elektrik gerektiren işte yetkili servis çağırın.</p>${K.sik.map(([b,be,ne,ya])=>`<details class="motor"><summary><b>${esc(b)}</b></summary><p><b>Belirti:</b> ${esc(be)}</p><p><b>Olası neden:</b> ${esc(ne)}</p><p><b>Ne yapılır:</b> ${esc(ya)}</p></details>`).join("")}<a class="btn ghost" href="#/ev/${d.id}/tumu">Çözüm videolarını gör</a>`}
/* ---------- El Aletleri: iki ayrı bölümün videoları işe göre kutulara ayrılır ---------- */
LOGO.cimbicme=LOGO["i-tirpan"];
LOGO.aricilik='<g><ellipse cx="17" cy="19" rx="10" ry="8" fill="#fcc419"/><path fill="none" stroke="#2b2b2b" stroke-width="2.6" d="M14 12v14M20 12v14"/><ellipse cx="12" cy="9" rx="5" ry="4" fill="#a5d8ff"/><ellipse cx="21" cy="9" rx="5" ry="4" fill="#d0ebff"/><circle cx="6" cy="18" r="3.500" fill="#2b2b2b"/></g>';
LOGO.soba='<g><path fill="#495057" d="M14 2h4v8h-4z"/><rect x="6" y="9" width="20" height="18" rx="3" fill="#343a40"/><rect x="10" y="14" width="12" height="9" rx="2" fill="#ffd8a8"/><path fill="#f76707" d="M16 15c3 3 4 4 3 6.500-1 2-5 2-6 0-.8-2 1-3 1-4 1 1 1.500 1.500 2 1 .5-.8 0-2.200 0-3.500z"/><path fill="#343a40" d="M8 27h3v3H8zm13 0h3v3h-3z"/></g>';
LOGO.mangal='<g><path fill="#c92a2a" d="M4 13h24c0 7-5 11-12 11S4 20 4 13z"/><path stroke="#495057" stroke-width="2.400" fill="none" d="M11 23l-4 7M21 23l4 7M3 13h26"/><path stroke="#adb5bd" stroke-width="2" fill="none" stroke-linecap="round" d="M11 9c-2-2 2-3 0-6M18 9c-2-2 2-3 0-6"/></g>';
LOGO["i-elmatkap"]='<g><path fill="#f08c00" d="M5 7h16a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H5z"/><path fill="#4a4a57" d="M24 9.500h3v4h-3z"/><path fill="#9a9aab" d="M27 10.700h5v1.600h-5z"/><path fill="#e8590c" d="M9 16h7l-2 9H8z"/><path fill="#2b2b33" d="M5 24h11v6H5zM16 17h3v3h-2z"/><path fill="#ffd8a8" d="M7 9h9v2H7z"/></g>';
/* Sıra ekrandaki sıradır; oncelik sınama sırasıdır (ilk uyan kazanır) */
const ALG=[
["Matkap ve Vidalama","l-i-elmatkap",8,/matkap|vidalama|vida sik|kirici|delici|sds|mandren|sarjli tornavida|somun sik|bijon|darbeli|hilti|kademeli uc|karot|ixo|gdx|gsb|gsr|gbh|delme|delik|burgu|pancar|uc adaptor/],
["Testere ve Kesme","l-i-testere-m",6,/testere|dekupaj|tilki kuyrugu|gonye kes|daire kes|hizar|kazi(yici|ma)|kesme|kesici|makas|maket|bicak|(^| )keski|falcata|giyotin/],
["Taşlama ve Zımpara","l-i-disli",5,/taslama|spiral|zimpara|flex|fiber disk|bile(me|n|r|y)|masat|gravur|dremel|parlat|proxxon|kesme (tasi|diski)|avuc/],
["Anahtar, Pense, Tornavida","l-i-anahtar",9,/anahtar|lokma|circir|pense|kargaburun|yan ?keski|tornavida|torx|allen|alyan|cektirme|takim (seti|canta|dolab)|alet (seti|cantasi|kutusu)|mengene|iskence|cekic|keser|levye|tork|segman|knipex|wera|wiha|egme|bukme|sikma|krimp|percin/],
["Ölçme Aletleri","l-i-cetvel",2,/kumpas|su terazisi|serit metre|lazer|komparator|mikrometre|multimetre|avometre|ampermetre|luksmetre|olc(er|um|me|u )|cirpi|test cihazi|gonye(?! kes)|terazi|metre(si)? |dedektor|termal kamera|sicaklik|nivo/],
["Kaynak ve Lehim","l-i-torc",0,/kayna[kg]|lehim|havya|purmuz|punta/],
["Ahşap İşleri","l-i-agac",7,/planya|freze|rende|lamba acma|cnc|torna( |$)|torna(da|ya| makine)|zivana|kavela|ahsap|marangoz|oyma/],
["Boya Tabancası ve Kompresör","l-i-boya",4,/kompresor|boya (tabanca|makine|puskurt)|puskurtme|hava (tabanca|pompa|motoru|hortum)|havali|pnomatik|sisirme|airless|boyama|boya |rulo|firca/],
["Yıkama ve Temizlik","l-i-basincli",3,/basincli|yikama|supurge|temizleme makine|buhar|karcher|polisaj|pasta cila/],
["Bahçe Aletleri","l-i-tirpan",1,/motorlu testere|zincirli testere|testere zincir|tirpan|budama|(^| )cim|husqvarna|stihl|oleo|benzinli testere|bahce|yaprak|cit (kesme|budama|makas)|balta|capa|agac kes/],
["Yapıştırma ve Montaj","l-i-bant",10,/silikon|yapist|tutkal|sicak hava|isi tabanca|dubel|yapiskan|bant|aski|montaj|sabitle|sika|strafor|kopuk|zimba|civi|vida|fayans|seramik|derz|alci|siva|duvar|lavabo|kapi|merdiven/],
["Akü ve Şarj","l-i-aku",11,/aku|batarya|sarj|pil |jenerator|adaptor/],
["Kendin Yap","l-i-alet",12,/kendin yap|atolye|aparat|tezgah|yapimi|nasil yapilir|dolap|sehpa/],
["Diğer","l-i-paket",13,null]];
const ALSIRA=ALG.map((g,i)=>i).sort((a,b)=>ALG[a][2]-ALG[b][2]);
const alGrup=x=>{if(x.alg===undefined){const t=norm(x.ad);x.alg=ALSIRA.find(i=>ALG[i][3]&&ALG[i][3].test(t));if(x.alg===undefined)x.alg=ALG.length-1}return x.alg};
const alListeler=()=>["manuel","sarjli","elektrikli",...markaYap("alet",MARKALIST.alet)];
function ElAletleri(d,m){if(yBekle("ev",d.ad))return;const ls=alListeler(),V=YVERI.ev;
 const o={b:"ev",konu:"-",el:1,ls,uy:uyariKart(d.id)};
 if(m==="tumu")return yListe({...o,yol:"ev/elaletleri/tumu",ad:"Tümü",bas:dBas({...d,ad:"Tümü"},d.ad)});
 if(m){const i=+m.slice(2),g=ALG[i];if(!g)return NotFound();return yListe({...o,yol:`ev/elaletleri/${m}`,ad:g[0],suz:x=>alGrup(x)===i,bas:dBas({...d,ad:g[0]},d.ad)})}
 const say=ALG.map(()=>0),l=ySira("ev",ls).map(i=>V.v[i]);l.forEach(x=>say[alGrup(x)]++);
 const k=i=>kutu(`#/ev/elaletleri/k-${i}`,ALG[i][1],"gri",ALG[i][0],say[i]);
 app.innerHTML=`${dBas(d,ustAdi(d))}${uyariKart(d.id)}<a class="row" href="#/ev/elaletleri/tumu"><span class="ks kucuk r-mavi" aria-hidden="true">${ikn("r-tumu",24)}</span><div class="t">Tümü (${bin(l.length)})</div>${chev}</a><a class="row" href="#/ev/alet"><span class="ks kucuk r-turuncu" aria-hidden="true">${ikn("l-i-canta",24)}</span><div class="t">Markaya Göre Bul</div>${chev}</a><h2>Ne yapacaksınız?</h2><div class="izgara">${ALG.map((g,i)=>say[i]?k(i):"").join("")}</div>`}
/* ---------- adresler ---------- */
function EvSayfa(p){const [a,m]=p;if(!a)return BolumAna("ev");if(a==="ara")return bulYonlen();if(a==="kayit")return Kayitlar("ev");
 const tum={id:"tumu",ad:"Tüm videolar",s:"tumu",r:"mavi"};
 if(a==="tumu")return yListe({b:"ev",yol:"ev/tumu",ad:"Tüm videolar",ls:AGAC.flatMap(d=>yapraklari(DUGUM[d[0]])),bas:dBas(tum,BOLUM.ev.ad)});
 const d=DUGUM[a];if(!d)return NotFound();
 if(a==="elaletleri"&&(!m||m==="tumu"||/^k-\d+$/.test(m)))return ElAletleri(d,m);
 if(!d.c&&!ALTM[a]&&!KODLAR[a]&&(window.DGR||{})[a]&&(!m||m==="tumu"||/^g-/.test(m))){
  const o={b:"ev",kok:"urun",konu:a,yol:"ev/"+a,ad:d.ad,ls:[a],dg:a,bas:dBas(d,ustAdi(d)),uy:uyariKart(a)};
  if(m==="tumu")return yListe({...o,yol:o.yol+"/tumu"});
  return evGrup(o,a,m,t=>dBas(m?{...d,ad:t}:d,m?d.ad:ustAdi(d)))}
 if(!m){if(d.c==="m")return MarkaSec(d);if(d.c)return AltSec(d);if(ALTM[a]||KODLAR[a])return AltMarka(d);return yListe({b:"ev",kok:"urun",konu:a,yol:"ev/"+a,ad:d.ad,ls:[a],bas:dBas(d,ustAdi(d)),uy:uyariKart(a)})}
 const g=(ls,ad,yol=`ev/${a}/${m}`,ek)=>yListe({b:"ev",...ek,yol,ad,ls,bas:dBas({...d,ad},d.ad),uy:uyariKart(a)});
 if(!d.c&&(ALTM[a]||KODLAR[a])){if(m==="kodlar"&&KODLAR[a])return KodSayfa(d);if(m==="sik"&&KODLAR[a])return SikSayfa(d);
  if(/^k-\d+$/.test(m)){const i=+m.slice(2),K=(EVKONU[a]||[])[i];if(!K)return NotFound();return yListe({b:"ev",kok:"urun",yol:`ev/${a}/${m}`,ad:K[0],ls:[a],suz:x=>konuRe(a,i).test(norm(x.ad)),bas:dBas({...d,ad:K[0]},d.ad),uy:uyariKart(a)})}
  if(m==="tumu")return yListe({b:"ev",kok:"urun",konu:a,yol:`ev/${a}/tumu`,ad:d.ad,ls:[a],bas:dBas({...d,ad:"Tümü"},d.ad),uy:uyariKart(a)});
  const mk=(ALTM[a]||[]).find(k=>m==="m-"+altSlug(k));
  if(mk||m==="m-diger"){const ad=mk||"Diğer",o={b:"ev",kok:"urun",yol:`ev/${a}/${m}`,ad,ls:[a],dg:mk?"":a,suz:x=>mk?altUyar(x,mk):!ALTM[a].some(k=>altUyar(x,k)),bas:dBas({...d,ad},d.ad),uy:uyariKart(a)};return evGrup(o,a,p[2],t=>dBas({...d,ad:t},`${d.ad} · ${ad}`))}}
 if(m==="tumu"&&d.c)return g(yapraklari(d),"Tümü");
 if(m==="genel"&&d.g)return g([d.g[0]],GENELLISTE[d.g[0]][1]);
 if(d.c==="m"){const alt=p[2],k=m==="diger"?null:MARKALIST[a].find(x=>x[0]===m);if(m!=="diger"&&!k)return NotFound();
  const ad=k?k[1]:"Diğer",o={b:"ev",kok:a,yol:`ev/${a}/${m}`,ad,ls:[`${a}/${m}`],uy:uyariKart(a),...(k?{marka:ad,bas:mBas(k,d.ad),son:markaEk(k,a,"ev",`#/ev/${a}/diger`)}:{diger:1,dg:a,bas:dBas({...d,ad},d.ad)})};
  return evGrup(o,a,alt,t=>dBas({...d,ad:t},ad==="Diğer"?d.ad:`${d.ad} · ${ad}`))}
 NotFound()}
const mBas=(k,ust)=>`<header class="top">${backBtn}<div class="badge" aria-hidden="true" style="background:${mrenk(k[0])};width:42px;height:42px;font-size:14px;margin:0">${esc(mkisa(k[1]))}</div><div><div class="sub">${esc(ust)}</div><h1 class="orta">${esc(k[1])}</h1></div></header>`;
/* Az videosu olan marka: aynı üretici grubunun markaları, markanın öbür videoları ve her markada işe yarayanlar */
const GRUPLAR=[["arcelik","beko","grundig","altus","arctic","blomberg","dawlance","defy","elektrabregenz","flavel","leisure"],["vestel","regal","seg","finlux","vestfrost"],["bosch","siemens","profilo","gaggenau"],["haier","candy","hoover"],["tcl","iffalcon"]];
/* Adı başka bir anlama da gelen markalar başlıkta aranmaz */
const BELIRSIZ=new Set(["nova","beta","force","total","rapid","kama","hans","brio","conti","leisure","sola","hero","falcon","elta","proter","saba","schock","silverline","lenox","norton","fischer","sgs","sym","skil","retta","tesa","light","nothing","cat","fly","lava","quick","strong","premier","mystery","elton","google","amazon","guardian","miller","atlas","evolution","vessel","kristal","indian","zero","venom","mash","ural","ij","powel","pit","tch","wep","dmr","dbk","crea","inca","woon","rupa","senna","everest"]);
function markaEk(k,kok,b,h){if(k[2][0]>=8||!YVERI[b])return "";const V=YVERI[b],ls=`${kok}/${k[0]}`,ad=kok==="moto"?"motosiklet":DUGUM[kok].ad;let o="",ek=[];
 const G=kok==="tv"?GRUPLAR.find(g=>g.includes(k[0])):null,gm=G?G.map(s=>MARKALIST.tv.find(m=>m[0]===s)).filter(m=>m&&m!==k&&m[2][0]):[];
 if(gm.length)o+=`<h2>Aynı üretici grubunun markaları</h2><p class="sub" style="margin:0 0 8px">Aynı gruptan oldukları için onların videoları da işinize yarayabilir.</p><div class="izgara">${gm.map(m=>mkutu(`#/ev/tv/${m[0]}`,m,0)).join("")}</div>`;
 if(!BELIRSIZ.has(k[0])){const re=new RegExp("(^|[^\\p{L}\\d])"+k[1].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}\\d])","u");ek=V.v.filter(x=>!x.yok&&!x.dis&&!x.l.includes(ls)&&re.test(x.ad)).sort((x,y)=>x.yab-y.yab)}
 if(ek.length)o+=`<h2>${esc(k[1])} markasının öbür videoları (${bin(ek.length)})</h2><div class="vlist">${ek.slice(0,8).map(x=>yKart(x,listeYol(x.l[0]),listeAd(x.l[0]))).join("")}</div>${ek.length>8?`<details class="hepsi"><summary class="btn ghost" style="margin-top:10px">Hepsini gör (${bin(ek.length)})</summary><div class="vlist">${ek.slice(8).map(x=>yKart(x,listeYol(x.l[0]),listeAd(x.l[0]))).join("")}</div></details>`:""}`;
 const al=kok==="alet",dl=al?["manuel","sarjli","elektrikli"]:[`${kok}/diger`],T=ySira(b,dl).map(i=>V.v[i]).filter(x=>!x.dis),D=T.filter(x=>!x.yab&&x.tur===1&&!ek.slice(0,8).includes(x));
 if(D.length>3)o+=`<h2>${al?"El aletleri için genel videolar":`Her marka ${esc(kok==="tv"?"TV":ad.toLocaleLowerCase("tr"))} için işe yarayanlar`}</h2><div class="vlist">${D.slice(0,8).map(x=>yKart(x,listeYol(dl.includes(x.l[0])?x.l[0]:dl[0]),"")).join("")}</div><a class="btn ghost" style="margin-top:10px" href="${al?"#/ev/elaletleri/tumu":h}">${al?"El aletleri listesinin":"Diğer listesinin"} hepsi (${bin(T.length)})</a>`;
 return o}
/* Konu adresleri (/k-<sıra>): başlığa göre süzme; kalanlar "Diğer" */
/* Tanıtım başlıkları ayrı kutu olmaz, o videolar "Diğer"e girer */
const konuGizli=ad=>/Tanıtım/.test(ad),konuKalan=a=>x=>{const t=norm(x.ad);return !EVKONU[a].some((k,i)=>!konuGizli(k[0])&&konuRe(a,i).test(t))};
/* Marka ve "Diğer" sayfaları az videoda da çok videoda da aynı görünür: doğrudan video listesi, konu listeden seçilir.
   Eski /tumu ve /k-<sıra> adresleri de çalışır */
/* "Diğer" klasörleri isimli sekmelere ayrılır (js/diger.js): Tümü, A–Z sekmeler, açıkta kalan varsa "Genel Videolar" */
function dgSayfa(o,anahtar,alt,basK,b){const G=(window.DGR||{})[anahtar];if(!G)return false;
 const V=YVERI[b],t=secTur,l=ySira(b,o.ls).map(i=>V.v[i]).filter(x=>(!o.suz||o.suz(x))&&(!t||x.tur===t));
 const S=G.map(([ad,ids])=>[ad,new Set(ids.map(i=>V.v[i]))]),kalan=x=>!S.some(([,s])=>s.has(x));
 const adres=o.yol;
 if(!alt){const sat=(h,ad,n)=>`<a class="row" href="#/${adres}${h}"><div class="t">${esc(ad)} <small class="sub">(${bin(n)})</small></div>${chev}</a>`;
  const say=S.map(([ad,s],i)=>[ad,i,l.filter(x=>s.has(x)).length]).filter(x=>x[2]).sort((x,y)=>alfa(x[0],y[0])),n=l.filter(kalan).length;
  if(!say.length)return false;
  app.innerHTML=`${basK(o.ad)}${o.uy||""}<h2>Ne arıyorsunuz?</h2><div class="list">${sat("/tumu","Tümü",l.length)}${say.map(([ad,i,n])=>sat("/g-"+i,ad,n)).join("")}${n?sat("/g-"+S.length,"Genel Videolar",n):""}</div>`;return true}
 const m=/^g-(\d+)$/.exec(alt);if(!m||+m[1]>S.length)return false;
 const i=+m[1],ad=i<S.length?S[i][0]:"Genel Videolar",onceki=o.suz;
 yListe({...o,konu:"",yol:`${adres}/${alt}`,ad,son:"",bas:basK(ad),suz:x=>(!onceki||onceki(x))&&(i<S.length?S[i][1].has(x):kalan(x))});return true}
function evGrup(o,ka,alt,basK){if(yBekle("ev",o.ad))return;const K=EVKONU[ka];
 if(o.dg&&(!alt||/^g-/.test(alt))){if(dgSayfa(o,o.dg,alt,basK,"ev"))return;if(alt)return NotFound()}
 if(!alt)return yListe(o);
 if(alt==="tumu")return yListe({...o,yol:o.yol+"/tumu",son:""});
 const n=/^k-(\d+)$/.exec(alt);if(!n||!K||+n[1]>K.length)return NotFound();
 const i=+n[1],ad=i<K.length?K[i][0]:"Diğer",kalan=konuKalan(ka),onceki=o.suz;
 return yListe({...o,konu:"",yol:`${o.yol}/${alt}`,ad,son:"",bas:basK(ad),suz:x=>(!onceki||onceki(x))&&(i<K.length?konuRe(ka,i).test(norm(x.ad)):kalan(x))})}
function MotoSayfa(p){const [a,alt]=p;if(!a)return BolumAna("moto");if(a==="ara")return bulYonlen();if(a==="kayit")return Kayitlar("moto");
 let o;const g=(ad,s,r,ls,ek)=>({b:"moto",konu:"moto",...ek,yol:"moto/"+a,ad,ls,bas:dBas({ad,s,r},BOLUM.moto.ad),uy:uyariKart("moto")});
 if(a==="tumu")return yListe(g("Tüm videolar","tumu","mavi",markaYap("moto",MARKALIST.moto).concat("moto/atv")));
 if(a==="diger")o=g("Diğer","digerm","gri",["moto/diger"],{kok:"moto",diger:1});else if(a==="atv")o=g("ATV’ler","atv","turuncu",["moto/atv"],{kok:"moto",diger:1});
 else{const k=MARKALIST.moto.find(x=>x[0]===a);if(!k)return NotFound();
  o={b:"moto",kok:"moto",konu:"moto",marka:k[1],yol:"moto/"+a,ad:k[1],ls:["moto/"+a],bas:mBas(k,BOLUM.moto.ad),uy:uyariKart("moto")};o.son=markaEk(k,"moto","moto","#/moto/diger")}
 if(yBekle("moto",o.ad))return;
 if(a==="diger"&&(!alt||/^g-/.test(alt))){if(dgSayfa(o,"moto",alt,t=>dBas({ad:t,id:"b-moto",r:"gri"},alt?"Motosiklet · Diğer":"Motosiklet ve ATV"),"moto"))return;if(alt)return NotFound()}
 if(!alt)return yListe(o);
 if(alt==="tumu")return yListe({...o,yol:o.yol+"/tumu",son:""});
 const bas=(ad,id="b-moto")=>dBas({ad,id,r:"gri"},o.ad),kon=/^k-(\d+)$/.exec(alt);
 if(kon){const i=+kon[1],K=EVKONU.moto;if(i>K.length)return NotFound();const ad=i<K.length?K[i][0]:"Diğer";
  return yListe({...o,konu:"",yol:`moto/${a}/${alt}`,ad,son:"",bas:bas(ad,"mk-"+i),suz:i<K.length?x=>konuRe("moto",i).test(norm(x.ad)):konuKalan("moto")})}
 NotFound()}
/* ---------- arama ---------- */
const YES={cimbicme:"çim biçme makinesi tırpan çim traktörü",supompasi:"dalgıç pompa su motoru kuyu",kaynak:"elektrik kaynağı argon gazaltı",kisiselbakim:"fön saç kesme sakal tıraş",basincli:"oto yıkama karcher",fermuar:"çanta fermuar",akvaryum:"balık filtre",tv:"televizyon ekran",telefon:"cep telefonu akıllı telefon",dizustu:"laptop notebook",masaustu:"pc bilgisayar kasa",kettle:"su ısıtıcı ketıl",supurge:"elektrik süpürgesi",dikey:"şarjlı süpürge",kapipencere:"kapı pencere pvc sineklik kilit menteşe",tesisat:"musluk batarya sifon klozet boru petek kalorifer lavabo",elektrik:"priz anahtar sigorta kablo",gamer:"oyun konsol playstation xbox joystick klavye",hizar:"testere motorlu ağaç kesme",guvenlik:"alarm kamera kilit",uydu:"çanak anten receiver",capa:"çapa motoru",sofben:"termosifon su ısıtıcı",kompozitoyuncak:"maket model reçine",terstavan:"asma tavan alçıpan",airfryer:"yağsız fritöz",klima:"hava temizleyici nem"};
const listeYol=l=>l.startsWith("moto/")||l.startsWith("ismak/")?l:GENELLISTE[l]?`ev/${GENELLISTE[l][0]}/genel`:"ev/"+l;
/* ---------- video sayfası ---------- */
function Izle(k,yol){k=String(k||"");const m=/^([ydmztlso])([\w-]{5,24})$/.exec(k);if(!m||!VPL[m[1]].re.test(m[2]))return NotFound();
 const b=String(yol||"").startsWith("moto")?"moto":String(yol||"").startsWith("ismak")?"ismak":"ev";if(yBekle(b,"Video"))return;let V=YVERI[b],i=V.kim.get(k);
 if(i===undefined){const d=b==="ev"?"moto":"ev";if(yBekle(d,"Video"))return;V=YVERI[d];i=V.kim.get(k);if(i===undefined)return NotFound()}
 const x=V.v[i],P=VPL[x.p],key=x.p+":"+x.id,cm=vcomments(key),l=x.l.find(y=>listeYol(y)===yol)||x.l[0],kay=kayitli(k),
 es=(V.l[l]||[]).map(j=>V.v[j]).filter(y=>!y.yok&&!y.dis&&y!==x&&y.yab===x.yab),
 /* Benzerler: adı en çok benzeyen (aynı model, aynı iş) videolar önce */
 soz=t=>new Set(norm(t).split(/[^\p{L}\d]+/u).filter(w=>w.length>2||/\d/.test(w))),xs=soz(x.ad),benzer=es.map((y,j)=>{let n=0;soz(y.ad).forEach(w=>{if(xs.has(w))n++});return[n,j,y]}).sort((p,q)=>q[0]-p[0]||p[1]-q[1]).slice(0,6).map(p=>p[2]);
 app.innerHTML=`<header class="top${x.yab?" yab":""}"${ozVar(x)?` data-oz="${x.k}"`:""}>${backBtn}<div><div class="sub">${x.yab?"Yabancı video":"Türkçe video"}</div><h1 style="font-size:18px">${esc(x.ad)}</h1>${x.yab||x.cf?`<div class="sub oz">${esc(YOZ(x))}</div>`:""}</div></header>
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
/* El aletleri: ağaçta ayrı dal değiller; "El Aletleri" videoları başlığa göre süzülür */
const ALET={"almatkap":["Matkap",/matkap|drill/],"alvidalama":["Şarjlı Tornavida",/vidalama|tornavida/],"altaslama":["Taşlama Makinesi",/taslama|spiral|grinder/],"altestere":["Elektrikli Testere",/testere/],"alzimpara":["Zımpara Makinesi",/zimpara|sander/]};
const esyaTur=k=>k==="moto"?"Motosiklet":ALET[k]?ALET[k][0]:(DUGUM[k]||{}).ad||"Eşya";
const esyaKok=k=>{let d=DUGUM[ALET[k]?"elaletleri":k];while(d&&d.ust)d=DUGUM[d.ust];return d?d.id:""};
const esyaRes=k=>{const d=DUGUM[ALET[k]?"elaletleri":k];return d?ikn("l-"+d.id,28):ikn("l-b-moto",28)};
const SIKESYA=["camasir","bulasik","buzdolabi","firin","tv","robotsupurge","supurge","mikser","blender","klima","kombi","utu","kahve","telefon","bilgisayar","airfryer","caymak","kettle","tost","dikey"];
const SIKALET=["almatkap","alvidalama","altaslama","altestere","alzimpara","kaynak","basincli","jenerator"];
const garSecim=(h,sim,ad)=>`<a class="gsat" href="${h}"><span class="gres">${ikn(sim,28)}</span><span class="gad"><b>${esc(ad)}</b></span></a>`;
function garListe(q){const s=norm(q||"").trim(),sec=k=>garSecim(`#/garaj/ekle/${k}`,"l-"+(ALET[k]?"elaletleri":k),esyaTur(k)),
  abc=l=>l.sort((a,b)=>esyaTur(a).localeCompare(esyaTur(b),"tr")).map(sec).join("");
 if(s){const l=Object.values(DUGUM).filter(d=>!d.c&&norm(d.ad+" "+(YES[d.id]||"")).includes(s)).map(d=>d.id);
  return abc(Object.keys(ALET).filter(k=>norm(ALET[k][0]).includes(s)).concat(l).slice(0,30))||`<div class="empty">Bulunamadı. Daha kısa yazın.</div>`}
 const bas=t=>`<h2 class="gbas">${t}</h2>`;
 return bas("Araçlar")+garSecim("#/arac-ekle","l-b-araba","Araba")+garSecim("#/garaj/ekle/moto","l-b-moto","Motosiklet")+
  bas("Elektrikli ev aletleri")+abc(SIKESYA.filter(k=>DUGUM[k]))+bas("Elektrikli el aletleri")+abc(SIKALET.filter(k=>ALET[k]||DUGUM[k]))}
function GarEkle(k){
 if(k&&(k==="moto"||DUGUM[k]||ALET[k])){app.innerHTML=`<header class="top">${backBtn}<h1>${esc(esyaTur(k))}</h1></header>
  <label for="gad">Markası ve modeli (yazarsanız birebir video buluruz)</label><input type="text" id="gad" maxlength="40" placeholder="Örn. Arçelik 9123">
  <button class="btn gekle" style="margin-top:14px" onclick="AR.esyaEkle('${k}')">Garajıma ekle</button>`;return}
 app.innerHTML=`<header class="top">${backBtn}<h1>Ne ekleyeceksiniz?</h1></header>
 <div class="search">${svg("search")}<input id="gq" type="search" placeholder="Listede bul: mikser, ütü" aria-label="Eşya ara" oninput="AR.garAra(this.value)"></div>
 <div class="glist" id="gsec">${garListe("")}</div>`}
/* Eşyaya uyan videolar. Önce birebir (yazılan marka/model adı başlıkta geçen), sonra aynı tür;
   o türde hiç video yoksa ağaçta bir üstteki ailenin videoları. tam: listenin başındaki kaç tanesi birebir */
function esyaVideo(x){const b=x.k==="moto"?"moto":"ev",V=YVERI[b],bos={l:[],tam:0,ust:""};if(!V)return bos;
 const temiz=l=>l.filter(v=>v&&!v.yok&&!v.yab&&!v.dis);let l,ust="";
 if(b==="moto")l=temiz(V.v);else if(ALET[x.k])l=esyaVideo({k:"elaletleri"}).l.filter(v=>ALET[x.k][1].test(norm(v.ad)));else{let d=DUGUM[x.k];if(!d)return bos;l=temiz(ySira(b,yapraklari(d)).map(i=>V.v[i]));
  while(!l.length&&d.ust){d=DUGUM[d.ust];ust=d.ad;l=temiz(ySira(b,yapraklari(d)).map(i=>V.v[i]))}}
 const w=norm(x.ad||"").split(/\s+/).filter(w=>w.length>1);if(!w.length||ust)return{l,tam:0,ust};
 const hep=l.filter(v=>w.every(k=>norm(v.ad).includes(k))),bir=l.filter(v=>!hep.includes(v)&&w.some(k=>k.length>2&&norm(v.ad).includes(k))),m=hep.concat(bir);
 return{l:m.concat(l.filter(v=>!m.includes(v))),tam:m.length,ust}}
const esyaAd=x=>x.ad?x.ad+" · "+esyaTur(x.k):esyaTur(x.k);
const esyaKart=(x,r,v)=>{const i=r.l.indexOf(v);return yKart(v,listeYol(v.l[0]),r.ust?"Benzer: "+r.ust:x.ad&&i>=r.tam?"Benzer: "+esyaTur(x.k):esyaAd(x))};
/* Bütün haberler tek havuz. Garajdakilerle ilgili olanlar hafifçe öne alınır: her 2 ilgili habere 1 genel haber */
function haberHavuz(){const E=esyalar(),ar=garageIds().map(i=>VARS[i]).filter(Boolean),kel=[];
 E.forEach(x=>{kel.push(norm(esyaTur(x.k)));const kok=esyaKok(x.k);if(kok==="evaletleri")kel.push("beyaz esya","ev alet");if(kok==="elaletleri")kel.push("el alet","matkap");norm(x.ad||"").split(/\s+/).filter(w=>w.length>2).forEach(w=>kel.push(w))});
 ar.forEach(v=>kel.push(norm(v.brand.ad||v.brand.name||"")));
 const uy=n=>kel.some(k=>k&&new RegExp("(^|[^a-z0-9])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(norm(n.b)));
 const bol=new Set(E.map(x=>x.k==="moto"?"moto":"ev").concat(ar.length?["araba"]:[]));
 const tam=NLIST.filter(uy),ilg=tam.concat(NLIST.filter(n=>!tam.includes(n)&&bol.has(n.bol||"araba"))),gen=NLIST.filter(n=>!ilg.includes(n)),l=[];
 while(ilg.length||gen.length)l.push(...ilg.splice(0,2),...gen.splice(0,1));return l}
function GarEsya(i){const x=esyalar().find(e=>e.i===i);if(!x)return NotFound();if(yBekle(x.k==="moto"?"moto":"ev",esyaTur(x.k)))return;
 const r=esyaVideo(x),l=r.l,tum=x.k==="moto"?"#/moto":"#/ev/"+(ALET[x.k]?"elaletleri":x.k);
 app.innerHTML=`<header class="top">${backBtn}<h1>${esc(x.ad||esyaTur(x.k))}</h1></header>
 <div class="vlist">${l.slice(0,15).map(v=>esyaKart(x,r,v)).join("")||`<div class="empty">Henüz video yok.</div>`}</div>
 <a class="btn ghost" style="margin-top:12px" href="${tum}">Bütün videoları gör</a>
 <button class="link" style="display:block;margin:16px auto;min-height:44px" onclick="AR.esyaSil('${x.i}')">Garajdan çıkar</button>`;ozDoldur(app)}
/* ---------- Keşfet: eşyalarla ilgili videolar döngü hâlinde ---------- */
let kTimer=null;
const karis=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
function kesfetVideo(bol){const h=location.hash,E=esyalar(),moto=bol==="moto"&&!E.length;
 const gerek=new Set(E.length?E.map(x=>x.k==="moto"?"moto":"ev"):[moto?"moto":"ev"]);
 Promise.all([...gerek].map(yVeri)).then(()=>{const e=$("#kvid");if(!e||location.hash!==h)return;
  let kart=[];const her=E.length?E:[{k:moto?"moto":"",ad:""}];
  const pay=Math.max(2,Math.ceil(24/(her.length+garageIds().length)));
  if(E.length||!garageIds().length)her.forEach(x=>{if(x.k){const r=esyaVideo(x),n=Math.min(r.tam,pay);
     karis(r.l.slice(0,n).concat(karis(r.l.slice(n,n+20)).slice(0,pay-n))).forEach(v=>kart.push(esyaKart(x,r,v)))}
   else ["camasir","bulasik","buzdolabi","tv","kombi","supurge"].forEach(k=>karis(esyaVideo({k}).l.slice(0,20)).slice(0,2).forEach(v=>kart.push(yKart(v,listeYol(v.l[0]),listeAd(v.l[0])))))});
  if(hazir)garageIds().forEach(id=>{const c=VARS[id];let cl=bVideos(c.brand,c.model).map(p=>p[0]).filter(v=>!yabanci(v));if(!cl.length)cl=tVideos(c.brand,c.model).map(o=>o.x).filter(v=>!yabanci(v));karis(cl.slice(0,30)).slice(0,pay).forEach(v=>kart.push(vcardH(v,`#/video/${v[0]}/${encodeURIComponent(vsid(v))}?b=${encodeURIComponent(c.brand.id+"/"+c.model.id)}`,vname(c))))});
  kart=karis(kart);const benim=E.length||garageIds().length,ara=benim?kart.slice(10,18):[];kart=kart.slice(0,10);
  /* Garajdakilerin videoları haberlerin arasında da çıkar: her 3 haberde bir video */
  const hl=$("#hlist");if(hl&&ara.length&&!hl.querySelector(".vcard")){const hab=[...hl.children];ara.forEach((k,i)=>{const s=hab[i*3+2];if(s)s.insertAdjacentHTML("afterend",k)});ozDoldur(hl);ytFill(hl)}
  e.innerHTML=!kart.length?"":`<h2>${E.length||garageIds().length?"Eşyalarınız için videolar":"Videolar"}</h2><div class="vlist kdon" id="kdon">${kart.join("")}</div>${E.length||garageIds().length?"":`<a class="btn ghost" href="#/garaj/ekle">Kendi eşyanızı ekleyin</a>`}`;
  ozDoldur(e);ytFill(e);kDon()},()=>{})}
/* Şerit 4 saniyede bir kayar, sonda başa döner; dokunulunca bir süre durur */
function kDon(){clearInterval(kTimer);const b=$("#kdon");if(!b||b.children.length<2)return;let dur=0;
 const bekle=()=>{dur=Date.now()+8000};b.addEventListener("pointerdown",bekle);b.addEventListener("touchstart",bekle,{passive:true});b.addEventListener("wheel",bekle,{passive:true});
 kTimer=setInterval(()=>{if(!b.isConnected)return clearInterval(kTimer);if(Date.now()<dur||document.hidden)return;const w=b.firstElementChild.offsetWidth+12,son=b.scrollLeft+b.clientWidth>=b.scrollWidth-8;
  b.scrollTo({left:son?0:b.scrollLeft+w,behavior:"smooth"})},4000)}
