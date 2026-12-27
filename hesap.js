/* Hesaplayıcıların ortak kodu */
const $=i=>document.getElementById(i), sayi=n=>Math.round(n).toLocaleString('tr-TR');
const el=(t,m,s)=>{const e=document.createElement(t);if(m!=null)e.textContent=m;if(s)e.className=s;return e};
let kayit={};
function hafizaAc(ad){try{kayit=JSON.parse(localStorage.getItem('portal_'+ad))||{}}catch{}
  return ()=>{try{localStorage.setItem('portal_'+ad,JSON.stringify(kayit))}catch{}}}
/* Oyun resimleri (açık veri setinden) */
const RESIM='https://cdn.jsdelivr.net/gh/chiefpansancolt/whiteout-survival-data@7358aa30ab22aa389da0821150a3a1c944567870/images/';
function resim(yol,sinif){const i=el('img',null,sinif||'ikon');i.src=RESIM+yol;i.alt='';i.loading='lazy';i.onerror=()=>i.style.visibility='hidden';return i}
/* Güncel veriyi açık veri setinden çeker; olmazsa sayfadaki veri kalır */
async function guncelle(dosyalar,uygula){
  try{const v=await Promise.all(dosyalar.map(async f=>{const r=await fetch('https://raw.githubusercontent.com/chiefpansancolt/whiteout-survival-data/main/data/chief/'+f);if(!r.ok)throw 0;return r.json()}));
    uygula(...v)}catch{}
}
/* İhtiyaç / eldeki / eksik tablosu */
function ihtiyacTablosu(adlar,toplam,sakla,ciz){
  const t=$('ihtiyac');
  if(!t.rows.length){
    const b=t.insertRow();['Malzeme','Gereken','Elimde','Eksik'].forEach(x=>b.append(el('th',x)));
    for(const [id,ad] of Object.entries(adlar)){
      const r=t.insertRow();r.dataset.id=id;const a=r.insertCell();a.className='malzeme';const y=el('div');y.append(ad[0],el('small',ad[1]));a.append(resim('items/'+id+'.png'),y);r.insertCell();
      const i=el('input');i.type='number';i.min=0;i.inputMode='numeric';i.setAttribute('aria-label',ad[0]+' elimde');i.value=kayit['elde_'+id]||'';
      i.oninput=()=>{kayit['elde_'+id]=i.value;sakla();ciz()};r.insertCell().append(i);r.insertCell();
    }
  }
  for(const r of [...t.rows].slice(1)){const n=toplam[r.dataset.id]||0,e=+kayit['elde_'+r.dataset.id]||0;
    r.cells[1].textContent=sayi(n);r.cells[3].textContent=sayi(Math.max(0,n-e));r.cells[3].className=n>e?'eksik':'tamam'}
}

/* Profilim'deki bilgiler boş kutulara kendiliğinden yazılır; elle yazılan değişmez */
addEventListener('load',()=>{
  const SAYFA={'bolge-planlayici':'alliance-tech/alliance-building-durability-i','evcil-hayvan':'pets/CaveLion/CaveLion','hayat-agaci':'events/vision-of-dawn','hazir-mesajlar':'events/trusted-chief','hizlandirma':'items/speedups/speedup-general-1h','kahraman-ekipmani':'items/essence-stones','kaynak-paketi':'items/wood','malzeme-cevirici':'items/design-plans','paket-karsilastirma':'items/gems','ralli-zamani':'events/hero-rally','sifahane':'buildings/Infirmary','toplama-suresi':'items/meat','transfer':'events/state-transfer-event','vip':'items/vip-xp','arastirma':'buildings/ResearchCenter','asker-dizilisi':'troops/lancer/lancer-t10'}[decodeURIComponent(location.pathname.split('/').pop()).replace('.html','')],ilkB=document.querySelector('.kart h3');
  if(SAYFA&&ilkB&&!ilkB.querySelector('img'))ilkB.prepend(resim(SAYFA+'.png','sayfaresim'));
  if(window.RESIMLER){RESIMLER.susle(document.body);const t=$('ihtiyac');if(t&&!document.querySelector('[data-ozelresim]'))new MutationObserver(()=>RESIMLER.susle(t)).observe(t,{childList:true})}
  let p={};try{p=JSON.parse(localStorage.getItem('portal_profil'))||{}}catch{}
  const s=decodeURIComponent(location.pathname.split('/').pop()).replace('.html',''),A={'asker':{bonus:'egitim'},'arastirma':{bonus:'arastirma'},'binalar':{hiz:'insaat'},'toplama-suresi':{b:'toplama'},'asker-dizilisi':{kap:'yuruyus'},'ayi-avi':{kap:'ralli',kendi:'yuruyus',nesil:'nesil'},'vip':{b:'vip'}}[s]||{};
  for(const [id,k] of Object.entries(A)){const e=$(id);if(!e||!p[k]||(e.tagName!=='SELECT'&&+e.value)||(s==='ayi-avi'&&id==='nesil'&&kayit.elle))continue;e.value=p[k];if(!e.value&&e.tagName==='SELECT')e.selectedIndex=0;for(const o of ['input','change'])e.dispatchEvent(new Event(o,{bubbles:true}))}
});
