/* Seviye aralığı toplayan ortak hesaplayıcı */
function toplamKur(V,AD,anahtar){
  (window.CANLI_SEMA||={})[anahtar]='toplam';V=CV(anahtar,V);
  const sakla=hafizaAc(anahtar), gruplar=[...new Set(V.map(x=>x[0]))];
  const sec=(s,l)=>s.replaceChildren(...l.map(([v,m])=>{const o=el('option',m);o.value=v;return o}));
  if(gruplar.length>1||gruplar[0]) sec($('grup'),gruplar.map(g=>[g,g])); else $('grup').parentNode.hidden=true;
  function ogeler(){sec($('oge'),V.map((x,i)=>[i,x[1],x[0]]).filter(x=>$('grup').parentNode.hidden||x[2]===$('grup').value));seviyeler()}
  function seviyeler(){const n=V[$('oge').value][2].length,l=[...Array(n+1).keys()].map(i=>[i,i]);sec($('bas'),l);sec($('son'),l);$('son').value=n;ciz()}
  function ciz(){
    const og=V[$('oge').value],gr=window.RESIMLER&&(RESIMLER.yap(og[1],'secresim')||RESIMLER.yap(og[0],'secresim')),b0=document.querySelector('.kart h3');if(b0){b0.querySelector('.secresim')?.remove();if(gr){b0.querySelector('.sayfaresim')?.remove();b0.prepend(gr)}}
    const lv=V[$('oge').value][2],a=+$('bas').value,b=+$('son').value,t={};let sure=0,guc=0;
    for(let i=a;i<b;i++){const [m,s,g]=lv[i];for(const k in m)t[k]=(t[k]||0)+m[k];sure+=s;guc+=g}
    const tb=$('ihtiyac');tb.replaceChildren();
    const bas=tb.insertRow();['Malzeme','Gereken','Elimde','Eksik'].forEach(x=>bas.append(el('th',x)));
    for(const k in t){const r=tb.insertRow(),mh=r.insertCell();mh.className='malzeme';mh.append(resim('items/'+({kitap:'book-of-knowledge',yakinlik:'common-expert-sigil','enhancement-xp':'enhancement-xp-component',widget:'custom-mythic-hero-gear-chest'}[k]||k)+'.png'),el('span',AD[k]||k));r.insertCell().textContent=sayi(t[k]);
      const i=el('input');i.type='number';i.min=0;i.inputMode='numeric';i.value=kayit[k]||'';i.setAttribute('aria-label',(AD[k]||k)+' elimde');r.insertCell().append(i);const e=r.insertCell();
      const y=()=>{const f=Math.max(0,t[k]-(+i.value||0));e.textContent=sayi(f);e.className=f?'eksik':'tamam'};i.oninput=()=>{kayit[k]=i.value;sakla();y()};y()}
    $('bos').hidden=b>a;
    $('surekutu').hidden=!sure;$('guckutu').hidden=!guc;$('guc').textContent=sayi(guc);
    const s=sure/(1+(+$('bonus').value||0)/100),g=Math.floor(s/86400),h=Math.floor(s%86400/3600),dk=Math.ceil(s%3600/60);$('sure').textContent=`${g} gün ${h} sa ${dk} dk`;
    $('bonuskutu').hidden=!lv.some(x=>x[1]);
  }
  $('grup').onchange=ogeler;$('oge').onchange=seviyeler;$('bas').onchange=$('son').onchange=$('bonus').oninput=ciz;ogeler();
}
