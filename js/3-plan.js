'use strict';
/* Plan ekranı: görünüm, çizdirme, yakalama, araçlar */
const cv=()=>$('cv');let cx=null;const V={x:0,y:0,s:.05,k:null};
let arac='sec',sec=[],Cz=null,hay=null,yakN=null,cizT=0,sur=null,hedefT=null;
const GOR={hepsi:['Hepsi',null],kaba:['Kaba yapı',e=>['kazi','temel','kolon','perde','kiris','doseme','merdiven','cati'].includes(e.tip)],mimari:['Duvar, kapı, oda',e=>['duvar','kapi','pencere','oda','kolon','perde','merdiven'].includes(e.tip)],su:['Su, mekanik',e=>e.tip==='boru'&&!ELEK(e.c)||e.tip==='nokta'&&!ELEK(NOK[e.c][1])],elektrik:['Elektrik',e=>e.tip==='boru'&&ELEK(e.c)||e.tip==='nokta'&&ELEK(NOK[e.c][1])],ince:['İnce işler',e=>['oda','cephe','kapi','pencere'].includes(e.tip)]};
let gor='hepsi';const gorunur=e=>gor==='hepsi'||GOR[gor][1](e);
const YER0={kolon:{w:400,h:600,an:0},perde:{w:250},kiris:{w:250,h:500},doseme:{d:150},temel:{d:600},merdiven:{w:1200,d:150,n:17},duvar:{w:200},kapi:{w:900,h:2100},pencere:{w:1500,h:1400,pa:900},kazi:{ust:0,alt:-3000,sev:0},boru:{c:'soguk',cap:25,z:-50},nokta:{c:'priz',z:400},oda:{},cati:{h:2500}};
const yer=t=>({...YER0[t],...(A.yer[t]||{})});
/* hattın ve noktanın kotu, bulunduğu katın döşeme üstünden (mm); null ise tavan */
const hatZ=c=>({zemin:-50,duvar:300,tavan:NETH(A.kat)-150})[HAT[c][3]];

function ciz(){if(ekran==='uc')return ucTaz();if(cizT)return;cizT=requestAnimationFrame(()=>{cizT=0;ciz0()})}
const X=p=>p[0]*V.s+V.x,Y=p=>p[1]*V.s+V.y,D2=(x,y)=>[(x-V.x)/V.s,(y-V.y)/V.s];
function boyutla(){const c=cv(),r=c.getBoundingClientRect(),o=Math.min(2,devicePixelRatio||1);if(!r.width)return false;const w=Math.round(r.width*o),h=Math.round(r.height*o);if(c.width!==w||c.height!==h){c.width=w;c.height=h}cx=c.getContext('2d');cx.setTransform(o,0,0,o,0,0);V.w=r.width;V.h=r.height;return true}
function sigdir(){if(!boyutla())return;let P=[];for(const e of kg(A.kat).L||[]){const z=izd(e);if(z)P.push(...z[0]);else if(e.pt)P.push(...e.pt);else if(e.x!=null)P.push([e.x,e.y])}if(!P.length)for(const k of katlar())for(const e of kg(k.id).L||[]){const z=izd(e);if(z)P.push(...z[0])}
 for(const a of tur('altlik'))if(a.k===A.kat&&a.en)P.push([a.x,a.y],[a.x+a.en*a.s,a.y+a.boy*a.s]);if(!P.length)P=[[0,0],[15000,12000]];const b=kutuR(P),w=Math.max(2000,b[2]-b[0]),h=Math.max(2000,b[3]-b[1]),dar=V.w<700,al=dar?70:20,so=dar?0:90,us=116;V.s=Math.min((V.w-so-36)/w,(V.h-al-us-10)/h);V.x=so+(V.w-so-(b[0]+b[2])*V.s)/2;V.y=us+(V.h-al-us-(b[1]+b[3])*V.s)/2;V.k=A.kat;ciz()}
function halka(P){cx.beginPath();for(const r of P){r.forEach((p,i)=>i?cx.lineTo(X(p),Y(p)):cx.moveTo(X(p),Y(p)));cx.closePath()}}
const dolu=(P,f,s,w=1.5)=>{halka(P);if(f){cx.fillStyle=f;cx.fill('evenodd')}if(s){cx.strokeStyle=s;cx.lineWidth=w;cx.stroke()}};
const saydam=(h,a)=>h+Math.round(a*255).toString(16).padStart(2,'0');
let yaziL=[];function yazi(s,x,y,{b=13,r='#14213d',an=0,k=600,zor=false,kutu=true}={}){cx.font=k+' '+b+'px '+FONT;const L=String(s).split('\n'),w=Math.max(...L.map(q=>cx.measureText(q).width))/2+3,h=L.length*b*.6+2;const c=Math.abs(Math.cos(an)),n=Math.abs(Math.sin(an)),W=w*c+h*n,H=w*n+h*c;if(!zor&&yaziL.some(q=>Math.abs(q[0]-x)<q[2]+W&&Math.abs(q[1]-y)<q[3]+H))return false;yaziL.push([x,y,W,H]);cx.save();cx.translate(x,y);cx.rotate(an);cx.textAlign='center';cx.textBaseline='middle';if(kutu){cx.lineWidth=4;cx.strokeStyle='#ffffffd9';cx.lineJoin='round'}L.forEach((q,i)=>{const yy=(i-(L.length-1)/2)*b*1.2;if(kutu)cx.strokeText(q,0,yy);cx.fillStyle=r;cx.fillText(q,0,yy)});cx.restore();return true}
const FONT='"Segoe UI",Roboto,"Noto Sans",system-ui,sans-serif';
const okuAn=(a,b)=>{let n=Math.atan2(b[1]-a[1],b[0]-a[0]);if(n>Math.PI/2)n-=Math.PI;if(n<=-Math.PI/2)n+=Math.PI;return n};
const elR=(e,g=A.gun)=>{const s=sonA(e,g);if(s)return AS[s][3];const b=asL(e).find(a=>basladi(e,a,g));return b?AS[b][3]:null};
function elCiz(e,{soluk,g=A.gun}={}){const c=cx,P=izd(e,kg(e.k)),s=sonA(e,g),r=planR(e,g)||elR(e,g),rt=!asamaM()&&RNKS.Canlı[e.tip]?RNK(e.tip):null,se=sec.includes(e.id);c.save();if(soluk)c.globalAlpha=.16;const kn=se?'#e8590c':'#26324d',kl=se?3:1.4;
 if(!asamaM()&&HALB.has(e.tip)&&e.tip!=='merdiven')halBeton(e,P,g,se);else switch(e.tip){
  case'kazi':halKazi(e,P,g,se);{const o=e.sev*(e.ust-e.alt);if(o>0){c.setLineDash([6,4]);const b=kutuR(e.r);c.strokeStyle='#9a6b3f';c.strokeRect(X([b[0]-o]),Y([0,b[1]-o]),(b[2]-b[0]+2*o)*V.s,(b[3]-b[1]+2*o)*V.s)}}break;
  case'temel':dolu(P,r?saydam(r,.22):'#5b6b8a14',se?kn:'#5b6b8a',se?3:2);break;
  case'doseme':dolu(P,r?saydam(r,rt?.16:.2):'#8896b30d',null);c.setLineDash([10,5]);dolu(P,null,se?kn:'#5b6b8a',se?3:1.3);break;
  case'cati':dolu(P,r?saydam(r,.25):'#a2402d12',se?kn:'#a2402d',se?3:2);break;
  case'kolon':case'perde':dolu(P,r||(rt?acikR(rt,.2):'#ffffff'),kn,se?3:1.8);if(!r){halka(P);c.clip();c.strokeStyle=rt||'#26324d88';c.lineWidth=1;const b=kutuR(P[0]),x1=X([b[0]]),x2=X([b[2]]),y1=Y([0,b[1]]),y2=Y([0,b[3]]);c.beginPath();for(let q=x1-(y2-y1);q<x2;q+=6){c.moveTo(q,y2);c.lineTo(q+(y2-y1),y1)}c.stroke()}break;
  case'kiris':dolu(P,r?saydam(r,rt?.55:.3):(rt||'#8a5a2b')+'22',null);c.setLineDash([9,5]);dolu(P,null,se?kn:rt?koyuR(rt):r||'#8a5a2b',se?3:1.6);break;
  case'merdiven':{dolu(P,r?saydam(r,.25):'#ffffffb0',kn,kl);const n=e.n||17,z=P[0];c.strokeStyle='#26324d99';c.lineWidth=1;c.beginPath();for(let i=1;i<n;i++){const f=i/n;c.moveTo(X([z[0][0]+(z[1][0]-z[0][0])*f]),Y([0,z[0][1]+(z[1][1]-z[0][1])*f]));c.lineTo(X([z[3][0]+(z[2][0]-z[3][0])*f]),Y([0,z[3][1]+(z[2][1]-z[3][1])*f]))}c.moveTo(X(e.a),Y(e.a));c.lineTo(X(e.b),Y(e.b));c.stroke();c.beginPath();c.arc(X(e.b),Y(e.b),4,0,7);c.fillStyle=kn;c.fill()}break;
  case'duvar':dolu(P,r?saydam(r,.8):'#ffffff',kn,se?3:1.2);break;
  case'kapi':case'pencere':{const f=acik(e);if(!f)break;const z=cizR(f.p1,f.p2,f.w+20);dolu([z],'#fff',null);const rr=se?kn:r||(e.tip==='kapi'?'#8a5a2b':'#2f7fae');c.strokeStyle=rr;c.lineWidth=se?3:1.8;if(e.tip==='pencere'){dolu([cizR(f.p1,f.p2,f.w)],r?saydam(r,.3):'#58b2d622',rr,se?3:1.5);c.beginPath();c.moveTo(X(f.p1),Y(f.p1));c.lineTo(X(f.p2),Y(f.p2));c.stroke()}else{const q=e.yn||0,s1=q&1?-1:1,s2=q&2?-1:1,m=s1>0?f.p1:f.p2,u=s1>0?f.d:[-f.d[0],-f.d[1]],n=[f.n[0]*s2,f.n[1]*s2],a0=Math.atan2(u[1],u[0]),a1=Math.atan2(n[1],n[0]);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;c.beginPath();c.moveTo(X(m),Y(m));c.lineTo(X([m[0]+n[0]*e.w]),Y([0,m[1]+n[1]*e.w]));c.arc(X(m),Y(m),e.w*V.s,a1,a0,da>0);c.stroke()}break}
  case'boru':{const h=HAT[e.c];c.strokeStyle=se?'#e8590c':h[1];c.lineWidth=Math.max(se?4:2.4,Math.min(e.cap*V.s,14));c.lineJoin=c.lineCap='round';if(!basladi(e,'doseme',g))c.setLineDash([3,7]);c.beginPath();e.pt.forEach((p,i)=>i?c.lineTo(X(p),Y(p)):c.moveTo(X(p),Y(p)));c.stroke();c.setLineDash([]);const d=e.pt.length===2&&uzk(e.pt[0],e.pt[1])<30;if(d){c.beginPath();c.arc(X(e.pt[0]),Y(e.pt[0]),Math.max(6,e.cap*V.s),0,7);c.fillStyle='#fff';c.fill();c.stroke()}break}
  case'nokta':{const n=NOK[e.c],h=HAT[n[1]][1],q=Math.max(8,Math.min(15,150*V.s));c.beginPath();c.arc(X([e.x]),Y([0,e.y]),q,0,7);c.fillStyle=bitti(e,'montaj',g)?h:'#fff';c.fill();c.lineWidth=se?4:2;c.strokeStyle=se?'#e8590c':h;if(!basladi(e,'altyapi',g)&&!s)c.setLineDash([3,3]);c.stroke();c.setLineDash([]);c.font='700 '+Math.round(q*.9)+'px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillStyle=bitti(e,'montaj',g)?'#fff':h;c.fillText(n[3],X([e.x]),Y([0,e.y])+.5);break}
  case'oda':{const p=odaP(e);if(p){dolu(p,r?saydam(r,.45):se?'#e8590c14':'#2350a90a',se?'#e8590c':null,3)}break}}
 c.restore()}
const SIRA=['kazi','temel','oda','doseme','cati','merdiven','kiris','duvar','perde','kolon','kapi','pencere','boru','nokta'];
const altM=new Map();/* altlık resimleri ve DXF çizgileri bellekte */
function altlikCiz(){for(const a of tur('altlik')){if(a.k!==A.kat||a.gizli)continue;const q=altM.get(a.dosya);if(!q){altM.set(a.dosya,{});altlikOku(a).then(o=>{altM.set(a.dosya,o||{hata:1});ciz()}).catch(e=>{console.error(e);altM.set(a.dosya,{hata:1})});continue}
  cx.save();cx.globalAlpha=a.op??.55;cx.translate(X([a.x]),Y([0,a.y]));cx.rotate((a.an||0)*Math.PI/180);const s=a.s*V.s;cx.scale(s,s);if(q.im)cx.drawImage(q.im,0,0,a.en,a.boy);else if(q.yol)for(const[ad,k]of q.yol){if(a.kap&&a.kap.includes(ad))continue;cx.lineWidth=1/s;cx.strokeStyle='#44506b';cx.stroke(k.p);if(s*q.yb>5){cx.fillStyle='#44506b';for(const t of k.y){cx.save();cx.translate(t[0],t[1]);cx.rotate(-t[4]);cx.font=t[2]+'px '+FONT;cx.fillText(t[3],0,0);cx.restore()}}}cx.restore()}}
function ciz0(){if(ekran!=='plan'||!boyutla())return;if(V.k!==A.kat)return sigdir();const c=cx;c.clearRect(0,0,V.w,V.h);yaziL=[];
 /* ızgara */
 for(const[adim,r]of[[1000,'#e6ebf4'],[5000,'#d3dcec']]){if(adim*V.s<14)continue;c.strokeStyle=r;c.lineWidth=1;c.beginPath();for(let x=V.x%(adim*V.s);x<V.w;x+=adim*V.s){c.moveTo(x,0);c.lineTo(x,V.h)}for(let y=V.y%(adim*V.s);y<V.h;y+=adim*V.s){c.moveTo(0,y);c.lineTo(V.w,y)}c.stroke()}
 altlikCiz();
 if(A.altk){const L=katlar(),i=L.findIndex(k=>k.id===A.kat);if(i>0)for(const t of['duvar','perde','kolon'])for(const e of kt(L[i-1].id,t)){dolu(izd(e,kg(e.k)),'#2350a914','#2350a955',1)}}
 const G=kg(A.kat),T=G.T||{};for(const t of SIRA)for(const e of T[t]||[]){if(sur&&sur.y&&sur.y.has(e.id))continue;elCiz(e,{soluk:!gorunur(e)})}
 if(sur&&sur.y)for(const e of sur.y.values())elCiz(e);
 /* projeden farkı: projedeki yer mor kesik çizgi */
 for(const e of G.L||[]){if(!e.p||!gorunur(e)||e.tip==='boru')continue;const f=fark(e);if(!f.length||!f.some(q=>['w','h','L','yer'].includes(q.k)))continue;const z=izd({...e,...e.p});if(z){c.save();c.setLineDash([5,4]);dolu(z,null,'#b0238c',1.6);c.restore()}}
 if(Cz)cizimCiz();
 /* yazılar */
 for(const id of sec){const e=sur&&sur.y&&sur.y.get(id)||al(id);if(e)tutamak(e)}
 if(!sur)for(const t of['oda','kolon','perde','nokta','kiris','boru','doseme','temel','kazi','cati','kapi','pencere','duvar'])for(const e of T[t]||[]){if(!gorunur(e))continue;yaziEl(e)}
 for(const n of tur('not')){if(n.k!==A.kat||n.x==null||n.tarih>A.gun)continue;const x=X([n.x]),y=Y([0,n.y]);c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y-20);c.lineTo(x+9,y-20);c.closePath();c.fillStyle=n.ok&&n.ok<=A.gun?'#1d9a6c':'#d1352b';c.fill();c.fillStyle='#fff';c.font='700 11px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillText(n.cins==='kusur'?'!':'N',x,y-14)}
 for(const f of tur('foto')){if(f.k!==A.kat||f.x==null||f.tarih>A.gun)continue;const x=X([f.x]),y=Y([0,f.y]);c.beginPath();c.arc(x,y,10,0,7);c.fillStyle=f.pano?'#7a3fc0':'#0f6b5c';c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#fff';c.font='700 9px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillText(f.pano?'360':'F',x,y+.5)}
 if(yakN){c.beginPath();c.arc(X(yakN.p),Y(yakN.p),7,0,7);c.strokeStyle='#e8590c';c.lineWidth=2;c.stroke()}
 olcekCiz()}
function olcekCiz(){const h=[.5,1,2,5,10,20,50].find(m=>m*1000*V.s>60)||50,w=h*1000*V.s,x=V.w-w-16,y=V.h-($('secim').hidden?16:$('secim').offsetHeight+24);cx.strokeStyle='#26324d';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y-5);cx.lineTo(x,y);cx.lineTo(x+w,y);cx.lineTo(x+w,y-5);cx.stroke();yazi(h+' m',x+w/2,y-10,{b:12,zor:true})}
function yaziEl(e){const m=orta(e);if(!m)return;const x=X(m),y=Y(m);if(x<-50||y<-50||x>V.w+50||y>V.h+50)return;const s=V.s,se=sec.includes(e.id);
 if(e.tip==='oda'){const P=odaP(e);const g=P?Math.sqrt(alanP(P))*s:0;if(g>46||se)yazi((e.ad||'Adsız')+(P?'\n'+say(alanP(P)/1e6)+' m²':'\nkapalı değil'),X([e.x]),Y([0,e.y]),{b:g>110?14:12,zor:se});return}
 if(e.tip==='kolon'){if(Math.max(e.w,e.h||0)*s>13||se)yazi(e.kod+(s>.05||se?' '+boyut(e):''),x,y+(e.yv?e.w:e.h)*s/2+9,{b:11,zor:se,r:'#1c3f94'});return}
 if(e.tip==='kiris'){const L=uzk(e.a,e.b)*s;if(L>70&&gor!=='hepsi'||se)yazi(e.kod+' '+boyut(e),x,y,{b:11,an:okuAn(e.a,e.b),r:koyuR(RNK('kiris')),zor:se});return}
 if(e.tip==='perde'){if(uzk(e.a,e.b)*s>40||se)yazi(e.kod,x,y,{b:11,an:okuAn(e.a,e.b),r:'#1c3f94',zor:se});return}
 if(e.tip==='boru'){let b=0,L=0;e.pt.slice(1).forEach((p,i)=>{const d=uzk(p,e.pt[i]);if(d>L){L=d;b=i}});if(L*s>60||se){const p=e.pt[b],q=e.pt[b+1];if(q)yazi('Ø'+kis(e.cap)+(se?' '+mt(yolB(e)):''),(X(p)+X(q))/2,(Y(p)+Y(q))/2,{b:11,an:okuAn(p,q),r:HAT[e.c][1],zor:se})}return}
 if(se||['doseme','temel','kazi','cati'].includes(e.tip)&&gor!=='su'&&gor!=='elektrik'){const b=e.r&&kutuR(e.r);yazi(e.kod+(se?' '+boyut(e):'')+(HALT.has(e.tip)&&e.r?', '+kucuk(halYaz(e)):''),b?X([b[0]+(b[2]-b[0])*({kazi:.18,doseme:.78}[e.tip]||.48)]):x,b?Y([0,b[1]])+14:y-14,{b:11,r:'#42506e',zor:se})}}
/* seçili elemanın tutamakları */
function tutamak(e){const n=(x,y)=>{cx.beginPath();cx.arc(x,y,8,0,7);cx.fillStyle='#fff';cx.fill();cx.strokeStyle='#e8590c';cx.lineWidth=3;cx.stroke()};if(sec.length>1||arac!=='sec'||duzen!==e.id)return;for(const q of ucL(e))n(X(q.p),Y(q.p))}
const ucL=e=>e.a&&e.b?[{k:'a',p:e.a},{k:'b',p:e.b}]:e.r&&e.tip!=='kolon'?e.r.map((p,i)=>({k:'r',i,p})):e.pt?e.pt.map((p,i)=>({k:'pt',i,p})):[];
function cizimCiz(){const c=cx,g=Cz.g;if(g)elCiz({id:'_',k:A.kat,as:{},...g});if(Cz.pts&&Cz.pts.length){c.strokeStyle='#e8590c';c.lineWidth=2.5;c.beginPath();Cz.pts.forEach((p,i)=>i?c.lineTo(X(p),Y(p)):c.moveTo(X(p),Y(p)));if(Cz.im)c.lineTo(X(Cz.im),Y(Cz.im));c.stroke();for(const p of Cz.pts){c.beginPath();c.arc(X(p),Y(p),5,0,7);c.fillStyle='#e8590c';c.fill()}if(Cz.im){const p=Cz.pts[Cz.pts.length-1],d=uzk(p,Cz.im);if(d*V.s>30)yazi(mt(d),(X(p)+X(Cz.im))/2,(Y(p)+Y(Cz.im))/2-12,{zor:true,r:'#c0430a'})}}
 if(g&&g.a&&g.b)yazi(mt(uzk(g.a,g.b)),(X(g.a)+X(g.b))/2,(Y(g.a)+Y(g.b))/2-16,{zor:true,b:15,r:'#c0430a'});if(g&&g.r&&!Cz.pts){const b=kutuR(g.r);yazi(mt(b[2]-b[0])+' × '+mt(b[3]-b[1]),X([(b[0]+b[2])/2]),Y([0,(b[1]+b[3])/2]),{zor:true,b:15,r:'#c0430a'})}}

/* ---------- yakalama ---------- */
function yakala(p,from,{haric=[],eksen=true,yuz=true}={}){const r=14/V.s;let b=null,bd=r;const dene=(q,t)=>{const d=uzk(p,q);if(d<bd){bd=d;b={p:q,t}}};const L=kg(A.kat).L||[];
 for(const e of L){if(haric.includes(e.id)||!gorunur(e))continue;if(e.a&&e.b){dene(e.a,'uç');dene(e.b,'uç')}if(e.tip==='kolon'){dene([e.x,e.y],'eksen');for(const q of izd(e)[0].slice(0,e.yv?0:4))dene(q,'köşe')}if(e.r&&e.tip!=='kolon')for(const q of e.r)dene(q,'köşe');if(e.pt)for(const q of e.pt)dene([q[0],q[1]],'uç');if(e.tip==='nokta')dene([e.x,e.y],'nokta')}
 for(const a of tur('altlik'))if(a.k===A.kat&&!a.gizli){const q=altM.get(a.dosya);if(q&&q.kose){const t=(a.an||0)*Math.PI/180,co=Math.cos(t),si=Math.sin(t),dx=(p[0]-a.x)/a.s,dy=(p[1]-a.y)/a.s,l=[dx*co+dy*si,-dx*si+dy*co],R=bd/a.s;const u=q.kose(l,R);if(u)dene([a.x+(u[0]*co-u[1]*si)*a.s,a.y+(u[0]*si+u[1]*co)*a.s],'altlık')}}
 if(b){yakN=b;return[...b.p].slice(0,2)}
 let q=[...p],k=false;if(from&&eksen){const dx=Math.abs(p[0]-from[0]),dy=Math.abs(p[1]-from[1]);if(dy<Math.max(r*.9,dx*.06)){q[1]=from[1];k=true}else if(dx<Math.max(r*.9,dy*.06)){q[0]=from[0];k=true}}
 if(yuz){let yb=null,yd=r*.8;for(const e of L){if(haric.includes(e.id)||!['duvar','perde','kolon','kiris'].includes(e.tip)||!gorunur(e))continue;const z=e.a?[[e.a,e.b],...(()=>{const c=cizR(e.a,e.b,e.w);return[[c[0],c[1]],[c[3],c[2]]]})()]:izd(e)[0].map((v,i,R)=>[v,R[(i+1)%R.length]]);for(const[u,v]of z){const n=dogU(q,u,v);if(n.d<yd){if(k){/* eksen bozulmadan yüze otur */const ex=q[1]===from[1]?1:0,o=1-ex,dv=v[o]-u[o];if(Math.abs(dv)>1)continue}yd=n.d;yb=n.q}}}
  if(yb){if(k){const ex=q[1]===from[1]?0:1;q[ex]=yb[ex]}else q=yb;yakN={p:q,t:'yüz'};return q.map(v=>Math.round(v*10)/10)}}
 /* öbür elemanların hizası */
 if(!k||from){const ex=k?(q[1]===from[1]?[0]:[1]):[0,1];for(const c of ex){let bh=null,hd=r*.5;for(const e of L){if(haric.includes(e.id)||!['kolon','duvar','perde'].includes(e.tip))continue;for(const v of e.a?[e.a,e.b]:[[e.x,e.y]]){const d=Math.abs(v[c]-q[c]);if(d<hd){hd=d;bh=v[c]}}}if(bh!=null)q[c]=bh;else q[c]=Math.round(q[c]/10)*10}}
 yakN=null;return q}
/* ---------- dokunulanı bul ---------- */
function bul(p,hepsi){const r=16/V.s,o=[],G=kg(A.kat);for(let n=SIRA.length-1;n>=0;n--)for(const e of(G.T||{})[SIRA[n]]||[]){if(!gorunur(e))continue;let d=1e9;const P=izd(e,G);if(e.tip==='nokta')d=uzk(p,[e.x,e.y])-Math.max(120,8/V.s);else if(e.tip==='boru')d=Math.min(...e.pt.slice(1).map((q,i)=>dogU(p,e.pt[i],q).d))-e.cap/2;else if(e.tip==='oda'){const z=odaP(e);d=z&&icP(p,z)?0:uzk(p,[e.x,e.y])}else if(P){d=icR(p,P[0])&&!P.slice(1).some(h=>icR(p,h))?0:Math.min(...P[0].map((a,i)=>dogU(p,a,P[0][(i+1)%P[0].length]).d));if(['doseme','temel','kazi','cati'].includes(e.tip)&&!hepsi){const k=Math.min(...P[0].map((a,i)=>dogU(p,a,P[0][(i+1)%P[0].length]).d));d=gor==='kaba'||arac==='isle'?d:k<r?k:d===0?r*.99:d}}
   if(d<r)o.push([e,d,n])}
 const ag=q=>q[1]+(({oda:3,doseme:2.5,temel:2.6,kazi:2.8,cati:2.7,kiris:.9,duvar:.6,merdiven:.8}[q[0].tip]||0)*r*.5)-({kolon:.4,nokta:.6,boru:.3,kapi:.5,pencere:.5}[q[0].tip]||0)*r;o.sort((a,b)=>ag(a)-ag(b));return hepsi?o.map(q=>q[0]):o.length?o[0][0]:null}
const bulNot=(x,y)=>[...tur('not').map(n=>[n,14]),...tur('foto').map(n=>[n,0])].find(([n,dy])=>n.k===A.kat&&n.x!=null&&n.tarih<=A.gun&&Math.hypot(X([n.x])-x,Y([0,n.y])-dy-y)<17)?.[0];

/* ---------- araçlar ---------- */
const CIZ=[['Kaba yapı',['kazi','temel','kolon','perde','kiris','doseme','merdiven','cati']],['Duvar ve oda',['duvar','kapi','pencere','oda']],['Tesisat',['boru','nokta']]];
const IPU={sec:'Bir elemana dokun. Üst üste duranlar altta yan yana listelenir.',isle:'O gün yapılan elemanlara tek tek dokun, sonra aşağıdan işi seç.',kolon:'Kolonun ortasına dokun.',perde:'Baştan sona sürükle.',kiris:'Kolondan kolona sürükle.',duvar:'Duvarı baştan sona sürükle.',merdiven:'Alt basamaktan üst basamağa sürükle.',doseme:'Köşeden köşeye sürükle veya köşelere tek tek dokun.',temel:'Köşeden köşeye sürükle veya köşelere tek tek dokun.',kazi:'Köşeden köşeye sürükle veya köşelere tek tek dokun.',cati:'Köşeden köşeye sürükle veya köşelere tek tek dokun.',kapi:'Kapının yerine, duvarın üstüne dokun.',pencere:'Pencerenin yerine, duvarın üstüne dokun.',boru:'Hattın geçtiği yerlere sırayla dokun, sonra Bitir.',nokta:'Noktanın yerine dokun, duvarın yüzüne yapışır.',oda:'Kapalı odanın içine dokun.',ne:'Merak ettiğin yere dokun: duvarın, döşemenin içinden ne geçiyor?',not:'Notun yerine dokun.',foto:'Fotoğrafın çekildiği yere dokun.',tasi:'Yeni yerine dokun.',olcek:'Altlıkta boyunu bildiğin bir çizgiyi baştan sona sürükle.',hiza:'Altlıkta bir noktaya, sonra o noktanın çizimdeki yerine dokun.',bosluk:'Döşemede boşluğun köşelerini sürükleyerek çiz.'};
function aracSec(t,sus){if(DK)dkBirak();arac=t;knCiz=null;Cz=null;yakN=null;burada=[];isa=null;duzen=null;if(t!=='sec'&&t!=='isle')sec=[];if(t==='boru'||t==='nokta'){if(gor!=='hepsi'&&gor!=='su'&&gor!=='elektrik')gor='hepsi'}else if(TIP[t]&&gor!=='hepsi'&&!GOR[gor][1]({tip:t}))gor='hepsi';if(t==='sec'&&sec.length>1)sec=[];secimUi();aracUi();if(!sus&&IPU[t])bildir(IPU[t]);ciz()}
function aracUi(){for(const b of $('araclar').querySelectorAll('[data-a]'))b.setAttribute('aria-pressed',String(b.dataset.a===arac||b.dataset.a==='ciz'&&!!TIP[arac]||b.dataset.a==='ekle'&&['not','foto'].includes(arac)||b.dataset.a==='daha'&&arac==='ne'));$('modB').hidden=!TIP[arac];$('modB').replaceChildren(A.mod==='proje'?'Projeyi':'Yerindekini',E('span','çiziyorsun'));$('modB').className=A.mod==='proje'?'mod proje':'mod';for(const b of $('gorC').children)b.setAttribute('aria-pressed',String(b.dataset.g===gor))}
function cizPalet(){const d=pencere({ad:'Ne çizeceksin?',sinif:'genis',dugme:[['3B üstünde çiz',()=>{ekranAc('uc');if(S3)ucMod('ciz')}],['Kapat']],ic:[E('div.cipler.mods',['yer','proje'].map(m=>E('button.cip',{type:'button','aria-pressed':String((A.mod||'yer')===m),onclick:e=>{A.mod=m;ayarYaz();for(const x of e.currentTarget.parentNode.children)x.setAttribute('aria-pressed',String(x===e.currentTarget));aracUi()}},m==='yer'?'Yerinde yapılan':'Projede olan'))),E('p.kucuk','Projede olan: çizim projeden alınır, sonra yerinde ölçtükçe farkı görünür. Yerinde yapılan: projede olmayan, sahada eklenen iş.'),
 CIZ.map(([ad,l])=>[E('h3',ad),E('div.izgara',l.map(t=>E('button.kutu',{type:'button',onclick:()=>{d.close();aracSec(t);if(t==='boru'||t==='nokta')cinsSec(t)}},ik(t,30),E('span',TIP[t].ad))),ad==='Tesisat'&&kontM()&&E('button.kutu',{type:'button',onclick:()=>{d.close();ekranAc('uc');if(S3){ucMod('ciz');aracSec('kanal')}}},ik('kanal',30),E('span','Duvarda kablo, boru kanalı')),ad==='Tesisat'&&kontM()&&E('button.kutu',{type:'button',onclick:()=>{d.close();ekranAc('uc');if(S3){ucMod('ciz');aracSec('kanal',true);tvBas()}}},ik('tavan',30),E('span','Tavan betonunda boru')))])]})}
function cinsSec(t){const L=t==='boru'?Object.entries(HAT).map(([k,v])=>[k,v[0],v[1]]):Object.entries(NOK).map(([k,v])=>[k,v[0],HAT[v[1]][1]]);const d=pencere({ad:t==='boru'?'Hangi hat?':'Hangi nokta?',sinif:'genis',ic:E('div.izgara',L.map(([k,ad,r])=>E('button.kutu',{type:'button',onclick:()=>{const y={...(A.yer[t]||{}),c:k};if(t==='boru'){y.cap=HAT[k][2];y.z=hatZ(k)}else{y.z=NOK[k][2]??NETH(A.kat)}A.yer[t]=y;ayarYaz();d.close();secimUi()}},E('i.renk',{style:'background:'+r}),E('span',ad))))})}
const YAL={kolon:()=>[['w','En','cm',50,5000],['h','Boy','cm',50,5000]],perde:()=>[['w','Kalınlık','cm',50,2000]],kiris:()=>[['w','Genişlik','cm',50,2000],['h','Yükseklik (döşeme dahil)','cm',100,3000]],doseme:()=>[['d','Kalınlık','cm',50,1500]],temel:()=>[['d','Kalınlık','cm',50,5000]],merdiven:()=>[['w','Genişlik','cm',300,6000],['d','Plak kalınlığı','cm',50,500],['n','Basamak sayısı','',1,60]],duvar:()=>[['w','Kalınlık','cm',30,1000]],kapi:()=>[['w','En','cm',300,8000],['h','Boy','cm',500,6000]],pencere:()=>[['w','En','cm',100,20000],['h','Boy','cm',100,6000],['pa','Parapet','cm',0,4000]],kazi:()=>[['ust','Üst kot','m',-50000,50000],['alt','Alt kot','m',-50000,50000],['sev','Şev (yatay ÷ düşey)','',0,5]],boru:()=>[['cap','Çap','mm',5,3000],['z','Döşeme üstünden yükseklik','cm',-20000,20000]],nokta:()=>[['z','Yerden yükseklik','cm',-5000,20000]],oda:()=>[],cati:()=>[['h','Mahya yüksekliği','m',0,20000]]};
function aracAyar(t=arac){const L=YAL[t]();if(!L.length)return;formP(TIP[t].ad+' ölçüsü',[...L.map(([k,ad,bir,en,cok])=>({k,ad,bir,tip:'sayi',en,cok,zor:true})),t==='kolon'&&{k:'yv',ad:'Yuvarlak (çapı En)',tip:'onay'},t==='boru'&&{k:'du',ad:'Düşey hat: tek dokunuşta kattan kata çık',tip:'onay',tam:true}],yer(t),o=>{A.yer[t]={...(A.yer[t]||{}),...o};ayarYaz();secimUi()},{evet:'Tamam'})}
const aracOz=t=>{const y=yer(t),c=v=>kis(v/10,1);switch(t){case'kolon':return y.yv?'Ø'+c(y.w):c(y.w)+'×'+c(y.h);case'kiris':case'kapi':case'pencere':return c(y.w)+'×'+c(y.h);case'perde':case'duvar':case'merdiven':return c(y.w)+' cm';case'doseme':case'temel':return c(y.d)+' cm';case'kazi':return kis(y.alt/1000)+' kotuna';case'boru':return HAT[y.c][0]+' Ø'+kis(y.cap)+(y.du?' düşey':', '+c(y.z)+' cm');case'nokta':return NOK[y.c][0]+', '+c(y.z)+' cm';case'cati':return kis(y.h/1000)+' m'}return''};

/* ---------- yeni eleman ---------- */
function yeniEl(tip,g){const e={id:uid(),t:'el',tip,k:A.kat,kod:yeniKod(tip,A.kat),...g,as:knAs(tip,g),...knEk(tip),...dkBo(tip,g)};for(const a of['x','y'])if(e[a]!=null)e[a]=Math.round(e[a]*10)/10;if(A.mod==='proje'&&tip!=='oda'&&tip!=='cephe')e.p=geoA(e);return e}
function ekle(tip,g,sonra=true){const e=yeniEl(tip,g);yaz(e,elAd(e)+' çizildi');if(sonra){sec=[e.id];secimUi()}ciz();return e}
/* noktayı en yakın duvar yüzüne oturt */
function yuzeOtur(p){let b=null,bd=Math.max(250,18/V.s);for(const t of['duvar','perde','kolon'])for(const e of kt(A.kat,t)){const r=izd(e,kg(A.kat))[0];r.forEach((u,i)=>{const n=dogU(p,u,r[(i+1)%r.length]);if(n.d<bd){bd=n.d;b=n.q}})}return b}
function duvarBul(p){let b=null,bd=Math.max(200,22/V.s);for(const t of['duvar','perde'])for(const e of kt(A.kat,t)){const n=dogU(p,e.a,e.b);if(n.d<bd+e.w/2&&(!b||n.d<b.n.d))b={e,n}}return b}
const dik4=(a,b)=>[[Math.min(a[0],b[0]),Math.min(a[1],b[1])],[Math.max(a[0],b[0]),Math.min(a[1],b[1])],[Math.max(a[0],b[0]),Math.max(a[1],b[1])],[Math.min(a[0],b[0]),Math.max(a[1],b[1])]];
function alanBitir(){const P=Cz&&Cz.pts;if(!P||P.length<3)return bildir('En az üç köşe gerekir.');const r=P.map(p=>p.slice(0,2));Cz=null;if(alanR(r)<1e4)return ciz();if(arac==='bosluk')return boslukEkle(r);const t=arac;ekle(t,{r,...alanG(t)});aracSec('sec',true);sec=[sonEk()];secimUi()}
const sonEk=()=>gerAl.length?gerAl[gerAl.length-1].adim[0].id:null;
const alanG=t=>{const y=yer(t);return t==='kazi'?{ust:y.ust,alt:y.alt,sev:y.sev||0}:t==='cati'?{h:y.h}:{d:y.d}};
function boslukEkle(r){const d=al(hedefT);if(!d)return;yaz({...d,bos:[...(d.bos||[]),r],...(A.mod==='proje'&&d.p?{p:{...d.p,bos:[...(d.p.bos||[]),r]}}:{})},elAd(d)+' boşluğu');aracSec('sec',true);sec=[d.id];secimUi();ciz()}
function yolBitir(){const P=Cz&&Cz.pts;Cz=null;if(!P||P.length<2){ciz();return}const y=yer('boru');ekle('boru',{c:y.c,cap:y.cap,pt:P.map(p=>[p[0],p[1],p[2]??y.z])},false);const id=sonEk();sec=[id];arac='sec';aracUi();secimUi();ciz()}
/* burada: dokunulan yerde üst üste duranlar. isa: dokunulan not veya fotoğraf. duzen: yerini parmakla değiştirmeye izin verilen eleman */
let burada=[],isa=null,duzen=null;
function dokun(p,x,y){const t=arac;/* tek dokunuş */
 if(t==='sec'){const n=bulNot(x,y);isa=n?n.id:null;duzen=null;const e=n?null:bul(p);sec=e?[e.id]:[];burada=e?[e.id,...bul(p,true).map(q=>q.id).filter(i=>i!==e.id)].slice(0,6):[];secimUi();return ciz()}
 if(t==='isle'){const e=bul(p);if(e){sec=sec.includes(e.id)?sec.filter(i=>i!==e.id):[...sec,e.id]}secimUi();return ciz()}
 if(t==='ne')return neVar(p);
 if(t==='kolon'){const q=yakala(p),v=yer('kolon');return void ekle('kolon',{x:q[0],y:q[1],w:v.w,h:v.yv?v.w:v.h,an:v.an||0,...(v.yv?{yv:1}:{})})}
 if(t==='nokta'){const v=yer('nokta'),tv=NOK[v.c][2]==null,q=tv?yakala(p,null,{yuz:false}):yuzeOtur(p)||yakala(p);return void ekle('nokta',{c:v.c,x:q[0],y:q[1],z:v.z})}
 if(t==='kapi'||t==='pencere'){const b=duvarBul(p),v=yer(t);if(!b)return bildir('Duvarın üstüne dokun.');const L=uzk(b.e.a,b.e.b);if(v.w>L)return bildir('Bu duvar '+cm(v.w)+' için kısa.');const o=Math.max(v.w/2,Math.min(L-v.w/2,b.n.u*L));return void ekle(t,{wid:b.e.id,u:o/L,w:v.w,h:v.h,...(t==='pencere'?{pa:v.pa}:{yn:0})})}
 if(t==='oda'){const P=odaB(A.kat).od.find(q=>icP(p,q));if(!P)return bildir('Burası kapalı değil. Duvarların uçları birleşmeli.');const v=kt(A.kat,'oda').find(o=>icP([o.x,o.y],P));if(v){sec=[v.id];secimUi();ciz();return odaAd(v)}const e=ekle('oda',{x:p[0],y:p[1],ad:''});return odaAd(e)}
 if(t==='boru'){const v=yer('boru');if(v.du){const q=yakala(p),k=katE(A.kat);return void ekle('boru',{c:v.c,cap:v.cap,pt:[[q[0],q[1],0],[q[0],q[1],k.h]]})}Cz=Cz||{pts:[]};const s=Cz.pts[Cz.pts.length-1],q=yakala(p,s);const n=kt(A.kat,'nokta').find(o=>uzk([o.x,o.y],q)<5);if(n&&s&&Math.abs(n.z-v.z)>5){Cz.pts.push([...q,v.z],[...q,n.z])}else if(n&&!s&&Math.abs(n.z-v.z)>5)Cz.pts.push([...q,n.z],[...q,v.z]);else Cz.pts.push([...q,v.z]);secimUi();return ciz()}
 if(TIP[t]&&TIP[t].sek==='alan'||t==='bosluk'){Cz=Cz&&Cz.pts?Cz:{pts:[]};if(Cz.pts.length>2&&uzk(Cz.pts[0],p)<16/V.s)return alanBitir();Cz.pts.push(yakala(p,Cz.pts[Cz.pts.length-1]));secimUi();return ciz()}
 if(TIP[t]&&TIP[t].sek==='cizgi')return bildir(IPU[t]);
 if(t==='not')return notYeni(p);if(t==='foto')return fotoYeni(p);
 if(t==='tasi'){const e=al(hedefT);if(e){if(e.tip==='kapi'||e.tip==='pencere'){const b=duvarBul(p);if(!b)return bildir('Duvarın üstüne dokun.');const L=uzk(b.e.a,b.e.b);degis(e,{wid:b.e.id,u:Math.max(e.w/2,Math.min(L-e.w/2,b.n.u*L))/L},'taşındı')}else{const q=e.tip==='nokta'&&NOK[e.c][2]!=null?yuzeOtur(p)||yakala(p):yakala(p,null,{haric:[e.id]});degis(e,otele(e,[q[0]-orta(e)[0],q[1]-orta(e)[1]]),'taşındı')}}const id=hedefT;aracSec('sec',true);sec=[id];secimUi();return ciz()}
 if(t==='hiza'){if(!Cz){Cz={h1:p};return bildir('Şimdi çizimdeki yerine dokun.')}const a=al(hedefT),q=yakala(p);yaz({...a,x:a.x+q[0]-Cz.h1[0],y:a.y+q[1]-Cz.h1[1]},'Altlık yerine oturtuldu');Cz=null;aracSec('sec',true)}}
const otele=(e,d)=>{const f=p=>[Math.round((p[0]+d[0])*10)/10,Math.round((p[1]+d[1])*10)/10,...p.slice(2)];return e.x!=null?{x:f([e.x,e.y])[0],y:f([e.x,e.y])[1]}:e.a?{a:f(e.a),b:f(e.b)}:e.r?{r:e.r.map(f),...(e.bos?{bos:e.bos.map(r=>r.map(f))}:{})}:e.pt?{pt:e.pt.map(f)}:{}};
/* geometriyi değiştir; proje modunda projedeki hali de değişir */
function degis(e,o,ne){const y={...e,...o};if(A.mod==='proje'&&e.tip!=='oda'&&Object.keys(o).some(k=>GEO.includes(k)))y.p=geoA(y);return yaz(y,elAd(e)+' '+ne)}

/* ---------- parmak ve fare ---------- */
/* sürükleyerek çizme: planda ve 3B'de aynı */
function cizSur(bas,p){if(!bas.a)bas.a=yakala(bas.p);const a=bas.a,alan=arac==='bosluk'||TIP[arac]&&TIP[arac].sek==='alan',b=yakala(p,alan?null:a,{eksen:arac!=='olcek'});Cz={g:arac==='olcek'?{tip:'kiris',a:bas.p,b:p,w:20/V.s/4}:alan?{tip:arac==='bosluk'?'doseme':arac,r:dik4(a,b),d:150,ust:0,alt:0,sev:0}:{tip:arac,...yer(arac),a,b},b}}
function cizBit(){const g=Cz&&Cz.g;Cz=null;if(!g)return ciz();if(arac==='olcek')return olcekVer(g.a,g.b);if(g.r){const k=kutuR(g.r);if(k[2]-k[0]<50||k[3]-k[1]<50)return ciz();if(arac==='bosluk')return boslukEkle(g.r);const t=arac;ekle(t,{r:g.r,...alanG(t)});return}
   if(uzk(g.a,g.b)<50)return ciz();const y=yer(arac);ekle(arac,{a:g.a,b:g.b,w:y.w,...(arac==='kiris'?{h:y.h}:arac==='merdiven'?{d:y.d,n:Math.round(y.n)}:{})});return}
const PT=new Map();let ikiP=null,bas=null;
function planOlay(){const c=cv(),yr=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 c.addEventListener('pointerdown',e=>{if(!A.kat)return;c.setPointerCapture(e.pointerId);const q=yr(e);PT.set(e.pointerId,q);if(PT.size===2){const[a,b]=[...PT.values()];ikiP={d:uzk(a,b),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:{...V}};bas=null;sur=null;if(Cz&&Cz.g)Cz=null;return ciz()}if(PT.size>2)return;
  const p=D2(...q);bas={q,p,v:{...V},t:'',dug:e.button};if(e.button===1||e.button===2){bas.t='kay';return}
  if(arac==='sec'&&sec.length===1&&duzen===sec[0]){const s=al(sec[0]);if(s){const u=ucL(s).find(u=>Math.hypot(X(u.p)-q[0],Y(u.p)-q[1])<18);if(u)bas.uc=u;else if(!s.wid&&s.tip!=='oda'&&bul(p)===s||s.wid&&bul(p)===s)bas.el=s}}});
 c.addEventListener('pointermove',e=>{const q=yr(e);if(!PT.has(e.pointerId)){if(Cz&&Cz.pts&&Cz.pts.length){Cz.im=yakala(D2(...q),Cz.pts[Cz.pts.length-1]);ciz()}return}PT.set(e.pointerId,q);
  if(ikiP&&PT.size>=2){const[a,b]=[...PT.values()],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=Math.max(.002,Math.min(2,ikiP.v.s*uzk(a,b)/(ikiP.d||1))),f=s/ikiP.v.s;V.s=s;V.x=m[0]-(ikiP.m[0]-ikiP.v.x)*f;V.y=m[1]-(ikiP.m[1]-ikiP.v.y)*f;return ciz()}
  if(!bas)return;if(!bas.t){if(uzk(q,bas.q)<7)return;const tt=TIP[arac];bas.t=bas.uc?'uc':bas.el?'el':tt&&(tt.sek==='cizgi'||tt.sek==='alan'&&!(Cz&&Cz.pts))||arac==='olcek'||arac==='bosluk'&&!(Cz&&Cz.pts)?'ciz':'kay'}
  const p=D2(...q);if(bas.t==='kay'){V.x=bas.v.x+q[0]-bas.q[0];V.y=bas.v.y+q[1]-bas.q[1]}
  else if(bas.t==='ciz')cizSur(bas,p)
  else if(bas.t==='uc'||bas.t==='el')surukle(p);
  ciz()});
 const bit=e=>{if(!PT.has(e.pointerId))return;PT.delete(e.pointerId);if(ikiP){if(PT.size<2)ikiP=null;bas=null;return}const b=bas;bas=null;yakN=null;if(!b)return;if(e.type==='pointercancel'){sur=null;if(Cz&&Cz.g)Cz=null;return ciz()}
  if(!b.t)return b.dug?null:dokun(b.p,...b.q);
  if(b.t==='ciz')return cizBit();
  if(sur&&sur.y){const L=[...sur.y.values()],m=A.mod==='proje';yaz(L.map(e=>m&&e.p||m&&e.id===sec[0]?{...e,p:geoA(e)}:e),elAd(L[0])+' yeri değişti');sur=null;secimUi()}ciz()};
 c.addEventListener('pointerup',bit);c.addEventListener('pointercancel',bit);c.addEventListener('contextmenu',e=>e.preventDefault());
 c.addEventListener('wheel',e=>{e.preventDefault();const q=yr(e),s=Math.max(.002,Math.min(2,V.s*Math.exp(-e.deltaY*.0015))),f=s/V.s;V.x=q[0]-(q[0]-V.x)*f;V.y=q[1]-(q[1]-V.y)*f;V.s=s;ciz()},{passive:false});
 new ResizeObserver(()=>ciz()).observe(c)}
/* uca bağlı duvarlar birlikte gelir */
function surukle(p){const e=al(sec[0]);if(!e)return;const Y0=new Map(),bagli=(q,n)=>{if(!['duvar','perde'].includes(e.tip))return;for(const t of['duvar','perde'])for(const o of kt(e.k,t))if(o.id!==e.id)for(const k of['a','b'])if(uzk(o[k],q)<5)Y0.set(o.id,{...(Y0.get(o.id)||o),[k]:n})};
 if(bas.uc){const u=bas.uc;if(u.k==='a'||u.k==='b'){const o=e[u.k==='a'?'b':'a'],n=yakala(p,o,{haric:[e.id]});bagli(e[u.k],n);Y0.set(e.id,{...e,[u.k]:n})}else{const L=e[u.k],n=yakala(p,L[(u.i+L.length-1)%L.length],{haric:[e.id]});Y0.set(e.id,{...e,[u.k]:L.map((q,i)=>i===u.i?[...n,...q.slice(2)]:q)})}}
 else if(e.wid){const f=acik(e);if(!f)return;const n=dogU(p,f.duvar.a,f.duvar.b),o=Math.max(e.w/2,Math.min(f.L-e.w/2,Math.round(n.u*f.L/10)*10));Y0.set(e.id,{...e,u:o/f.L})}
 else{const d=[p[0]-bas.p[0],p[1]-bas.p[1]];let D=d.map(v=>Math.round(v/10)*10);if(e.tip==='kolon'||e.tip==='nokta'){let q=[e.x+d[0],e.y+d[1]];q=e.tip==='nokta'&&!nokT(e)?yuzeOtur(q)||q:yakala(q,[e.x,e.y],{haric:[e.id],yuz:false});D=[q[0]-e.x,q[1]-e.y]}const y={...e,...otele(e,D)};if(e.a){bagli(e.a,y.a);bagli(e.b,y.b)}Y0.set(e.id,y)}
 sur={y:Y0}}
