'use strict';
/* Şantiye programı: ortak yardımcılar ve kayıt.
   Bütün kayıtlar tek biçimdedir: {id, sid: şantiye, t: tür, upd, del?}. Uzunluklar mm, tarihler YYYY-AA-GG.
   Kayıt silinmez, del işareti alır; her değişikliğin önceki hali "gecmis" deposunda kalır. */
const $=i=>document.getElementById(i);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const kop=o=>JSON.parse(JSON.stringify(o));
const trK=new Intl.Collator('tr',{numeric:true}),trS=(a,b)=>trK.compare(String(a??''),String(b??''));
const kucuk=s=>String(s||'').toLocaleLowerCase('tr');

/* E('button.ana#x',{onclick},'yazı',[...]) */
function E(sel,p,...c){const m=/^([a-z0-9]*)((?:[.#][\w-]+)*)$/.exec(sel),e=document.createElement(m[1]||'div');for(const q of m[2].match(/[.#][\w-]+/g)||[])q[0]==='#'?e.id=q.slice(1):e.classList.add(q.slice(1));
 if(p&&(typeof p!=='object'||p.nodeType||Array.isArray(p))){c.unshift(p);p=null}
 for(const k in p||{}){const v=p[k];if(v==null||v===false)continue;if(k.startsWith('on')||k in e&&k!=='list'&&k!=='style'&&!k.includes('-'))e[k]=v;else e.setAttribute(k,v===true?'':v)}
 for(const x of c.flat(9))if(x!=null&&x!==false)e.append(x);return e}
const IK={
 bugun:'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4M9 14l2 2 4-4',plan:'M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2zM9 3v16M15 5v16',uc:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',program:'M4 6h9M7 12h10M10 18h10M4 3v18',depo:'M3 9l9-5 9 5v11H3zM8 20v-7h8v7M8 16h8',ekip:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.500 3.500 5.500',metraj:'M4 20V4h16v16zM4 10h16M4 15h16M10 4v16',
 rapor:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',para:'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.500 12h.01M17.500 12h.01',zil:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',ayar:'M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100',daha:'M5 12h.01M12 12h.01M19 12h.01',ev:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
 geri:'M9 7l-5 5 5 5M4 12h10a5 5 0 0 1 0 10',ileri:'M15 5l7 7-7 7',sol:'M15 5l-7 7 7 7',sag:'M9 5l7 7-7 7',arti:'M12 5v14M5 12h14',kapat:'M6 6l12 12M18 6L6 18',foto:'M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',sil:'M5 7h14M10 7V4h4v3M7 7l1 14h8l1-14',lazer:'M3 9h9v6H3zM15 12h7M12 11h2v2h-2z',
 sec:'M5 3l14 8-6 2-3 6z',isle:'M4 12l5 5L20 6',kolon:'M7 4h10v16H7zM7 12l8-8M9 20l8-8',perde:'M3 9h18v6H3zM5 15l6-6M12 15l6-6',kiris:'M3 9h18M3 15h18',doseme:'M4 6h16v12H4zM8 6v12M12 6v12M16 6v12',duvar:'M3 7h18v10H3zM3 12h18M9 7v5M15 12v5',kapi:'M5 20V5a14 14 0 0 1 14 15zM5 20h14',pencere:'M3 9h18v6H3zM3 12h18M12 9v6',oda:'M4 4h16v16H4zM9 12h6M12 9v6',boru:'M4 5v7a5 5 0 0 0 5 5h11M8 5v7a1 1 0 0 0 1 1h11',nokta:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 11v2M15 11v2',temel:'M9 3h6v9h5v7H4v-7h5z',kazi:'M3 6h4l3 12h4l3-12h4',merdiven:'M3 20h5v-5h5v-5h5V5h3',cati:'M2 13l10-8 10 8M6 12v8h12v-8',not:'M5 4h14v12l-5 5H5zM14 21v-5h5',ne:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5M11 8v3M11 14h.01',altlik:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5',katman:'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5',ekran:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',menu:'M4 6h16M4 12h16M4 18h16'};
const ik=(n,s=24)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','0 0 24 24');e.setAttribute('width',s);e.setAttribute('height',s);e.setAttribute('aria-hidden','true');const p=document.createElementNS(e.namespaceURI,'path');p.setAttribute('d',IK[n]||IK.not);e.append(p);return e};
const dug=(yazi,f,sinif='',ikon)=>E('button'+(sinif?'.'+sinif.split(' ').join('.'):''),{type:'button',onclick:f},ikon&&ik(ikon,20),yazi);

/* ---------- sayı ve tarih ---------- */
const say=(v,o=2)=>v==null||!isFinite(v)?'–':v.toLocaleString('tr-TR',{minimumFractionDigits:o,maximumFractionDigits:o});
const kis=(v,o=2)=>v==null||!isFinite(v)?'':v.toLocaleString('tr-TR',{maximumFractionDigits:o,useGrouping:false});
const mt=v=>say(v/1000)+' m',cm=v=>kis(v/10,1)+' cm';
const sayi=s=>{s=String(s??'').trim().replace(/\s/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const v=Number(s);return isFinite(v)?v:NaN};
const BIR={m:1000,cm:10,mm:1};
const gunS=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const bugun=()=>gunS(new Date()),gunD=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const gunEk=(s,n)=>{const d=gunD(s);d.setDate(d.getDate()+n);return gunS(d)},gunF=(a,b)=>Math.round((gunD(b)-gunD(a))/864e5);
const gunU=s=>gunD(s).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'}),gunK=s=>s?s.split('-').reverse().join('.'):'–',gunA=s=>gunD(s).toLocaleDateString('tr-TR',{day:'numeric',month:'short'});

/* ---------- kayıt ---------- */
let db=null;const K=new Map();let KV=1;
const A=Object.assign({sid:null,kat:null,gun:bugun(),yer:{}},(()=>{try{return JSON.parse(localStorage.getItem('santiye-ayar'))||{}}catch(e){return{}}})());
const ayarYaz=()=>{try{localStorage.setItem('santiye-ayar',JSON.stringify({sid:A.sid,kat:A.kat,yer:A.yer,lw:A.lw,mod:A.mod,isci:A.isci,kim:A.kim,renk:A.renk,renkM:A.renkM,rol:A.rol,son:A.son}))}catch(e){}};
const sor1=r=>new Promise((a,b)=>{r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
function dbAc(){return new Promise((a,b)=>{const r=indexedDB.open('santiye',2);r.onupgradeneeded=e=>{const d=r.result;if(e.oldVersion<2)d.createObjectStore('esit',{keyPath:'id'}).createIndex('sid','sid');if(e.oldVersion)return;d.createObjectStore('kayit',{keyPath:'id'}).createIndex('sid','sid');const g=d.createObjectStore('gecmis',{autoIncrement:true});g.createIndex('kid','kid');g.createIndex('sid','sid');d.createObjectStore('dosya')};
 r.onsuccess=()=>{db=r.result;db.onversionchange=()=>{db.close();uyari('Program başka sekmede güncellendi. Bu sekmeyi yenile.')};a()};r.onerror=()=>b(r.error);r.onblocked=()=>b(new Error('Program başka bir sekmede eski sürümle açık.'))})}
const kanal='BroadcastChannel'in window?new BroadcastChannel('santiye'):null;
async function santiyeYukle(sid){K.clear();const l=await sor1(db.transaction('kayit').objectStore('kayit').index('sid').getAll(sid));for(const r of l)K.set(r.id,r);KV++;gerAl.length=ileAl.length=0}
const santiyeler=async()=>(await sor1(db.transaction('kayit').objectStore('kayit').index('sid').getAll('*'))).filter(r=>!r.del).sort((a,b)=>b.upd-a.upd);
const gerAl=[],ileAl=[];
/* liste: yeni haliyle kayıtlar. ne: geçmişte görünen açıklama. Eski nesne değiştirilmez, yenisi yazılır. */
function yaz(liste,ne,{geri=true}={}){liste=[].concat(liste).filter(Boolean);if(!liste.length)return Promise.resolve();if(kontM())liste=dkTak(liste);const dur=rolDur(liste);if(dur){bildir(dur,5000);setTimeout(tazele);return Promise.resolve(false)}const ts=Date.now(),adim=[],L=[];
 for(const r0 of liste){const r={...r0,sid:r0.sid||A.sid,upd:ts},e=K.get(r.id)||null;adim.push({id:r.id,eski:e});L.push(r);if(r.sid===A.sid||r.sid==='*')K.set(r.id,r)}KV++;
 if(geri){gerAl.push({ne,adim});if(gerAl.length>80)gerAl.shift();ileAl.length=0}
 return diskYaz(L,adim,ne,ts)}
function diskYaz(L,adim,ne,ts){return new Promise((a,b)=>{const x=db.transaction(['kayit','gecmis'],'readwrite'),k=x.objectStore('kayit'),g=x.objectStore('gecmis');L.forEach((r,i)=>{k.put(r);g.add({kid:r.id,sid:r.sid,ts,ne:ne||'',eski:adim[i].eski})});
 x.oncomplete=()=>{kanal&&kanal.postMessage({sid:A.sid,l:L.map(r=>r.id)});a()};x.onabort=x.onerror=()=>{uyari('Kaydedilemedi: '+(x.error?x.error.message:'bilinmeyen hata')+'. Yedek al ve yer aç.');b(x.error)}}).catch(e=>{console.error(e)})}
function geriGit(yon){if(yon<0&&DK&&DK.p.length&&dkGeri())return true;const al=yon<0?gerAl:ileAl,ver=yon<0?ileAl:gerAl,s=al.pop();if(!s)return false;const dur=rolDur(s.adim.map(q=>q.eski||{...K.get(q.id),del:1}));if(dur){bildir(dur);return false}const simdi=s.adim.map(q=>({id:q.id,eski:K.get(q.id)||null})),L=s.adim.map(q=>q.eski?{...q.eski,upd:Date.now()}:{...K.get(q.id),del:1,upd:Date.now()});ver.push({ne:s.ne,adim:simdi});for(const r of L)K.set(r.id,r);KV++;
 diskYaz(L,simdi,(yon<0?'Geri alındı: ':'Yinelendi: ')+(s.ne||''),Date.now());bildir((yon<0?'Geri alındı: ':'Yinelendi: ')+(s.ne||'değişiklik'));return true}
const sil=(liste,ne)=>yaz([].concat(liste).map(r=>({...r,del:1})),ne||'Silindi');
let tK=0,tM=new Map();
function tur(t){if(tK!==KV){tK=KV;tM=new Map();for(const r of K.values())if(!r.del){const l=tM.get(r.t);l?l.push(r):tM.set(r.t,[r])}}return tM.get(t)||[]}
const al=id=>{const r=id&&K.get(id);return r&&!r.del?r:null};
const gecmis=id=>sor1(db.transaction('gecmis').objectStore('gecmis').index('kid').getAll(id));
const dosyaKoy=(id,b)=>new Promise((a,h)=>{const x=db.transaction('dosya','readwrite');x.objectStore('dosya').put(b,id);x.oncomplete=()=>a();x.onabort=x.onerror=()=>h(x.error||new Error('Dosya kaydedilemedi'))});
const dosyaYerel=id=>sor1(db.transaction('dosya').objectStore('dosya').get(id)),dosyaAl=async id=>await dosyaYerel(id)||uzakDosya(id);
const urlM=new Map();async function dosyaUrl(id){if(urlM.has(id))return urlM.get(id);const b=await dosyaAl(id);if(!b)return null;const u=URL.createObjectURL(b);urlM.set(id,u);if(urlM.size>400){const[k,v]=urlM.entries().next().value;URL.revokeObjectURL(v);urlM.delete(k)}return u}
if(kanal)kanal.onmessage=async e=>{if(e.data.sid!==A.sid||!db)return;const s=db.transaction('kayit').objectStore('kayit');for(const id of e.data.l){const r=await sor1(s.get(id)).catch(()=>null);if(r)K.set(id,r)}KV++;typeof tazele==='function'&&tazele()};

/* ---------- bildirim ve pencereler ---------- */
let bT=0;function bildir(s,ms=3200){const b=$('bildir');b.textContent=s;b.hidden=false;clearTimeout(bT);bT=setTimeout(()=>b.hidden=true,ms)}
function uyari(s){const u=$('uyari');u.textContent='';u.append(s,dug('Kapat',()=>u.hidden=true));u.hidden=false}
/* pencere({ad, ic, dug:[[yazı, işlev, sınıf]]}); işlev false dönerse açık kalır */
function pencere({ad,ic,dugme=[],sinif='',kapan}){const d=E('dialog'+(sinif?'.'+sinif:'')),hata=E('p.hata',{role:'status'}),kap=()=>{d.close()};
 d.append(E('header',E('h2',ad),E('button.yuv',{type:'button',onclick:kap,'aria-label':'Kapat'},ik('kapat'))),E('div.ic',ic,hata));
 if(dugme.length)d.append(E('footer',dugme.map(([y,f,s])=>dug(y,async()=>{hata.textContent='';try{const r=f?await f():null;if(r===false)return;if(typeof r==='string'){hata.textContent=r;hata.scrollIntoView({block:'nearest'});return}kap()}catch(e){console.error(e);hata.textContent='Olmadı: '+(e.message||e)}},s||''))));
 d.onclose=()=>{d.remove();kapan&&kapan()};d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)kap()}};
 document.body.append(d);d.showModal();return d}
const onay=(ad,yazi,evet,f,sinif='tehlike')=>pencere({ad,ic:E('p',yazi),dugme:[['Vazgeç'],[evet,f,sinif]]});
function menu(ad,l){const d=pencere({ad,ic:E('div.menu',l.filter(Boolean).map(([y,f,s])=>dug(y,()=>{d.close();f()},s||'')))});return d}
/* alan: {k, ad, tip: 'yazi'|'sayi'|'tarih'|'sec'|'uzun'|'cip'|'onay', bir, sec:[[değer,ad]], yer, zor, en, cok} ; sayı bir'e göre mm'ye çevrilir */
function form(alanlar,deger={}){const G={},kutu=E('div.form');for(const a of alanlar){if(!a)continue;if(a.el){kutu.append(a.el);continue}const v=deger[a.k]??a.v;let g;
  if(a.tip==='sec'){g=E('select',a.sec.map(([x,y])=>new Option(y,x,false,String(v??'')===String(x))))}
  else if(a.tip==='uzun')g=E('textarea',{rows:3,value:v||''});
  else if(a.tip==='onay')g=E('input',{type:'checkbox',checked:!!v});
  else if(a.tip==='cip'){g=E('div.cipler',{role:'group'});g.deg=v??null;const ciz=()=>g.replaceChildren(...a.sec.map(([x,y])=>E('button.cip',{type:'button','aria-pressed':String(g.deg===x),onclick:()=>{g.deg=g.deg===x&&!a.zor?null:x;ciz();a.degis&&a.degis(g.deg)}},y)));ciz()}
  else if(a.tip==='sayi'){g=E('input',{type:'text',inputMode:'decimal',autocomplete:'off',value:v==null?'':kis(v/(BIR[a.bir]||1),a.bir==='m'?3:2),placeholder:a.yer||''});g.dataset.bir=a.bir||''}
  else g=E('input',{type:a.tip==='tarih'?'date':'text',value:v??'',placeholder:a.yer||'',autocomplete:'off',maxLength:a.boy||120});
  if(a.list){const id='dl'+uid();g.setAttribute('list',id);kutu.append(E('datalist',{id},a.list.map(x=>new Option(x))))}
  G[a.k]=g;const yz=a.ad+(a.bir?' ('+(a.bir)+')':'');
  kutu.append(a.tip==='onay'?E('label.onay'+(a.tam?'.tam':''),g,yz):a.tip==='cip'?E('div.alan.tam',E('span',yz),g):E('label.alan'+(a.tam||a.tip==='uzun'?'.tam':''),E('span',yz),g))}
 const oku=()=>{const o={};for(const a of alanlar){if(!a||a.el)continue;const g=G[a.k];let v=a.tip==='cip'?g.deg:a.tip==='onay'?g.checked:g.value.trim();if(a.tip==='sayi'){v=sayi(v);if(Number.isNaN(v))throw new Error(a.ad+' sayı olmalı');if(v!=null){v*=BIR[a.bir]||1;if(BIR[a.bir])v=Math.round(v*10)/10;if(a.en!=null&&v<a.en||a.cok!=null&&v>a.cok)throw new Error(a.ad+' '+kis((a.en??0)/(BIR[a.bir]||1))+' ile '+kis((a.cok??1e9)/(BIR[a.bir]||1))+' arasında olmalı')}}
   if(a.zor&&(v==null||v===''))throw new Error(a.ad+' boş kalamaz');o[a.k]=v===''?null:v}return o};
 return{el:kutu,oku,G}}
/* form penceresi; f(değerler) */
function formP(ad,alanlar,deger,f,{evet='Kaydet',ek=[],on}={}){const q=form(alanlar,deger),d=pencere({ad,ic:[on,q.el],dugme:[...ek,['Vazgeç'],[evet,()=>{let o;try{o=q.oku()}catch(e){return e.message}return f(o)},'ana']]});
 q.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();const l=[...q.el.querySelectorAll('input,select')],i=l.indexOf(e.target);if(i<l.length-1)l[i+1].focus();else d.querySelector('footer .ana').click()}});
 const ilk=q.el.querySelector('input[type=text]');if(ilk&&matchMedia('(pointer:fine)').matches){ilk.focus();ilk.select()}return Object.assign(d,{form:q})}
function indir(ad,b){const u=URL.createObjectURL(b),a=E('a',{href:u,download:ad.replace(/[\\/:*?"<>|]+/g,'-')});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);bildir(ad+' indirildi.')}
const dosyaSec=(kabul,cok,kamera)=>new Promise(a=>{const i=E('input',{type:'file',accept:kabul,multiple:!!cok});if(kamera)i.setAttribute('capture','environment');i.onchange=()=>a([...i.files]);i.oncancel=()=>a([]);i.click()});
function tablo(bas,satir,alt){const S=satir.map(s=>s.h||s),ds=/^[-–−+%]?[\d.,]+( ?(cm|m|m²|m³|mm|kg|sa|adet|TL))?$/,sg=bas.map((_,i)=>{if(!i)return false;let v=0;for(const s of S){const x=s[i];if(x==null||x===''||x==='–'||s.some(q=>q&&q.nodeType)&&x==='')continue;if(typeof x==='object'||!ds.test(String(x).trim()))return false;v=1}return !!v}),r=(s,g)=>E('tr',s.map((x,i)=>E(g,{className:sg[i]?'sag':''},x))),t=E('table');t.append(E('thead',r(bas,'th')),E('tbody',satir.map(s=>{const e=r(s.h||s,'td');if(s.f){e.classList.add('tik');e.onclick=s.f;e.tabIndex=0;e.onkeydown=q=>{if(q.key==='Enter')s.f()}}if(s.c)e.classList.add(s.c);return e})));if(alt)t.append(E('tfoot',r(alt,'td')));return E('div.tk',t)}
const kart=(ad,...ic)=>E('section.kart',ad&&E('h3',ad),ic);
const bos=s=>E('p.bos',s);
