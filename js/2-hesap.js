'use strict';
/* Geometri, imalat türleri, aşamalar ve miktar hesabı.
   İmalat kaydı: {t:'el', tip, k: kat id, kod, ...geometri, p?: projedeki geometri, as:{aşama:{b,t,ek,not}}, olc:[{t,as,v}]}
   p yoksa eleman projede yoktur, yerinde çizilmiştir. Geometri alanları her zaman yerindeki son halidir. */
const uzk=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const alanR=r=>{let A=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];A+=a[0]*b[1]-b[0]*a[1]}return Math.abs(A)/2};
const alanP=p=>alanR(p[0])-p.slice(1).reduce((t,h)=>t+alanR(h),0);
const cevre=r=>r.reduce((t,p,i)=>t+uzk(p,r[(i+1)%r.length]),0);
function icR(p,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const icP=(p,P)=>icR(p,P[0])&&!P.slice(1).some(h=>icR(p,h));
function dogU(p,a,b){const d=[b[0]-a[0],b[1]-a[1]],L=d[0]*d[0]+d[1]*d[1]||1,u=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/L)),q=[a[0]+d[0]*u,a[1]+d[1]*u];return{u,q,d:uzk(p,q)}}
const kutuR=r=>{let x1=1e12,y1=1e12,x2=-1e12,y2=-1e12;for(const p of r){x1=Math.min(x1,p[0]);y1=Math.min(y1,p[1]);x2=Math.max(x2,p[0]);y2=Math.max(y2,p[1])}return[x1,y1,x2,y2]};
const PC=()=>window.polygonClipping,rnd=r=>r.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]),acK=g=>g.slice(0,-1);

/* ---------- türler ---------- */
const TIP={
 kazi:{ad:'Kazı',c:'Kazı',on:'KA',sek:'alan'},temel:{ad:'Temel',c:'Temel',on:'T',sek:'alan'},
 kolon:{ad:'Kolon',c:'Kolon',on:'S',sek:'nokta'},perde:{ad:'Perde',c:'Perde',on:'P',sek:'cizgi'},kiris:{ad:'Kiriş',c:'Kiriş',on:'K',sek:'cizgi'},doseme:{ad:'Döşeme (tabliye)',c:'Tabliye',on:'D',sek:'alan'},merdiven:{ad:'Merdiven',c:'Merdiven',on:'M',sek:'cizgi'},
 duvar:{ad:'Duvar',c:'Duvar',on:'DV',sek:'cizgi'},kapi:{ad:'Kapı',c:'Kapı',on:'KP',sek:'duvarda'},pencere:{ad:'Pencere',c:'Pencere',on:'PN',sek:'duvarda'},
 boru:{ad:'Boru, kanal',c:'Hat',on:'H',sek:'yol'},nokta:{ad:'Tesisat noktası',c:'Nokta',on:'N',sek:'nokta'},
 oda:{ad:'Oda',c:'Oda',on:'O',sek:'nokta'},cephe:{ad:'Dış cephe',c:'Cephe',on:'C',sek:'yok'},cati:{ad:'Çatı',c:'Çatı',on:'CT',sek:'alan'}};
/* aşama: ad, birim, işçi kategorisi, renk */
const AS={
 kazi:['Kazı','m³','makine','#9a6b3f'],dolgu:['Dolgu','m³','makine','#b98d5e'],
 grobeton:['Grobeton','m²','beton','#a8a8a2'],yalitim:['Yalıtım','m²','yalitim','#3d4b63'],
 kalip:['Kalıp','m²','kalip','#d9912b'],demir:['Demir','kg','demir','#a8452c'],beton:['Beton','m³','beton','#7f868e'],sokum:['Kalıp sökümü','m²','kalip','#565d66'],
 orgu:['Duvar örme','m²','duvar','#c4623f'],
 kasa:['Kasa','adet','dograma','#a9793f'],kanat:['Kanat','adet','dograma','#7d5528'],dograma:['Doğrama','adet','dograma','#4f86a8'],cam:['Cam','m²','dograma','#58b2d6'],
 kanal:['Kanal, askı','m','mekanik','#c99a2e'],doseme:['Boru döşeme','m','mekanik','#2b7fc4'],kablo:['Kablo çekme','m','elektrik','#8a4fc0'],test:['Test','m','mekanik','#1d9a6c'],kapama:['Kapatma','m','duvar','#565d66'],
 altyapi:['Altyapı, kasa','adet','elektrik','#c99a2e'],montaj:['Montaj','adet','elektrik','#1d9a6c'],
 siva:['Kaba sıva','m²','siva','#c9b9a0'],alci:['Alçı','m²','alci','#d8d4ca'],suyal:['Su yalıtımı','m²','yalitim','#3d4b63'],sap:['Şap','m²','siva','#a3a6a8'],serz:['Zemin seramiği','m²','seramik','#7fa3ad'],serd:['Duvar seramiği','m²','seramik','#9cc0c9'],asma:['Asma tavan','m²','alci','#e4e2dc'],boya1:['Astar boya','m²','boya','#efe6c9'],parke:['Parke','m²','parke','#c08a4e'],supur:['Süpürgelik','m','parke','#8f6231'],dolap:['Dolap, mobilya','adet','mobilya','#8c6a4a'],boya2:['Son kat boya','m²','boya','#f3efe2'],
 dsiva:['Dış sıva','m²','siva','#c9b9a0'],manto:['Isı yalıtımı','m²','yalitim','#e0b2a5'],dboya:['Dış boya, kaplama','m²','boya','#efe3c6'],
 karkas:['Çatı karkası','m²','cati','#b07a3a'],catiyal:['Çatı yalıtımı','m²','yalitim','#3d4b63'],kaplama:['Çatı kaplaması','m²','cati','#a2402d']};
const ODA=['siva','alci','suyal','sap','serz','serd','asma','boya1','parke','supur','dolap','boya2'];
const TA={kazi:['kazi','dolgu'],temel:['grobeton','yalitim','kalip','demir','beton','sokum'],kolon:['kalip','demir','beton','sokum'],perde:['kalip','demir','beton','sokum'],kiris:['kalip','demir','beton','sokum'],doseme:['kalip','demir','beton','sokum'],merdiven:['kalip','demir','beton','sokum'],duvar:['orgu'],kapi:['kasa','kanat'],pencere:['dograma','cam'],boru:['kanal','doseme','test','kapama'],nokta:['altyapi','montaj'],oda:ODA,cephe:['dsiva','manto','dboya'],cati:['karkas','catiyal','kaplama']};
/* hat cinsi: ad, renk, varsayılan çap mm, yer */
const HAT={soguk:['Soğuk su','#1f78c8',25,'zemin'],sicak:['Sıcak su','#d2332c',25,'zemin'],pis:['Pis su','#7a5230',100,'zemin'],yagmur:['Yağmur suyu','#2a9d9a',100,'tavan'],kalor:['Isıtma','#e07a1f',20,'zemin'],gaz:['Doğalgaz','#d9b400',32,'duvar'],yangin:['Yangın','#a3123a',50,'tavan'],elektrik:['Elektrik','#7a3fc0',20,'tavan'],zayif:['Zayıf akım','#2f9e4f',20,'tavan'],hava:['Havalandırma','#6b7a90',150,'tavan']};
const ELEK=c=>c==='elektrik'||c==='zayif';
/* nokta: ad, hat cinsi, yerden yükseklik (null tavan), kısa yazı */
const NOK={priz:['Priz','elektrik',400,'P'],anahtar:['Anahtar','elektrik',1100,'A'],lamba:['Lamba','elektrik',null,'L'],buat:['Buat','elektrik',2300,'B'],pano:['Sigorta panosu','elektrik',1700,'SP'],veri:['TV, internet','zayif',400,'TV'],musluk:['Su ağzı','soguk',550,'SU'],vana:['Vana','soguk',500,'V'],kolektor:['Kolektör','kalor',300,'KL'],radyator:['Radyatör','kalor',150,'R'],gider:['Yer süzgeci','pis',0,'G'],pisag:['Pis su ağzı','pis',500,'PS'],klozet:['Klozet','pis',0,'WC'],lavabo:['Lavabo','soguk',850,'LV'],dus:['Duş','sicak',1100,'D'],kombi:['Kombi','gaz',1300,'KO'],klima:['Klima','hava',2300,'KM'],yangind:['Yangın dolabı','yangin',900,'YD']};
const nokT=e=>!!e.tv||NOK[e.c][2]==null;
const asL=el=>{if(el.tip==='boru'&&el.bt)return ELEK(el.c)?['doseme','kablo']:['doseme','test'];if(el.tip==='boru'&&ELEK(el.c))return['kanal','doseme','kablo','kapama'];if(el.tip==='oda')return ODA.filter(a=>kalem(el)[a]);return TA[el.tip]||[]};
const SU=/banyo|wc|tuvalet|lavabo|duş/,MUT=/mutfak/,BAL=/balkon|teras/,ORT=/hol[üu]? ve merdiven|merdiven|asansör|giriş hol|depo|otopark|dükkan|oda[sı]*ı$/;
/* odada yapılacak işler; seçilmemişse adına göre gelir */
function kalem(o){if(o.kalem)return o.kalem;const n=kucuk(o.ad),r={siva:1,alci:1,sap:1,boya1:1,boya2:1};if(/asansör|şaft/.test(n))return{siva:1};if(SU.test(n))return{siva:1,suyal:1,sap:1,serz:1,serd:1,asma:1,boya1:1,boya2:1,dolap:1};if(BAL.test(n))return{siva:1,suyal:1,sap:1,serz:1,boya2:1};if(MUT.test(n))return{...r,serz:1,dolap:1};if(/merdiven|giriş|dükkan|depo|otopark|enerji|haberleşme/.test(n))return{...r,serz:1};return{...r,parke:1,supur:1}}

/* ---------- katlar ---------- */
const katlar=()=>tur('kat').slice().sort((a,b)=>a.no-b.no);
let zK=0,zM=new Map();
function katZ(k){if(zK!==KV){zK=KV;zM=new Map();const L=katlar(),s=Math.max(0,L.findIndex(q=>q.no>=0));let z=0;for(let i=s;i<L.length;i++){zM.set(L[i].id,z);z+=L[i].h}z=0;for(let i=s-1;i>=0;i--){z-=L[i].h;zM.set(L[i].id,z)}}return zM.get(k)||0}
const katE=k=>al(k)||{h:3000,dk:150,no:0,ad:'?'};
const NETH=k=>{const q=katE(k);return q.h-q.dk};

/* ---------- biçim ---------- */
function dikR(x,y,w,h,an=0){const c=Math.cos(an*Math.PI/180),s=Math.sin(an*Math.PI/180);return[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>[x+a*c-b*s,y+a*s+b*c])}
function cizR(a,b,w,ea=0,eb=0){const L=uzk(a,b)||1,d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-d[1]*w/2,d[0]*w/2],A=[a[0]-d[0]*ea,a[1]-d[1]*ea],B=[b[0]+d[0]*eb,b[1]+d[1]*eb];return[[A[0]+n[0],A[1]+n[1]],[B[0]+n[0],B[1]+n[1]],[B[0]-n[0],B[1]-n[1]],[A[0]-n[0],A[1]-n[1]]]}
const yuvR=(x,y,r,n=24)=>[...Array(n)].map((_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n)]);
/* uçları değen duvarlar köşede boşluk bırakmasın */
function uzat(e,L){const f=p=>L.some(o=>o!==e&&o.id!==e.id&&(uzk(o.a,p)<Math.max(60,o.w*.6)||uzk(o.b,p)<Math.max(60,o.w*.6)))?e.w/2:0;return cizR(e.a,e.b,e.w,f(e.a),f(e.b))}
/* elemanın plandaki halkaları: [dış, boşluk...] */
function izd(e,G){switch(e.tip){case'kolon':return[e.yv?yuvR(e.x,e.y,e.w/2):dikR(e.x,e.y,e.w,e.h,e.an)];case'perde':case'duvar':return[G&&G.iz.get(e.id)||cizR(e.a,e.b,e.w)];case'kiris':case'merdiven':return[cizR(e.a,e.b,e.w)];case'temel':case'doseme':case'kazi':case'cati':return[e.r,...(e.bos||[])];case'kapi':case'pencere':{const f=acik(e);return f?[cizR(f.p1,f.p2,f.w)]:null}}return null}
/* kapı ve pencerenin duvardaki yeri */
function acik(e){const w=al(e.wid);if(!w)return null;const L=uzk(w.a,w.b)||1,d=[(w.b[0]-w.a[0])/L,(w.b[1]-w.a[1])/L],o=e.u*L,m=[w.a[0]+d[0]*o,w.a[1]+d[1]*o];return{m,d,n:[-d[1],d[0]],L,o,w:w.w,duvar:w,p1:[m[0]-d[0]*e.w/2,m[1]-d[1]*e.w/2],p2:[m[0]+d[0]*e.w/2,m[1]+d[1]*e.w/2]}}
/* kat özeti: elemanlar, duvar izleri, odalar, dış sınır; kayıt değişince yeniden kurulur */
let gK=0;const gM=new Map();
function kg(k){if(gK!==KV){gK=KV;const t=new Map();for(const e of tur('el')){const l=t.get(e.k);l?l.push(e):t.set(e.k,[e])}for(const[id,g]of gM)g.yeni=t.get(id)||[];for(const[id,l]of t)if(!gM.has(id))gM.set(id,{yeni:l})}
 let g=gM.get(k);if(!g){g={yeni:[]};gM.set(k,g)}
 if(g.yeni){const L=g.yeni,ay=g.L&&L.length===g.L.length&&L.every((e,i)=>e===g.L[i]);g.yeni=null;if(!ay){g.L=L;g.T={};for(const e of L)(g.T[e.tip]=g.T[e.tip]||[]).push(e);const W=[...(g.T.duvar||[]),...(g.T.perde||[])];g.iz=new Map(W.map(e=>[e.id,uzat(e,W)]));
   const key=JSON.stringify([W.map(e=>[e.a,e.b,e.w]),(g.T.kolon||[]).map(e=>[e.x,e.y,e.w,e.h,e.an,e.yv])]);if(key!==g.key){g.key=key;g._od=null}g._no=null;g._ac=null}}
 return g}
const kt=(k,tip)=>kg(k).T[tip]||[];
function odaB(k){const g=kg(k);if(g._od)return g._od;const o=g._od={od:[],dis:[]},Z=[...g.iz.values(),...(g.T.kolon||[]).map(e=>izd(e)[0])];if(!Z.length||!PC())return o;
 try{const b=kutuR(Z.flat()),q=5000,B=[[b[0]-q,b[1]-q],[b[2]+q,b[1]-q],[b[2]+q,b[3]+q],[b[0]-q,b[3]+q]],kati=PC().union(...Z.map(r=>[rnd(r)])),bs=PC().difference([B],kati);
  for(const p of bs){if(p[0].some(v=>v[0]===B[0][0])){for(const h of p.slice(1))o.dis.push(acK(h));continue}const P=p.map(acK);if(alanP(P)>3e5)o.od.push(P)}}catch(e){console.warn('oda',e)}return o}
const odaP=o=>odaB(o.k).od.find(P=>icP([o.x,o.y],P))||null;
/* odanın kenarındaki kapı ve pencereler */
function odaAc(o,P=odaP(o)){if(!P)return[];const out=[];for(const e of[...kt(o.k,'kapi'),...kt(o.k,'pencere')]){const f=acik(e);if(!f)continue;for(const s of[-1,1]){const t=f.w/2+60,q=[f.m[0]+f.n[0]*t*s,f.m[1]+f.n[1]*t*s];if(icP(q,P)){out.push(e);break}}}return out}
/* a-b çizgisinin kolon ve perdelerin dışında kalan boyu */
function netB(e,k,tipler=['kolon']){const L=uzk(e.a,e.b);if(!L)return 0;const I=[];for(const tp of tipler)for(const o of kt(k,tp)){if(o.id===e.id)continue;const r=izd(o,kg(k))[0];let lo=0,hi=1,ok=true;const s=r.reduce((t,p,i)=>{const q=r[(i+1)%r.length];return t+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;
   for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],n=[(q[1]-p[1])*s,-(q[0]-p[0])*s],da=(e.a[0]-p[0])*n[0]+(e.a[1]-p[1])*n[1],db=(e.b[0]-p[0])*n[0]+(e.b[1]-p[1])*n[1];if(da>0&&db>0){ok=false;break}if(da>0)lo=Math.max(lo,da/(da-db));else if(db>0)hi=Math.min(hi,da/(da-db))}
   if(ok&&hi>lo)I.push([lo,hi])}
 I.sort((a,b)=>a[0]-b[0]);let t=0,s=0;for(const[a,b]of I){const x=Math.max(a,s);if(b>x){t+=b-x;s=b}}return L*(1-t)}
/* duvarın üstündeki kirişin altına kadar */
function duvarH(e){if(e.boy)return e.boy;const m=[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2],q=katE(e.k);let h=q.h-q.dk;for(const b of kt(e.k,'kiris'))if(dogU(m,b.a,b.b).d<Math.max(b.w,e.w)/2+20)h=Math.min(h,q.h-b.h);return h}
const yolB=e=>e.pt.slice(1).reduce((t,p,i)=>t+Math.hypot(p[0]-e.pt[i][0],p[1]-e.pt[i][1],(p[2]||0)-(e.pt[i][2]||0)),0);

/* ---------- miktar ----------
   Çakışan beton bir kez sayılır: döşeme tam alanıyla, kolon ve perde döşeme altına kadar, kiriş yalnız döşemenin altına sarkan kısmıyla.
   proje=true ise projedeki ölçüyle. Demir, elemana kg yazılmamışsa katsayıyla tahmindir. */
const DK0={temel:100,kolon:150,perde:110,kiris:140,doseme:90,merdiven:100};
const demirK=t=>(al(A.sid)?.demir||{})[t]??DK0[t]??0;
const hacim=e=>{const q=katE(e.k),H=e.boy||NETH(e.k);switch(e.tip){case'kolon':return(e.yv?Math.PI*e.w*e.w/4:e.w*e.h)*H;case'perde':return netB(e,e.k)*e.w*H;case'kiris':return netB(e,e.k,['kolon','perde'])*e.w*Math.max(0,e.h-q.dk);case'doseme':case'temel':return alanP([e.r,...(e.bos||[])])*e.d;
  case'merdiven':{const L=uzk(e.a,e.b),n=e.n||17;return Math.hypot(L,q.h)*e.w*(e.d||150)+n*(q.h/n)*(L/n)/2*e.w}
  case'kazi':{const h=e.ust-e.alt,A0=alanR(e.r),s=e.sev||0;return h>0?A0*h+cevre(e.r)*s*h*h/2+4/3*s*s*h*h*h:0}}return 0};
function mik(e0,as,proje=false){const e=proje?(e0.p?{...e0,...e0.p}:null):e0;if(!e)return 0;if(!proje&&e.mik&&e.mik[as]!=null)return e.mik[as];const q=katE(e.k),H=e.boy||NETH(e.k),m2=1e6;
 switch(as){
  case'beton':return hacim(e)/1e9;case'demir':return e.kg!=null&&!proje?e.kg:e.don&&e.don.s.length?donKg(e):hacim(e)/1e9*demirK(e.tip);
  case'kazi':return hacim(e)/1e9;/* şevde kalan boşluk */case'dolgu':return Math.max(0,hacim(e)-alanR(e.r)*Math.max(0,e.ust-e.alt))/1e9;
  case'grobeton':case'yalitim':return alanP([e.r,...(e.bos||[])])/m2;
  case'kalip':case'sokum':switch(e.tip){case'kolon':return(e.yv?Math.PI*e.w:2*(e.w+e.h))*H/m2;case'perde':return(2*netB(e,e.k)+2*e.w)*H/m2;case'kiris':return netB(e,e.k,['kolon','perde'])*(e.w+2*Math.max(0,e.h-q.dk))/m2;
    case'doseme':{const P=[e.r,...(e.bos||[])];let A=alanP(P)+P.reduce((t,r)=>t+cevre(r),0)*e.d;for(const b of kt(e.k,'kiris'))if(icP([(b.a[0]+b.b[0])/2,(b.a[1]+b.b[1])/2],P))A-=netB(b,e.k)*b.w;for(const c of kt(e.k,'kolon'))if(icP([c.x,c.y],P))A-=c.yv?Math.PI*c.w*c.w/4:c.w*c.h;return Math.max(0,A)/m2}
    case'temel':return[e.r,...(e.bos||[])].reduce((t,r)=>t+cevre(r),0)*e.d/m2;case'merdiven':{const L=uzk(e.a,e.b),n=e.n||17;return(Math.hypot(L,q.h)*(e.w+2*(e.d||150))+n*(q.h/n)*e.w)/m2}}return 0;
  case'orgu':{let A=netB(e,e.k,['kolon','perde'])*duvarH(e);for(const t of['kapi','pencere'])for(const o of kt(e.k,t))if(o.wid===e.id)A-=o.w*Math.min(o.h,duvarH(e));return Math.max(0,A)/m2}
  case'cam':return e.w*e.h/m2;case'kasa':case'kanat':case'dograma':case'altyapi':case'montaj':return 1;
  case'dolap':return 1;case'kanal':case'doseme':case'kablo':case'test':case'kapama':return e.pt?yolB(e)/1000:0;
  case'karkas':case'catiyal':case'kaplama':{const b=kutuR(e.r),g=Math.min(b[2]-b[0],b[3]-b[1])/2||1;return alanR(e.r)/m2*Math.hypot(1,(e.h||0)/g)}}
 if(e.tip==='oda'){const P=odaP(e);if(!P)return 0;const A=alanP(P)/m2;if(['sap','serz','parke','suyal','asma'].includes(as))return A;const ac=odaAc(e,P),C=P.reduce((t,r)=>t+cevre(r),0),h=e.boy||NETH(e.k);if(as==='supur')return Math.max(0,C-ac.filter(o=>o.tip==='kapi').reduce((t,o)=>t+o.w,0))/1000;
  const D=Math.max(0,C*h-ac.reduce((t,o)=>t+o.w*Math.min(o.h,h),0))/m2,sr=kalem(e).serd;if(as==='serd')return D;if(as==='siva')return kalem(e).asma?D:D+A;return sr?A:D+A}
 if(e.tip==='cephe'){const o=odaB(e.k);let A=o.dis.reduce((t,r)=>t+cevre(r),0)*q.h;for(const t of['kapi','pencere'])for(const x of kt(e.k,t)){const f=acik(x);if(f&&o.dis.some(r=>r.some((p,i)=>dogU(f.m,p,r[(i+1)%r.length]).d<f.w/2+30)))A-=x.w*x.h}return Math.max(0,A)/m2}
 return 0}
const bitti=(e,as,g)=>{const a=e.as&&e.as[as];return!!(a&&a.t&&(!g||a.dev||a.t<=g))},basladi=(e,as,g)=>{const a=e.as&&e.as[as];return!!(a&&(a.b||a.t)&&(!g||a.dev||(a.b||a.t)<=g))};
/* tarihteki son biten aşama */
const sonA=(e,g)=>{let s=null;for(const a of asL(e))if(bitti(e,a,g))s=a;return s};
const siradaki=(e,g)=>{const L=asL(e),i=L.lastIndexOf(sonA(e,g));return L[i+1]||null};
const elAd=e=>(e.tip==='oda'?e.ad||'Adsız oda':e.tip==='nokta'?NOK[e.c][0]:e.tip==='boru'?HAT[e.c][0]+(e.dv?' kanalı':''):TIP[e.tip].c)+(e.kod&&e.tip!=='oda'?' '+e.kod:'');
const boyut=e=>{const c=v=>kis(v/10,1);switch(e.tip){case'kolon':return e.yv?'Ø'+c(e.w):c(e.w)+'×'+c(e.h);case'kiris':return c(e.w)+'×'+c(e.h);case'perde':case'duvar':return c(e.w)+' cm, '+mt(uzk(e.a,e.b));case'merdiven':return c(e.w)+' cm, '+(e.n||17)+' basamak';case'doseme':case'temel':return'd='+c(e.d)+' cm, '+say(alanP([e.r,...(e.bos||[])])/1e6)+' m²';case'kapi':return c(e.w)+'×'+c(e.h);case'pencere':return c(e.w)+'×'+c(e.h)+', parapet '+c(e.pa||0);case'boru':return'Ø'+kis(e.cap)+', '+mt(yolB(e))+(e.dv?', kanal '+kis(e.kw/10,1)+'×'+kis(e.kd/10,1)+' cm':e.bt?', betonun içinde':'');case'nokta':return(e.tv?'tavanda':'h='+c(e.z)+' cm')+(e.bo?(e.bo.y?', Ø'+kis(e.bo.c)+' mm':', '+c(e.bo.c)+'×'+c(e.bo.c)+' cm'):'');case'kazi':return mt(e.ust-e.alt)+' derin';case'oda':{const P=odaP(e);return P?say(alanP(P)/1e6)+' m²':'kapalı değil'}}return''};
/* yeni eleman numarası: kat harfi ve sıra, S101 gibi */
function yeniKod(tip,k,n=0){const q=katE(k),f=TIP[tip].on+(q.no<0?'B'+(q.no<-1?-q.no:''):q.no===0?'Z':q.no>=90?'C':q.no),L=tur('el').filter(e=>e.tip===tip&&e.k===k&&e.kod&&e.kod.startsWith(f)).map(e=>+e.kod.slice(f.length)||0);return f+String(Math.max(0,...L)+1+n).padStart(2,'0')}

/* ---------- ölçü alanları ve proje farkı ---------- */
const OLC={kolon:e=>e.yv?[['w','Çap','cm'],['boy','Yükseklik','m']]:[['w','En','cm'],['h','Boy','cm'],['boy','Yükseklik','m']],perde:()=>[['w','Kalınlık','cm'],['L','Uzunluk','m'],['boy','Yükseklik','m']],kiris:()=>[['w','Genişlik','cm'],['h','Yükseklik, döşeme dahil','cm'],['L','Uzunluk','m']],doseme:()=>[['d','Kalınlık','cm']],temel:()=>[['d','Kalınlık','cm']],merdiven:()=>[['w','Genişlik','cm'],['d','Plak kalınlığı','cm']],duvar:()=>[['w','Kalınlık','cm'],['L','Uzunluk','m'],['boy','Yükseklik','m']],kapi:()=>[['w','En','cm'],['h','Boy','cm']],pencere:()=>[['w','En','cm'],['h','Boy','cm'],['pa','Parapet','cm']],kazi:()=>[['ust','Üst kot','m'],['alt','Alt kot','m']],nokta:()=>[['z','Yerden yükseklik','cm']],oda:()=>[['boy','Tavan yüksekliği','m']],boru:()=>[['cap','Çap','mm']],cati:()=>[['h','Mahya yüksekliği','m']],cephe:()=>[]};
const olcD=(e,k)=>k==='L'?uzk(e.a,e.b):k==='boy'?e.boy??(e.tip==='duvar'?duvarH(e):NETH(e.k)):e[k];
function olcY(e,v){const o={...e};for(const k in v){if(v[k]==null)continue;if(k==='L'){const L=uzk(e.a,e.b)||1,f=v[k]/L;o.b=[e.a[0]+(e.b[0]-e.a[0])*f,e.a[1]+(e.b[1]-e.a[1])*f].map(x=>Math.round(x*10)/10)}else o[k]=v[k]}return o}
const GEO=['x','y','w','h','an','yv','r','a','b','d','bos','boy','n','u','pa','pt','cap','z','ust','alt','sev','wid'];
const geoA=e=>{const o={};for(const k of GEO)if(e[k]!==undefined)o[k]=kop(e[k]);return o};
function fark(e){if(!e.p)return null;const q={...e,...e.p},o=[];for(const[k,ad,b]of(OLC[e.tip]||(()=>[]))(e)){const x=olcD(q,k),y=olcD(e,k);if(x!=null&&y!=null&&Math.abs(x-y)>.5)o.push({k,ad,p:x,y,f:y-x,b})}const m=orta(e),n=orta(q);if(m&&n){const d=uzk(m,n);if(d>5&&e.tip!=='boru')o.push({k:'yer',ad:'Yeri',p:0,y:d,f:d,b:'cm'})}return o}
function orta(e){if(e.x!=null)return[e.x,e.y];if(e.a)return[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2];if(e.r){const b=kutuR(e.r);return[(b[0]+b[2])/2,(b[1]+b[3])/2]}if(e.pt)return e.pt[Math.floor(e.pt.length/2)];const f=e.wid&&acik(e);return f?f.m:null}
