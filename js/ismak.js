/* İş Makineleri bölümü: makine türleri, çizimleri (kendi çizimimiz) ve sayfası. Videolar js/ismak-veri.js içindedir. */
const ISMAK=[["bekoloder","Beko Loder (JCB)",33],["dozer","Dozer, Greyder ve Yükleyici",31],["ekskavator","Ekskavatör",70],["forklift","Forklift",56],["hidrolik","Hidrolik: Pompa, Piston, Keçe",13],["mini","Mini Loder ve Mini Ekskavatör",36],["traktor","Traktör",45],["vinc","Vinç ve Platform",37]];
BOLUMSAYI.ismak=[ISMAK.reduce((n,x)=>n+x[2],0)];
(()=>{const zemin=r=>`<rect width="32" height="32" rx="7" fill="${r}"/>`,
 teker=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#222"/><circle cx="${x}" cy="${y}" r="${r/2.6}" fill="#ddd"/>`,
 palet=(x,w)=>`<rect x="${x}" y="23" width="${w}" height="6" rx="3" fill="#222"/>`+[0,1,2].map(i=>`<circle cx="${x+3+i*(w-6)/2}" cy="26" r="1.6" fill="#ddd"/>`).join(""),
 cizgi=d=>`<path d="${d}" fill="none" stroke="#222" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
 Object.assign(LOGO,{
 "is-ekskavator":zemin("#ffc21a")+palet(3,17)+`<path d="M4 16h13v6H4z" fill="#222"/><path d="M9 9h7v7H9z" fill="#222"/><path d="M10.5 10.5h4V14h-4z" fill="#9bd0ff"/>`+cizgi("M16 17L22 8l5 9")+`<path d="M24 16h6l-1 6h-4z" fill="#222"/>`,
 "is-bekoloder":zemin("#ffc21a")+`<path d="M9 9h9l2 10H9z" fill="#222"/><path d="M11 11h6l1 5h-7z" fill="#9bd0ff"/><path d="M7 18h17v5H7z" fill="#222"/>`+cizgi("M9 19L4 9l-2 9M23 19l4-3v7")+`<path d="M26 21h5l-1 4h-5z" fill="#222"/>`+teker(10,25,5)+teker(22,26,3.6),
 "is-forklift":zemin("#f57c00")+`<path d="M5 17h15v7H5z" fill="#222"/>`+cizgi("M7 17V8h9l3 9M23 4v22M23 24h7")+`<path d="M25 16h5v6h-5z" fill="#fff"/>`+teker(9,26,3.6)+teker(18,26,3.6),
 "is-mini":zemin("#e53935")+`<path d="M9 9h10v12H9z" fill="#222"/><path d="M11 11h6v6h-6z" fill="#cfe8ff"/>`+cizgi("M7 19V8l14 4 4 10")+`<path d="M24 20h7l-2 6h-5z" fill="#222"/>`+teker(9,25,4)+teker(19,25,4),
 "is-traktor":zemin("#2e7d32")+`<path d="M5 14h20v7H5z" fill="#222"/><path d="M8 5h9v9H8z" fill="#222"/><path d="M9.500 6.500h6V12h-6z" fill="#cfe8ff"/>`+cizgi("M21 14V7")+teker(10,23,6.6)+teker(24,25.5,4),
 "is-vinc":zemin("#1565c0")+`<path d="M3 19h24v5H3z" fill="#fff"/><path d="M5 13h7v6H5z" fill="#fff"/>`+cizgi("M12 18L27 5M27 5v9")+`<path d="M24 14h6v4h-6z" fill="#ffc21a"/>`+teker(8,26,3.8)+teker(21,26,3.8),
 "is-hidrolik":zemin("#546e7a")+`<path d="M3 12h16v9H3z" fill="#222"/><path d="M19 14.500h9v4h-9z" fill="#e8eef2"/><circle cx="28" cy="16.500" r="2.8" fill="#222"/><path d="M5 12V8h4v4M14 21v4h4v-4" fill="#ffc21a"/>`,
 "is-dozer":zemin("#ffc21a")+palet(3,21)+`<path d="M5 16h17v6H5z" fill="#222"/><path d="M8 7h8v9H8z" fill="#222"/><path d="M9.500 8.500h5V13h-5z" fill="#9bd0ff"/>`+cizgi("M19 15v-6M22 20h4")+`<path d="M26 13c3 3 3 12 0 16h4V13z" fill="#222"/>`});
})();
function IsMakSayfa(p){const [a,alt]=p,n=BOLUMSAYI.ismak[0];
 if(!a){app.innerHTML=`${bBas("ismak")}<p class="sub">Tamir, bakım ve arıza videoları. Makinenizi seçin.</p>
 <div class="izgara">${kutu("#/ismak/tumu","tumu","mavi","Tümü",n)}${ISMAK.map(([k,ad,s])=>kutu(`#/ismak/${k}`,"l-is-"+k,"gri",ad,s)).join("")}</div>
 <p class="foot">Sayılar video sayısıdır. Videolar sahiplerinin sayfalarından oynatılır.</p>`;return}
 const t=a==="tumu"?["tumu","Tüm iş makineleri",n]:ISMAK.find(x=>x[0]===a);if(!t)return NotFound();
 const d={ad:t[1],id:a==="tumu"?"tumu":"is-"+a,s:"tumu",r:"gri"},bas=ad=>dBas({...d,ad},BOLUM.ismak.ad);
 const o={b:"ismak",yol:"ismak/"+a,ad:t[1],ls:a==="tumu"?ISMAK.map(x=>"ismak/"+x[0]):["ismak/"+a],bas:bas(t[1]),uy:`<p class="sub">Makine üstünde çalışmadan önce motoru durdurun, kepçeyi yere indirin ve basıncı boşaltın.</p>`};
 /* kalabalık listeler konulara ayrılır: Tümü, konular, Diğer Konular */
 if(yBekle("ismak",o.ad))return;const V=YVERI.ismak,l=ySira("ismak",o.ls).map(i=>V.v[i]);
 if(!alt){if(grupSayfa(o,"ismak","#/"+o.yol,l,"",20))return;return yListe(o)}
 if(alt==="tumu")return yListe({...o,yol:o.yol+"/tumu"});
 const K=EVKONU.ismak,m=/^k-(\d+)$/.exec(alt);if(!m||+m[1]>K.length)return NotFound();
 const i=+m[1],ad=i<K.length?K[i][0]:"Diğer Konular";
 return yListe({...o,yol:`${o.yol}/${alt}`,ad,bas:bas(ad),suz:x=>i<K.length?konuRe("ismak",i).test(norm(x.ad)):konuKalan("ismak")(x)})}
