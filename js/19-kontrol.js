'use strict';
/* Kontrolör tarafı. Şefin ekranlarına karışmaz: kontrol şantiyesinin kaydında kul:'k' yazar, şefinkinde bu alan yoktur.
   imk (imalat kaydı): {tarih, k?: kat, ks: imalat türü (KNT), as?: aşama, du:'t'|'b' (tamam, sürüyor), ad?, yer?, uy?:'u'|'n', ok?: düzeldiği tarih, not?}. Çizim istemez.
   Çizimde işlenenler imk'ye kopyalanmaz; aynı gün, kat, tür ve aşama ise ekranda tek satırda birleşir.
   Şantiye kaydında: kap:'d' yalnız bir daire; bas:{g, l:['tür|aşama']} göreve başlarken bitmiş işler. Bu işler elemana {t, dev:1} olarak yazılır, gezi sayılmaz.
   Elemanda yeni:1 görevden sonra yapıldığını, dyok geri çekilen devralınmış aşamaları gösterir.
   sart (ihalede istenen): {ks: tür veya '', ad, deg?, kay?, bak:{id:{t,d:'u'|'n',not}}}. Fotoğrafın imk alanı bağlı olduğu kaydı gösterir. */
let knGir = false, knNav = null, knCiz = null;
const kontM = () => ekran !== 'liste' && A.sid && K.get(A.sid) ? K.get(A.sid).kul === 'k' : A.rol === 'k';
/* n: alınan çizim sayısı; tek çizim tek daire sayılır */
const rolEk = n => A.rol === 'k' ? { kul: 'k', ...(n === 1 ? { kap: 'd' } : {}) } : {};
const EKK = [['zyr', 'Geziler', 'bugun'], ['plan', 'Plan', 'plan'], ['uc', '3B', 'uc'], ['uyg', 'Uygunluk', 'isle'], ['metraj', 'Metraj', 'metraj'], ['krapor', 'Rapor', 'rapor'], ['santiye', 'Şantiye', 'ayar']];
const ekL = () => kontM() ? EKK : EK;
/* şefin ekranı istenirse kontrolördeki karşılığı açılır, tersi de */
const ekYon = e => kontM() ? { bugun: 'zyr', rapor: 'krapor', program: 'zyr', depo: 'zyr', ekip: 'zyr', para: 'zyr' }[e] || e : { zyr: 'bugun', uyg: 'bugun', krapor: 'rapor' }[e] || e;

/* ---------- giriş: şef mi, kontrolör mü? ---------- */
function knGirCiz(b) {
  const s = (r, ad, ac, i) => E('button.girD', { type: 'button', onclick: () => knSec(r) }, ik(i, 44), E('span', E('b', ad), E('span', ac)));
  b.replaceChildren(E('div.giris', E('h2', 'Ne olarak gireceksin?'),
    s('s', 'Şantiye şefi', 'Günlük kayıt, ekip, malzeme, para ve iş programı', 'ekip'),
    s('k', 'Kontrolör', 'Gezi gezi imalat kaydı, ihaleye uygunluk, fotoğraf ve rapor', 'ne'),
    E('p.kucuk', 'İkisinin şantiyeleri ayrı durur. Sonradan Şantiyeler ekranından değiştirebilirsin.')));
}
async function knSec(r) {
  knGir = false; A.rol = r; ayarYaz(); try { sessionStorage.setItem('santiye-rol', r); } catch (e) { }
  const id = (A.son || {})[r], kat = A.kat, s = id && (await santiyeler()).find(q => q.id === id && (q.kul === 'k') === (r === 'k'));
  if (!s) return ekranAc('liste');
  await santiyeAc(id); if (al(kat)) A.kat = kat; ekranAc('bugun');
}
const knDegis = () => E('div.sira.alt', E('span.kucuk', A.rol === 'k' ? 'Kontrolör olarak girdin.' : 'Şantiye şefi olarak girdin.'), dug(A.rol === 'k' ? 'Şantiye şefi tarafına geç' : 'Kontrolör tarafına geç', () => { A.rol = A.rol === 'k' ? 's' : 'k'; ayarYaz(); try { sessionStorage.setItem('santiye-rol', A.rol); } catch (e) { } tazele(); }));
function knBil(s) {
  const yeni = !s;
  const daire = s && s.kap === 'd', gst = v => { for (const k of ['dno', 'dkat', 'dks']) f1.form.G[k].closest('.alan').hidden = v !== 'd'; for (const k of ['bod', 'kat']) f1.form.G[k].closest('.alan').hidden = v === 'd'; };
  const f1 = formP(yeni ? 'Yeni kontrol şantiyesi' : 'Şantiye bilgileri', [{ k: 'ad', ad: 'İşin adı', zor: true, tam: true }, yeni && { k: 'kap', ad: 'Neyi kontrol edeceksin?', tip: 'cip', zor: true, v: 'b', sec: [['b', 'Bütün binayı'], ['d', 'Yalnız bir daireyi']], degis: v => gst(v) }, yeni && { k: 'hal', ad: 'Göreve başladığında iş ne durumda?', tip: 'sec', sec: KNP.map(([k, ad]) => [k, ad]), tam: true }, (yeni || daire) && { k: 'dno', ad: 'Daire no' }, yeni && { k: 'dkat', ad: 'Daire kaçıncı katta?', tip: 'sayi', en: -10, cok: 80 }, yeni && { k: 'dks', ad: 'Dairenin kendi kat sayısı (dubleks 2)', tip: 'sayi', v: 1, en: 1, cok: 4 }, { k: 'adres', ad: 'Adres', tam: true }, { k: 'ada', ad: 'Ada' }, { k: 'parsel', ad: 'Parsel' }, { k: 'yuk', ad: 'Yüklenici (müteahhit)' }, { k: 'ida', ad: 'İşveren, idare' }, { k: 'ihno', ad: 'İhale veya sözleşme no' }, { k: 'szb', ad: 'Sözleşmeye göre bitiş', tip: 'tarih' },
  yeni && { k: 'bod', ad: 'Bodrum kat sayısı', tip: 'sayi', v: 0, en: 0, cok: 10 }, yeni && { k: 'kat', ad: 'Zemin üstü normal kat sayısı', tip: 'sayi', v: 3, en: 0, cok: 80 }], s || {}, async o => {
    const g = { ad: o.ad, adres: o.adres, ada: o.ada, parsel: o.parsel, yuk: o.yuk, ida: o.ida, ihno: o.ihno, szb: o.szb, ...(daire || o.kap === 'd' ? { dno: o.dno } : {}) };
    if (!yeni) { yaz({ ...al(s.id), ...g }, 'Şantiye bilgileri'); return tazele(); }
    const id = uid(), L = [{ id, sid: '*', t: 'santiye', kul: 'k', ...g, ...(o.kap === 'd' ? { kap: 'd' } : {}), ...(o.hal ? { bas: { g: bugun(), l: knHal(o.hal) } } : {}) }], n0 = Math.round(o.dkat || 0), kn1 = Math.round(o.dks || 1);
    if (o.kap === 'd') { for (let i = 0; i < kn1; i++) L.push({ id: uid() + i, sid: id, t: 'kat', no: n0 + i, ad: 'Daire' + (o.dno ? ' ' + o.dno : '') + (kn1 > 1 ? ', ' + (kn1 === 2 ? ['alt kat', 'üst kat'][i] : i + 1 + '. kat') : ''), h: 3000, dk: 150 }); } else {
    for (let i = -Math.round(o.bod || 0); i <= Math.round(o.kat || 0); i++) L.push({ id: uid() + (i + 20), sid: id, t: 'kat', no: i, ad: i < 0 ? -i + '. Bodrum' : i === 0 ? 'Zemin Kat' : i + '. Kat', h: 3000, dk: 150 });
    L.push({ id: uid() + 'c', sid: id, t: 'kat', no: 99, ad: 'Çatı', h: 3000, dk: 150 }); }
    await yaz(L, 'Şantiye kuruldu', { geri: false }); await santiyeAc(id); ekranAc('zyr'); bildir(o.kap === 'd' ? 'Hazır. İstersen önce Plan’da dairenin duvarlarını çiz, istersen doğrudan “İmalat ekle”.' : 'Hazır. “İmalat ekle” ile ilk kaydını yaz.', 6000);
  }, { evet: yeni ? 'Kur' : 'Kaydet', on: yeni ? E('p.kucuk', 'Yalnız adı yeter. Tavan yüksekliği 3 metre gelir, Şantiye ekranından değişir.') : null });
  if (yeni) gst('b');
}

/* ---------- imalat türleri ---------- */
const KNT = { ...Object.fromEntries(['kazi', 'temel', 'kolon', 'perde', 'kiris', 'doseme', 'merdiven', 'cati', 'duvar', 'kapi', 'pencere', 'oda', 'cephe'].map(t => [t, { ad: { doseme: 'Tabliye (döşeme)', oda: 'Oda içi işler', cephe: 'Dış cephe' }[t] || TIP[t].ad, tip: t }])), ...Object.fromEntries(Object.entries(HAT).map(([c, h]) => ['h_' + c, { ad: h[0], tip: 'boru', c }])), diger: { ad: 'Diğer' } };
const KNG = [['Kaba yapı', ['kazi', 'temel', 'kolon', 'perde', 'kiris', 'doseme', 'merdiven', 'cati']], ['Mimari', ['duvar', 'kapi', 'pencere', 'oda', 'cephe']], ['Tesisat', Object.keys(HAT).map(c => 'h_' + c)], ['', ['diger']]];
const ksE = e => e.tip === 'boru' ? 'h_' + e.c : e.tip === 'nokta' ? 'h_' + NOK[e.c][1] : e.tip;
const ksAs = ks => { const q = KNT[ks]; return !q || !q.tip ? [] : q.tip === 'oda' ? ODA : q.c ? [...asL({ tip: 'boru', c: q.c }), 'altyapi', 'montaj'] : TA[q.tip]; };
/* aşamanın kontrolördeki adı; şefte her zaman tablodaki ad */
const KNA = { kanal: 'Kanal açma', doseme: 'Boru, kablo kanalı döşeme', kapama: 'Kanalı kapatma' };
const asK = (ks, a, dv) => ks && ks.startsWith('h_') && (dv || ELEK(ks.slice(2))) ? KNA[a] || (a === 'altyapi' ? 'Kasa, buat' : AS[a][0]) : AS[a][0];
const asN = (a, e) => kontM() ? e.bt && a === 'doseme' ? 'Boruyu betona döşeme' : asK(ksE(e), a, e.dv) : AS[a][0];
const asT = v => v.dev ? '(görevden önce)' : gunK(v.t);

/* ---------- göreve başlarken iş ne durumdaydı? ---------- */
const KNP = [['', 'Baştan başlıyor, yapılmış iş yok'], ['beton', 'Yalnız betonarme bitmiş, duvar yok'], ['kaba', 'Kaba inşaat bitmiş, duvarlar örülmüş'], ['tes', 'Tesisat da döşenmiş, kanallar kapatılmış'], ['siva', 'Sıva ve şap da bitmiş'], ['ince', 'Seramik, alçı ve doğrama da bitmiş']];
const KNPE = [['beton', ['kazi', 'temel', 'kolon', 'perde', 'kiris', 'doseme', 'merdiven'].flatMap(t => TA[t].map(a => t + '|' + a))], ['kaba', ['duvar|orgu', ...TA.cati.map(a => 'cati|' + a)]], ['tes', Object.keys(HAT).flatMap(c => [...asL({ tip: 'boru', c }), 'altyapi'].map(a => 'h_' + c + '|' + a))], ['siva', ['oda|siva', 'oda|suyal', 'oda|sap', 'cephe|dsiva']], ['ince', ['oda|alci', 'oda|serz', 'oda|serd', 'oda|asma', 'oda|boya1', 'kapi|kasa', 'pencere|dograma', 'pencere|cam', 'cephe|manto', 'cephe|dboya']]];
const knHal = p => { const i = KNPE.findIndex(q => q[0] === p); return i < 0 ? [] : KNPE.slice(0, i + 1).flatMap(q => q[1]); };
const knBasL = () => { const s = al(A.sid); return s && s.kul === 'k' && s.bas ? s.bas : null; };
/* elemanın görevden önce bitmiş işleri; şefte her zaman boş */
function devL(e) { const b = kontM() && knBasL(), o = {}; if (!b || e.yeni) return o; const k = ksE(e); for (const a of e.tip === 'oda' ? ODA : asL(e)) if ((b.l.includes(k + '|' + a) || e.bt && a === 'doseme' && b.l.includes('doseme|beton')) && !(e.dyok || []).includes(a)) o[a] = { t: b.g, dev: 1 }; return o; }
let knYeni = false;
const knEk = tip => knYeni && !knCiz && kontM() && tip !== 'cephe' && Object.keys(devL({ tip, c: yer(tip).c })).length ? { yeni: 1 } : {};
/* çizerken: eleman görevden önce mi vardı? */
const knYeniD = () => kontM() && !knCiz && Object.keys(devL({ tip: arac, c: yer(arac).c })).length ? E('div.cipler', [[false, 'Görevden önce vardı'], [true, 'Yeni yapılıyor']].map(([v, ad]) => E('button.cip', { type: 'button', 'aria-pressed': String(knYeni === v), onclick: () => { knYeni = v; secimUi(); } }, ad))) : null;
/* çizerken: eleman bugün hangi halde? seçilen işe kadar olanlar seçili güne işlenir */
const knHalC = {}, knKalan = tip => { const e = { tip, c: yer(tip).c }, d = knYeni ? {} : devL(e); return asL(e).filter(a => !d[a]); };
function knHalD() {
  if (!kontM() || knCiz || arac === 'oda' || arac === 'cephe') return null; const L = knKalan(arac), k = ksE({ tip: arac, c: yer(arac).c }); if (!L.length) return null; if (!L.includes(knHalC[k])) knHalC[k] = null;
  return E('div.cipler.bura', E('span', gunK(A.gun) + ' günü hali:'), [null, ...L].map(a => E('button.cip', { type: 'button', 'aria-pressed': String((knHalC[k] || null) === a), onclick: () => { knHalC[k] = a; secimUi(); } }, a ? asN(a, { tip: arac, c: yer(arac).c }) : 'Yazma, yalnız çiz')));
}
const knHalAd = l => { const p = KNP.find(([k]) => { const h = knHal(k); return h.length === l.length && h.every(x => l.includes(x)); }); return p ? p[1] : 'Kendi seçtiğin işler bitmiş'; };
/* hepsi bitmiş türler tek adla, yarım olanlar aşamalarıyla */
const knKs = (k, daire) => !(daire && ['kazi', 'temel', 'cati', 'cephe'].includes(k));
const knBasY = l => { const d = (al(A.sid) || {}).kap === 'd', o = []; for (const k of Object.keys(KNT)) { if (!knKs(k, d)) continue; const H = ksAs(k), v = H.filter(a => l.includes(k + '|' + a)); if (v.length) o.push(v.length === H.length ? KNT[k].ad : KNT[k].ad + ' (' + v.map(a => kucuk(asK(k, a))).join(', ') + ')'); } return o.join(', '); };
function knBasAc() {
  const s = al(A.sid), b = s.bas || { g: bugun(), l: [] }, S = new Set(b.l), d = s.kap === 'd', kP = E('div.cipler'), kA = E('div.knA'), kac = tur('el').length;
  const cip = (ad, v, f) => E('button.cip', { type: 'button', 'aria-pressed': String(v), onclick: f }, ad);
  const doldur = () => { const ad = knHalAd([...S]); kP.replaceChildren(...KNP.map(([k, a]) => cip(a, a === ad, () => { S.clear(); knHal(k).forEach(x => S.add(x)); doldur(); }))); kA.replaceChildren(...Object.keys(KNT).filter(k => k !== 'diger' && knKs(k, d)).map(k => E('div.alan', E('span', KNT[k].ad), E('div.cipler', ksAs(k).map(a => { const x = k + '|' + a; return cip(asK(k, a), S.has(x), () => { S.has(x) ? S.delete(x) : S.add(x); doldur(); }); }))))); };
  doldur(); const f = form([{ k: 'g', ad: 'Göreve başladığın gün', tip: 'tarih', zor: true }], b);
  pencere({ ad: 'Göreve başlarken', sinif: 'genis', ic: [E('p', 'İş sana geldiğinde ne durumdaydı? Seçtiklerin bitmiş sayılır, öncesini tek tek kaydetmen gerekmez.'), kP, f.el, E('details', E('summary', 'Tek tek seç'), kA), kac > 0 && E('p.kucuk', 'Çizili ' + kac + ' elemana da uygulanır. Senin işlediğin tarihler değişmez.')], dugme: [['Vazgeç'], ['Kaydet', () => {
    let o; try { o = f.oku(); } catch (e) { return e.message; } if (o.g > bugun()) return 'Gelecek bir tarih olamaz.';
    const y = { ...s, bas: S.size ? { g: o.g, l: [...S] } : null }; K.set(s.id, y); const L = [];
    try { for (const e of tur('el')) { const a = {}; for (const k in e.as || {}) if (!e.as[k].dev) a[k] = e.as[k]; const n = { ...devL(e), ...a }; if (JSON.stringify(Object.entries(n).sort()) !== JSON.stringify(Object.entries(e.as || {}).sort())) L.push({ ...e, as: n }); } } finally { K.set(s.id, s); }
    b3.evre = null; yaz([y, ...L], 'Göreve başlarken: ' + kucuk(knHalAd([...S]))); tazele(); bildir('Kaydedildi.');
  }, 'ana']] });
}
const knBasKart = () => { const b = knBasL(); return kart('Göreve başlarken', b ? [E('p', E('b', knHalAd(b.l))), E('p.kucuk', gunK(b.g) + ' günü bitmiş olanlar: ' + knBasY(b.l) + '.')] : E('p', 'İş ortasından mı başladın? O gün bitmiş olanları bir kez seç, öncesini kaydetmen gerekmez.'), dug(b ? 'Değiştir' : 'Durumu seç', knBasAc)); };
/* 3B çizim araçları: kontrolörde duvardaki kanal öne gelir */
const ucaL = () => { if (!kontM()) return UCA; const d = (al(A.sid) || {}).kap === 'd', L = UCA.filter(t => knKs(t, d)), i = ['kanal', 'tavan', 'nokta', 'boru']; return knBasL() && knBasL().l.includes('duvar|orgu') || d ? [...i, 'duvar', 'kapi', 'pencere', 'oda', ...L.filter(t => ![...i, 'duvar', 'kapi', 'pencere', 'oda'].includes(t))] : [...L, 'kanal', 'tavan']; };
/* aynı işi bekleyen öbür kanallar */
const dkAyni = (e, n) => { if (!e.dv || !n) return null; const L = tur('el').filter(q => q.dv && q.k === e.k && q.c === e.c && siradaki(q) === n); return L.length > 1 ? dug('Aynı durumdaki ' + L.length + ' kanal', () => isle(L, n)) : null; };
/* bu türe ve aşamaya uyan çizim elemanları */
const ksEl = (k, ks, as) => k ? (kg(k).L || []).filter(e => ksE(e) === ks && (!as || asL(e).includes(as))) : [];
const knKat = k => k && al(k) ? katE(k).ad : 'Genel';
const knIs = i => (i.ks === 'diger' ? i.ad : KNT[i.ks].ad) + (i.yer ? ', ' + i.yer : ''), knDu = i => i.as ? asK(i.ks, i.as) + (i.du === 'b' ? ' sürüyor' : ' tamam') : i.du === 'b' ? 'Sürüyor' : 'Tamam';
/* “duvar: duvar örme” yerine yalnız “duvar örme” */
const knTam = i => { const a = kucuk(knIs(i)), d = kucuk(knDu(i)); return d.startsWith(a) ? d : a + ': ' + d; };
const knUy = i => i.uy === 'u' ? 'Uygun' : i.uy === 'n' ? (i.ok ? 'Uygun değildi, ' + gunK(i.ok) + ' düzeldi' : 'Uygun değil') : 'Uygunluğuna bakılmadı';
/* bir günün satırları: yazılanlar ile çizimde işlenenler birleşik */
function knSat(g1, g2 = g1) {
  const G = gunIs(g1, g2).map(q => ({ ks: q.tip === 'boru' ? 'h_' + q.c : q.tip === 'nokta' ? 'h_' + NOK[q.c][1] : q.tip, ...q })), o = [];
  for (const i of tur('imk').filter(i => i.tarih >= g1 && i.tarih <= g2).sort((a, b) => trS(a.tarih, b.tarih) || trS(a.id, b.id))) {
    const c = i.as ? G.filter(q => q.k === i.k && q.ks === i.ks && q.a === i.as && (g1 === g2 || q.L.some(e => [e.as[q.a].t, e.as[q.a].b].includes(i.tarih)))) : [];
    c.forEach(q => q.var = 1); o.push({ i, c });
  }
  for (const q of G) if (!q.var) o.push({ i: { tarih: g1 === g2 ? g1 : null, k: q.k, ks: q.ks, as: q.a, du: q.s === 'b' ? 'b' : 't' }, c: [q], yok: 1 });
  return o;
}
const knCizY = c => { const n = c.reduce((t, q) => t + q.L.length, 0); return n ? 'Çizimde ' + n + ' eleman, ' + isMik(c[0]) : ''; };
/* tarih tarih ne var? */
function knGun() {
  const M = new Map(), ek = (g, s) => { if (!g) return; const q = M.get(g) || {}; q[s] = (q[s] || 0) + 1; M.set(g, q); };
  for (const i of tur('imk')) { ek(i.tarih, 'is'); if (i.uy === 'n' && !i.ok) ek(i.tarih, 'n'); }
  for (const e of tur('el')) for (const a in e.as || {}) if (!e.as[a].dev) { ek(e.as[a].t, 'ciz'); ek(e.as[a].b, 'ciz'); }
  for (const f of tur('foto')) ek(f.tarih, 'foto'); for (const n of tur('not')) ek(n.tarih, 'not');
  for (const s of tur('sart')) for (const b of Object.values(s.bak || {})) ek(b.t, 'sart');
  for (const d of tur('gun')) if (d.not || d.hava) ek(d.tarih, 'gun');
  return [...M].sort((a, b) => trS(b[0], a[0]));
}
const knOz = g => { const L = knSat(g), m = [...new Set(L.map(q => (q.i.k ? knKat(q.i.k) + ' ' : '') + knTam(q.i)))]; return m.slice(0, 3).join('; ') + (m.length > 3 ? ' ve ' + (m.length - 3) + ' iş daha' : ''); };
function knGunler() {
  const L = knGun(), d = pencere({ ad: 'Bütün geziler', sinif: 'genis', ic: L.length ? knListe(L, () => d.close()) : bos('Henüz kayıt yok.') });
}
const knListe = (L, kap) => E('div.liste', L.map(([g, q]) => E('button.satir' + (q.n ? '.onem' : ''), { type: 'button', onclick: () => { kap && kap(); A.gun = g; ekranAc('zyr'); $('s-zyr').scrollTop = 0; } }, E('b', gunU(g)), E('span', knOz(g) || (q.sart ? 'İhale şartlarına bakıldı' : 'Not veya fotoğraf')), E('small', [q.foto && q.foto + ' fotoğraf', q.not && q.not + ' not', q.n && q.n + ' uygun olmayan'].filter(Boolean).join(', ')))));

/* ---------- Geziler ekranı ---------- */
const knSatir = q => E('button.satir' + (q.i.uy === 'n' && !q.i.ok ? '.onem' : ''), { type: 'button', onclick: () => q.yok ? knCizAc(q) : knAc(q.i) }, E('b', knKat(q.i.k) + ', ' + knTam(q.i)), E('span', [!q.yok && knUy(q.i), q.i.not].filter(Boolean).join('. ')), (() => { const f = q.i.id ? tur('foto').filter(x => x.imk === q.i.id).length : 0, y = [knCizY(q.c), f && f + ' fotoğraf'].filter(Boolean).join(', '); return y ? E('small', y) : null; })());
/* yalnız çizimde işlenmiş iş */
const knCizAc = q => menu(knKat(q.i.k) + ', ' + kucuk(knIs(q.i)), [['Uygunluğunu ve notunu yaz', () => knAc({ ...q.i, tarih: q.i.tarih || A.gun })], ['Planda göster', () => { A.kat = q.i.k; ekranAc('plan'); sigdir(); gor = 'hepsi'; aracSec('isle', true); sec = q.c[0].L.map(e => e.id); secimUi(); ciz(); }]]);
function knCiz1() {
  const g = A.gun, b = $('s-zyr'), son = g === bugun(), G = gunKay(g), L = knSat(g), N = tur('not').filter(n => n.tarih === g || n.ok === g), F = tur('foto').filter(f => f.tarih === g), D = knGun(), S = tur('sart').filter(s => Object.values(s.bak || {}).some(x => x.t === g)), s = al(A.sid), y = yDurum();
  const kal = s.szb ? gunF(bugun(), s.szb) : null;
  const basla = s.bas === undefined && D.length < 3;
  b.replaceChildren(E('div.gunbas', E('button.yuv', { type: 'button', 'aria-label': 'Önceki gün', onclick: () => gunSec(gunEk(g, -1)) }, ik('sol')), E('label.gunad', E('strong', gunU(g)), E('span', son ? 'Bugünkü gezi' : gunF(g, bugun()) + ' gün önce'), E('input', { type: 'date', value: g, max: bugun(), onchange: e => e.target.value && gunSec(e.target.value > bugun() ? bugun() : e.target.value) })), E('button.yuv', { type: 'button', 'aria-label': 'Sonraki gün', disabled: son, onclick: () => gunSec(gunEk(g, 1)) }, ik('sag')), !son && dug('Bugüne dön', () => gunSec(bugun())), dug('İmalat ekle', () => knAc(null), 'ana', 'arti'), dug('Gezi raporu', () => knRapor(g), '', 'rapor'), dug('Son durum', knDurAc)),
    E('div.kartlar', basla && knBasKart(),
      kart('Yapılan imalatlar', L.length ? E('div.liste', L.map(knSatir)) : bos('Bu güne yazılmış imalat yok. Ne gördüysen “İmalat ekle” ile yaz; çizmek sana kalmış.'), E('div.sira', dug('İmalat ekle', () => knAc(null), '', 'arti'), dug('Çizimde işaretle', () => { ekranAc('plan'); aracSec('isle'); }, '', 'isle'), L.some(q => q.c.length) && dug('3B’de gör', () => { ekranAc('uc'); }, '', 'uc'), dug('Duvarda kanal çiz', () => { ekranAc('uc'); if (S3) { ucMod('ciz'); aracSec('kanal'); } }, '', 'kanal'))),
      kart('Fotoğraflar', fotoIz(F), E('div.sira', dug('Kamera', async () => fotoEkle(await dosyaSec('image/*', false, true), { k: null }), '', 'foto'), dug('Dosyadan', async () => fotoEkle(await dosyaSec('image/*', true), { k: null })))),
      kart('Notlar ve kusurlar', N.length ? E('div.liste', N.map(notSat)) : bos('Bu güne yazılmış not yok.'), dug('Not ekle', () => notAc({ id: uid(), t: 'not', tarih: g, k: null, cins: 'not', yeni: 1 }), '', 'arti')),
      S.length > 0 && kart('Bakılan ihale şartları', E('div.liste', S.map(knSartSat))),
      kart('Gezi hakkında', E('div.cipler', HAVA.map(h => E('button.cip', { type: 'button', 'aria-pressed': String(G.hava === h), onclick: () => { gunYaz(g, { hava: gunKay(g).hava === h ? null : h }, 'hava'); tazele(); } }, h))), E('label.alan', E('span', 'Gezinin notu'), E('textarea', { rows: 2, value: G.not || '', placeholder: 'Kimlerle gezildi, ne konuşuldu', onchange: e => gunYaz(g, { not: e.target.value.trim() || null }, 'gezinin notu') })), kal != null && E('p.kucuk', kal >= 0 ? 'Sözleşmeye göre bitişe ' + kal + ' gün var.' : 'Sözleşmedeki bitiş ' + -kal + ' gün geçti.')),
      kart('Geziler', D.length ? knListe(D.slice(0, 12)) : bos('Kaydettiğin her gün burada sıralanır.'), D.length > 12 && dug('Hepsi (' + D.length + ')', knGunler)),
      yDur !== 'acik' && K.size > 20 && (y.gun == null || y.gun >= 7) && kart('Yedek', E('p', y.gun == null ? 'Hiç yedek alınmadı.' : y.gun + ' gündür yedek alınmadı.'), dug('Yedek al', yedekAl))));
}

/* ---------- imalat kaydı penceresi ---------- */
function knAc(i0) {
  const yeni = !i0 || !i0.id, id = yeni ? uid() : i0.id, o = { k: A.kat, du: 't', ...(i0 || {}) }; let cz = '';
  const kT = E('div.knA'), kA = E('div.knA'), kK = E('div.knA'), kS = E('div.knA'), kC = E('div.knA'), kF = E('div.knA');
  const cip = (L, v, f) => E('div.cipler', { role: 'group' }, L.map(([x, ad]) => E('button.cip', { type: 'button', 'aria-pressed': String((v ?? '') === x), onclick: () => f(x) }, ad))), al1 = (ad, ...c) => E('div.alan.tam', E('span', ad), c);
  const f = form([{ k: 'ad', ad: 'Ne yapılmış?', tam: true }, { k: 'yer', ad: 'Neresi? (istersen)', yer: 'B aksı, 3 numaralı daire' }, { k: 'tarih', ad: 'Tarih', tip: 'tarih', zor: true }, { k: 'not', ad: 'Not', tip: 'uzun', yer: '' }, { k: 'ok', ad: 'Düzeldiği tarih', tip: 'tarih' }], { tarih: A.gun, ...o });
  const daire = al(A.sid).kap === 'd', bl = (knBasL() || { l: [] }).l, bit1 = k => ksAs(k).length > 0 && ksAs(k).every(a => bl.includes(k + '|' + a)), hep = KNG.flatMap(g => g[1]).filter(k => knKs(k, daire)), KN1 = [...KNG.map(([ad, l]) => [ad, l.filter(k => hep.includes(k) && !bit1(k))]), ['Göreve başlamadan bitenler', hep.filter(bit1)]].filter(g => g[1].length);
  const kut = k => f.G[k].closest('.alan');
  const duv = () => o.as && o.k && (KNT[o.ks] || {}).tip === 'boru' && asL({ tip: 'boru', c: KNT[o.ks].c }).includes(o.as) && kt(o.k, 'duvar').length > 0;
  const ciz1 = () => {
    kT.replaceChildren(...(o.ks && !kT.acik ? [al1('İmalat', E('div.cipler', E('button.cip', { type: 'button', 'aria-pressed': 'true' }, KNT[o.ks].ad), dug('Değiştir', () => { kT.acik = 1; ciz1(); }, 'yazi')))] : KN1.map(([ad, l]) => al1(ad || 'Bunların dışında', cip(l.map(k => [k, KNT[k].ad]), o.ks, k => { o.ks = k; kT.acik = 0; if (!ksAs(k).includes(o.as)) o.as = null; cz = ''; ciz1(); })))));
    const A1 = ksAs(o.ks); kut('ad').hidden = o.ks !== 'diger';
    kA.replaceChildren(...[A1.length ? al1('Hangi aşaması?', cip(A1.map(a => [a, asK(o.ks, a)]), o.as, a => { o.as = o.as === a ? null : a; cz = ''; ciz1(); })) : null, o.ks ? al1('Durumu', cip([['t', 'Tamam'], ['b', 'Sürüyor']], o.du, v => { o.du = v; ciz1(); })) : null].filter(Boolean));
    kK.replaceChildren(al1('Hangi kat?', cip([['', 'Genel'], ...katlar().map(k => [k.id, k.ad])], o.k, v => { o.k = v || null; cz = ''; ciz1(); })), ...(o.ks && o.ks !== 'diger' ? [E('p.kucuk', knOnce(o, id))] : []));
    const S = o.ks ? tur('sart').filter(s => s.ks === o.ks) : [];
    kS.replaceChildren(...(o.ks ? [S.length ? E('div.uyar', E('b', 'İhalede istenen'), S.map(s => E('div', s.ad + (s.deg ? ': ' + s.deg : '')))) : null, al1('İhaleye uygun mu?', cip([['u', 'Uygun'], ['n', 'Uygun değil'], ['', 'Bakmadım']], o.uy, v => { o.uy = v || null; ciz1(); }))].filter(Boolean) : []));
    kut('ok').hidden = o.uy !== 'n' || yeni;
    const T = KNT[o.ks] || {}, V1 = o.as && o.k ? ksEl(o.k, o.ks, o.as) : [], kalan = V1.filter(e => o.du === 'b' ? !basladi(e, o.as) : !bitti(e, o.as)), cizO = o.as && o.k && T.tip && T.tip !== 'cephe';
    if (cz === 'duv' && !duv() || cz === 'hepsi' && !kalan.length || cz === 'sec' && !V1.length) cz = '';
    kC.replaceChildren(...(cizO || V1.length ? [al1('Çizimde de görünsün mü?', cip([['', 'Çizme, yalnız yaz'], ...(kalan.length ? [['hepsi', 'Çizili ' + kalan.length + ' elemanı işaretle']] : []), ...(V1.length ? [['sec', 'Planda kendim seçeyim']] : []), ...(cizO ? [['ciz', 'Planda çizeyim']] : []), ...(duv() ? [['duv', '3B’de duvara çizeyim']] : [])], cz, v => { cz = v; ciz1(); }))] : []));
  };
  const foto = () => { const y = { imk: id, k: o.k || null, tarih: f.G.tarih.value || A.gun }; kF.replaceChildren(E('div.alan', E('span', 'Fotoğraflar'), fotoIz(tur('foto').filter(x => x.imk === id)), E('div.sira', dug('Kamera', async () => { await fotoEkle(await dosyaSec('image/*', false, true), y); foto(); }, '', 'foto'), dug('Dosyadan', async () => { await fotoEkle(await dosyaSec('image/*', true), y); foto(); })))); };
  ciz1(); foto();
  pencere({ ad: yeni ? 'İmalat ekle' : 'İmalat kaydı', sinif: 'genis', ic: [kT, kA, kK, kS, kC, f.el, kF], dugme: [!yeni && ['Sil', () => { sil(al(id), 'İmalat kaydı silindi'); bildir('Silindi. Geri al düğmesiyle dönebilirsin.'); tazele(); }, 'tehlike'], ['Vazgeç'], ['Kaydet', () => {
    let q; try { q = f.oku(); } catch (e) { return e.message; }
    if (!o.ks) return 'Ne yapıldığını seç.'; if (o.ks === 'diger' && !q.ad) return 'Ne yapıldığını yaz.'; if (q.tarih > bugun()) return 'Gelecek bir tarih olamaz.'; if (o.uy === 'n' && q.ok && q.ok < q.tarih) return 'Düzeldiği tarih, kayıttan önce olamaz.';
    const r = { ...(al(id) || {}), id, t: 'imk', tarih: q.tarih, k: o.k || null, ks: o.ks, as: o.as || null, du: o.du, ad: o.ks === 'diger' ? q.ad : null, yer: q.yer, uy: o.uy || null, ok: o.uy === 'n' ? q.ok : null, not: q.not }, L = [r];
    if (cz === 'hepsi') for (const e of ksEl(o.k, o.ks, o.as)) if (o.du === 'b' ? !basladi(e, o.as) : !bitti(e, o.as)) L.push({ ...e, as: { ...e.as, [o.as]: { ...(e.as && e.as[o.as] || {}), ...(o.du === 'b' ? { b: q.tarih } : { t: q.tarih }) } } });
    for (const x of tur('foto')) if (x.imk === id && (x.tarih !== q.tarih || x.k !== r.k)) L.push({ ...x, tarih: q.tarih, k: r.k });
    yaz(L, 'İmalat: ' + knKat(r.k) + ', ' + kucuk(knIs(r)) + ' ' + kucuk(knDu(r))); A.gun = q.tarih; if (o.k) A.kat = o.k; ayarYaz();
    if (cz === 'sec' || cz === 'ciz' || cz === 'duv') knPlan(r, cz); else { tazele(); bildir('Kaydedildi.'); }
  }, 'ana']].filter(Boolean) });
}
/* aynı yerin önceki kayıtları */
function knOnce(o, id) {
  const M = new Map(), ek = (t, a, du) => { if (!a || !t) return; const q = M.get(a); if (!q || t >= q.t) M.set(a, { t, du }); };
  for (const i of tur('imk')) if (i.id !== id && i.k === (o.k || null) && i.ks === o.ks) ek(i.tarih, i.as, i.du);
  for (const e of ksEl(o.k, o.ks)) for (const a in e.as || {}) if (!e.as[a].dev) ek(e.as[a].t || e.as[a].b, a, e.as[a].t ? 't' : 'b');
  const sr = ksAs(o.ks), L = [...M].sort((a, b) => trS(a[1].t, b[1].t) || sr.indexOf(a[0]) - sr.indexOf(b[0])); const bl = (knBasL() || { l: [] }).l, D = sr.filter(a => bl.includes(o.ks + '|' + a)), on = D.length ? 'Göreve başlarken bitmişti: ' + D.map(a => kucuk(asK(o.ks, a))).join(', ') + '. ' : ''; return on + (L.length ? 'Önceki kayıtların: ' + L.map(([a, q]) => asK(o.ks, a) + (q.du === 'b' ? ' sürüyordu ' : ' ') + gunK(q.t)).join(', ') + '.' : on ? '' : 'Burada daha önce kayıt yok.');
}
/* kayıttan plana geçiş: çizilen eleman o günün işini almış olarak doğar */
function knPlan(r, ne) {
  const T = KNT[r.ks], nok = ['altyapi', 'montaj'].includes(r.as), t = nok ? 'nokta' : T.tip; A.kat = r.k; gor = 'hepsi';
  if (ne === 'duv') { const y = dkYer(); A.yer.kanal = { ...y, c: T.c, as: r.as, ...(y.c === T.c ? {} : { cap: Math.min(HAT[T.c][2], 110) }) }; ayarYaz(); b3.kat = r.k; ekranAc('uc'); if (!S3) return; ucMod('ciz'); aracSec('kanal'); return; }
  ekranAc('plan');
  if (ne === 'sec') { aracSec('isle', true); sec = []; secimUi(); ciz(); return bildir('Yapılanlara dokun, sonra aşağıdan “' + AS[r.as][0] + '” işini seç.', 6000); }
  if (t === 'boru') { A.yer.boru = { ...(A.yer.boru || {}), c: T.c, cap: HAT[T.c][2], z: hatZ(T.c) }; ayarYaz(); }
  aracSec(t, true); knCiz = { tip: t, as: r.as, v: r.du === 'b' ? { b: r.tarih } : { t: r.tarih } }; if (t === 'nokta') cinsSec('nokta');
  bildir('Çizdiklerin ' + gunK(r.tarih) + ' günü “' + knDu(r) + '” olarak işlenir. Bitince Çizimi bitir.', 7000);
}
/* yeni elemanın ilk işleri: görevden önce bitenler ve kayıttan gelinmişse o günün işi; şef tarafında her zaman boştur */
function knAs(tip, g = {}) {
  if (!kontM()) return {}; const e = { tip, ...g }, d = devL(e); if (!(knCiz && knCiz.tip === tip && arac === tip)) {
    const o = knYeni && tip !== 'cephe' ? {} : { ...d }, h = knHalC[ksE(e)], S = asL(e), n = arac === tip && tip !== 'oda' && h ? S.indexOf(h) : -1; S.forEach((a, i) => { if (i <= n && !o[a] && (a !== 'test' || i === n)) o[a] = { t: A.gun }; }); return o;
  }
  const L = tip === 'oda' ? ODA : asL(e), i = L.indexOf(knCiz.as), o = {}; for (const a in d) if (L.indexOf(a) < i) o[a] = d[a]; return { ...o, [knCiz.as]: { ...knCiz.v } };
}

/* ---------- son durum ---------- */
function knDurum(g = A.gun) {
  const M = new Map(), ek = (k, ks, t, a, du, uy, dev) => { if (!t || t > g) return; const x = (k || '') + '|' + ks, q = M.get(x), s = ksAs(ks).indexOf(a); if (!q || t > q.t || t === q.t && s > q.s) M.set(x, { k, ks, t, a, du, uy, s, dev }); else if (t === q.t && s === q.s && uy) q.uy = uy; };
  for (const e of tur('el')) for (const a in e.as || {}) { const v = e.as[a], bt = v.t && (v.dev || v.t <= g); ek(e.k, ksE(e), v.dev && v.t > g ? g : bt ? v.t : v.b, a, bt ? 't' : 'b', null, v.dev); }
  for (const i of tur('imk')) if (i.ks !== 'diger') ek(i.k, i.ks, i.tarih, i.as, i.du, i.uy);
  for (const q of M.values()) { const L = q.a ? ksEl(q.k, q.ks, q.a) : []; if (L.length) { q.n = L.length; q.b = L.filter(e => q.du === 'b' ? basladi(e, q.a, g) : bitti(e, q.a, g)).length; } }
  const si = Object.keys(KNT); return [...M.values()].sort((a, b) => (a.k ? katE(a.k).no : -99) - (b.k ? katE(b.k).no : -99) || si.indexOf(a.ks) - si.indexOf(b.ks));
}
const knDurT = L => { let son = null; const R = []; for (const q of L) { if (q.k !== son) { son = q.k; R.push({ h: [E('b', knKat(q.k)), '', '', ''], c: 'grup' }); } R.push([KNT[q.ks].ad, knDu({ ks: q.ks, as: q.a, du: q.du }) + (q.n && q.b && q.b < q.n ? ' (çizimde ' + q.b + ' / ' + q.n + ')' : ''), q.dev ? 'Görevden önce' : gunK(q.t), q.uy ? knUy({ uy: q.uy }) : '–']); } return tablo(['İmalat', 'Son hali', 'Tarih', 'Uygunluk'], R); };
const knBasP = () => { const b = knBasL(); return b ? E('p', E('b', 'Göreve başlama ' + gunK(b.g) + ', ' + kucuk(knHalAd(b.l)) + '. '), 'O gün bitmiş olanlar: ' + knBasY(b.l) + '.') : null; };
function knDurAc() { const L = knDurum(); pencere({ ad: 'Son durum, ' + gunK(A.gun), sinif: 'genis', ic: L.length || knBasL() ? [knBasP(), E('p.kucuk', 'Her imalatın bu tarihe kadar kaydettiğin en son hali.'), knDurT(L)] : bos('Henüz kayıt yok.') }); }

/* ---------- Uygunluk: ihalede istenenler ---------- */
const KNS = [['', 'Genel'], ...Object.entries(KNT).filter(([k]) => k !== 'diger').map(([k, v]) => [k, v.ad])];
/* yalnız başlık; değerler ihale dosyasından elle yazılır */
const KNH = [['temel', 'Temel beton sınıfı'], ['kolon', 'Kolon beton sınıfı'], ['kolon', 'Kolon ölçüleri'], ['kolon', 'Demir sınıfı ve çapları'], ['kiris', 'Kiriş beton sınıfı'], ['doseme', 'Döşeme kalınlığı'], ['duvar', 'Dış duvar malzemesi ve kalınlığı'], ['duvar', 'İç duvar malzemesi ve kalınlığı'], ['cephe', 'Isı yalıtımı cinsi ve kalınlığı'], ['cephe', 'Dış cephe kaplaması'], ['cati', 'Çatı kaplaması'], ['kapi', 'Kapı cinsi ve markası'], ['pencere', 'Doğrama cinsi'], ['pencere', 'Cam cinsi'], ['oda', 'Zemin kaplaması'], ['oda', 'Boya cinsi'], ['oda', 'Islak hacim seramiği'], ['oda', 'Mutfak dolabı'], ['h_soguk', 'Temiz su borusu'], ['h_pis', 'Pis su borusu'], ['h_elektrik', 'Kablo cinsi ve kesiti'], ['h_elektrik', 'Priz ve anahtar markası'], ['h_kalor', 'Isıtma sistemi']];
const knSon = s => Object.values(s.bak || {}).sort((a, b) => trS(a.t, b.t) || a.z - b.z).pop() || null;
const knSartSat = s => { const v = knSon(s); return E('button.satir' + (v && v.d === 'n' ? '.onem' : ''), { type: 'button', onclick: () => knSartAc(s.id) }, E('b', s.ad + (s.deg ? ': ' + s.deg : '')), E('span', v ? (v.d === 'u' ? 'Uygun' : 'Uygun değil') + ', ' + gunK(v.t) + (v.not ? '. ' + v.not : '') : 'Bakılmadı'), s.kay && E('small', s.kay)); };
/* düzelmemiş her şey */
function knAcik() { return { I: tur('imk').filter(i => i.uy === 'n' && !i.ok), N: tur('not').filter(n => n.cins === 'kusur' && !n.ok), S: tur('sart').filter(s => (knSon(s) || {}).d === 'n'), F: tur('el').filter(e => e.p && (fark(e) || []).length) }; }
function knUygCiz() {
  const b = $('s-uyg'), S = tur('sart'), O = knAcik(), u = S.filter(s => (knSon(s) || {}).d === 'u').length, y = S.filter(s => !knSon(s)).length, top = O.I.length + O.N.length + O.S.length;
  b.replaceChildren(E('div.sbas', E('h2', 'İhaleye uygunluk'), E('div.sira', dug('Şart ekle', () => knSartYeni(), 'ana', 'arti'), dug('Toplu ekle', knSartCok), dug('Hazır başlıklar', knSartHaz))),
    E('div.ozet', [['İstenen', S.length], ['Uygun', u], ['Uygun değil', O.S.length], ['Bakılmadı', y], ['Açık eksik', top]].map(([a, n]) => E('div', E('small', a), E('b' + (n && /değil|eksik/.test(a) ? '.geri' : ''), String(n))))),
    E('div.kartlar',
      top > 0 && kart('Düzelmesi beklenenler', E('div.liste', O.S.map(knSartSat), O.I.map(i => knSatir({ i, c: [] })), O.N.map(notSat))),
      S.length ? KNS.map(([k, ad]) => { const L = S.filter(s => (s.ks || '') === k).sort((a, b) => trS(a.ad, b.ad)); return L.length ? kart(ad, E('div.liste', L.map(knSartSat))) : null; }) : kart('İhalede ne isteniyor?', E('p', 'Şartnamede ve sözleşmede isteneni bir kez yaz: beton sınıfı, duvar kalınlığı, doğrama cinsi gibi. İmalat kaydederken o işle ilgili olanlar karşına çıkar, burada da tek tek uygun mu diye işaretlersin.')),
      O.F.length > 0 && kart('Projeden farklı ölçülenler', E('div.liste', O.F.slice(0, 40).map(e => E('button.satir', { type: 'button', onclick: () => kartAc(e.id) }, E('b', elAd(e)), E('span', katE(e.k).ad + ', ' + fark(e).map(farkY).join(', '))))), O.F.length > 40 && E('p.kucuk', O.F.length - 40 + ' eleman daha dönem raporunda.'))));
}
const knSartAl = () => [{ k: 'ks', ad: 'Hangi iş?', tip: 'sec', sec: KNS }, { k: 'ad', ad: 'Ne isteniyor?', zor: true, yer: 'Beton sınıfı' }, { k: 'deg', ad: 'İstenen değer', yer: 'C30/37' }, { k: 'kay', ad: 'Nerede yazıyor?', yer: 'Teknik şartname 3.2' }];
function knSartYeni(s) { formP(s ? 'İhale şartı' : 'Yeni ihale şartı', knSartAl(), s || {}, o => { yaz({ ...(s || { id: uid(), t: 'sart' }), ...o, ks: o.ks || '' }, 'İhale şartı: ' + o.ad); tazele(); }, { ek: s ? [['Sil', () => { sil(s, 'İhale şartı silindi'); tazele(); }, 'tehlike']] : [] }); }
function knSartCok() { formP('Toplu ekle', [{ k: 'ks', ad: 'Hangi iş?', tip: 'sec', sec: KNS, tam: true }, { k: 'l', ad: 'Her satıra bir şart', tip: 'uzun', zor: true }], {}, o => { const L = o.l.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 300).map((x, i) => { const n = x.search(/[:\t]/); return { id: uid() + i, t: 'sart', ks: o.ks || '', ad: (n > 0 ? x.slice(0, n) : x).trim().slice(0, 200), deg: n > 0 ? x.slice(n + 1).trim().slice(0, 200) || null : null }; }); if (!L.length) return 'Bir şart yaz.'; yaz(L, L.length + ' ihale şartı'); bildir(L.length + ' şart eklendi.'); tazele(); }, { evet: 'Ekle', on: E('p.kucuk', 'Şartnameden kopyalayıp yapıştırabilirsin. Satırda iki nokta varsa solu başlık, sağı istenen değer olur: “Beton sınıfı: C30/37”.') }); }
function knSartHaz() {
  const s = new Set(), v = new Set(tur('sart').map(x => x.ks + '|' + x.ad)), L = KNH.filter(([k, a]) => !v.has(k + '|' + a) && knKs(k, al(A.sid).kap === 'd')); if (!L.length) return bildir('Hazır başlıkların hepsi ekli.');
  pencere({ ad: 'Hazır başlıklar', sinif: 'genis', ic: [E('p.kucuk', 'Sana uyanları seç. İstenen değerler boş gelir, ihale dosyandan bakıp sen yazarsın.'), E('div.cipler', L.map((q, i) => E('button.cip', { type: 'button', 'aria-pressed': 'false', onclick: e => { s.has(i) ? s.delete(i) : s.add(i); e.currentTarget.setAttribute('aria-pressed', String(s.has(i))); } }, q[1])))], dugme: [['Vazgeç'], ['Ekle', () => { if (!s.size) return 'En az birini seç.'; yaz([...s].map(i => ({ id: uid() + i, t: 'sart', ks: L[i][0], ad: L[i][1] })), s.size + ' ihale şartı'); tazele(); }, 'ana']] });
}
function knSartAc(id) {
  const s = al(id); if (!s) return; const G = Object.entries(s.bak || {}).sort((a, b) => trS(b[1].t, a[1].t) || b[1].z - a[1].z), v = knSon(s);
  const f = form([{ k: 'd', ad: 'İhaleye uygun mu?', tip: 'cip', sec: [['u', 'Uygun'], ['n', 'Uygun değil']] }, { k: 't', ad: 'Baktığın gün', tip: 'tarih', zor: true }, { k: 'not', ad: 'Not', tip: 'uzun' }], { t: A.gun });
  const d = pencere({ ad: s.ad, ic: [E('p', E('b', s.deg || 'İstenen değer yazılmamış'), s.kay ? ', ' + s.kay : ''), v && E('p.kucuk', 'Son bakış: ' + (v.d === 'u' ? 'uygun' : 'uygun değil') + ', ' + gunK(v.t) + '.'), f.el, G.length > 0 && [E('h3', 'Önceki bakışlar'), E('div.liste', G.map(([b, q]) => E('button.satir', { type: 'button', onclick: () => onay('Bakışı sil', gunK(q.t) + ' günlü kayıt silinsin mi?', 'Sil', () => { const s1 = al(id), y = { ...s1.bak }; delete y[b]; yaz({ ...s1, bak: y }, 'Uygunluk bakışı silindi'); d.close(); tazele(); }) }, E('b', gunK(q.t) + ', ' + (q.d === 'u' ? 'uygun' : 'uygun değil')), q.not && E('span', q.not))))]],
    dugme: [['Şartı düzenle', () => { knSartYeni(al(id)); }], ['Vazgeç'], ['Kaydet', () => { let o; try { o = f.oku(); } catch (e) { return e.message; } if (!o.d) return 'Uygun mu, değil mi seç.'; if (o.t > bugun()) return 'Gelecek bir tarih olamaz.'; const s1 = al(id); yaz({ ...s1, bak: { ...s1.bak, [uid()]: { t: o.t, d: o.d, not: o.not, z: Date.now() } } }, s.ad + ': ' + (o.d === 'u' ? 'uygun' : 'uygun değil')); tazele(); }, 'ana']] });
}

/* ---------- raporlar ---------- */
const knBas = (ad, alt) => { const s = al(A.sid), b = rBas(ad, alt); b.lastChild.append(...[s.yuk && 'Yüklenici: ' + s.yuk, s.ida && 'İşveren: ' + s.ida, s.ihno && 'İhale / sözleşme no: ' + s.ihno].filter(Boolean).map(x => E('p', x))); return b; };
const knImza = () => E('div.imza', E('span', 'Kontrol eden'), E('span', 'Yüklenici temsilcisi'));
const knTab = (L, tr) => tablo([...(tr ? ['Tarih'] : []), 'Yer', 'İmalat', 'Durum', 'İhaleye uygunluk', 'Not'], L.map(q => [...(tr ? [gunK(q.i.tarih || q.t)] : []), knKat(q.i.k), knIs(q.i), knDu(q.i) + (q.c.length ? ' (' + kucuk(knCizY(q.c)) + ')' : ''), q.i.uy ? knUy(q.i) : 'Bakılmadı', q.i.not || '']));
function knAcikR() { const O = knAcik(), R = [...O.S.map(s => { const v = knSon(s); return [gunK(v.t), 'İhale şartı', s.ad + (s.deg ? ': ' + s.deg : ''), v.not || '']; }), ...O.I.map(i => [gunK(i.tarih), knKat(i.k), knIs(i) + ', ' + kucuk(knDu(i)), i.not || '']), ...O.N.map(n => [gunK(n.tarih), knKat(n.k), 'Kusur', n.s])]; return R.length ? [E('h2', 'Düzelmesi beklenenler'), tablo(['Tarih', 'Yer', 'Konu', 'Açıklama'], R)] : null; }
const knFoto = async F => { const b = await rFoto(F, 24); if (b) [...b[1].children].forEach((q, n) => { const i = al(F[n] && F[n].imk); if (i) q.querySelector('figcaption').append(', ' + knKat(i.k) + ' ' + kucuk(knIs(i))); }); return b; };
async function knRapor(g) {
  const L = knSat(g), G = gunKay(g), N = tur('not').filter(n => n.tarih === g || n.ok === g), F = tur('foto').filter(f => f.tarih === g), S = tur('sart').flatMap(s => Object.values(s.bak || {}).filter(b => b.t === g).map(b => [s.ad, s.deg || '–', b.d === 'u' ? 'Uygun' : 'Uygun değil', b.not || '']));
  const metin = () => [sAd() + ', ' + gunK(g) + ' kontrol gezisi', ...L.map(q => '- ' + knKat(q.i.k) + ', ' + knTam(q.i) + (q.i.uy ? ', ' + kucuk(knUy(q.i)) : '') + (q.i.not ? ' (' + q.i.not + ')' : '')), ...S.map(s => '- ' + s[0] + ': ' + kucuk(s[2]) + (s[3] ? ' (' + s[3] + ')' : '')), ...N.map(n => '- ' + (n.cins === 'kusur' ? 'Kusur: ' : 'Not: ') + n.s), G.not].filter(Boolean).join('\n');
  raporAc('Gezi raporu', [knBas('Kontrol gezisi raporu', gunU(g)), G.hava && E('p', 'Hava: ' + G.hava), G.not && E('p', G.not), E('h2', 'Görülen imalatlar'), L.length ? knTab(L) : E('p', 'Kayıt yok.'), S.length > 0 && [E('h2', 'Bakılan ihale şartları'), tablo(['Şart', 'İstenen', 'Sonuç', 'Not'], S)], N.length > 0 && [E('h2', 'Notlar ve kusurlar'), E('ul', N.map(n => E('li', (n.k ? knKat(n.k) + ': ' : '') + (n.cins === 'kusur' ? 'Kusur, ' : '') + n.s + (n.ok ? ' (' + gunK(n.ok) + ' giderildi)' : ''))))], await knFoto(F), knImza()], metin, sAd() + ' gezi raporu ' + g);
}
async function knDonem(a, b) {
  const L = [], F = tur('foto').filter(f => f.tarih >= a && f.tarih <= b).sort((x, y) => trS(x.tarih, y.tarih)); for (const [g] of knGun().reverse()) if (g >= a && g <= b) for (const q of knSat(g)) L.push(q);
  const N = tur('not').filter(n => n.tarih >= a && n.tarih <= b), O = knAcik(), D = knDurum(b);
  raporAc('Dönem raporu', [knBas('Kontrol dönem raporu', gunK(a) + ' – ' + gunK(b)), (D.length > 0 || knBasL()) && [E('h2', 'Gelinen durum'), knBasP(), D.length > 0 && knDurT(D)], E('h2', 'Görülen imalatlar'), L.length ? knTab(L, 1) : E('p', 'Kayıt yok.'), knAcikR(), O.F.length > 0 && [E('h2', 'Projeden farklı ölçülenler'), tablo(['Eleman', 'Kat', 'Fark'], O.F.map(e => [elAd(e), katE(e.k).ad, fark(e).map(farkY).join(', ')]))], N.length > 0 && [E('h2', 'Notlar'), E('ul', N.map(n => E('li', gunK(n.tarih) + ', ' + (n.k ? knKat(n.k) + ': ' : '') + n.s)))], await knFoto(F), knImza()], null, sAd() + ' dönem raporu ' + a + ' ' + b);
}
function knUygR() {
  const S = tur('sart'); raporAc('Uygunluk raporu', [knBas('İhaleye uygunluk raporu', gunK(bugun())), S.length ? KNS.map(([k, ad]) => { const L = S.filter(s => (s.ks || '') === k).sort((a, b) => trS(a.ad, b.ad)); return L.length ? [E('h2', ad), tablo(['İstenen', 'Değer', 'Kaynak', 'Sonuç', 'Tarih', 'Not'], L.map(s => { const v = knSon(s); return [s.ad, s.deg || '–', s.kay || '–', v ? v.d === 'u' ? 'Uygun' : 'Uygun değil' : 'Bakılmadı', v ? gunK(v.t) : '–', v && v.not || '']; }))] : null; }) : E('p', 'İhale şartı yazılmamış.'), knAcikR(), knImza()], null, sAd() + ' uygunluk raporu ' + bugun());
}
function knXls() {
  const L = []; for (const [g] of knGun().reverse()) for (const q of knSat(g)) L.push([gunK(g), knKat(q.i.k), knIs(q.i), q.i.as ? asK(q.i.ks, q.i.as) : '', q.i.du === 'b' ? 'Sürüyor' : 'Tamam', knUy(q.i), q.c.reduce((t, x) => t + x.L.length, 0) || null, q.i.not]);
  indir(sAd() + ' kontrol kayıtları.xlsx', xlsY([{ n: 'İmalatlar', w: [12, 16, 30, 18, 12, 30, 12, 50], r: [KL(['Tarih', 'Kat', 'İmalat', 'Aşama', 'Durum', 'İhaleye uygunluk', 'Çizimde (adet)', 'Not']), ...L] }, { n: 'İhale şartları', w: [22, 34, 26, 26, 14, 12, 50], r: [KL(['İş', 'İstenen', 'Değer', 'Kaynak', 'Sonuç', 'Tarih', 'Not']), ...tur('sart').map(s => { const v = knSon(s); return [s.ks ? KNT[s.ks].ad : 'Genel', s.ad, s.deg, s.kay, v ? v.d === 'u' ? 'Uygun' : 'Uygun değil' : 'Bakılmadı', v ? gunK(v.t) : null, v && v.not]; })] }, { n: 'Notlar', w: [12, 16, 12, 60, 14], r: [KL(['Tarih', 'Kat', 'Türü', 'Yazı', 'Giderildi']), ...tur('not').slice().sort((a, b) => trS(a.tarih, b.tarih)).map(n => [gunK(n.tarih), knKat(n.k), n.cins === 'kusur' ? 'Kusur' : 'Not', n.s, n.ok ? gunK(n.ok) : null])] }]));
}
function knRapCiz() {
  const s = (ad, yz, ...d) => kart(ad, E('p', yz), E('div.sira', d)), ilk = (knGun().pop() || [A.gun])[0];
  $('s-krapor').replaceChildren(E('div.sbas', E('h2', 'Raporlar ve çıktılar')), E('div.kartlar',
    s('Gezi raporu', 'Seçili günde gördüklerin, uygunlukları ve fotoğraflar.', dug(gunK(A.gun) + ' raporu', () => knRapor(A.gun), 'ana'), dug('Başka gezi', knGunler)),
    s('Dönem raporu', 'İki tarih arasındaki bütün geziler ve gelinen durum.', dug('Bu ay', () => knDonem(A.gun.slice(0, 8) + '01', A.gun)), dug('Baştan bugüne', () => knDonem(ilk, bugun())), dug('Tarih seç', () => formP('Dönem', [{ k: 'a', ad: 'Başlangıç', tip: 'tarih', zor: true }, { k: 'b', ad: 'Bitiş', tip: 'tarih', zor: true }], { a: gunEk(A.gun, -30), b: A.gun }, o => o.b < o.a ? 'Bitiş başlangıçtan önce olamaz.' : void knDonem(o.a, o.b)))),
    s('İhaleye uygunluk raporu', 'İhalede istenenler, son bakış ve düzelmesi beklenenler.', dug('Aç', knUygR)),
    s('Excel', 'Bütün imalat kayıtları, ihale şartları ve notlar.', dug('Kayıtlar', knXls), dug('Metraj', () => metrajXls(''))),
    s('AutoCAD (DXF)', 'Katın yerindeki son hali, cm birimiyle.', katlar().filter(k => (kg(k.id).L || []).length).map(k => dug(k.ad, () => indir(sAd() + ' ' + k.ad + '.dxf', new Blob([dxfYaz(k.id)], { type: 'application/dxf' }))))),
    s('BIM modeli (IFC4)', 'Bütün bina, aşama tarihleriyle.', dug('IFC indir', () => indir(sAd() + '.ifc', new Blob([ifcYaz()], { type: 'application/x-step' })))), yKart()));
}

/* ---------- örnek: şefin örnek binası, kontrolörün gördüğü kadarıyla ---------- */
async function knOrnek() {
  const once = (A.son || {}).s; await ornekKur(); const sid = A.sid, s0 = al(sid), dus = new Set(['isci', 'gun', 'mal', 'malf', 'soz', 'hak', 'odeme', 'gider', 'ucret', 'para', 'dokum', 'is', 'kont', 'hat', 'daire']), L = [], ilk = gunEk(bugun(), -120), gz = [8, 20, 27, 41, 55, 70, 84, 98, 112, 120].map(n => gunEk(ilk, n)), gor1 = new Map();
  for (const r of [...K.values()]) {
    if (dus.has(r.t)) L.push({ ...r, del: 1 });
    if (r.t === 'el') { const a1 = {}; for (const a in r.as) { const g = r.as[a].t && gz.find(x => x >= r.as[a].t); if (!g) continue; a1[a] = { t: g }; const x = [g, r.k, ksE(r), a].join('|'); gor1.set(x, { g, k: r.k, ks: ksE(r), a }); } const { don, ...e } = r; L.push({ ...e, as: a1 }); }
    if (r.t === 'not') L.push({ ...r, tarih: gz.find(x => x >= r.tarih) });
  }
  let n = 0; const ek = o => { const r = { id: sid + 'n' + (n++).toString(36), sid, ...o }; L.push(r); return r; };
  for (const q of gor1.values()) if (['temel', 'kolon', 'doseme', 'duvar'].includes(q.ks) && ['demir', 'beton', 'orgu'].includes(q.a)) { const kt1 = q.ks === 'kolon' && q.a === 'demir' && katE(q.k).no === 1; ek({ t: 'imk', tarih: q.g, k: q.k, ks: q.ks, as: q.a, du: 't', uy: kt1 ? 'n' : 'u', ok: kt1 ? gunEk(q.g, 2) : null, not: kt1 ? 'Etriye aralığı kolon ucunda sık değil, sıklaştırılması istendi.' : null }); }
  ek({ t: 'imk', tarih: gz[0], k: null, ks: 'diger', ad: 'Şantiye çiti ve tabela', du: 't', uy: 'u' }); ek({ t: 'imk', tarih: gz[9], k: katlar()[1].id, ks: 'pencere', as: 'dograma', du: 'b', uy: 'n', not: 'Takılan profil ihaledekinden ince görünüyor, belgesi istendi.' });
  const st = (ks, ad, deg, d, i, not) => ek({ t: 'sart', ks, ad, deg, kay: 'Uydurma şartname ' + (n % 9 + 1) + '.' + (n % 4 + 1), ...(d ? { bak: { b1: { t: gz[i], d, not: not || null, z: 1 } } } : {}) });
  st('temel', 'Temel beton sınıfı', 'C30/37', 'u', 1); st('kolon', 'Kolon ölçüleri', '30×60 cm', 'u', 2); st('kolon', 'Demir sınıfı', 'B420C', 'u', 2); st('doseme', 'Döşeme kalınlığı', '15 cm', 'u', 3); st('duvar', 'Dış duvar kalınlığı', '20 cm', 'u', 6); st('pencere', 'Doğrama profili', '70 mm, 5 odacıklı', 'n', 9, 'Belgesi bekleniyor.'); st('cephe', 'Isı yalıtımı kalınlığı', '6 cm taş yünü'); st('oda', 'Zemin kaplaması', '8 mm laminat parke');
  ek({ t: 'gun', id: 'g:' + sid + ':' + gz[9], tarih: gz[9], hava: HAVA[0], not: 'Yüklenicinin mühendisiyle gezildi.' });
  L.push({ ...s0, kul: 'k', ad: 'Örnek kontrol', yuk: 'Uydurma İnşaat', ida: 'Uydurma İdare', szb: gunEk(bugun(), 90) }); await yaz(L, 'Örnek kontrol', { geri: false }); A.son = { ...A.son, s: once }; await santiyeAc(sid); ekranAc('zyr'); bildir('Örnek hazır. Alttaki Geziler listesinden bir güne dokun.', 5000);
}
