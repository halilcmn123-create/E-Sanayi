/* Alt başlıklar: her bölümde Türkiye'de kullanılan markalar. Videolar başlıktaki marka adına göre ayrılır. */
const ALTM=(()=>{
const BE="Altus,Arçelik,Ariston,Beko,Bosch,Electrolux,Grundig,Hoover,Hotpoint,Indesit,LG,Profilo,Regal,Samsung,SEG,Siemens,Vestel";
const AN="Arçelik,Ariston,Beko,Bosch,Dominox,Electrolux,Ferre,Franke,Kumtel,Luxell,Profilo,Siemens,Silverline,Simfer,Teka,Vestel";
const KU="Arçelik,Arnica,Arzum,Beko,Bosch,Braun,Delonghi,Fakir,Homend,Karaca,King,Korkmaz,Kumtel,Philips,Rowenta,Schafer,Siemens,Sinbo,Tefal,Vestel,Xiaomi";
const SU="Arçelik,Arnica,Arzum,Beko,Bosch,Dyson,Electrolux,Fakir,Kärcher,Philips,Rowenta,Samsung,Siemens,Vestel,Xiaomi";
const PC="Acer,Apple,Asus,Casper,Dell,HP,Huawei,Lenovo,Monster,MSI,Samsung,Toshiba";
const AL="AEG,Black+Decker,Bosch,Catpower,DeWalt,Einhell,Hikoki,Hilti,Ingco,İzeltaş,Kama,Kärcher,Makita,Metabo,Milwaukee,RTRMAX,Ryobi,Skil,Stanley,Total";
const M={
ankastre:AN,aspirator:AN,firin:AN,ocak:AN,mikrodalga:"Arçelik,Arzum,Beko,Bosch,Kumtel,LG,Profilo,Samsung,Siemens,Vestel",
bulasik:BE,buzdolabi:BE+",Sharp",camasir:BE+",Candy",kurutma:BE,dondurucu:BE+",Uğur",
suaritma:"Aquaturk,Arçelik,Beko,Conax,LG,Vestel",
kombi:"Airfel,Alarko,Arçelik,Ariston,Baymak,Beko,Bosch,Buderus,Daikin,DemirDöküm,ECA,Ferroli,Immergas,Protherm,Vaillant,Vestel,Viessmann,Warmhaus",
klima:"Airfel,Alarko,Arçelik,Baymak,Beko,Bosch,Daikin,Fujitsu,Gree,Haier,LG,Midea,Mitsubishi,Samsung,Sigma,Toshiba,Vestel",
sofben:"Arçelik,Ariston,Baymak,Bosch,DemirDöküm,ECA,Siemens,Vaillant,Vestel",
vantilator:"Arçelik,Arnica,Arzum,Beko,Fakir,Kumtel,Sinbo,Vestel,Xiaomi",isitici:"Arçelik,Arzum,Kumtel,Luxell,UFO,Vestel",
airfryer:KU,blender:KU,caymak:KU,ekmek:KU,izgara:KU,pisirici:KU,hamur:KU,kahve:KU+",Nespresso",meyve:KU,kiyma:KU,mikser:KU,robot:KU,kettle:KU,tost:KU,utu:KU,yogurt:KU,buharli:SU,
dikey:SU,supurge:SU,haliyikama:SU,robotsupurge:"Arçelik,Dreame,Eufy,iRobot,Philips,Roborock,Roomba,Vestel,Viomi,Xiaomi",
dikis:"Brother,Janome,Juki,Pfaff,Singer",
dizustu:PC,masaustu:PC,tablet:"Apple,Casper,General Mobile,Huawei,Lenovo,Reeder,Samsung,Xiaomi",
yazici:"Brother,Canon,Epson,HP,Kyocera,Pantum,Samsung,Xerox",yazici3d:"Anycubic,Artillery,Bambu,Creality,Elegoo,Ender,Prusa",
bisiklet:"Bianchi,Carraro,Corelli,Giant,Kron,Mosso,Salcano,Sedona,Shimano,Trek",scooter:"Apachi,Citymate,Kuba,Kugoo,Ninebot,Segway,Xiaomi",
fotograf:"Canon,Fujifilm,Nikon,Olympus,Panasonic,Sony",kamera:"Canon,DJI,GoPro,Insta360,Panasonic,Sony",drone:"Corby,DJI,Eachine,Hubsan,MJX,Syma",
akillisaat:"Amazfit,Apple,Fitbit,Garmin,Huawei,Samsung,Xiaomi",kolsaati:"Casio,Citizen,Omega,Orient,Rolex,Seiko",
kulaklik:"Apple,Bose,HyperX,JBL,Logitech,Razer,Samsung,Sony,Xiaomi",gamer:"Logitech,Nintendo,PlayStation,Rampage,Razer,SteelSeries,Xbox",
ses:"Bose,JBL,Kenwood,LG,Marshall,Philips,Pioneer,Samsung,Sony,Yamaha",muzik:"Casio,Fender,Korg,Roland,Yamaha",
guvenlik:"Ajax,Dahua,Ezviz,Hikvision,Paradox,TP-Link,Xiaomi",akilliev:"Google,Philips,Shelly,Sonoff,TP-Link,Tuya,Xiaomi",
uydu:"Botech,Kamosonic,Magicbox,Next,Redline,Sunny",capa:"Antrac,Honda,Husqvarna,Kama,Lifan,Oleo-Mac,Stihl",
hizarbenzin:"Alpina,Husqvarna,Oleo-Mac,RTRMAX,Stihl",hizarelektrik:"Bosch,Einhell,Makita,RTRMAX,Stihl",
tesisat:"Artema,ECA,Grohe,Kale,Vitra",elektrikli:AL,sarjli:AL,manuel:"Bahco,Ceta Form,Force,Gedore,İzeltaş,King Tony,Knipex,Stanley,Wera,Wiha",
projeksiyon:"BenQ,Epson,Everest,Optoma,Sony,Xiaomi"};
const trSira=new Intl.Collator("tr").compare,o={};for(const k in M)o[k]=M[k].split(",").sort((a,b)=>trSira(a,b));return o})();
const ALTOZEL={ECA:"e\\.?c\\.?a",DemirDöküm:"demir ?döküm",Hikoki:"hikoki|hitachi","Black+Decker":"black ?(\\+|&|and)? ?decker",Kärcher:"k[aä]rcher",HP:"hp",LG:"lg",SEG:"seg",İzeltaş:"[iİ]zeltaş",Apple:"apple|iphone|ipad|macbook|airpods",PlayStation:"playstation|ps[345]",Ninebot:"ninebot",Mitsubishi:"mitsubishi",Delonghi:"de ?'?longhi",King:"king(?! tony)",Uğur:"uğur (derin|dondurucu|soğutma)"};
const ALTRE=new Map();
function altDesen(m){let r=ALTRE.get(m);if(!r){r=new RegExp("(^|[^\\p{L}\\p{N}])("+(ALTOZEL[m]||m.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"))+")(?![\\p{L}\\p{N}])","iu");ALTRE.set(m,r)}return r}
const altUyar=(x,m)=>{const c=x._au||(x._au=new Map());let r=c.get(m);if(r===undefined){r=altDesen(m).test(x.ad+" "+x.ad.replace(/I/g,"ı").replace(/İ/g,"i"));c.set(m,r)}return r};
const altSlug=m=>m.toLocaleLowerCase("tr").replace(/[çğıöşüä]/g,c=>({ç:"c",ğ:"g",ı:"i",ö:"o",ş:"s",ü:"u",ä:"a"})[c]).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
