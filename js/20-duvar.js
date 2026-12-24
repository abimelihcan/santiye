'use strict';
/* Duvarda açılan kanal (yalnız kontrolör tarafı çizer).
   Kanal, boru kaydıdır (tavan betonundaki boru da: bt 1); fazladan alanları: dv duvarın kimliği, yz duvarın yüzü (1 veya -1), kw ve kd kanalın genişliği ve derinliği (mm).
   pt noktaları duvarın yüzündedir. Duvarın üstünde çalışırken [s, z] kullanılır: s duvarın a ucundan uzaklık, z döşemeden yükseklik. */
IK.kanal = 'M4 4h16v16H4zM9 4v9h7v7M12 4v6h7';
IK.tavan = 'M3 5h18v5H3zM7 10v3h10v-3M12 13v3M9 19h6';
IPU.kanal = 'Kanalın olduğu duvara dokun, duvar karşına gelir.';
let DK = null; /* {dv, yz, ke: yüzün görünen kısmı, p: noktalar, im: ön izleme, nok: koyulacak kasa cinsi} */
const dkYer = () => ({ c: 'elektrik', cap: 20, w: 40, d: 40, as: 'kanal', eg: 0, egT: 1, asT: 'doseme', ...(A.yer.kanal || {}) });
const dkYerYaz = o => { A.yer.kanal = { ...dkYer(), ...o }; ayarYaz(); secimUi(); S3 && S3.ciz(); };
const dkYak = () => !!DK && arac === 'kanal' && ekran === 'uc' && b3.mod === 'ciz';
const dkVar = () => !!DK && !!al(DK.tv ? DK.k : DK.dv), dkEg = () => DK && DK.tv ? dkYer().egT : dkYer().eg;
/* tavan (DK.tv): boru tabliye betonunun ortasından geçer, noktalar plandaki [x, y] yeridir. Boru kaydında bt: 1 */
const tvZ = k => { const q = katE(k); return q.h - q.dk / 2; };
const dkIc = e => DK.tv ? !!e.bt && e.k === DK.k : e.dv === DK.dv && e.yz === DK.yz;
const dkDuz = e => e.dv ? dkSZ(e, al(e.dv)) : e.pt.map(p => [p[0], p[1]]).filter((p, i, L) => !i || uzk(p, L[i - 1]) > 1);
/* tavandaki borunun ucu lambaya, buata veya duvardaki kanala iner */
const tvPt = P => { const H = dkHedef(), z = Math.round(tvZ(DK.k)), o = P.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10, z]), in1 = p => { const h = H.find(h => h.z != null && uzk(h.q, p) < 2); return h ? [[p[0], p[1], h.z]] : []; }; return [...in1(o[0]), ...o, ...in1(o[o.length - 1])]; };

/* ---------- duvar yüzü ---------- */
function dkYuz(w, yz) { const L = uzk(w.a, w.b) || 1, d = bir(w.a, w.b), n = [-d[1] * yz, d[0] * yz]; return { L, d, n, h: duvarH(w), y: (s, t = w.w / 2) => [w.a[0] + d[0] * s + n[0] * t, w.a[1] + d[1] * s + n[1] * t], s: p => (p[0] - w.a[0]) * d[0] + (p[1] - w.a[1]) * d[1], t: p => (p[0] - w.a[0]) * n[0] + (p[1] - w.a[1]) * n[1] }; }
const dkSZ = (e, w) => { const f = dkYuz(w, e.yz); return e.pt.map(p => [f.s(p), p[2] || 0]); };
const dkPt = (w, yz, P) => { const f = dkYuz(w, yz); return P.map(([s, z]) => [...f.y(s).map(v => Math.round(v * 10) / 10), Math.round(z)]); };
/* dik dönüş köşeli, eğri dönüş yuvarlak birleşir */
const dkKare = (P, w) => { const o = [], dik = (a, b, c) => { if (!a || !c) return true; const u = bir(a, b), v = bir(b, c); return Math.abs(u[0] * v[0] + u[1] * v[1]) < .05; }; P.slice(1).forEach((q, i) => { const p = P[i], x = dik(P[i - 1], p, q); o.push(cizR(p, q, w, x ? w / 2 : 0, dik(p, q, P[i + 2]) ? w / 2 : 0)); if (!x) o.push(yuvR(p[0], p[1], w / 2, 12)); }); return o; };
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
function dkBas(w, yz, s, p = []) { sec = []; DK = { dv: w.id, yz, ke: dkKe(w, yz, s), p, ad: [], im: null, nok: null }; $('ucCiz').hidden = true; secimUi(); dkBak(w, yz, DK.ke); ucKur(); }
/* araç bırakılınca bina yeniden görünür */
function dkBirak() { DK = null; if (ekran === 'uc' && S3 && b3.mod === 'ciz') { $('ucCiz').hidden = false; ucSigdir(); S3.cam.yaw = -.35; S3.cam.pit = -.95; } }
/* tavana yukarıdan bakış, plan gibi durur */
function tvBas() {
  if (!al(A.kat)) return; sec = []; DK = { tv: 1, k: A.kat, p: [], ad: [], im: null, nok: null }; $('ucCiz').hidden = true; secimUi();
  const P = []; for (const e of kg(A.kat).L || []) { const z = izd(e, kg(A.kat)); if (z && e.tip !== 'kazi') P.push(...z[0]); } const b = P.length ? kutuR(P) : [0, 0, 10000, 8000], bar = ucBar(), H = S3.c.clientHeight || 1; DK.bar = bar;
  S3.t = [(b[0] + b[2]) / 2000, (katZ(A.kat) + tvZ(A.kat)) / 1000, (b[1] + b[3]) / 2000]; S3.cam.yaw = 0; S3.cam.pit = -1.55; S3.mat();
  S3.cam.uz = Math.max(3, (b[2] - b[0]) / 2000 * S3.fv / S3.as * 1.15, (b[3] - b[1]) / 2000 * S3.fv * 1.15 / Math.max(.35, 1 - (bar + 90) / H)); S3.t[2] -= 50 / H * S3.cam.uz / S3.fv;
  ucKur(); bildir('Tavana plan gibi yukarıdan bakıyorsun. Borunun başladığı ve bittiği yere dokun.', 6000);
}
function dkGit(yon) {
  const q = dkKomsu(yon); if (!q) return bildir('O yanda bitişik duvar yok.');
  const son = DK.p[DK.p.length - 1], z = son && son[1], uc = yon * DK.yz > 0 ? DK.ke.b : DK.ke.a;
  if (son) { if (Math.abs(son[0] - uc) > 1) DK.p.push([uc, z]); if (DK.p.length > 1) dkBitir(true); }
  const ke = dkKe(q.w, q.yz, q.s), sk = dkYuz(q.w, q.yz).s(q.kose), k = Math.abs(sk - ke.a) < Math.abs(sk - ke.b) ? ke.a : ke.b;
  dkBas(q.w, q.yz, q.s, son ? [[k, z]] : []); if (son) bildir('Kanal köşeden dönüyor, bu duvarda devam et.');
}

/* ---------- noktalar ---------- */
function dkNokta(x, y) {
  if (!dkVar()) return null; const o = S3.goz(), d = S3.isin(x, y);
  if (DK.tv) { const L = ((katZ(DK.k) + tvZ(DK.k)) / 1000 - o[1]) / d[1]; return L > 0 && L < 400 ? [(o[0] + d[0] * L) * 1000, (o[2] + d[2] * L) * 1000] : null; }
  const w = al(DK.dv), f = dkYuz(w, DK.yz), q = f.y(0), pay = d[0] * f.n[0] + d[2] * f.n[1]; if (Math.abs(pay) < 1e-6) return null;
  const t = ((q[0] / 1000 - o[0]) * f.n[0] + (q[1] / 1000 - o[2]) * f.n[1]) / pay; if (!(t > 0)) return null;
  return [f.s([(o[0] + d[0] * t) * 1000, (o[2] + d[2] * t) * 1000]), (o[1] + d[1] * t) * 1000 - katZ(w.k)];
}
/* bu yüzdeki kasalar: [nokta, yeri] */
function dkKasalar() { if (DK.tv) return kt(DK.k, 'nokta').filter(nokT).map(n => [n, [n.x, n.y]]); const w = al(DK.dv), f = dkYuz(w, DK.yz); return kt(w.k, 'nokta').filter(n => !nokT(n) && Math.abs(f.t([n.x, n.y]) - w.w / 2) < 60).map(n => [n, [f.s([n.x, n.y]), n.z]]).filter(([, q]) => q[0] >= DK.ke.a - 5 && q[0] <= DK.ke.b + 5); }
/* parmağın yapışacağı yerler. son: kanal burada biter, z: tavandaki boru buraya iner */
function dkHedef() {
  const L = dkKasalar().map(([n, q]) => ({ q, son: 1, z: n.z, r: n.bo ? n.bo.c / 2 : 45 }));
  if (DK.tv) { const h = NETH(DK.k); for (const e of kt(DK.k, 'boru')) if (e.dv) { for (const p of [e.pt[0], e.pt[e.pt.length - 1]]) if (p[2] > h - 80) L.push({ q: [p[0], p[1]], son: 1, z: p[2] }); } else if (e.bt) L.push(...dkDuz(e).map(q => ({ q }))); return L; }
  const w = al(DK.dv), f = dkYuz(w, DK.yz); for (const e of kt(w.k, 'boru')) { if (dkIc(e)) L.push(...dkSZ(e, w).map(q => ({ q }))); if (e.bt) for (const p of [e.pt[0], e.pt[e.pt.length - 1]]) if (Math.abs(f.t(p)) < w.w / 2 + 60) L.push({ q: [f.s(p), f.h], son: 1 }); }
  return L.filter(h => h.q[0] >= DK.ke.a - 5 && h.q[0] <= DK.ke.b + 5);
}
const dkPay = () => 18 * S3.cam.uz * 1000 / (S3.fv * S3.c.clientHeight / 2), dkSik = q => { if (DK.tv) return [...q]; const h = dkYuz(al(DK.dv), DK.yz).h, k = (v, a, b) => Math.max(a, Math.min(b, v)); return [k(q[0], DK.ke.a, DK.ke.b), k(q[1], 0, h)]; };
/* parmağın yerinden çizilecek noktalar. Dik açılıda önceki noktadan yatay veya düşey gider; DK.vur yapıştığı hedeftir */
function dkTut(p, son) {
  const r = dkPay(), H = dkHedef(), eg = dkEg(); let q = dkSik(p), b = null, bd = 1e9;
  for (const h of H) { const d = uzk(h.q, p) / Math.max(r, h.r || 0); if (d < 1 && d < bd && !(son && uzk(h.q, son) < 1)) { bd = d; b = h; } } DK.vur = b;
  if (b) q = [...b.q]; else {
    const eks = son && !eg ? (Math.abs(q[0] - son[0]) >= Math.abs(q[1] - son[1]) ? 1 : 0) : -1; if (eks >= 0) q[eks] = son[eks];
    let ot = null; if (DK.tv && eks < 0) { let en = r; for (const w of kt(DK.k, 'duvar')) { const n = dogU(q, w.a, w.b); if (n.d < en) { en = n.d; ot = n.q; } } }
    if (ot) q = [...ot]; else for (const c of [0, 1]) { if (c === eks) continue; let y = null, yd = r * (eg && son ? .5 : .8); for (const v of [...H.map(h => h.q[c]), ...(eg && son ? [son[c]] : []), ...(DK.tv ? [] : c ? [0, dkYuz(al(DK.dv), DK.yz).h] : [DK.ke.a, DK.ke.b])]) if (Math.abs(v - q[c]) < yd) { yd = Math.abs(v - q[c]); y = v; } q[c] = y ?? Math.round(q[c] / 10) * 10; }
  }
  return dkDonus(son, q);
}
/* elle çizilen eğriyi az noktaya indirir */
function dkSade(P, t = 15) { if (P.length < 3) return P; let m = 0, k = 0; P.forEach((p, i) => { if (!i || i === P.length - 1) return; const d = dogU(p, P[0], P[P.length - 1]).d; if (d > m) { m = d; k = i; } }); return m <= t ? [P[0], P[P.length - 1]] : [...dkSade(P.slice(0, k + 1), t).slice(0, -1), ...dkSade(P.slice(k), t)]; }
/* iki nokta aynı hizada değilse araya dönüş koyar; yatay kısım yukarıda kalır */
const dkDonus = (son, q) => !son || dkEg() || Math.abs(son[0] - q[0]) < 1 || Math.abs(son[1] - q[1]) < 1 ? [q] : [son[1] >= q[1] ? [q[0], son[1]] : [son[0], q[1]], q];
function dkDokun(x, y) {
  if (DK && !dkVar()) DK = null;
  if (!DK) {
    const v = S3.vur(x, y), e0 = v && al(v[1]), w = e0 && e0.dv ? al(e0.dv) : e0; if (!w || w.tip !== 'duvar') return bildir('Bir duvara dokun.'); if (w.k !== A.kat) return bildir('Bu duvar ' + katE(w.k).ad + ' katında. Üstten o katı seç.');
    const o = S3.goz(), d = S3.isin(x, y), p = [(o[0] + d[0] * v[0]) * 1000, (o[2] + d[2] * v[0]) * 1000], f = dkYuz(w, 1), t = f.t(p), yz = Math.abs(t) > w.w * .3 ? Math.sign(t) : (o[0] * 1000 - w.a[0]) * f.n[0] + (o[2] * 1000 - w.a[1]) * f.n[1] > 0 ? 1 : -1;
    dkBas(w, yz, f.s(p)); return bildir('Kanalın başladığı, döndüğü ve bittiği yere dokun. Kasaya değince kendisi biter; bitirmek için son yere bir daha dokun veya Esc.', 6000);
  }
  const p = dkNokta(x, y); if (!p) return; if (DK.nok) return dkKasa(p); if (DK.sc) return dkSecAl(p);
  const son = DK.p[DK.p.length - 1]; if (son && uzk(son, p) < dkPay() * .7) return DK.p.length > 1 ? dkBitir() : undefined;
  dkEkle(dkTut(p, son)); if (dkYeter(son)) return dkBitir(); secimUi(); ucTaz();
}
const dkEkle = L => { DK.ad.push(DK.p.length); DK.p.push(...L); DK.im = null; sec = []; }, dkYeter = son => son && DK.p.length > 1 && DK.vur && DK.vur.son;
const dkSur = {
  bas: (x, y) => { DK.b = dkNokta(x, y); DK.yol = null; if (DK.sc && DK.b) dkTutBas(DK.b); },
  sur: (x, y) => {
    const p = dkNokta(x, y); if (!p || !DK.b || DK.nok) return; if (DK.sc) return dkTutSur(p); if (!DK.p.length) dkEkle(dkTut(DK.b, null)); const son = DK.p[DK.p.length - 1];
    if (dkEg() === 2) { const Y = DK.yol = DK.yol || [], s = Y[Y.length - 1] || son, q = dkSik(p); if (uzk(s, q) > 12) Y.push(q); DK.im = [...Y]; } else DK.im = dkTut(p, son); S3.ciz();
  },
  bit: () => {
    if (DK.sc) return dkTutBit(); const son = DK.p[DK.p.length - 1]; if (DK.yol && DK.yol.length) DK.im = [...dkSade([son, ...DK.yol]).slice(1, -1), ...dkTut(DK.yol[DK.yol.length - 1], son)];
    const im = DK.im; DK.yol = null; DK.b = null; if (im) { dkEkle(im); if (dkYeter(son)) return dkBitir(); } sec = []; secimUi(); S3.ciz();
  },
  birak: () => { DK.im = null; DK.yol = null; DK.onz = null; S3.ciz(); },
  uzer: (x, y) => { if (DK.nok || DK.sc || !DK.p.length) return; const p = dkNokta(x, y); if (p) { DK.im = dkTut(p, DK.p[DK.p.length - 1]); S3.ciz(); } }
};

/* ---------- geri alma ve Esc ---------- */
/* son dokunuşu geri alır; kanal yeni kaydedildiyse yeniden açar */
function dkGeri() {
  if (!dkYak()) return false; const s = DK.son, bas = () => { DK.p.length = DK.ad.length ? DK.ad.pop() : 0; DK.im = null; };
  if (DK.p.length) bas(); else if (s && al(s.id) && gerAl[gerAl.length - 1] === s.is) { geriGit(-1); DK.p = s.p; DK.ad = s.ad; DK.son = null; sec = []; bas(); } else return false;
  secimUi(); ucTaz(); return true;
}
/* Esc çizimden çıkarmaz: süren çizgiyi bitirir, yarım başlangıcı siler */
function dkEsc() {
  if (arac === 'kanal') {
    if (!DK) { aracSec('sec', true); return true; } DK.b = null; DK.yol = null; DK.onz = null; DK.im = null;
    if (DK.nok) DK.nok = null; else if (DK.p.length > 1) { dkBitir(); return true; } else if (DK.p.length) { DK.p = []; DK.ad = []; bildir('Başlangıç silindi, yeniden dokun.'); } else if (sec.length) sec = []; else if (DK.sc) DK.sc = 0; else bildir('Çıkmak için “' + (DK.tv ? 'Tavandan' : 'Duvardan') + ' çık” düğmesine bas.');
    secimUi(); ucTaz(); return true;
  }
  if (Cz && Cz.pts && Cz.pts.length) { if (arac === 'boru' && Cz.pts.length > 1) yolBitir(); else { Cz.pts.pop(); Cz.im = null; if (!Cz.pts.length) Cz = null; secimUi(); ciz(); } return true; } return false;
}

/* ---------- çizilmişi seçme, taşıma ---------- */
function dkBul(p) { const r = dkPay(); let b = null, bd = 1; for (const [n, q] of dkKasalar()) { const d = uzk(q, p) / Math.max(r, n.bo ? n.bo.c / 2 : 45) * .8; if (d < bd) { bd = d; b = n; } } if (b) return b; for (const e of kt(DK.tv ? DK.k : al(DK.dv).k, 'boru')) if (dkIc(e)) { const P = dkDuz(e); P.slice(1).forEach((q, i) => { const d = dogU(p, P[i], q).d / Math.max(r, (e.kw || 0) / 2); if (d < bd) { bd = d; b = e; } }); } return b; }
const dkSecAl = p => { const e = dkBul(p); sec = e ? [e.id] : []; if (!e) bildir('Kanala veya kasaya dokun.'); secimUi(); ucTaz(); };
const dkYeri = e => e.tip === 'nokta' ? [(dkKasalar().find(q => q[0].id === e.id) || [])[1]].filter(Boolean) : dkDuz(e);
/* i. nokta q yerine gider; dik köşe dik kalsın diye bitişik ara nokta da kayar */
const dkKay = (P, i, q) => P.map((a, n) => n === i ? q : Math.abs(n - i) === 1 && n > 0 && n < P.length - 1 ? a.map((v, c) => Math.abs(v - P[i][c]) < 1 ? q[c] : v) : a);
function dkTutBas(p) {
  let e = al(sec[0]); const r = dkPay() * 1.4, yk = e => { let i = -1, en = r; dkYeri(e).forEach((q, n) => { const d = uzk(q, p); if (d < en) { en = d; i = n; } }); return i; };
  let i = e ? yk(e) : -1; if (i < 0 && (e = dkBul(p))) { i = yk(e); sec = [e.id]; secimUi(); } DK.tut = i >= 0 ? { e, i } : null;
}
function dkTutSur(p) { const t = DK.tut; if (!t) return; const P = dkYeri(t.e), r = dkPay() * .6, k = [P[t.i - 1], P[t.i + 1], P[t.i]].filter(Boolean), q = dkSik(p).map((v, c) => { const y = k.find(a => Math.abs(a[c] - v) < r); return y ? y[c] : Math.round(v / 10) * 10; }); DK.onz = dkKay(P, t.i, q); S3.ciz(); }
function dkTutBit() {
  const t = DK.tut, Q = DK.onz; DK.tut = null; DK.onz = null; DK.b = null; if (!t || !Q) return S3.ciz(); const w = DK.tv ? null : al(DK.dv), pt = (e, P) => ({ ...e, pt: DK.tv ? tvPt(P) : dkPt(w, e.yz, P) });
  if (t.e.tip === 'boru') { if (Q.some((q, i) => i && uzk(q, Q[i - 1]) < 5)) return S3.ciz(); yaz(pt(t.e, Q), elAd(t.e) + ' yeri değişti'); }
  else { const es = dkYeri(t.e)[0], q = Q[0], [x, y] = DK.tv ? q : dkYuz(w, DK.yz).y(q[0]), L = [{ ...t.e, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, z: DK.tv ? t.e.z : Math.round(q[1]) }], B = kt(t.e.k, 'boru').filter(e => dkIc(e) && dkDuz(e).some(p => uzk(p, es) < 2)).map(e => { const P = dkDuz(e); return [e, P.reduce((R, p, i) => uzk(p, es) < 2 ? dkKay(R, i, q) : R, P)]; }); K.set(t.e.id, L[0]); try { for (const [e, P] of B) L.push(pt(e, P)); } finally { K.set(t.e.id, t.e); } yaz(L, elAd(t.e) + ' yeri değişti'); }
  secimUi(); ucTaz();
}

/* ---------- kasa, buat ---------- */
/* bo: {y: 1 yuvarlak, c: çap veya kenar (mm)}; alanı olmayan eski kasa kare kalır */
const KASA = { buat: 65, priz: 65, anahtar: 65, veri: 65, lamba: 65 };
const boY = c => ({ y: 1, c: KASA[c], ...((A.yer.kasa || {})[c] || {}) });
const dkBo = (tip, g) => tip === 'nokta' && g && KASA[g.c] && kontM() ? { bo: boY(g.c) } : {};
const boAd = b => !b ? 'Kasa ölçüsü' : b.y ? 'Yuvarlak Ø' + kis(b.c) + ' mm' : 'Kare ' + kis(b.c / 10, 1) + '×' + kis(b.c / 10, 1) + ' cm';
function boAc(c, e) {
  const koy = b => { A.yer.kasa = { ...(A.yer.kasa || {}), [c]: b }; ayarYaz(); if (e) yaz({ ...al(e.id), bo: b }, elAd(e) + ' ölçüsü'); if (ekran === 'plan' || b3.mod === 'ciz') secimUi(); else ucBilgi(); if (ekran === 'plan') ciz(); else ucKur(); };
  menu(NOK[c][0] + ' kasası', [...[60, 65, 70, 80, 100, 120].map(v => ({ y: 1, c: v })), ...[80, 100, 150].map(v => ({ y: 0, c: v }))].map(b => [boAd(b), () => koy(b)]).concat([['Başka ölçü yaz', () => formP(NOK[c][0] + ' kasası', [{ k: 'y', ad: 'Biçimi', tip: 'sec', sec: [['1', 'Yuvarlak'], ['0', 'Kare']] }, { k: 'c', ad: 'Çapı veya kenarı', bir: 'mm', tip: 'sayi', zor: true, en: 20, cok: 600 }], { y: '1', c: (e && e.bo || boY(c)).c }, o => koy({ y: +o.y, c: o.c }), { evet: 'Tamam' })]]));
}
const dkCins = () => DK.tv ? ['lamba', 'buat'] : Object.keys(NOK).filter(k => NOK[k][2] != null && ELEK(dkYer().c) === ELEK(NOK[k][1]));
/* çizginin ucuna kasa koyar ve bitirir */
function dkUcKasa() { menu('Ucunda ne var?', dkCins().map(k => [NOK[k][0], () => { DK.nok = k; dkKasa(DK.p[DK.p.length - 1], true); if (DK.p.length > 1) dkBitir(); else { secimUi(); ucTaz(); } }])); }
/* tavandaki noktanın en yakın iki duvar yüzüne uzaklığı */
function tvUz(p) { const o = [], R = ['duvar', 'perde', 'kolon'].flatMap(t => kt(DK.k, t).map(w => izd(w, kg(DK.k))[0])); if (R.some(r => icR(p, r))) return o; for (const c of [0, 1]) { const k = 1 - c; let en = null; for (const r of R) r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if ((a[k] > p[k]) === (b[k] > p[k])) return; const v = a[c] + (b[c] - a[c]) * (p[k] - a[k]) / (b[k] - a[k]), d = Math.abs(v - p[c]); if (!en || d < en[0]) en = [d, c ? [p[0], v] : [v, p[1]]]; }); if (en && en[0] > 15) o.push(en); } return o; }
/* priz, buat gibi kasayı dokunulan yüksekliğe koyar */
function dkKasa(p, tam) {
  const c = DK.nok, q = tam ? p : dkTut(p, null)[0], w = al(DK.dv), [x, y] = DK.tv ? q : dkYuz(w, DK.yz).y(q[0]), e = yeniEl('nokta', { c, x, y, z: DK.tv ? NETH(DK.k) : q[1], ...(DK.tv && c === 'buat' ? { tv: 1 } : {}) }); if (!e.as.altyapi) e.as = { ...e.as, altyapi: { t: A.gun } }; yaz(e, elAd(e) + ' koyuldu'); DK.nok = null;
  if (DK.tv) bildir(NOK[c][0] + ' tavana koyuldu.'); else { const k = dkKose(DK.ke, DK.yz, q[0]); bildir(NOK[c][0] + ': ' + k[0] + ' ' + cm(k[1]) + ', yerden ' + cm(q[1]) + '.'); } if (!tam) { secimUi(); ucTaz(); }
}

/* ---------- kaydetme ---------- */
function dkBitir(sus) {
  const w = al(DK.dv), y = dkYer(), P = [], p0 = DK.p, a0 = DK.ad; for (const q of DK.p) { const a = P[P.length - 1], b = P[P.length - 2]; if (a && uzk(a, q) < 5) continue; if (b && Math.abs((a[0] - b[0]) * (q[1] - a[1]) - (a[1] - b[1]) * (q[0] - a[0])) < 1 && (a[0] - b[0]) * (q[0] - a[0]) + (a[1] - b[1]) * (q[1] - a[1]) > 0) P.pop(); P.push(q); }
  if (P.length < 2) { DK.p = []; DK.ad = []; secimUi(); S3.ciz(); return sus ? null : bildir('En az iki yere dokun.'); }
  const e = yeniEl('boru', DK.tv ? { c: y.c, cap: y.cap, bt: 1, pt: tvPt(P) } : { c: y.c, cap: y.cap, dv: w.id, yz: DK.yz, kw: y.w, kd: y.d, pt: dkPt(w, DK.yz, P) }), L = asL(e), i = Math.max(0, L.indexOf(DK.tv ? y.asT : y.as)), s = al(A.sid); e.as = { ...e.as };
  L.forEach((a, n) => { if (n > i) delete e.as[a]; else if (!e.as[a] && (a !== 'test' || n === i)) e.as[a] = { t: A.gun }; });
  const D = [e]; if (w && !basladi(w, 'orgu')) D.push({ ...w, as: { ...w.as, orgu: { t: s.bas ? s.bas.g : A.gun, dev: 1 } } });
  yaz(D, elAd(e) + ' çizildi'); DK.son = { id: e.id, p: p0, ad: a0, is: gerAl[gerAl.length - 1] }; DK.p = []; DK.ad = []; DK.im = null; sec = [e.id]; secimUi(); ucTaz(); if (!sus) bildir(elAd(e) + ' kaydedildi, ' + mt(yolB(e)) + '. Yenisi için başladığı yere dokun.'); return e;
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
  const y = dkYer(), tv = DK && DK.tv, L = asL({ tip: 'boru', c: y.c, bt: tv }), ka = tv ? 'asT' : 'as', oz = HAT[y.c][0] + ', Ø' + kis(y.cap) + (tv ? '' : ', kanal ' + kis(y.w / 10, 1) + '×' + kis(y.d / 10, 1) + ' cm'); if (DK && !dkVar()) DK = null;
  if (!DK) return goster(E('b', 'Duvarda kanal'), E('span', IPU.kanal), dug('Tavandan geçen boru', tvBas), dug(oz, dkAyar, '', 'ayar'), dug('Vazgeç', () => aracSec('sec', true)));
  if (DK.nok) return goster(E('b', NOK[DK.nok][0]), E('span', (tv ? 'Tavanda' : 'Duvarda') + ' koyacağın yere dokun.'), KASA[DK.nok] && dug(boAd(boY(DK.nok)), () => boAc(DK.nok), '', 'ayar'), dug('Vazgeç', () => { DK.nok = null; secimUi(); }));
  const e = al(sec[0]), n = DK.p.length, kom = tv ? [] : [-1, 1].map(n => dkKomsu(n)), cik = dug(tv ? 'Tavandan çık' : 'Duvardan çık', () => { if (DK.p.length > 1) dkBitir(true); if (DK.tv) return aracSec('sec', true); sec = []; dkBirak(); secimUi(); ucKur(); });
  const duz = e && [e.tip === 'nokta' ? KASA[e.c] && dug(boAd(e.bo), () => boAc(e.c, e), '', 'ayar') : e.dv && dug('Yerini ölç', () => dkDuzelt(e), '', 'lazer'), dug('Sil', () => elSil([e]), 'tehlike')];
  if (DK.sc) return goster(E('b', e ? elAd(e) : 'Seç, taşı'), E('span', e ? 'Noktasından tutup sürükle.' : 'Kanala veya kasaya dokun.'), duz, dug('Çizmeye dön', () => { DK.sc = 0; sec = []; secimUi(); ucTaz(); }, 'ana'));
  goster(E('div.cipler.bura', E('span', 'Şu anki hali:'), L.map(a => E('button.cip', { type: 'button', 'aria-pressed': String(y[ka] === a), onclick: () => dkYerYaz({ [ka]: a }) }, DKA[a]))),
    n > 1 && dug('Bitir', () => dkBitir(), 'ana'), n > 0 && dug('Ucuna kasa koy', dkUcKasa), (n > 0 || e && DK.son && DK.son.id === e.id) && dug('Son noktayı sil', dkGeri),
    !n && duz, E('select', { 'aria-label': 'Çizgi', onchange: v => { dkYerYaz({ [tv ? 'egT' : 'eg']: +v.target.value }); if (+v.target.value === 2) bildir('Parmağını kanal boyunca sürükle.'); } }, ['Dik açılı', 'Çapraz', 'Serbest elle'].map((a, i) => new Option('Çizgi: ' + a, i, false, dkEg() === i))),
    !n && dug('Kasa koy', () => menu('Ne koyacaksın?', dkCins().map(k => [NOK[k][0], () => { DK.nok = k; DK.p = []; secimUi(); S3.ciz(); }]))), dug('Ölçüyle çiz', dkOlcu, '', 'lazer'), !n && dug('Seç, taşı', () => { DK.sc = 1; secimUi(); S3.ciz(); }),
    kom[0] && dug('Soldaki duvar', () => dkGit(-1), '', 'sol'), kom[1] && dug('Sağdaki duvar', () => dkGit(1), '', 'sag'),
    !n && dug('Diğer', () => menu(tv ? 'Tavanda boru' : 'Duvarda kanal', [['Cinsi ve ölçüsü: ' + oz, dkAyar], !tv && ['Duvarın öbür yüzü', () => { const w = al(DK.dv); dkBas(w, -DK.yz, (DK.ke.a + DK.ke.b) / 2); }], !tv && ['Tavandan geçen boru', tvBas]]), '', 'daha'), cik);
}
function dkAyar() { const y = dkYer(); formP('Kanalın cinsi ve ölçüsü', [{ k: 'c', ad: 'Ne geçiyor?', tip: 'sec', sec: Object.entries(HAT).map(([k, v]) => [k, v[0]]), tam: true }, !(DK && DK.tv) && { k: 'w', ad: 'Kanal genişliği', bir: 'cm', tip: 'sayi', zor: true, en: 10, cok: 1000 }, !(DK && DK.tv) && { k: 'd', ad: 'Kanal derinliği', bir: 'cm', tip: 'sayi', zor: true, en: 5, cok: 400 }, { k: 'cap', ad: 'Boru çapı', bir: 'mm', tip: 'sayi', zor: true, en: 5, cok: 400 }], y, o => { dkYerYaz({ ...o, as: asL({ tip: 'boru', c: o.c }).includes(y.as) ? y.as : 'kanal' }); }, { evet: 'Tamam' }); }
function dkOlcu() {
  if (DK.tv) { const a = DK.p[DK.p.length - 1]; if (!a) return bildir('Önce borunun başladığı yere dokun.'); return formP('Ölçüyle çiz', [{ k: 'y', ad: 'Hangi yöne?', tip: 'sec', sec: [['0', 'Sağa'], ['1', 'Sola'], ['2', 'Yukarı'], ['3', 'Aşağı']] }, { k: 'm', ad: 'Ne kadar?', bir: 'cm', tip: 'sayi', zor: true, en: 10, cok: 50000 }], { y: '0' }, o => { const u = [[1, 0], [-1, 0], [0, -1], [0, 1]][+o.y]; dkEkle([[a[0] + u[0] * o.m, a[1] + u[1] * o.m]]); secimUi(); S3.ciz(); }, { evet: 'Çiz' }); }
  const w = al(DK.dv), h = dkYuz(w, DK.yz).h, son = DK.p[DK.p.length - 1], en = DK.ke.b - DK.ke.a, s2 = v => DK.yz > 0 ? DK.ke.a + v : DK.ke.b - v, ks = { bir: 'cm', tip: 'sayi', en: 0 };
  formP('Ölçüyle çiz', [!son && { k: 's1', ad: 'Başlangıç: soldaki köşeden', cok: en, zor: true, ...ks }, !son && { k: 'z1', ad: 'Başlangıç: yerden', cok: h, zor: true, ...ks }, { k: 's2', ad: 'Bitiş: soldaki köşeden', cok: en, yer: 'aynı', ...ks }, { k: 'z2', ad: 'Bitiş: yerden', cok: h, yer: 'aynı', ...ks }], {}, o => {
    if (o.s2 == null && o.z2 == null) return 'Bitişin uzaklığını veya yüksekliğini yaz.'; const a = son || [s2(o.s1), o.z1], b = [o.s2 == null ? a[0] : s2(o.s2), o.z2 == null ? a[1] : o.z2]; if (uzk(a, b) < 5) return 'Başlangıç ile bitiş aynı yer.';
    dkEkle([...(son ? [] : [a]), ...dkDonus(a, b)]); secimUi(); S3.ciz();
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
const dkNoklar = w => kt(w.k, 'nokta').filter(n => !nokT(n) && [1, -1].some(yz => { const f = dkYuz(w, yz), p = [n.x, n.y], s = f.s(p); return Math.abs(f.t(p) - w.w / 2) < 60 && s > -5 && s < f.L + 5; }));
/* seçili kanalın ölçüleri: boylar, köşeye uzaklık, yerden yükseklik */
function dkOlcuL(e) {
  const w = al(e.dv), o = [], z = katZ(e.k), P = dkSZ(e, w), y = s => dkYuz(w, e.yz).y(s, w.w / 2 + 10), ek = (a, b, s, c) => o.push([[...y(a[0]), z + a[1]], [...y(b[0]), z + b[1]], s, c]), ke = dkKe(w, e.yz, P[0][0]);
  if (P.length > 9) { const a = P[0], b = P[P.length - 1], m = P[P.length >> 1]; ek(m, m, mt(yolB(e)), 0); for (const q of [a, b]) { const k = dkKose(ke, e.yz, q[0]); if (k[1] > 20) ek([k[2], q[1]], q, cm(k[1]), 1); if (q[1] > 20) ek([q[0], 0], q, cm(q[1]), 1); } return o; }
  P.slice(1).forEach((q, i) => { const p = P[i]; if (uzk(p, q) < 30) return; ek(p, q, uzk(p, q) < 1000 ? cm(uzk(p, q)) : mt(uzk(p, q)), 0); const ds = Math.abs(p[0] - q[0]), dz = Math.abs(p[1] - q[1]); if (ds < 2) { const k = dkKose(ke, e.yz, q[0]), h = Math.min(p[1], q[1]) + dz * .25; if (k[1] > 20) ek([k[2], h], [q[0], h], cm(k[1]), 1); if (Math.min(p[1], q[1]) > 20) ek([q[0], 0], [q[0], Math.min(p[1], q[1])], cm(Math.min(p[1], q[1])), 1); } else if (dz < 2 && p[1] > 20) { const m = p[0] + (q[0] - p[0]) * .35; ek([m, 0], [m, p[1]], cm(p[1]), 1); } }); return o;
}
/* çizilirken görünen çizgi ve ölçüler */
function dkOniz(iz, cizgi) {
  if (!dkVar()) return; const tv = DK.tv, w = tv ? null : al(DK.dv), f = w && dkYuz(w, DK.yz), z = katZ(tv ? DK.k : w.k), n = tv ? q => [q[0], q[1], z + tvZ(DK.k)] : q => [...f.y(q[0], w.w / 2 + 12), z + q[1]], r = '#e8590c', L = DK.onz || [...DK.p, ...(DK.im || [])];
  if (!tv) for (const [a, b] of [[[DK.ke.a, 0], [DK.ke.b, 0]], [[DK.ke.b, 0], [DK.ke.b, f.h]], [[DK.ke.b, f.h], [DK.ke.a, f.h]], [[DK.ke.a, f.h], [DK.ke.a, 0]]]) cizgi(n(a), n(b), '#2350a9', 1.5);
  const hr = 9 / 18 * dkPay(); for (const [k, q] of dkKasalar()) { const R = Math.max(hr, k.bo ? k.bo.c / 2 : 45), c = i => [q[0] + R * Math.cos(i * Math.PI / 8), q[1] + R * Math.sin(i * Math.PI / 8)], v = sec[0] === k.id ? r : '#1c3f94'; for (let i = 0; i < 16; i++) cizgi(n(c(i)), n(c(i + 1)), v, 2); const a = iz(n(q)); if (a) yazi(NOK[k.c][3], a[0] - 17, a[1] - 12, { b: 13, zor: true, r: v }); }
  /* duvardaki kanalın tavana çıktığı, tavandaki borunun duvara indiği yerler */
  if (!DK.sc) for (const h of dkHedef()) if (h.son && h.r == null) cizgi(n(h.q), n(h.q), '#0f8b5f', 3.5, true);
  if (!L.length) { const e = DK.sc && al(sec[0]); if (e) for (const q of dkYeri(e)) cizgi(n(q), n(q), r, 3.5, true); if (!tv && !sec.length) { const a = iz(n([(DK.ke.a + DK.ke.b) / 2, f.h])); if (a) yazi(mt(DK.ke.b - DK.ke.a) + ' × ' + mt(f.h), a[0], a[1] - 12, { b: 13, r: '#1c3f94' }); } return; }
  const son = DK.tut && DK.onz ? L[DK.tut.i] : L[L.length - 1], p = iz(n(son)), boy = (a, b) => uzk(a, b) < 1000 ? cm(uzk(a, b)) : mt(uzk(a, b)), cok = L.length > 9;
  L.forEach((q, i) => { const m = cizgi(n(L[Math.max(0, i - 1)]), n(q), r, 3.5, !cok || !i || i === L.length - 1); if (!cok && i && m && m[2] > 34) yazi(boy(L[i - 1], q), m[0], m[1] - 13, { b: 14, zor: true, r: '#c0430a' }); });
  if (tv) { for (const [d, q] of tvUz(son)) { const m = cizgi(n(q), n(son), '#8a2be2', 1.2); if (m) yazi(cm(d), m[0], m[1] + 12, { b: 13, zor: true, r: '#6a1fb0' }); } return; }
  const k = dkKose(DK.ke, DK.yz, son[0]); if (k[1] > 20) cizgi(n([k[2], son[1]]), n(son), '#8a2be2', 1.2); if (son[1] > 20) cizgi(n([son[0], 0]), n(son), '#8a2be2', 1.2);
  if (p) yazi(k[0] + ' ' + cm(k[1]) + '\nyerden ' + cm(son[1]), p[0] + (p[0] > S3.c.clientWidth - 130 ? -62 : 62), p[1] + 22, { b: 14, zor: true, r: '#6a1fb0' });
}
/* yuvarlak veya kare kasa: duvarda n yönünde, tavanda aşağı bakar. m: kapağı takılmış */
function dkKutu(M, e, n, y, r, m) {
  const R = e.bo.c / 2, N = e.bo.y ? 24 : 4, u = n ? [-n[1], 0, n[0]] : [1, 0, 0], v = n ? [0, 1, 0] : [0, 0, 1], k = n ? [n[0], 0, n[1]] : [0, -1, 0], d = 14, kr = r.map(x => x * .5 | 0), ko = r.map(x => x * .6 | 0);
  const P = (i, q, t) => { const a = e.bo.y ? i * 2 * Math.PI / N : (i + .5) * Math.PI / 2, b = e.bo.y ? q : q * Math.SQRT2, c = Math.cos(a) * b, s = Math.sin(a) * b; return [0, 1, 2].map(j => ([e.x, y, e.y][j] + u[j] * c + v[j] * s + k[j] * t) / 1000); }, or = t => [0, 1, 2].map(j => ([e.x, y, e.y][j] + k[j] * t) / 1000);
  for (let i = 0; i < N; i++) { M.dort(P(i, R, 0), P(i + 1, R, 0), P(i + 1, R, d), P(i, R, d), r, 255, e.id); M.cizgi(P(i, R, d), P(i + 1, R, d), kr); if (m) M.uc(or(d), P(i, R, d), P(i + 1, R, d), r, 255, e.id); else { M.dort(P(i, R, d), P(i + 1, R, d), P(i + 1, R * .84, d), P(i, R * .84, d), r, 255, e.id); M.uc(or(4), P(i, R * .84, 4), P(i + 1, R * .84, 4), ko, 255, e.id); } }
}
