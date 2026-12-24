'use strict';
/* Duvarda açılan kanal (yalnız kontrolör tarafı çizer).
   Kanal, boru kaydıdır; fazladan alanları: dv duvarın kimliği, yz duvarın yüzü (1 veya -1), kw ve kd kanalın genişliği ve derinliği (mm).
   pt noktaları duvarın yüzündedir. Duvarın üstünde çalışırken [s, z] kullanılır: s duvarın a ucundan uzaklık, z döşemeden yükseklik. */
IK.kanal = 'M4 4h16v16H4zM9 4v9h7v7M12 4v6h7';
IPU.kanal = 'Kanalın olduğu duvara dokun, duvar karşına gelir.';
let DK = null; /* {dv, yz, ke: yüzün görünen kısmı, p: noktalar, im: ön izleme, nok: koyulacak kasa cinsi} */
const dkYer = () => ({ c: 'elektrik', cap: 20, w: 40, d: 40, as: 'kanal', ...(A.yer.kanal || {}) });
const dkYerYaz = o => { A.yer.kanal = { ...dkYer(), ...o }; ayarYaz(); secimUi(); S3 && S3.ciz(); };
const dkYak = () => !!DK && arac === 'kanal' && ekran === 'uc' && b3.mod === 'ciz';

/* ---------- duvar yüzü ---------- */
function dkYuz(w, yz) { const L = uzk(w.a, w.b) || 1, d = bir(w.a, w.b), n = [-d[1] * yz, d[0] * yz]; return { L, d, n, h: duvarH(w), y: (s, t = w.w / 2) => [w.a[0] + d[0] * s + n[0] * t, w.a[1] + d[1] * s + n[1] * t], s: p => (p[0] - w.a[0]) * d[0] + (p[1] - w.a[1]) * d[1], t: p => (p[0] - w.a[0]) * n[0] + (p[1] - w.a[1]) * n[1] }; }
const dkSZ = (e, w) => { const f = dkYuz(w, e.yz); return e.pt.map(p => [f.s(p), p[2] || 0]); };
const dkPt = (w, yz, P) => { const f = dkYuz(w, yz); return P.map(([s, z]) => [...f.y(s).map(v => Math.round(v * 10) / 10), Math.round(z)]); };
const dkKare = (P, w) => P.slice(1).map((q, i) => cizR(P[i], q, w, w / 2, w / 2));
/* yüzün odalarda görünen parçaları: köşeden köşeye */
function dkKenar(w, yz) {
  const f = dkYuz(w, yz), o = odaB(w.k), L = [];
  for (const R of [...o.od.flat(), ...o.dis]) R.forEach((a, i) => { const b = R[(i + 1) % R.length]; if (uzk(a, b) < 50 || Math.abs(f.t(a) - w.w / 2) > 6 || Math.abs(f.t(b) - w.w / 2) > 6) return; const x = f.s(a), y = f.s(b), s0 = Math.min(x, y), s1 = Math.max(x, y); if (s1 < 20 || s0 > f.L - 20) return; L.push({ a: s0, b: s1, R, i }); });
  return L.length ? L.sort((a, b) => a.a - b.a) : [{ a: 0, b: f.L }];
}
const dkKe = (w, yz, s) => dkKenar(w, yz).map(k => [k, s < k.a ? k.a - s : s > k.b ? s - k.b : 0]).sort((a, b) => a[1] - b[1])[0][0];
/* halkanın i. kenarı hangi duvarın yüzü? */
function dkKimin(k, R, i) { const a = R[i], b = R[(i + 1) % R.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const w of kt(k, 'duvar')) for (const yz of [1, -1]) { const f = dkYuz(w, yz), s = f.s(m); if (Math.abs(f.t(a) - w.w / 2) < 6 && Math.abs(f.t(b) - w.w / 2) < 6 && s > -w.w && s < f.L + w.w) return { w, yz, s }; } return null; }
/* ekranın sağındaki (1) veya solundaki (-1) duvar */
function dkKomsu(yon) {
  const w = al(DK.dv), { R, i } = DK.ke; if (!w || !R) return null;
  const f = dkYuz(w, DK.yz), ileri = (f.s(R[(i + 1) % R.length]) > f.s(R[i])) === (yon * DK.yz > 0);
  for (let n = 1; n < R.length; n++) { const j = (i + (ileri ? n : -n) + R.length * 2) % R.length; if (uzk(R[j], R[(j + 1) % R.length]) < 300) continue; const q = dkKimin(w.k, R, j); if (q) return { ...q, kose: ileri ? R[j] : R[(j + 1) % R.length] }; }
  return null;
}
/* köşeye uzaklık, ekranda hangi yandaysa */
const dkKose = (ke, yz, s) => { const a = s - ke.a, b = ke.b - s, sol = yz > 0 ? a : b, sag = yz > 0 ? b : a; return sol <= sag ? ['soldan', sol, yz > 0 ? ke.a : ke.b] : ['sağdan', sag, yz > 0 ? ke.b : ke.a]; };

/* ---------- duvarı karşıya alma ---------- */
function dkBak(w, yz, ke) {
  if (DK) DK.bar = null; const bar = ucBar(), H = S3.c.clientHeight || 1, f = dkYuz(w, yz), m = f.y((ke.a + ke.b) / 2); if (DK) DK.bar = bar; S3.t = [m[0] / 1000, (katZ(w.k) + f.h / 2) / 1000, m[1] / 1000];
  S3.cam.yaw = Math.atan2(-f.n[0], f.n[1]); S3.cam.pit = 0; S3.mat();
  S3.cam.uz = Math.max(1.6, (ke.b - ke.a) / 2000 * S3.fv / S3.as * 1.12, f.h / 2000 * S3.fv * 1.12 / Math.max(.35, 1 - (bar + 90) / H)); S3.t[1] += 70 / H * S3.cam.uz / S3.fv;
}
function dkBas(w, yz, s, p = []) { sec = []; DK = { dv: w.id, yz, ke: dkKe(w, yz, s), p, im: null, nok: null }; $('ucCiz').hidden = true; secimUi(); dkBak(w, yz, DK.ke); ucKur(); }
/* araç bırakılınca bina yeniden görünür */
function dkBirak() { DK = null; if (ekran === 'uc' && S3 && b3.mod === 'ciz') { $('ucCiz').hidden = false; ucSigdir(); S3.cam.yaw = -.35; S3.cam.pit = -.95; } }
function dkGit(yon) {
  const q = dkKomsu(yon); if (!q) return bildir('O yanda bitişik duvar yok.');
  const son = DK.p[DK.p.length - 1], z = son && son[1], uc = yon * DK.yz > 0 ? DK.ke.b : DK.ke.a;
  if (son) { if (Math.abs(son[0] - uc) > 1) DK.p.push([uc, z]); if (DK.p.length > 1) dkBitir(true); }
  const ke = dkKe(q.w, q.yz, q.s), sk = dkYuz(q.w, q.yz).s(q.kose), k = Math.abs(sk - ke.a) < Math.abs(sk - ke.b) ? ke.a : ke.b;
  dkBas(q.w, q.yz, q.s, son ? [[k, z]] : []); if (son) bildir('Kanal köşeden dönüyor, bu duvarda devam et.');
}

/* ---------- noktalar ---------- */
function dkNokta(x, y) {
  const w = al(DK.dv); if (!w) return null; const f = dkYuz(w, DK.yz), o = S3.goz(), d = S3.isin(x, y), q = f.y(0), pay = d[0] * f.n[0] + d[2] * f.n[1]; if (Math.abs(pay) < 1e-6) return null;
  const t = ((q[0] / 1000 - o[0]) * f.n[0] + (q[1] / 1000 - o[2]) * f.n[1]) / pay; if (!(t > 0)) return null;
  return [f.s([(o[0] + d[0] * t) * 1000, (o[2] + d[2] * t) * 1000]), (o[1] + d[1] * t) * 1000 - katZ(w.k)];
}
/* duvarın bu yüzündeki kasalar ve kanal uçları */
function dkHedef(w) {
  const f = dkYuz(w, DK.yz), L = []; for (const n of kt(w.k, 'nokta')) { const p = [n.x, n.y]; if (Math.abs(f.t(p) - w.w / 2) < 60 && NOK[n.c][2] != null) L.push([f.s(p), n.z]); }
  for (const e of kt(w.k, 'boru')) if (e.dv === w.id && e.yz === DK.yz) L.push(...dkSZ(e, w)); return L.filter(q => q[0] >= DK.ke.a - 5 && q[0] <= DK.ke.b + 5);
}
/* parmağın yerinden çizilecek noktalar; önceki noktadan yatay veya düşey gider */
function dkTut(p, son) {
  const w = al(DK.dv), f = dkYuz(w, DK.yz), r = 18 * S3.cam.uz * 1000 / (S3.fv * S3.c.clientHeight / 2), H = dkHedef(w), kis1 = (v, a, b) => Math.max(a, Math.min(b, v));
  let q = [kis1(p[0], DK.ke.a, DK.ke.b), kis1(p[1], 0, f.h)], b = null, bd = r; for (const h of H) { const d = uzk(h, p); if (d < bd && !(son && uzk(h, son) < 1)) { bd = d; b = h; } }
  if (b) q = [...b]; else {
    const eks = son && !dkYer().eg ? (Math.abs(q[0] - son[0]) >= Math.abs(q[1] - son[1]) ? 1 : 0) : -1; if (eks >= 0) q[eks] = son[eks];
    for (const c of [0, 1]) { if (c === eks) continue; let y = null, yd = r * .8; for (const v of [...H.map(h => h[c]), ...(c ? [0, f.h] : [DK.ke.a, DK.ke.b])]) if (Math.abs(v - q[c]) < yd) { yd = Math.abs(v - q[c]); y = v; } q[c] = y ?? Math.round(q[c] / 10) * 10; }
  }
  return dkDonus(son, q);
}
/* iki nokta aynı hizada değilse araya dönüş koyar; yatay kısım yukarıda kalır */
const dkDonus = (son, q) => !son || dkYer().eg || Math.abs(son[0] - q[0]) < 1 || Math.abs(son[1] - q[1]) < 1 ? [q] : [son[1] >= q[1] ? [q[0], son[1]] : [son[0], q[1]], q];
function dkDokun(x, y) {
  if (DK && !al(DK.dv)) DK = null;
  if (!DK) {
    const v = S3.vur(x, y), e0 = v && al(v[1]), w = e0 && e0.dv ? al(e0.dv) : e0; if (!w || w.tip !== 'duvar') return bildir('Bir duvara dokun.'); if (w.k !== A.kat) return bildir('Bu duvar ' + katE(w.k).ad + ' katında. Üstten o katı seç.');
    const o = S3.goz(), d = S3.isin(x, y), p = [(o[0] + d[0] * v[0]) * 1000, (o[2] + d[2] * v[0]) * 1000], f = dkYuz(w, 1), t = f.t(p), yz = Math.abs(t) > w.w * .3 ? Math.sign(t) : (o[0] * 1000 - w.a[0]) * f.n[0] + (o[2] * 1000 - w.a[1]) * f.n[1] > 0 ? 1 : -1;
    dkBas(w, yz, f.s(p)); return bildir('Kanalın başladığı yere, sonra döndüğü ve bittiği yerlere dokun. Sürükleyerek de çizebilirsin.', 6000);
  }
  const p = dkNokta(x, y); if (!p) return; if (DK.nok) return dkKasa(p);
  const son = DK.p[DK.p.length - 1]; DK.p.push(...dkTut(p, son)); DK.im = null; sec = []; secimUi(); ucTaz();
}
const dkSur = { bas: (x, y) => { DK.b = dkNokta(x, y); }, sur: (x, y) => { const p = dkNokta(x, y); if (!p || !DK.b || DK.nok) return; if (!DK.p.length) DK.p = dkTut(DK.b, null); DK.im = dkTut(p, DK.p[DK.p.length - 1]); S3.ciz(); }, bit: () => { if (DK.im) DK.p.push(...DK.im); DK.im = null; sec = []; secimUi(); S3.ciz(); }, birak: () => { DK.im = null; S3.ciz(); }, uzer: (x, y) => { if (DK.nok || !DK.p.length) return; const p = dkNokta(x, y); if (p) { DK.im = dkTut(p, DK.p[DK.p.length - 1]); S3.ciz(); } } };
/* priz, buat gibi kasayı dokunulan yüksekliğe koyar */
function dkKasa(p) { const w = al(DK.dv), q = dkTut(p, null)[0], [x, y] = dkYuz(w, DK.yz).y(q[0]), e = yeniEl('nokta', { c: DK.nok, x, y, z: q[1] }); if (!e.as.altyapi) e.as = { ...e.as, altyapi: { t: A.gun } }; yaz(e, elAd(e) + ' koyuldu'); const k = dkKose(DK.ke, DK.yz, q[0]); bildir(NOK[DK.nok][0] + ': ' + k[0] + ' ' + cm(k[1]) + ', yerden ' + cm(q[1]) + '.'); DK.nok = null; secimUi(); ucTaz(); }

/* ---------- kaydetme ---------- */
function dkBitir(sus) {
  const w = al(DK.dv), y = dkYer(), P = []; for (const q of DK.p) { const a = P[P.length - 1], b = P[P.length - 2]; if (a && uzk(a, q) < 5) continue; if (b && Math.abs((a[0] - b[0]) * (q[1] - a[1]) - (a[1] - b[1]) * (q[0] - a[0])) < 1 && (a[0] - b[0]) * (q[0] - a[0]) + (a[1] - b[1]) * (q[1] - a[1]) > 0) P.pop(); P.push(q); }
  if (P.length < 2) { DK.p = []; secimUi(); S3.ciz(); return sus ? null : bildir('En az iki yere dokun.'); }
  const e = yeniEl('boru', { c: y.c, cap: y.cap, dv: w.id, yz: DK.yz, kw: y.w, kd: y.d, pt: dkPt(w, DK.yz, P) }), L = asL(e), i = Math.max(0, L.indexOf(y.as)), s = al(A.sid); e.as = { ...e.as };
  L.forEach((a, n) => { if (n > i) delete e.as[a]; else if (!e.as[a] && (a !== 'test' || n === i)) e.as[a] = { t: A.gun }; });
  const D = [e]; if (!basladi(w, 'orgu')) D.push({ ...w, as: { ...w.as, orgu: { t: s.bas ? s.bas.g : A.gun, dev: 1 } } });
  yaz(D, elAd(e) + ' çizildi'); DK.p = []; DK.im = null; sec = [e.id]; secimUi(); ucTaz(); if (!sus) bildir(elAd(e) + ' kaydedildi, ' + mt(yolB(e)) + '. Aynı duvarda yenisini çizebilirsin.'); return e;
}
/* duvar yerinden oynayınca kanalı da onunla gelir */
function dkTak(liste) {
  const ek = []; for (const r of liste) {
    if (r.t !== 'el' || r.tip !== 'duvar' || r.del) continue; const o = K.get(r.id); if (!o || o.a === r.a && o.b === r.b && o.w === r.w) continue; const L0 = uzk(o.a, o.b), L1 = uzk(r.a, r.b), sagdan = uzk(o.b, r.b) < 1 && uzk(o.a, r.a) >= 1;
    for (const e of tur('el')) if (e.dv === r.id && !liste.some(q => q.id === e.id)) ek.push({ ...e, pt: dkPt(r, e.yz, dkSZ(e, o).map(([s, z]) => [Math.max(0, Math.min(L1, sagdan ? L1 - (L0 - s) : s)), z])) });
  } return ek.length ? [...liste, ...ek] : liste;
}

/* ---------- alttaki çubuk ---------- */
const DKA = { kanal: 'Kanal açık', doseme: 'Boru döşenmiş', kablo: 'Kablo çekilmiş', test: 'Test edilmiş', kapama: 'Kapatılmış' };
function dkUi(goster) {
  const y = dkYer(), L = asL({ tip: 'boru', c: y.c }), oz = HAT[y.c][0] + ', Ø' + kis(y.cap) + ', kanal ' + kis(y.w / 10, 1) + '×' + kis(y.d / 10, 1) + ' cm'; if (DK && !al(DK.dv)) DK = null;
  if (!DK) return goster(E('b', 'Duvarda kanal'), E('span', IPU.kanal), dug(oz, dkAyar, '', 'ayar'), dug('Vazgeç', () => aracSec('sec', true)));
  if (DK.nok) return goster(E('b', NOK[DK.nok][0]), E('span', 'Duvarda koyacağın yere dokun.'), dug('Vazgeç', () => { DK.nok = null; secimUi(); }));
  const e = al(sec[0]), kom = [-1, 1].map(n => dkKomsu(n));
  goster(E('div.cipler.bura', E('span', 'Şu anki hali:'), L.map(a => E('button.cip', { type: 'button', 'aria-pressed': String(y.as === a), onclick: () => dkYerYaz({ as: a }) }, DKA[a]))),
    DK.p.length > 0 && [dug('Kanalı kaydet', () => dkBitir(), 'ana'), dug('Son noktayı sil', () => { DK.p.pop(); DK.im = null; secimUi(); S3.ciz(); })],
    !DK.p.length && e && e.dv && [dug('Yerini ölç', () => dkDuzelt(e), '', 'lazer'), dug('Sil', () => elSil([e]), 'tehlike')],
    dug('Ölçüyle çiz', dkOlcu, '', 'lazer'), dug('Kasa koy', () => menu('Ne koyacaksın?', Object.entries(NOK).filter(([, n]) => n[2] != null && (ELEK(y.c) ? ELEK(n[1]) : !ELEK(n[1]))).map(([k, n]) => [n[0], () => { DK.nok = k; DK.p = []; secimUi(); S3.ciz(); }]))),
    kom[0] && dug('Soldaki duvar', () => dkGit(-1), '', 'sol'), kom[1] && dug('Sağdaki duvar', () => dkGit(1), '', 'sag'),
    dug('Diğer', () => menu('Duvarda kanal', [['Cinsi ve ölçüsü: ' + oz, dkAyar], ['Duvarın öbür yüzü', () => { const w = al(DK.dv); dkBas(w, -DK.yz, (DK.ke.a + DK.ke.b) / 2); }], ['Başka duvar seç', () => { dkBirak(); secimUi(); ucKur(); bildir(IPU.kanal); }], [y.eg ? 'Yalnız yatay ve düşey çiz' : 'Eğik de çizilebilsin', () => dkYerYaz({ eg: y.eg ? 0 : 1 })]]), '', 'daha'),
    dug('Çizimi bitir', () => { if (DK.p.length > 1) dkBitir(true); aracSec('sec', true); }, DK.p.length ? '' : 'ana'));
}
function dkAyar() { const y = dkYer(); formP('Kanalın cinsi ve ölçüsü', [{ k: 'c', ad: 'Ne geçiyor?', tip: 'sec', sec: Object.entries(HAT).map(([k, v]) => [k, v[0]]), tam: true }, { k: 'w', ad: 'Kanal genişliği', bir: 'cm', tip: 'sayi', zor: true, en: 10, cok: 1000 }, { k: 'd', ad: 'Kanal derinliği', bir: 'cm', tip: 'sayi', zor: true, en: 5, cok: 400 }, { k: 'cap', ad: 'Boru çapı', bir: 'mm', tip: 'sayi', zor: true, en: 5, cok: 400 }], y, o => { dkYerYaz({ ...o, as: asL({ tip: 'boru', c: o.c }).includes(y.as) ? y.as : 'kanal' }); }, { evet: 'Tamam' }); }
function dkOlcu() {
  const w = al(DK.dv), h = dkYuz(w, DK.yz).h, son = DK.p[DK.p.length - 1], en = DK.ke.b - DK.ke.a, s2 = v => DK.yz > 0 ? DK.ke.a + v : DK.ke.b - v, ks = { bir: 'cm', tip: 'sayi', en: 0 };
  formP('Ölçüyle çiz', [!son && { k: 's1', ad: 'Başlangıç: soldaki köşeden', cok: en, zor: true, ...ks }, !son && { k: 'z1', ad: 'Başlangıç: yerden', cok: h, zor: true, ...ks }, { k: 's2', ad: 'Bitiş: soldaki köşeden', cok: en, yer: 'aynı', ...ks }, { k: 'z2', ad: 'Bitiş: yerden', cok: h, yer: 'aynı', ...ks }], {}, o => {
    if (o.s2 == null && o.z2 == null) return 'Bitişin uzaklığını veya yüksekliğini yaz.'; const a = son || [s2(o.s1), o.z1], b = [o.s2 == null ? a[0] : s2(o.s2), o.z2 == null ? a[1] : o.z2]; if (uzk(a, b) < 5) return 'Başlangıç ile bitiş aynı yer.';
    if (!son) DK.p.push(a); DK.p.push(...dkDonus(a, b)); sec = []; secimUi(); S3.ciz();
  }, { evet: 'Çiz', on: E('p.kucuk', 'Tavana kadar çıkıyorsa yerden ' + cm(h) + ' yaz. Boş bırakılan bitiş, başlangıçla aynı sayılır.') });
}
/* çizilmiş kanalın noktalarını ölçüyle düzeltir */
function dkDuzelt(e) {
  const w = al(e.dv); if (!w) return bildir('Kanalın duvarı silinmiş.'); const P = dkSZ(e, w), ke = dkKe(w, e.yz, P[0][0]), h = dkYuz(w, e.yz).h, sol = s => e.yz > 0 ? s - ke.a : ke.b - s, A1 = [], ks = { bir: 'cm', tip: 'sayi', en: 0 };
  P.slice(0, 12).forEach(([s, z], i) => A1.push({ k: 's' + i, ad: i + 1 + '. nokta, soldaki köşeden', yer: kis(sol(s) / 10, 1), cok: ke.b - ke.a, ...ks }, { k: 'z' + i, ad: i + 1 + '. nokta, yerden', yer: kis(z / 10, 1), cok: h, ...ks }));
  formP(elAd(e) + ' yeri', [...A1, { k: 'kw', ad: 'Kanal genişliği', yer: kis(e.kw / 10, 1), cok: 1000, ...ks }, { k: 'kd', ad: 'Kanal derinliği', yer: kis(e.kd / 10, 1), cok: 400, ...ks }], {}, o => {
    const Q = P.map(q => [...q]), koy = (c, i, v) => { const es = P[i][c]; Q[i][c] = v; for (const y of [-1, 1]) for (let j = i + y; j >= 0 && j < P.length && Math.abs(P[j][c] - es) < 1 && o[(c ? 'z' : 's') + j] == null; j += y) Q[j][c] = v; };
    P.forEach((q, i) => { if (o['s' + i] != null) koy(0, i, e.yz > 0 ? ke.a + o['s' + i] : ke.b - o['s' + i]); if (o['z' + i] != null) koy(1, i, o['z' + i]); }); if (Q.every((q, i) => !i || uzk(q, Q[i - 1]) < 5)) return 'Kanalın boyu sıfır olamaz.';
    yaz({ ...e, pt: dkPt(w, e.yz, Q), kw: o.kw || e.kw, kd: o.kd || e.kd }, elAd(e) + ' yeri ölçüldü'); secimUi(); tazele();
  }, { on: E('p.kucuk', 'Yalnız ölçtüğünü yaz. Aynı hizadaki noktalar birlikte kayar.') });
}
const dkMenu = e => menu(elAd(e), [['Yerini ve ölçüsünü yaz', () => dkDuzelt(e)], ['Boru çapı', () => olcAc(e)], ['Duvara karşıdan bak', () => dkGoster(e)], ['Sil', () => elSil([e]), 'tehlike']]);
function dkGoster(e) { ekranAc('uc'); if (!S3) return; if (b3.mod === 'ciz') ucMod('dis'); b3.kat = ''; b3.sec = e.id; ucTek(true); }

/* ---------- görüntü ---------- */
/* duvar kimliğine göre açılmış kanallar */
function dkTop(G, bs, bt, ciz1) { const M = new Map(); for (const e of (G.T || {}).boru || []) { if (!e.dv) continue; const v = a => ciz1 ? !!(e.as && e.as[a]) : bs(e, a); if (!['kanal', 'doseme', 'kablo', 'test', 'kapama'].some(v)) continue; const l = M.get(e.dv) || []; l.push({ e, kapali: ciz1 ? !!(e.as.kapama && e.as.kapama.t) : bt(e, 'kapama') }); M.set(e.dv, l); } return M; }

const dkPoli = P => P.map(p => p.map(acK));
/* duvarı kanallarıyla kurar. o: {z, h, s0, s1, ac: boşluklar [a, b, alt, üst], renk, al, sec, parla} */
function dkDuvar(M, w, L1, o) {
  let net; const kare = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], kes = (f, ...x) => PC()[f](...x), hal = r => [rnd(r)];
  try { net = o.ac.length ? kes('difference', hal(kare(o.s0, o.s1, 0, o.h)), ...o.ac.map(a => hal(kare(...a)))) : [hal(kare(o.s0, o.s1, 0, o.h)).map(r => [...r, r[0]])]; } catch (e) { return false; }
  const der = yz => { const l = L1.filter(k => k.e.yz === yz); return l.length ? Math.min(w.w * .42, Math.max(...l.map(k => k.e.kd))) : 0; }, koyu = o.renk.map(v => v * .45 | 0), d1 = der(1), d2 = der(-1);
  /* yüzey parçası: t0-t1 duvar ekseninden uzaklık */
  const levha = (P, yz, t0, t1, renk, id, dol) => {
    const f = dkYuz(w, yz), v = (q, t) => { const p = f.y(q[0], t); return [p[0] / 1000, (o.z + q[1]) / 1000, p[1] / 1000]; }, kr = renk.map(x => x * .55 | 0);
    for (const H of P) { const F = [], h = [], N = H.flat(); for (const r of H) { if (F.length) h.push(F.length / 2); for (const p of r) F.push(p[0], p[1]); } const T = earcut(F, h); for (let i = 0; i < T.length; i += 3) M.uc(v(N[T[i]], t1), v(N[T[i + 1]], t1), v(N[T[i + 2]], t1), renk, o.al, id); if (dol) for (const r of H) r.forEach((a, i) => { const b = r[(i + 1) % r.length]; M.dort(v(a, t0), v(b, t0), v(b, t1), v(a, t1), renk, o.al, id); M.cizgi(v(a, t1), v(b, t1), kr); }); }
  };
  try {
    const f = dkYuz(w, 1), cek = dkPoli(net), q1 = w.w / 2 - d1, q2 = -w.w / 2 + d2;
    levha(cek, 1, q2, q1, o.renk, w.id, true); levha(cek, -1, -q1, -q2, o.renk, w.id, false);
    for (const [yz, d] of [[1, d1], [-1, d2]]) {
      const l = L1.filter(k => k.e.yz === yz); if (!l.length) continue; const t1 = w.w / 2, t0 = t1 - d, Q = l.map(k => dkKare(dkSZ(k.e, w), k.e.kw).map(hal));
      levha(dkPoli(kes('difference', net, ...Q.flat())), yz, t0, t1, o.renk, w.id, true);
      l.forEach((k, i) => { const P = dkPoli(kes('intersection', net, Q[i].length > 1 ? kes('union', ...Q[i]) : Q[i][0])); if (k.kapali) levha(P, yz, t0, t1 + 1, o.sec(k.e, [176, 170, 160]), k.e.id, true); else levha(P, yz, t0, t0 + 1, o.sec(k.e, koyu), k.e.id, false); if (o.parla(k.e)) for (const H of P) for (const r of H) r.forEach((a, n) => { const b = r[(n + 1) % r.length], y = dkYuz(w, yz), v = p => { const q = y.y(p[0], t1 + 4); return [q[0] / 1000, (o.z + p[1]) / 1000, q[1] / 1000]; }; M.cizgi(v(a), v(b), [232, 89, 12], 255); }); });
    }
  } catch (e) { console.warn('kanal', e); return false; } return true;
}
/* açık kanalın üstüne sıva çizilmez */
function dkSiva(M, a, b, n, k, z, z0, z1, del, D, renk, id, al1) {
  const L = uzk(a, b), d = bir(a, b), Q = []; for (const [wid, l] of D) { const w = al(wid); if (!w) continue; const c = bir(w.a, w.b); if (Math.abs(c[0] * d[1] - c[1] * d[0]) > .05) continue; for (const q of l) { if (q.kapali) continue; const p = q.e.pt[0]; if (Math.abs((p[0] - a[0]) * d[1] - (p[1] - a[1]) * d[0]) > 30) continue; Q.push(...dkKare(q.e.pt.map(p => [(p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1], z + (p[2] || 0)]), q.e.kw)); } }
  if (!Q.length) return false; try { const kare = (x0, x1, y0, y1) => [rnd([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])], P = dkPoli(PC().difference(kare(0, L, z0, z1), ...del.map(q => kare(...q)), ...Q.map(r => [rnd(r)]))), v = q => [(a[0] + d[0] * q[0] + n[0] * k) / 1000, q[1] / 1000, (a[1] + d[1] * q[0] + n[1] * k) / 1000]; for (const H of P) { const F = [], h = [], N = H.flat(); for (const r of H) { if (F.length) h.push(F.length / 2); for (const p of r) F.push(p[0], p[1]); } const T = earcut(F, h); for (let i = 0; i < T.length; i += 3) M.uc(v(N[T[i]]), v(N[T[i + 1]]), v(N[T[i + 2]]), renk, al1, id); } } catch (e) { return false; } return true;
}
/* kanalın içindeki boru; kablo çekilmişse uçlarından kablo çıkar */
function dkBoru(M, e, w, z, renk, kablo) {
  const f = dkYuz(w, e.yz), d = Math.min(w.w * .42, e.kd), cap = Math.min(d, Math.max(e.cap, e.kw * .55)), t = w.w / 2 - d + cap / 2 + 2, P = dkSZ(e, w).map(([s, h]) => { const p = f.y(s, t); return [p[0] / 1000, (z + h) / 1000, p[1] / 1000]; }); M.boru(P, cap, renk.map(v => Math.round(v + (255 - v) * .35)), e.id); if (!kablo) return;
  for (const [i, j] of [[0, 1], [P.length - 1, P.length - 2]]) { const a = P[i], y = P[j] ? Math.sign(a[1] - P[j][1]) : 0; [[122, 74, 40], [30, 90, 200], [60, 160, 60]].forEach((r, n) => { const x = (n - 1) * .02, u = [a[0] + f.d[0] * x, a[1] + y * .01, a[2] + f.d[1] * x], v = [u[0] + f.n[0] * .12 + f.d[0] * x, u[1] + y * .03, u[2] + f.n[1] * .12 + f.d[1] * x]; M.cizgi(a, u, r); M.cizgi(u, v, r); }); }
}
/* duvarın üstündeki kasalar ve prizler */
const dkNoklar = w => kt(w.k, 'nokta').filter(n => [1, -1].some(yz => { const f = dkYuz(w, yz), p = [n.x, n.y], s = f.s(p); return Math.abs(f.t(p) - w.w / 2) < 60 && s > -5 && s < f.L + 5; }));
/* seçili kanalın ölçüleri: boylar, köşeye uzaklık, yerden yükseklik */
function dkOlcuL(e) {
  const w = al(e.dv), o = [], z = katZ(e.k), P = dkSZ(e, w), y = s => dkYuz(w, e.yz).y(s, w.w / 2 + 10), ek = (a, b, s, c) => o.push([[...y(a[0]), z + a[1]], [...y(b[0]), z + b[1]], s, c]), ke = dkKe(w, e.yz, P[0][0]);
  P.slice(1).forEach((q, i) => { const p = P[i]; if (uzk(p, q) < 30) return; ek(p, q, uzk(p, q) < 1000 ? cm(uzk(p, q)) : mt(uzk(p, q)), 0); const ds = Math.abs(p[0] - q[0]), dz = Math.abs(p[1] - q[1]); if (ds < 2) { const k = dkKose(ke, e.yz, q[0]), h = Math.min(p[1], q[1]) + dz * .25; if (k[1] > 20) ek([k[2], h], [q[0], h], cm(k[1]), 1); if (Math.min(p[1], q[1]) > 20) ek([q[0], 0], [q[0], Math.min(p[1], q[1])], cm(Math.min(p[1], q[1])), 1); } else if (dz < 2 && p[1] > 20) { const m = p[0] + (q[0] - p[0]) * .35; ek([m, 0], [m, p[1]], cm(p[1]), 1); } }); return o;
}
/* çizilirken görünen çizgi ve ölçüler */
function dkOniz(iz, cizgi) {
  const w = al(DK.dv); if (!w) return; const f = dkYuz(w, DK.yz), z = katZ(w.k), n = q => [...f.y(q[0], w.w / 2 + 12), z + q[1]], r = '#e8590c', L = [...DK.p, ...(DK.im || [])];
  for (const [a, b] of [[[DK.ke.a, 0], [DK.ke.b, 0]], [[DK.ke.b, 0], [DK.ke.b, f.h]], [[DK.ke.b, f.h], [DK.ke.a, f.h]], [[DK.ke.a, f.h], [DK.ke.a, 0]]]) cizgi(n(a), n(b), '#2350a9', 1.5);
  if (!L.length) { if (!sec.length) { const a = iz(n([(DK.ke.a + DK.ke.b) / 2, f.h])); if (a) yazi(mt(DK.ke.b - DK.ke.a) + ' × ' + mt(f.h), a[0], a[1] - 12, { b: 13, r: '#1c3f94' }); } return; }
  const son = L[L.length - 1], k = dkKose(DK.ke, DK.yz, son[0]), p = iz(n(son)); if (k[1] > 20) cizgi(n([k[2], son[1]]), n(son), '#8a2be2', 1.2); if (son[1] > 20) cizgi(n([son[0], 0]), n(son), '#8a2be2', 1.2);
  L.forEach((q, i) => { const m = cizgi(n(L[Math.max(0, i - 1)]), n(q), r, 3.5, true); if (i && m && m[2] > 34) yazi(uzk(L[i - 1], q) < 1000 ? cm(uzk(L[i - 1], q)) : mt(uzk(L[i - 1], q)), m[0], m[1] - 13, { b: 14, zor: true, r: '#c0430a' }); });
  if (p) yazi(k[0] + ' ' + cm(k[1]) + '\nyerden ' + cm(son[1]), p[0] + (p[0] > S3.c.clientWidth - 130 ? -62 : 62), p[1] + 22, { b: 14, zor: true, r: '#6a1fb0' });
}
