/* Araç sahibinin günlük işleri: tarih hatırlatıcıları, yakıt defteri, acil rehber, hesaplayıcılar.
   app.js'deki yardımcıları yalnızca çağrıldığı anda kullanır; bu dosya app.js'den önce yüklenir. */
const TARIH_TUR=[["muayene","Araç muayenesi","Hususi otomobilde ilk muayene 3 yaşında, sonra 2 yılda bir; ticari araçta her yıl."],
["egzoz","Egzoz emisyon ölçümü","Hususi otomobilde 3 yaşından sonra 2 yılda bir; ticari araçta her yıl."],
["sigorta","Trafik sigortası","Zorunlu sigorta. Poliçenizin bitiş tarihini yazın."],
["kasko","Kasko","İsteğe bağlı. Poliçenizin bitiş tarihini yazın."],
["ruhsat","Diğer (LPG tankı, garanti…)","Unutmak istemediğiniz başka bir tarih."]];
const gunFarki=d=>Math.round((new Date(d+"T12:00:00")-new Date(bugun()+"T12:00:00"))/864e5);
const gunMetni=n=>n<0?`${-n} gün geçti`:n===0?"bugün son gün":`${n} gün kaldı`;
const gunSinif=n=>n<0?"kirmizi":n<=30?"sari":"yesil";
const trTarih=d=>new Date(d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"});
/* MTV yılda iki taksittir: ocak ve temmuz sonu */
function mtvSonraki(g){const [y,m]=g.split("-").map(Number);return m===1?`${y}-01-31`:m<=7?`${y}-07-31`:`${y+1}-01-31`}
const tarihlerOf=gid=>read("tarihler",{})[gid]||{};
function yaklasanlar(){const out=[];garageIds().forEach(gid=>{const t=tarihlerOf(gid);TARIH_TUR.forEach(([k,ad])=>{if(t[k]){const n=gunFarki(t[k]);if(n<=30)out.push({gid,ad,n,d:t[k]})}})});
 if(garageIds().length){const d=mtvSonraki(bugun()),n=gunFarki(d);if(n<=45)out.push({gid:"",ad:"MTV taksiti (genelde ayın son günü)",n,d})}
 return out.sort((a,b)=>a.n-b.n)}
function yaklasanKart(){const l=yaklasanlar();if(!l.length)return"";
 return `<div class="card yaklasan"><b>Yaklaşan işler</b>${l.map(x=>`<div class="row2" onclick="${x.gid?`AR.tarihAc('${x.gid}')`:"AR.go('#/garaj')"}"><div><div class="t">${esc(x.ad)}</div><div class="sub">${x.gid?esc(vname(VARS[x.gid]))+" · ":""}${trTarih(x.d)}</div></div><span class="gun ${gunSinif(x.n)}">${gunMetni(x.n)}</span></div>`).join("")}</div>`}
/* Android uygulamasının yeni sürümü bildirim gönderebilir */
const BILDIRIMLI=/ESanayiApp\/\d/.test(navigator.userAgent);
const sabah=(d,once)=>{const x=new Date(d+"T09:00:00");x.setDate(x.getDate()-once);return x.getTime()};
const ONCE=[[7,"1 hafta kaldı"],[1,"yarın son gün"],[0,"bugün son gün"]];
function bildirimListesi(){const l=[],ekle=(k,d,b,m)=>ONCE.forEach(([n,yazi])=>l.push({k:`${k}-${d}-${n}`,t:sabah(d,n),b:`${b}: ${yazi}`,m:`${m} Son gün: ${trTarih(d)}.`}));
 const ids=garageIds();ids.forEach(gid=>{const t=tarihlerOf(gid);TARIH_TUR.forEach(([k,ad])=>{if(t[k]&&gunFarki(t[k])>=0)ekle(`${gid}-${k}`,t[k],k==="ruhsat"?"Hatırlatma":ad,vname(VARS[gid])+".")})});
 if(ids.length){let d=mtvSonraki(bugun());for(let i=0;i<2;i++){ekle("mtv",d,"MTV taksiti","Motorlu taşıtlar vergisinizi ödemeyi unutmayın; borcu GİB’den kontrol edin.");const y=+d.slice(0,4);d=d.slice(5,7)==="01"?`${y}-07-31`:`${y+1}-01-31`}}
 return l.filter(x=>x.t>Date.now()-432e5).sort((a,b)=>a.t-b.t)}
let sonBildirim=null;
function bildirimGonder(){if(!BILDIRIMLI)return;const j=JSON.stringify(bildirimListesi());if(j===sonBildirim)return;sonBildirim=j;setTimeout(()=>{location.href="esanayi://hatirlat?d="+encodeURIComponent(j)},800)}
/* Takvim bağlantısı: uygulaması eski olanlar ve iPhone için telefon takvimi hatırlatır */
function takvimLink(ad,d,arac){const g=x=>x.replace(/-/g,""),s=new Date(d+"T12:00:00");s.setDate(s.getDate()+1);
 return "https://calendar.google.com/calendar/render?"+new URLSearchParams({action:"TEMPLATE",text:`${ad} son gün${arac?" · "+arac:""}`,dates:`${g(d)}/${g(s.toISOString().slice(0,10))}`})}
const takvimDugme=(ad,d,arac)=>BILDIRIMLI||gunFarki(d)<0?"":`<a class="takvim" href="${esc(takvimLink(ad,d,arac))}" target="_blank" rel="noopener">Telefon takvimine ekle ›</a>`;
function tarihGovde(gid){const t=tarihlerOf(gid),m=mtvSonraki(bugun());
 return `<p class="sub">Bitiş tarihini seçip Kaydet’e basın. 30 gün kala Araba sayfasında uyarı çıkar.</p>
 ${BILDIRIMLI?`<div class="note">Telefonunuza 1 hafta önce, 1 gün önce ve son gün saat 9 civarında bildirim gelir. MTV için de gelir. Bildirim izni sorulursa “İzin ver” deyin.</div>`:`<div class="note">Telefona bildirim gelsin isterseniz <a href="https://halilcmn123-create.github.io/E-Sanayi/E-Sanayi.apk" target="_blank" rel="noopener">Android uygulamasını indirip</a> kurun ya da her tarihi telefon takviminize ekleyin.</div>`}
 ${TARIH_TUR.map(([k,ad,not])=>`<div class="card trh"><div class="trh-bas"><label for="t_${k}">${ad}</label>${t[k]?`<span class="gun ${gunSinif(gunFarki(t[k]))}">${gunMetni(gunFarki(t[k]))}</span>`:""}</div><input type="date" id="t_${k}" value="${esc(t[k]||"")}"><p class="sub">${not}</p>${t[k]?takvimDugme(ad,t[k],vname(VARS[gid])):""}</div>`).join("")}
 <button class="btn" onclick="AR.tarihKaydet('${gid}')">Tarihleri kaydet</button>
 <div class="card" style="margin-top:12px"><div class="trh-bas"><b>MTV (vergi)</b><span class="gun ${gunSinif(gunFarki(m))}">${gunMetni(gunFarki(m))}</span></div><p class="sub">Yılda iki taksittir: ocak ve temmuz ayları. Sıradaki son gün yaklaşık ${trTarih(m)}; tatile denk gelirse uzayabilir. Tutarı GİB’den kontrol edin.</p>${takvimDugme("MTV taksiti",m,"")}</div>
 <div class="card"><b>Kış lastiği</b><p class="sub">Şehirler arası yolda yolcu ve yük taşıyan ticari araçlarda 15 Kasım – 15 Nisan arasında zorunlu. Özel otomobilde genel bir zorunluluk yok ama soğukta (yaklaşık 7 derecenin altında) önerilir.</p></div>`}

/* ===== Yakıt defteri ===== */
const YAKIT_TUR=["Benzin","Motorin","LPG","Elektrik"];
const yakitOf=gid=>read("yakit",{})[gid]||[];
/* Ortalama tüketim: iki "depo doldu" arasındaki yakıtların toplamı / gidilen yol */
function yakitOzet(list){const l=list.filter(x=>+x.km>0).slice().sort((a,b)=>+a.km-+b.km||a.t-b.t);let son=null,top=0,para=0,L=0,KM=0,PARA=0;const tur=new Set(l.map(x=>x.tur));
 l.forEach(x=>{if(son===null){if(x.dolu)son=+x.km;return}top+=+x.lt;para+=+x.tl;if(x.dolu){const km=+x.km-son;if(km>0){L+=top;KM+=km;PARA+=para}son=+x.km;top=0;para=0}});
 return{karisik:tur.size>1,tur:[...tur][0]||"",yuz:KM?L/KM*100:0,tlkm:KM&&PARA?PARA/KM:0,km:KM}}
function aylikMasraf(gid){const m=new Map(),ekle=(d,t,k)=>{if(!d||!(+t>0))return;const a=d.slice(0,7),o=m.get(a)||{y:0,b:0};o[k]+=+t;m.set(a,o)};
 yakitOf(gid).forEach(x=>ekle(x.d,x.tl,"y"));gecmisOf(gid).forEach(x=>ekle(x.d,x.tl,"b"));(read("gunlukler",{})[gid]||[]).forEach(x=>ekle(x.d,x.tl,"b"));
 return[...m].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12)}
const ayAdi=a=>new Date(a+"-15T12:00:00").toLocaleDateString("tr-TR",{month:"long",year:"numeric"});
function yakitGovde(gid){const l=yakitOf(gid).slice().sort((a,b)=>b.d.localeCompare(a.d)||+b.km-+a.km),o=yakitOzet(l),ay=aylikMasraf(gid),mx=Math.max(1,...ay.map(([,v])=>v.y+v.b)),son=l[0],g=read("bilgi",{})[gid]||{};
 return `<div class="card ozet"><div><small>100 km’de</small><b>${o.yuz&&!o.karisik?sayi(o.yuz,1)+(o.tur==="Elektrik"?" kWh":" lt"):"—"}</b></div><div><small>1 km maliyeti</small><b>${o.tlkm?sayi(o.tlkm)+" ₺":"—"}</b></div><div><small>Ölçülen yol</small><b>${o.km?o.km.toLocaleString("tr-TR")+" km":"—"}</b></div></div>
 <p class="sub">${o.km?(o.karisik?"Birden fazla yakıt türü kayıtlı olduğu için litre hesabı yerine km maliyetine bakın.":"Hesap, “depo doldu” işaretli kayıtların arasından yapılır."):"Tüketimi görmek için depoyu iki kez tam doldurup ikisinde de “Depo doldu” işaretli kayıt girin."}</p>
 <div class="card"><label for="yd" style="margin-top:0">Tarih</label><input type="date" id="yd" value="${bugun()}">
 <label for="ykm">Kilometre saati</label><input type="number" min="0" id="ykm" inputmode="numeric" placeholder="${esc(son?"Son: "+son.km:g.km||"Örn. 85000")}">
 <label for="ytur">Yakıt türü</label><select id="ytur">${YAKIT_TUR.map(t=>`<option ${son&&son.tur===t?"selected":""}>${t}</option>`).join("")}</select>
 <label for="ylt">Litre (elektrikte kWh)</label><input type="number" min="0" step="any" id="ylt" inputmode="decimal">
 <label for="ytl">Ödenen tutar (TL)</label><input type="number" min="0" step="any" id="ytl" inputmode="decimal">
 <label class="onay"><input type="checkbox" id="ydolu" checked> Depo doldu</label>
 <button class="btn" onclick="AR.yakitEkle('${gid}')">Yakıtı kaydet</button></div>
 ${ay.length?`<h2>Aylık masraf</h2><div class="card">${ay.map(([a,v])=>`<div class="ay"><div class="ay-bas"><span>${ayAdi(a)}</span><b>${tl(v.y+v.b)}</b></div><div class="cubuk"><i class="y" style="width:${v.y/mx*100}%"></i><i class="b" style="width:${v.b/mx*100}%"></i></div></div>`).join("")}<p class="sub"><span class="nokta y"></span> Yakıt <span class="nokta b"></span> Bakım ve diğer</p></div>`:""}
 ${l.length?`<h2>Yakıt kayıtları (${l.length})</h2><div class="card">${l.slice(0,50).map(x=>`<div class="row2"><div><div class="t">${trTarih(x.d)} · ${tl(+x.tl)}</div><div class="sub">${(+x.km).toLocaleString("tr-TR")} km · ${sayi(+x.lt,2)} ${x.tur==="Elektrik"?"kWh":"lt "+esc(x.tur)}${x.dolu?" · depo doldu":""}</div></div><button class="link" onclick="AR.yakitSil('${gid}',${x.t})">Sil</button></div>`).join("")}</div>`:""}`}

/* ===== Yöneticiye yaz =====
   Mesajların ulaşacağı adres. Depo herkese açık olduğu için yönetici onaylamadan yazılmaz. */
const YONETICI={eposta:"",whatsapp:""};
const MESAJ_TUR=["Düzeltilsin","Geliştirilsin","Video ekleyin","Yanlış bilgi var","Diğer"];
function Yonetici(){const l=read("talepler",[]),hazir=YONETICI.eposta||YONETICI.whatsapp;
 app.innerHTML=`<header class="top">${anaBtn}<h1>Yönetim</h1></header>
 <div class="card"><b>Mağaza Girişi</b><p class="sub" style="margin:4px 0 0">Mağazalar için giriş henüz açık değil.</p></div>
 <h2>Bize Yazın</h2>
 <p class="sub">Uygulamada neyin geliştirilmesini ya da düzeltilmesini istiyorsanız yazın.</p>
 ${hazir?"":`<div class="dikkat"><b>Gönderme henüz açık değil.</b><br>Yöneticinin adresi ayarlanmadı. Mesajınızı yazıp bu telefonda saklayabilir ya da kopyalayıp kendiniz iletebilirsiniz.</div>`}
 <div class="card"><label for="ytur2" style="margin-top:0">Konu</label><select id="ytur2">${MESAJ_TUR.map(t=>`<option>${t}</option>`).join("")}</select>
 <label for="ymesaj">Mesajınız</label><textarea id="ymesaj" maxlength="1500" placeholder="Örn. Fiat Linea için triger videosu eklensin."></textarea>
 ${YONETICI.whatsapp?`<button class="btn" onclick="AR.talep('whatsapp')">WhatsApp ile gönder</button>`:""}
 ${YONETICI.eposta?`<button class="btn" style="margin-top:8px" onclick="AR.talep('eposta')">E-posta ile gönder</button>`:""}
 <button class="btn ${hazir?"ghost":""}" style="margin-top:8px" onclick="AR.talep('kopya')">${hazir?"Kopyala":"Kaydet ve kopyala"}</button></div>
 ${l.length?`<h2>Yazdıklarım (${l.length})</h2><div class="card">${l.map(x=>`<div class="row2"><div><div class="t">${esc(x.tur)}</div><div class="sub">${esc(x.m)}</div><div class="sub">${day(x.t)}</div></div><button class="link" onclick="AR.talepSil(${x.t})">Sil</button></div>`).join("")}</div>`:""}`}

/* ===== Acil durum rehberi ===== */
const ACIL=[["Kaza yaptım",["Önce can güvenliği: dörtlüleri yakın, kontağı kapatın, güvenli yere geçin.","Yaralı varsa hemen 112’yi arayın. Bilmiyorsanız yaralıyı yerinden oynatmayın; yaralanmalı kazada araçları kaldırmayın, polisi ya da jandarmayı bekleyin.","Sadece maddi hasar varsa ve taraflar anlaşıyorsa: araçları oynatmadan önce her yönden, plakalar görünecek şekilde fotoğraf çekin.","Maddi Hasarlı Kaza Tespit Tutanağını birlikte doldurun; herkes imzalasın, birer nüsha alın.","Karşı tarafın ehliyet, ruhsat ve sigorta bilgilerini fotoğraflayın.","Anlaşamıyorsanız, karşı taraf alkollü görünüyorsa, ehliyeti ya da sigortası yoksa polisi ya da jandarmayı arayın."]],
["Arabam yolda kaldı",["Dörtlüleri yakın; mümkünse en sağa, banket ya da emniyet şeridine çekin.","Reflektif yelek varsa inmeden giyin. Yolcuları trafikten uzağa, bariyerin arkasına alın.","Reflektörü aracın en az 30 metre gerisine koyun; hızlı yolda daha uzağa.","Trafik sigortanızda ya da kaskonuzda yol yardımı olup olmadığına bakın; poliçedeki numarayı arayın.","Gece araç içinde, trafik tarafında beklemeyin."]],
["Lastik patladı",["Direksiyonu sıkı tutun, ani fren yapmayın; yavaşça düz ve güvenli bir yere çekin.","El frenini çekin, vitese (otomatikte P’ye) alın.","Araç kaldırmadan önce bijonları biraz gevşetin.","Krikoyu kılavuzda gösterilen noktaya koyun; kriko ile kalkmış aracın altına girmeyin.","Stepneyi takınca bijonları karşılıklı sırayla sıkın, indirince tekrar sıkın.","İnce stepne ile hızlı gitmeyin (üzerinde yazan sınır, çoğu zaman 80 km/s)."]],
["Akü bitti (takviye)",["İki araç da 12 volt olmalı; akü şişmiş, çatlak ya da akıtıyorsa takviye yapmayın.","Kırmızı kablo: bitik akünün (+) kutbu → dolu akünün (+) kutbu.","Siyah kablo: dolu akünün (−) kutbu → bitik aracın motorundaki boyasız metal parça (aküden uzak).","Dolu aracı çalıştırın, birkaç dakika bekleyin, sonra bitik aracı deneyin.","Kabloları takışın tersi sırayla sökün. Kablo uçları birbirine değmesin.","Start-stop, hibrit ya da elektrikli araçta önce kullanım kılavuzuna bakın."]],
["Hararet yaptı",["Klimayı kapatın, güvenli yere çekip motoru durdurun.","Motor sıcakken radyatör ya da genleşme kabı kapağını AÇMAYIN; kaynar su fışkırabilir.","En az 30 dakika soğumasını bekleyin; yerde sızıntı var mı bakın.","Su eksikse yalnızca motor soğuduktan sonra tamamlayın.","İbre yine yükseliyorsa sürmeyin, çekici çağırın; motor ciddi zarar görebilir."]],
["Yağ lambası yandı (kırmızı)",["Hemen güvenli yere çekip motoru durdurun.","Düz zeminde birkaç dakika bekleyip yağ çubuğundan seviyeye bakın.","Yağ eksikse uygun yağdan ekleyin.","Seviye normal olduğu hâlde lamba yanıyorsa motoru çalıştırmayın; çekici çağırın."]],
["Frenim tutmuyor",["Panik yapmayın; fren pedalına art arda güçlüce basın.","Vitesi kademe kademe küçülterek motor freni kullanın.","El frenini yavaş yavaş çekin; birden çekerseniz araç kayabilir.","Dörtlüleri yakın, korna ile uyarın; kaçış rampası ya da yokuş yukarı yola yönelin.","Araç durunca tekrar sürmeyin."]],
["Su basmış yol",["Derinliğini bilmediğiniz suya girmeyin.","Araç suda stop ettiyse tekrar çalıştırmayı denemeyin; motora su girmiş olabilir.","Su yükseliyorsa aracı bırakıp yüksek yere çıkın ve 112’yi arayın."]]];
/* ===== Kurtarıcı çağırma =====
   Konum yalnızca düğmeye basınca alınır, saklanmaz; mesajı kullanıcı kendisi gönderir. */
const SORUNLAR=[["calismiyor","Motor çalışmıyor","Motor çalışmıyor"],["lastik","Lastik patladı","Lastik patladı"],["aku","Akü bitti","Akü bitti"],["yakit","Yakıt bitti","Yakıt bitti"],["kaza","Kaza yaptım","Kaza yaptım"],["hararet","Hararet yaptı","Motor hararet yaptı"],["anahtar","Anahtar sorunu","Anahtar sorunum var (içeride kaldı ya da çalışmıyor)"],["saplandi","Çamura / kara saplandım","Araç saplandı, kurtarma gerekiyor"]];
const OZELLIK=[["oto","Otomatik vites"],["elektrik","Elektrikli / hibrit"],["cekis","4x4"],["alcak","Alçak (basık) araç"]];
const NUMARALAR=[["sigorta","Sigorta / kasko yol yardım","Poliçenizin üstünde yazar"],["cekici","Güvendiğim çekici",""],["usta","Ustam",""],["yakin","Bir yakınım",""]];
const YAKINDA=[["Oto kurtarıcı","oto kurtarıcı çekici"],["Lastikçi","lastikçi"],["Akücü","akücü"],["Oto elektrikçi","oto elektrikçi"],["Oto tamirci","oto tamirci"],["Benzinlik","benzin istasyonu"]];
let sorun="",konum=null,konumDurum="";
const rehber=()=>CLEAN.rehber(LS.get("rehber",null));
const telNo=n=>String(n||"").replace(/[^\d+]/g,"");
/* wa.me uluslararası biçim ister: 05xx… → 905xx… */
function waNo(n){let d=telNo(n).replace(/\+/g,"");if(d.startsWith("00"))d=d.slice(2);else if(d.startsWith("0"))d="9"+d;else if(d.length===10&&d[0]==="5")d="90"+d;return d.length>=11?d:""}
const haritaLink=()=>konum?`https://maps.google.com/?q=${konum.lat},${konum.lng}`:"";
const yakinLink=q=>konum?`https://www.google.com/maps/search/${encodeURIComponent(q)}/@${konum.lat},${konum.lng},13z`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q+" yakınımda")}`;
function kurtariciMesaji(){const r=rehber(),g=garageIds()[0],s=SORUNLAR.find(x=>x[0]===sorun),oz=OZELLIK.filter(([k])=>r.ozellik[k]).map(x=>x[1]);
 return ["Merhaba, yolda kaldım, yardıma ihtiyacım var.",s?"Sorun: "+s[2]:"",g&&VARS[g]?"Araç: "+vname(VARS[g]):"",r.plaka?"Plaka: "+r.plaka:"",oz.length?"Dikkat: "+oz.join(", "):"",
 konum?`Konumum: ${haritaLink()} (yaklaşık ${konum.hata} m hata payı)`:"Konumum: (tarif edeceğim)"].filter(Boolean).join("\n")}
const smsLink=(no,m)=>`sms:${no}${/iPhone|iPad/.test(navigator.userAgent)?"&":"?"}body=${encodeURIComponent(m)}`;
const waLink=(no,m)=>`https://wa.me/${no}?text=${encodeURIComponent(m)}`;
const disLink=(url,yazi,sinif)=>`<a class="${sinif}" href="${esc(url)}" target="_blank" rel="noopener">${yazi}</a>`;
function konumKutu(){return konum?`<div class="note"><b>Konumunuz bulundu</b> (yaklaşık ${konum.hata} m hata payı).<br>${konum.lat}, ${konum.lng}<br>${disLink(haritaLink(),"Haritada gör ›","link")}</div>`:konumDurum?`<div class="dikkat">${konumDurum}</div>`:""}
function mesajKutu(){const m=kurtariciMesaji(),c=waNo(rehber().numara.cekici);
 return `<pre class="mesaj">${esc(m)}</pre>
 ${disLink(waLink("",m),"WhatsApp ile gönder","btn wa")}
 <a class="btn ghost" href="${esc(smsLink("",m))}">SMS ile gönder</a>
 <button class="btn ghost" onclick="AR.kurtarKopya()">Mesajı kopyala</button>
 ${c?disLink(waLink(c,m),"Güvendiğim çekiciye WhatsApp’tan yolla","btn wa"):""}`}
function yakinKutu(){return `<div class="yakin">${YAKINDA.map(([ad,q])=>disLink(yakinLink(q),ad,"ykn")).join("")}</div>
 <p class="sub">${konum?"Google Haritalar, bulunduğunuz yerin çevresini açar.":"Daha doğru sonuç için önce “Konumumu bul” düğmesine basın."} Çıkan işletmeleri uygulama seçmez ve denetlemez.</p>`}
function numaraKutu(){const r=rehber(),dolu=NUMARALAR.filter(([k])=>telNo(r.numara[k]));
 return `${dolu.map(([k,ad])=>`<a class="ara" href="tel:${telNo(r.numara[k])}"><span>${ad}<small>${esc(r.numara[k])}</small></span><b>Ara</b></a>`).join("")}
 <details class="motor" ${dolu.length?"":"open"}><summary><b>${dolu.length?"Numaralarımı değiştir":"Numaralarımı kaydet (şimdi, yolda kalmadan)"}</b></summary>
 ${NUMARALAR.map(([k,ad,not])=>`<label for="n_${k}">${ad}</label><input type="tel" id="n_${k}" value="${esc(r.numara[k])}" placeholder="${not||"05__ ___ __ __"}">`).join("")}
 <label for="n_plaka">Plakam</label><input type="text" id="n_plaka" value="${esc(r.plaka)}" placeholder="34 ABC 123" maxlength="12">
 <button class="btn" onclick="AR.rehberKaydet()">Kaydet</button></details>`}
function Acil(){const r=rehber();app.innerHTML=`<header class="top">${backBtn}<h1>Yolda kaldım</h1></header>
 <a class="acil112" href="tel:112">112 Acil Çağrı</a><p class="sub">Yaralı, yangın ya da can tehlikesi varsa okumayı bırakın, hemen 112’yi arayın.</p>
 <div class="card"><b class="adimno">1 · Ne oldu?</b><div class="cipler">${SORUNLAR.map(([k,ad])=>`<button class="cip${sorun===k?" secili":""}" aria-pressed="${sorun===k}" data-s="${k}" onclick="AR.sorunSec('${k}')">${ad}</button>`).join("")}</div>
 <p class="sub">Aracınızda bunlardan varsa işaretleyin (çekicinin bilmesi gerekir):</p>${OZELLIK.map(([k,ad])=>`<label class="onay"><input type="checkbox" ${r.ozellik[k]?"checked":""} onchange="AR.ozellik('${k}',this.checked)"> ${ad}</label>`).join("")}</div>
 <div class="card"><b class="adimno">2 · Neredeyim?</b><button class="btn" id="konumbtn" onclick="AR.konumBul()">📍 Konumumu bul</button><div id="konum">${konumKutu()}</div></div>
 <div class="card"><b class="adimno">3 · Yardım isteyin</b><div id="mesaj">${mesajKutu()}</div></div>
 <h2>Numaralarım</h2><div class="card">${numaraKutu()}</div>
 <h2>Yakınımda bul</h2><div class="card" id="yakin">${yakinKutu()}</div>
 <h2>Çekici gelince</h2><div class="card"><ol class="adim">
 <li><b>Önce fiyatı sorun</b>, aracı yükletmeden anlaşın. Nereye götüreceğini ve kaç km olduğunu da konuşun.</li>
 <li>İçişleri Bakanlığı Kasım 2026’da valiliklerden çekici ücret tarifelerinin belirlenip duyurulmasını istedi. İlinizin tarifesini sorun; tarifeyi aşan ya da açıklanmamış ücreti valiliğe veya CİMER’e (Alo 150) şikâyet edebilirsiniz.</li>
 <li>Çağırmadığınız bir çekici gelirse acele etmeyin; aracı ve anahtarı vermek zorunda değilsiniz.</li>
 <li>Otomatik, 4x4 ve elektrikli araçlar tekerlekleri yerde çekilince zarar görebilir: <b>platform (düz kasa) çekici</b> isteyin.</li>
 <li>Yüklemeden önce aracın dört yanının fotoğrafını çekin; değerli eşyanızı yanınıza alın.</li>
 <li>Çekicinin plakasını not edin, ödeme için fiş ya da fatura isteyin.</li></ol>
 <label for="il">İliniz</label><input type="text" id="il" placeholder="Örn. Konya" maxlength="20" oninput="AR.ilYaz()">
 ${disLink(yakinTarife(""),"İlimin çekici tarifesini internette ara ›","btn ghost tarife")}</div>
 <a class="ara" href="tel:159"><span>Yol durumu (Karayolları)<small>ALO 159 · çekici göndermez, yol bilgisi verir</small></span><b>Ara</b></a>
 <h2>Ne yapmalıyım?</h2>
 ${ACIL.map(([t,l])=>`<details class="motor" style="margin:0 0 8px"><summary><b>${t}</b></summary><ol class="adim">${l.map(x=>`<li>${x}</li>`).join("")}</ol></details>`).join("")}
 <p class="foot">Genel güvenlik bilgisidir; aracınızın kullanım kılavuzu ve görevlilerin söyledikleri önceliklidir.</p>`}
function yakinTarife(il){return "https://www.google.com/search?q="+encodeURIComponent((il+" çekici kurtarıcı ücret tarifesi "+new Date().getFullYear()).trim())}
/* Yazılmakta olan alanlar silinmesin diye yalnızca ilgili kutular yenilenir */
function kurtarCiz(){[["konum",konumKutu],["mesaj",mesajKutu],["yakin",yakinKutu]].forEach(([id,f])=>{const e=$("#"+id);if(e)e.innerHTML=f()});
 document.querySelectorAll(".cip").forEach(b=>{const s=b.dataset.s===sorun;b.classList.toggle("secili",s);b.setAttribute("aria-pressed",s)})}
function konumBul(){const hata=m=>{konumDurum=m;kurtarCiz()};
 if(!navigator.geolocation)return hata("Bu cihaz konum veremiyor. Yerinizi tarif edin: yol adı, yön ve en yakın tabela ya da kilometre levhası.");
 konumDurum="Konum aranıyor… İzin sorulursa “İzin ver” deyin.";kurtarCiz();let bitti=false;
 const olmadi=()=>{if(bitti)return;bitti=true;hata("Konum alınamadı. Telefonun konumunu açıp uygulamaya izin verin, sonra tekrar deneyin. Olmazsa yol adını, yönü ve en yakın tabelayı tarif edin.")};
 setTimeout(olmadi,30000);
 navigator.geolocation.getCurrentPosition(p=>{bitti=true;konum={lat:p.coords.latitude.toFixed(5),lng:p.coords.longitude.toFixed(5),hata:Math.round(p.coords.accuracy)};konumDurum="";kurtarCiz()},olmadi,{enableHighAccuracy:true,timeout:20000,maximumAge:30000})}

/* ===== Hesaplayıcılar ===== */
const sayiAl=id=>{const n=parseFloat(String(val(id)).replace(",","."));return Number.isFinite(n)&&n>0?n:0};
function Hesap(){app.innerHTML=`<header class="top">${backBtn}<h1>Hesap makineleri</h1></header>
 <div class="card"><b>Yol yakıt parası</b>
 <label for="hkm">Gidilecek yol (km)</label><input type="number" id="hkm" inputmode="decimal" oninput="AR.yolHesap()">
 <label for="htu">Araç 100 km’de kaç litre yakar?</label><input type="number" id="htu" step="any" inputmode="decimal" oninput="AR.yolHesap()">
 <label for="hfy">Litre fiyatı (TL)</label><input type="number" id="hfy" step="any" inputmode="decimal" oninput="AR.yolHesap()">
 <label for="hki">Masrafı kaç kişi bölüşecek?</label><input type="number" id="hki" inputmode="numeric" value="1" oninput="AR.yolHesap()">
 <div class="sonuc" id="hsonuc">Kutuları doldurun.</div></div>
 <div class="card" style="margin-top:12px"><b>Lastik ölçüsü karşılaştırma</b><p class="sub">Örnek: 205/55 R16</p>
 <label for="l1">Şimdiki ölçü</label><input type="text" id="l1" placeholder="205/55 R16" oninput="AR.lastikHesap()">
 <label for="l2">Takmayı düşündüğünüz ölçü</label><input type="text" id="l2" placeholder="225/45 R17" oninput="AR.lastikHesap()">
 <div class="sonuc" id="lsonuc">İki ölçüyü de yazın.</div></div>`}
function yolHesap(){const km=sayiAl("hkm"),tu=sayiAl("htu"),fy=sayiAl("hfy"),k=Math.max(1,Math.round(sayiAl("hki"))||1),e=$("#hsonuc");if(!e)return;
 if(!(km&&tu&&fy)){e.textContent="Kutuları doldurun.";return}const lt=km*tu/100,p=lt*fy;e.innerHTML=`<b>${tl(p)}</b> · ${sayi(lt,1)} litre${k>1?`<br>Kişi başı <b>${tl(p/k)}</b>`:""}`}
function lastikCap(s){const m=String(s).replace(",",".").match(/^\s*(\d{3})\s*\/\s*(\d{2})\s*[a-zA-Z]*\s*R?\s*(\d{2})/);if(!m)return 0;const[g,o,j]=m.slice(1).map(Number);return g>=100&&g<=400&&o>=20&&o<=90&&j>=10&&j<=26?j*25.4+2*g*o/100:0}
function lastikHesap(){const a=lastikCap(val("l1")),b=lastikCap(val("l2")),e=$("#lsonuc");if(!e)return;
 if(!(a&&b)){e.textContent="İki ölçüyü de 205/55 R16 biçiminde yazın.";return}const f=(b-a)/a*100;
 e.innerHTML=`Çap: ${sayi(a/10,1)} cm → ${sayi(b/10,1)} cm (<b>${f>0?"+":""}${sayi(f,1)}%</b>)<br>Gösterge 100 derken gerçek hız yaklaşık <b>${sayi(100*b/a,1)} km/s</b><br>${Math.abs(f)>3?"<b>Fark %3’ten büyük: genel kurala göre uygun değil.</b>":"Çap farkı küçük. Yine de ruhsattaki ve kapı etiketindeki izinli ölçülere bakın."}`}
