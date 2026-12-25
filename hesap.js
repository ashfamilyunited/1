/* Hesaplayıcıların ortak kodu */
const $=i=>document.getElementById(i), sayi=n=>Math.round(n).toLocaleString('tr-TR');
const el=(t,m,s)=>{const e=document.createElement(t);if(m!=null)e.textContent=m;if(s)e.className=s;return e};
let kayit={};
function hafizaAc(ad){try{kayit=JSON.parse(localStorage.getItem('portal_'+ad))||{}}catch{}
  return ()=>{try{localStorage.setItem('portal_'+ad,JSON.stringify(kayit))}catch{}}}
/* Güncel veriyi açık veri setinden çeker; olmazsa sayfadaki veri kalır */
async function guncelle(dosyalar,uygula){
  try{const v=await Promise.all(dosyalar.map(async f=>{const r=await fetch('https://cdn.jsdelivr.net/gh/chiefpansancolt/whiteout-survival-data@main/data/chief/'+f);if(!r.ok)throw 0;return r.json()}));
    uygula(...v);$('kaynak').textContent='Güncel veri yüklendi.'}catch{$('kaynak').textContent='Kayıtlı veri gösteriliyor.'}
}
/* İhtiyaç / eldeki / eksik tablosu */
function ihtiyacTablosu(adlar,toplam,sakla,ciz){
  const t=$('ihtiyac');
  if(!t.rows.length){
    const b=t.insertRow();['Malzeme','Gereken','Elimde','Eksik'].forEach(x=>b.append(el('th',x)));
    for(const [id,ad] of Object.entries(adlar)){
      const r=t.insertRow();r.dataset.id=id;const a=r.insertCell();a.append(ad[0],el('small',ad[1]));r.insertCell();
      const i=el('input');i.type='number';i.min=0;i.inputMode='numeric';i.setAttribute('aria-label',ad[0]+' elimde');i.value=kayit['elde_'+id]||'';
      i.oninput=()=>{kayit['elde_'+id]=i.value;sakla();ciz()};r.insertCell().append(i);r.insertCell();
    }
  }
  for(const r of [...t.rows].slice(1)){const n=toplam[r.dataset.id]||0,e=+kayit['elde_'+r.dataset.id]||0;
    r.cells[1].textContent=sayi(n);r.cells[3].textContent=sayi(Math.max(0,n-e));r.cells[3].className=n>e?'eksik':'tamam'}
}
