'use strict';
/* 3B'nin ikinci kısmı: eleman renkleri, kalıp geometrisi, gösterilecek hal, tek başına inceleme, ölçü yazıları, oynatma ve 3B üstünde çizim. */

/* ---------- renkler ----------
   Her türün kendi rengi vardır, cihazda durur (A.renk). A.renkM: 'tur' türüne göre, 'asama' son biten işe göre. */
const RNKAD = { kolon: 'Kolon', perde: 'Perde', kiris: 'Kiriş', doseme: 'Tabliye', temel: 'Temel', merdiven: 'Merdiven', duvar: 'Duvar', kalip: 'Kalıp', demir: 'Demir', kazi: 'Toprak', cati: 'Çatı' };
const RNKS = {
  Canlı: { kolon: '#2f74c0', perde: '#7a55b5', kiris: '#12a08f', doseme: '#b4cf7c', temel: '#8d7b6c', merdiven: '#d6608a', duvar: '#c8714f', kalip: '#e2bd80', demir: '#a8452c', kazi: '#b08a5c', cati: '#a2402d' },
  'Malzeme rengi': { kolon: '#a3a9b0', perde: '#969da5', kiris: '#b4b9be', doseme: '#c6cacd', temel: '#8f949a', merdiven: '#aeb3b8', duvar: '#c8714f', kalip: '#d8a45c', demir: '#a8452c', kazi: '#b08a5c', cati: '#a2402d' },
  'Renk körlüğüne uygun': { kolon: '#0072b2', perde: '#5b3a8c', kiris: '#e69f00', doseme: '#9ad3f0', temel: '#6b6b6b', merdiven: '#cc79a7', duvar: '#d55e00', kalip: '#f0e0a8', demir: '#7a2300', kazi: '#a58b6f', cati: '#7f3f2c' }
};
const RNK = t => (A.renk || {})[t] || RNKS.Canlı[t];
const asamaM = () => A.renkM === 'asama';
/* rengi beyaza doğru açar: f 1 tam renk, 0 beyaz */
const acikR = (h, f) => '#' + rgb(h).map(v => Math.round(255 - (255 - v) * f).toString(16).padStart(2, '0')).join('');
/* plandaki renk: iş ilerledikçe koyulaşır */
function planR(e, g) {
  if (asamaM() || !RNKS.Canlı[e.tip]) return null;
  const L = asL(e), n = L.filter(a => bitti(e, a, g)).length;
  if (!n && !L.some(a => basladi(e, a, g))) return null;
  return acikR(RNK(e.tip), .4 + .6 * n / L.length);
}
function renkAc() {
  const kutu = E('div.renkL');
  const yaz1 = () => { ayarYaz(); doldur(); tazele(); };
  function doldur() {
    kutu.replaceChildren(...Object.entries(RNKAD).map(([t, ad]) => {
      const i = E('input', { type: 'color', value: RNK(t), 'aria-label': ad + ' rengi' });
      i.onchange = () => { A.renk = { ...(A.renk || {}), [t]: i.value }; yaz1(); };
      return E('label', i, E('span', ad));
    }));
  }
  doldur();
  const mod = E('div.cipler'), modCiz = () => mod.replaceChildren(...[['tur', 'Türüne göre'], ['asama', 'Yapılan işe göre']].map(([k, ad]) =>
    E('button.cip', { type: 'button', 'aria-pressed': String(asamaM() === (k === 'asama')), onclick: () => { A.renkM = k; modCiz(); yaz1(); } }, ad)));
  modCiz();
  pencere({ ad: 'Renkler', ic: [
    E('p.kucuk', 'Türüne göre: kolon, kiriş ve tabliye ayrı renktedir, planda iş ilerledikçe renk koyulaşır. Yapılan işe göre: kalıp, demir, beton ayrı renktedir.'), mod,
    E('h3', 'Hazır renkler'), E('div.cipler', Object.entries(RNKS).map(([ad, r]) => dug(ad, () => { A.renk = { ...r }; yaz1(); }, 'cip'))),
    E('h3', 'Kendin seç'), kutu], dugme: [['Kapat', null, 'ana']] });
}

/* ---------- gösterilecek hal ----------
   Seçilen hal kayıtlara dokunmaz, yalnız binayı o aşamadaymış gibi gösterir. */
const EV0 = ['grobeton', 'yalitim', 'kazi'], EVB = [...EV0, 'dolgu', 'kalip', 'demir', 'beton', 'sokum'], EVD = [...EVB, 'orgu', 'kasa', 'dograma', 'karkas'];
const EVR = {
  yap: ['Yapıldığı kadar'], kalip: ['Boş kalıp', [...EV0, 'kalip']], kdemir: ['Kalıp ve demir', [...EV0, 'kalip', 'demir']], demir: ['Yalnız demir', [...EV0, 'demir']],
  beton: ['Kaba yapı', EVB], duvar: ['Duvarlar', EVD], tesisat: ['Tesisat', [...EVD, 'kanal', 'doseme', 'kablo', 'test', 'altyapi', 'montaj']],
  siva: ['Sıva ve şap', [...EVD, 'siva', 'sap', 'suyal', 'dsiva', 'catiyal', 'cam']], tam: ['Bitmiş hali', null]
};
const CIZEV = [...EVD, 'kanal', 'doseme', 'altyapi'];

/* ---------- kalıp ---------- */
const KLT = 27, KLK = 60; /* plywood ve kuşak kalınlığı, mm */
/* kirişin kolon ve perde yüzleri arasında kalan parçası */
const netM = new WeakMap();
function netKir(e) { const v = netM.get(e); if (v && v.kv === KV) return v.q; const q = netKir0(e); netM.set(e, { kv: KV, q }); return q; }
function netKir0(e) {
  const L = uzk(e.a, e.b) || 1; let u0 = 0, u1 = L; const d = bir(e.a, e.b);
  for (const t of ['kolon', 'perde']) for (const o of kt(e.k, t)) {
    const r = izd(o, kg(e.k))[0], X1 = [];
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], a = (p[0] - e.a[0]) * -d[1] + (p[1] - e.a[1]) * d[0], b = (q[0] - e.a[0]) * -d[1] + (q[1] - e.a[1]) * d[0];
      if ((a > 0) === (b > 0)) return;
      const f = a / (a - b); X1.push((p[0] + (q[0] - p[0]) * f - e.a[0]) * d[0] + (p[1] + (q[1] - p[1]) * f - e.a[1]) * d[1]);
    });
    if (X1.length < 2) continue;
    const s = Math.min(...X1), n = Math.max(...X1);
    if (s <= 1 && n > u0 && n < L) u0 = n; if (n >= L - 1 && s < u1 && s > 0) u1 = s;
  }
  if (u1 - u0 < 50) { u0 = 0; u1 = L; }
  const y = s => [e.a[0] + d[0] * s, e.a[1] + d[1] * s];
  return { a: y(u0), b: y(u1), L: u1 - u0 };
}
/* tabliye kalıbının tabanı: kiriş ve kolon yerleri açık kalır; kayıt değişmedikçe yeniden hesaplanmaz */
const tabM = new WeakMap();
function tabanP(e) {
  const v = tabM.get(e); if (v && v.kv === KV) return v.P;
  let P = [[e.r, ...(e.bos || [])]];
  const C = [...kt(e.k, 'kiris').map(b => cizR(b.a, b.b, b.w)), ...kt(e.k, 'kolon').map(c => izd(c)[0]), ...kt(e.k, 'perde').map(c => izd(c, kg(e.k))[0])];
  if (C.length && PC()) try { P = PC().difference(P[0].map(rnd), ...C.map(r => [rnd(r)])).map(p => p.map(acK)); } catch (x) { console.warn('kalıp', x); }
  tabM.set(e, { kv: KV, P }); return P;
}
function dikme(M, x, y, z0, z1, id, al) { if (z1 - z0 > 200) M.prizma([dikR(x, y, 60, 60)], z0, z1, [118, 130, 148], id, { al, kenar: false, alt: false, ust: false }); }
/* e: eleman, P: halkaları, z0-z1: betonun duracağı yer, zt: dikmelerin bastığı kot */
function kalipKur(M, e, P, z0, z1, zt, r, al = 255) {
  const k2 = r.map(v => v * .72 | 0), ek = (R, a, b, renk, kenar = true) => M.prizma([R], a, b, renk, e.id, { al, kenar });
  /* a-b kenarının dışına levha ve kuşak */
  const yuzK = (a, b, n, p0, p1, kusak) => {
    const L = uzk(a, b); if (L < 5) return; const d = bir(a, b), t = KLT, u = [a[0] - d[0] * (kusak ? t : 0), a[1] - d[1] * (kusak ? t : 0)], v = [b[0] + d[0] * (kusak ? t : 0), b[1] + d[1] * (kusak ? t : 0)], y = (p, s) => [p[0] + n[0] * s, p[1] + n[1] * s];
    ek([u, v, y(v, t), y(u, t)], p0, p1, r);
    if (kusak) for (let z = p0 + Math.min(250, (p1 - p0) / 3); z < p1 - 60; z += 600) ek([y(u, t), y(v, t), y(v, t + KLK), y(u, t + KLK)], z, z + 80, k2, false);
  };
  const cevreK = (R, ters, p0, p1, kusak) => { const yn = (alanIs(R) > 0 ? 1 : -1) * (ters ? -1 : 1); R.forEach((a, i) => { const b = R[(i + 1) % R.length], d = bir(a, b); yuzK(a, b, [d[1] * yn, -d[0] * yn], p0, p1, kusak); }); };
  if (e.tip === 'kolon' || e.tip === 'perde') return cevreK(P[0], false, z0, z1, true);
  if (e.tip === 'temel') return P.forEach((R, i) => cevreK(R, i > 0, z0, z1, true));
  if (e.tip === 'kiris') {
    const q = netKir(e), R = cizR(q.a, q.b, e.w), d = bir(q.a, q.b), n = [-d[1], d[0]];
    yuzK(R[0], R[1], n, z0 - KLT, z1, false); yuzK(R[3], R[2], [-n[0], -n[1]], z0 - KLT, z1, false);
    ek(R, z0 - KLT, z0, r);
    const s = Math.max(1, Math.round(q.L / 1200)); for (let i = 0; i <= s; i++) { const o = 150 + (q.L - 300) * i / s; dikme(M, q.a[0] + d[0] * o, q.a[1] + d[1] * o, zt, z0 - KLT, e.id, al); }
    return;
  }
  if (e.tip === 'doseme') {
    for (const p of tabanP(e)) {
      M.prizma(p, z0 - KLT, z0, r, e.id, { al });
      const b = kutuR(p[0]), nx = Math.max(1, Math.round((b[2] - b[0]) / 1300)), ny = Math.max(1, Math.round((b[3] - b[1]) / 1300));
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const c = [b[0] + (b[2] - b[0]) * (i + .5) / nx, b[1] + (b[3] - b[1]) * (j + .5) / ny]; if (icP(c, p)) dikme(M, c[0], c[1], zt, z0 - KLT, e.id, al); }
    }
    P.forEach((R, i) => cevreK(R, i > 0, z0 - KLT, z1, false));
  }
}
/* merdiven kalıbı: eğik taban, iki yan ve rıht tahtaları */
function merKalip(M, e, z, h, r, al, demir) {
  const n = e.n || 17, rh = h / n, L = uzk(e.a, e.b) || 1, d = bir(e.a, e.b), m = [-d[1], d[0]], t = e.d || 150, w = (s, y, v) => [(e.a[0] + d[0] * s + m[0] * y) / 1000, (z + v) / 1000, (e.a[1] + d[1] * s + m[1] * y) / 1000], g = e.w / 2, id = e.id;
  if (r) {
    M.dort(w(0, -g, -t), w(L, -g, h - t), w(L, g, h - t), w(0, g, -t), r, al, id);
    for (const y of [-g, g]) { M.dort(w(0, y, -t), w(L, y, h - t), w(L, y, h + 40), w(0, y, rh + 40), r, al, id); M.cizgi(w(0, y, rh + 40), w(L, y, h + 40)); M.cizgi(w(0, y, -t), w(L, y, h - t)); }
    for (let i = 0; i < n; i++) M.prizma([cizR([e.a[0] + d[0] * (i * L / n - KLT), e.a[1] + d[1] * (i * L / n - KLT)], [e.a[0] + d[0] * i * L / n, e.a[1] + d[1] * i * L / n], e.w)], z + i * rh, z + (i + 1) * rh, r, id, { al });
  }
  if (demir) for (let y = -g + 40; y <= g - 40; y += 150) M.cizgi(w(0, y, -t + 30), w(L, y, h - t + 30), rgb(RNK('demir')));
}

/* ---------- elemanın düşey aralığı ---------- */
function zAra(e) {
  const q = katE(e.k), z = katZ(e.k), H = e.boy || NETH(e.k);
  switch (e.tip) {
    case 'temel': return [z - e.d, z]; case 'kiris': return [z + q.h - e.h, z + NETH(e.k)]; case 'doseme': return [z + q.h - e.d, z + q.h]; case 'kazi': return [e.alt, e.ust];
    case 'merdiven': return [z, z + q.h]; case 'duvar': return [z, z + duvarH(e)]; case 'kapi': return [z, z + e.h]; case 'pencere': return [z + (e.pa || 0), z + (e.pa || 0) + e.h];
    case 'nokta': return [z + e.z, z + e.z]; case 'cati': return [z, z + e.h];
  }
  return [z, z + H];
}
/* seçili elemanın ölçü çizgileri: [uç, uç, yazı, cins]; mm, [x, y, kot] */
function olcuL(e) {
  const o = [], [z0, z1] = zAra(e), P = izd(e, kg(e.k)), ek = (a, b, za, zb, s, c = 0) => o.push([[a[0], a[1], za], [b[0], b[1], zb], s, c]);
  if (e.dv && al(e.dv)) return dkOlcuL(e);
  if (e.tip === 'boru') { e.pt.slice(1).forEach((p, i) => { const q = e.pt[i], z = katZ(e.k), L = Math.hypot(uzk(p, q), (p[2] || 0) - (q[2] || 0)); if (L > 50) ek(q, p, z + (q[2] || 0), z + (p[2] || 0), mt(L)); }); return o; }
  if (e.tip === 'oda') { const R = odaP(e); if (R) { R[0].forEach((p, i) => { const q = R[0][(i + 1) % R[0].length]; if (uzk(p, q) > 200) ek(p, q, z0 + 50, z0 + 50, mt(uzk(p, q))); }); ek(R[0][0], R[0][0], z0, z1, mt(z1 - z0)); } return o; }
  if (e.tip === 'nokta') { ek([e.x, e.y], [e.x, e.y], katZ(e.k), z0, cm(e.z)); }
  else if (!P) return o;
  else if (e.tip === 'kiris') { const q = netKir(e), R = cizR(q.a, q.b, e.w); ek(R[0], R[1], z1, z1, mt(q.L)); ek(R[1], R[2], z1, z1, cm(e.w)); ek(R[1], R[1], z0, z1, cm(z1 - z0)); }
  else if (e.tip === 'kolon' && e.yv) { ek([e.x - e.w / 2, e.y], [e.x + e.w / 2, e.y], z1, z1, 'Ø' + cm(e.w)); ek(P[0][0], P[0][0], z0, z1, mt(z1 - z0)); }
  else if (['kolon', 'perde', 'duvar', 'merdiven', 'kapi', 'pencere'].includes(e.tip)) {
    const R = P[0], b = v => v < 1000 ? cm(v) : mt(v);
    ek(R[0], R[1], z1, z1, b(uzk(R[0], R[1]))); if (e.tip !== 'kapi' && e.tip !== 'pencere') ek(R[1], R[2], z1, z1, b(uzk(R[1], R[2]))); ek(R[1], R[1], z0, z1, b(z1 - z0));
    if (e.tip === 'pencere' && e.pa) ek(R[0], R[0], katZ(e.k), z0, cm(e.pa));
  } else {
    P.forEach((R, i) => R.forEach((p, n) => { const q = R[(n + 1) % R.length]; if (uzk(p, q) > (i ? 100 : 400)) ek(p, q, z1, z1, mt(uzk(p, q))); }));
    ek(P[0][0], P[0][0], z0, z1, cm(z1 - z0));
  }
  if (['kolon', 'perde', 'nokta'].includes(e.tip)) {
    const m = orta(e), b = P ? kutuR(P[0]) : [...m, ...m], y = Math.min(z0 + 400, z1) ;
    for (const q of komsu(e)) { if (q.d < 30 || q.d > 15000) continue; const s = q.dx ? [q.dx > 0 ? b[2] : b[0], m[1]] : [m[0], q.dy > 0 ? b[3] : b[1]]; ek(s, [s[0] + q.dx * q.d, s[1] + q.dy * q.d], y, y, mt(q.d), 1); }
  }
  return o;
}

/* ---------- modelin üstündeki yazılar ---------- */
function izdus() {
  const m = S3.mat(), w = S3.c.clientWidth, h = S3.c.clientHeight;
  return p => { const x = p[0] / 1000, y = p[2] / 1000, z = p[1] / 1000, W = m[3] * x + m[7] * y + m[11] * z + m[15]; if (W < .05) return null; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / W + 1) * w / 2, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / W) * h / 2, W]; };
}
function ucYazi() {
  if (ekran !== 'uc' || !S3) return;
  const c = $('g3y'), w = S3.c.clientWidth, h = S3.c.clientHeight, o = Math.min(2, devicePixelRatio || 1);
  if (c.width !== Math.round(w * o) || c.height !== Math.round(h * o)) { c.width = Math.round(w * o); c.height = Math.round(h * o); }
  const g = cx = c.getContext('2d'); g.setTransform(o, 0, 0, o, 0, 0); g.clearRect(0, 0, w, h); yaziL = [];
  if (kontM() && b3.mod !== 'ciz') return olYaz(g, w, h);
  const iz = izdus(), cizgi = (a, b, r, k, uc) => {
    const p = iz(a), q = iz(b); if (!p || !q) return null;
    g.strokeStyle = r; g.lineWidth = k; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
    if (uc) for (const n of [p, q]) { g.beginPath(); g.arc(n[0], n[1], 3, 0, 7); g.fillStyle = r; g.fill(); }
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(p[0] - q[0], p[1] - q[1])];
  };
  const e = al(b3.mod === 'ciz' ? sec[0] : b3.sec);
  if (e && e.t === 'el' && !Cz) for (const [a, b, s, t] of olcuL(e)) { const r = t ? '#8a2be2' : '#c0430a', m = cizgi(a, b, r, 1.8, true); if (m && m[2] > 8) yazi(s, m[0], m[1], { b: 14, r }) || yazi(s, m[0], m[1] - 18, { b: 14, r }) || yazi(s, m[0] + 26, m[1] + 16, { b: 14, r }); }
  if (b3.yaz) {
    const L = [], T = ['kolon', 'perde', 'kiris', 'doseme', 'temel', 'duvar', 'merdiven', 'kapi', 'pencere', 'oda'];
    for (const q of tur('el')) { if (!T.includes(q.tip) || b3.kat && q.k !== b3.kat || b3.tek && q.id !== b3.sec || e && q.id === e.id || !ucGor(q)) continue; const m = q.tip === 'oda' ? [q.x, q.y] : orta(q); if (!m) continue; const [z0, z1] = zAra(q), p = iz([m[0], m[1], q.tip === 'oda' ? z0 + 100 : q.tip === 'doseme' ? z1 : (z0 + z1) / 2]); if (p && p[0] > 0 && p[0] < w && p[1] > 0 && p[1] < h) L.push([p, q]); }
    L.sort((a, b) => a[0][2] - b[0][2]); let n = 0;
    for (const [p, q] of L) { if (n > 90) break; if (yazi((q.kod && q.tip !== 'oda' ? q.kod + ' ' : elAd(q) + ' ') + boyut(q), p[0], p[1], { b: 12, r: RNKS.Canlı[q.tip] ? koyuR(RNK(q.tip)) : '#14213d' })) n++; }
  }
  if (Cz && b3.mod === 'ciz') ucOniz(iz, cizgi);
  if (dkYak()) dkOniz(iz, cizgi);
}
const koyuR = h => '#' + rgb(h).map(v => Math.round(v * .55).toString(16).padStart(2, '0')).join('');
/* seçili halde çizilmeyen elemanın yazısı da çıkmaz */
function ucGor(e) {
  if (b3.mod === 'ciz') return true; if (b3.evre === 'tam' || b3.tek) return true;
  if (b3.evre && b3.evre !== 'yap') return e.tip === 'oda' ? EVR[b3.evre][1].includes('siva') : asL(e).some(a => EVR[b3.evre][1].includes(a) && a !== 'kazi');
  return asL(e).some(a => basladi(e, a, A.gun));
}

/* alttaki çubukların kapladığı yükseklik; model geri kalan yerin ortasında durur */
const ucBar = () => DK && DK.bar != null && dkYak() ? DK.bar : Math.min($('ucAlt').offsetHeight + 10, S3.c.clientHeight * .6);

/* ---------- oynatma ---------- */
const OY = { hiz: 1, yon: 1, is: false };
let isK = 0, isG = [];
/* bir iş işlenmiş günler, sırayla */
function isGun() {
  if (isK === KV) return isG; isK = KV; const s = new Set(), b = bugun();
  for (const e of tur('el')) for (const a in e.as || {}) for (const k of ['b', 't']) if (!e.as[a].dev && e.as[a][k] && e.as[a][k] <= b) s.add(e.as[a][k]);
  for (const i of tur('imk')) if (i.tarih <= b) s.add(i.tarih);
  return isG = [...s].sort();
}
function gunNe(g) {
  const m = new Map();
  for (const e of tur('el')) for (const a in e.as || {}) { const v = e.as[a], y = v.t === g ? 'bitti' : v.b === g ? 'başladı' : null; if (!y || !AS[a]) continue; const k = katE(e.k).ad + ' ' + kucuk(TIP[e.tip].c) + ', ' + kucuk(AS[a][0]) + ' ' + y; m.set(k, (m.get(k) || 0) + 1); }
  if (kontM()) return knOz(g) || 'Bu güne yazılmış iş yok.';
  const L = [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => k + (n > 1 ? ' (' + n + ')' : ''));
  return L.length ? L.slice(0, 3).join('. ') + (L.length > 3 ? '. Ve ' + (L.length - 3) + ' iş daha' : '') : 'Bu gün işlenmiş iş yok.';
}
function gunAdim(y) {
  const ilk = ilkGun(), son = bugun(); let g;
  if (OY.is) { const L = isGun(); g = y > 0 ? L.find(x => x > A.gun) : L.filter(x => x < A.gun).pop(); if (!g) return false; }
  else { g = gunEk(A.gun, y); if (g < ilk || g > son) return false; }
  A.gun = g; oyYaz(); ucKur(); return true;
}
let oyG = null;
const oyYaz = () => { if (!oyG) return; oyG.r.value = gunF(oyG.ilk, A.gun); oyG.y.textContent = gunU(A.gun); oyG.n.textContent = gunNe(A.gun); };
function oynat(yon) {
  if (oyn) { const ay = OY.yon === yon; oynDur(); if (ay) return oyCiz(); }
  OY.yon = yon; const ilk = ilkGun(), son = bugun();
  if (yon > 0 && (A.gun >= son || OY.is && !isGun().some(x => x > A.gun))) { A.gun = ilk; oyYaz(); ucKur(); }
  const adim = () => { if (ekran !== 'uc') { oyn = 0; return; } if (gunAdim(yon)) oyn = setTimeout(adim, 1000 / OY.hiz); else { oyn = 0; oyCiz(); basCiz(); } };
  oyn = setTimeout(adim, 1000 / OY.hiz); oyCiz();
}
function oyCiz() {
  const t = $('ucTar'), ilk = ilkGun(), son = bugun(); t.hidden = !ilk || b3.evre !== 'yap' || b3.mod === 'ciz' || b3.tek; oyG = null; if (t.hidden) return;
  const n = Math.max(1, gunF(ilk, son)), git = g => { oynDur(); A.gun = g; oyCiz(); ucKur(); basCiz(); }, ad1 = y => { oynDur(); if (!gunAdim(y)) bildir(y > 0 ? 'Daha ileride iş yok.' : 'Daha geride iş yok.'); oyCiz(); basCiz(); };
  const r = E('input', { type: 'range', min: 0, max: n, value: Math.max(0, Math.min(n, gunF(ilk, A.gun))), 'aria-label': 'Tarih', oninput: e => { oynDur(); A.gun = gunEk(ilk, +e.target.value); oyYaz(); ucKur(); }, onchange: () => { oyCiz(); basCiz(); } });
  const oy = (y, ad) => E('button.oyn', { type: 'button', 'aria-label': oyn && OY.yon === y ? 'Durdur' : ad, 'aria-pressed': String(!!oyn && OY.yon === y), onclick: () => oynat(y) }, E(oyn && OY.yon === y ? 'span.dura' : y > 0 ? 'span.oyna' : 'span.oyna.geriye'), E('span', oyn && OY.yon === y ? 'Durdur' : ad));
  oyG = { ilk, r, y: E('b', gunU(A.gun)), n: E('span.kucuk') }; oyG.n.textContent = gunNe(A.gun);
  t.replaceChildren(E('div.oyS', oyG.y, oyG.n), r, E('div.oyD', dug('Başa', () => git(ilk)), oy(-1, 'Geri oynat'), dug(OY.is ? 'Önceki iş' : '1 gün geri', () => ad1(-1), '', 'sol'), dug(OY.is ? 'Sonraki iş' : '1 gün ileri', () => ad1(1), 'son', 'ileri'), oy(1, 'Oynat'), dug('Bugün', () => git(son)),
    E('select', { 'aria-label': 'Oynatma hızı', onchange: e => { OY.hiz = +e.target.value; } }, [[.5, 'Çok yavaş'], [1, 'Yavaş'], [3, 'Orta'], [8, 'Hızlı']].map(([v, s]) => new Option(s, v, false, v === OY.hiz))),
    E('button.cip', { type: 'button', 'aria-pressed': String(OY.is), onclick: () => { OY.is = !OY.is; oyCiz(); } }, 'Boş günleri atla')));
}

/* ---------- 3B ekranının düğmeleri ---------- */
const BKS = [['Köşeden', -.7, -.5], ['Üstten', 0, -1.55], ['Önden', 0, -.08], ['Arkadan', Math.PI, -.08], ['Soldan', Math.PI / 2, -.08], ['Sağdan', -Math.PI / 2, -.08]];
function bakAc() { menu('Nereden bakalım?', BKS.map(([ad, y, p]) => [ad, () => { if (b3.mod === 'gez') ucMod('dis'); ucSigdir(); S3.cam.yaw = y; S3.cam.pit = p; ucUi(); S3.ciz(); }])); }
function gosterAc() {
  const k = E('div.menu'), S = [['ront', 'Röntgen', 'Beton ve duvar saydam olur, içindeki demir ve borular görünür.'], ['hayalet', 'Kalan işler', 'Henüz yapılmayan yerler ince çizgiyle görünür.'], ['parla', 'O gün yapılanlar', 'Seçili günde yapılan işin çevresi turuncu olur.'], ['proje', 'Projeden fark', 'Projedeki yerinden kayan elemanın eski yeri mor görünür.'], ['foto', 'Fotoğraflar', 'Çekildiği yerde küçük işaret olarak durur.']];
  const doldur = () => k.replaceChildren(...S.map(([a, ad, ac]) => E('label.gos', E('input', { type: 'checkbox', checked: !!b3[a], onchange: e => { b3[a] = e.target.checked; ucUi(); ucKur(); } }), E('span', E('b', ad), E('small', ac)))));
  doldur(); pencere({ ad: 'Neler görünsün?', ic: k, dugme: [['Renkler', () => { renkAc(); }], ['Kapat', null, 'ana']] });
}
function ucUi() {
  if (b3.kat && !al(b3.kat)) b3.kat = '';
  if (b3.evre == null) b3.evre = tur('el').some(e => Object.keys(e.as || {}).length) ? 'yap' : 'tam';
  const u = $('ucUst'), cz = b3.mod === 'ciz', gz = b3.mod === 'gez';
  const kat = E('select', { 'aria-label': 'Kat', onchange: e => { b3.kat = e.target.value; if (cz) { A.kat = b3.kat; ayarYaz(); sec = []; Cz = null; DK = null; ucSigdir(); secimUi(); ucUi(); ucKur(); } else if (gz) gezKat(b3.kat || katlar()[0].id); else { b3.tek = false; ucUi(); ucKur(); } } }, gz || cz ? null : new Option('Bütün katlar', '', false, !b3.kat), katlar().map(k => new Option(k.ad, k.id, false, k.id === b3.kat)));
  u.replaceChildren(...[
    cz ? dug('Çizimi bitir', () => ucMod('dis'), 'ana') : dug('Çiz', () => ucMod('ciz'), '', 'arti'),
    !cz && E('button.cip', { type: 'button', 'aria-pressed': String(gz), onclick: () => ucMod(gz ? 'dis' : 'gez') }, gz ? 'Dışarı çık' : 'İçinde gez'), kat,
    !cz && E('select', { 'aria-label': 'Hangi hali', onchange: e => { oynDur(); b3.evre = e.target.value; b3.asm = null; ucUi(); ucKur(); } }, Object.entries(EVR).map(([k, v]) => new Option(v[0], k, false, k === b3.evre))),
    E('button.cip', { type: 'button', 'aria-pressed': String(!!b3.yaz), onclick: () => { b3.yaz = !b3.yaz; ucUi(); S3.ciz(); } }, 'Ölçüler'),
    kontM() && !gz && !cz && E('button.cip', { type: 'button', 'aria-pressed': String(!!b3.ust), onclick: () => { b3.ust = !b3.ust; ucUi(); ucKur(); } }, 'Üstü aç'),
    !gz && dug('Bakış', bakAc), !cz && dug('Görünüm', gosterAc), cz && dug('Renkler', renkAc)].filter(Boolean));
  const L = asamaM() ? [] : ['kolon', 'perde', 'kiris', 'doseme', 'temel', 'merdiven', 'duvar'].filter(t => tur('el').some(e => e.tip === t));
  $('ucLej').replaceChildren(...L.map(t => E('span', E('i', { style: 'background:' + RNK(t) }), RNKAD[t])));
  $('ucCiz').hidden = !cz || dkYak(); if (cz) ucPalet();
  if (!cz) ucBilgi();
  oyCiz(); $('joy').hidden = !gz;
}
/* seçilen elemanın çubuğu */
function ucBilgi() {
  const k = $('ucBil'), e = al(b3.sec); k.hidden = !e || e.t !== 'el'; k.textContent = ''; if (k.hidden) return;
  const s = sonA(e, A.gun), n = siradaki(e);
  k.append(E('div', E('b', elAd(e)), E('span', [katE(e.k).ad, boyut(e), s ? asN(s, e) + ' ' + asT(e.as[s]) : 'işlenmiş iş yok'].filter(Boolean).join(', '))),
    E('button.cip', { type: 'button', 'aria-pressed': String(!!b3.tek), onclick: () => ucTek(!b3.tek) }, 'Yakından incele'), dug('Kart', () => kartAc(e.id), 'ana'), n && !HALT.has(e.tip) && dug(asN(n, e) + ' bitti', () => isle([e], n)) || '', HALT.has(e.tip) && !b3.tek ? dug('Kat durumu', () => halPen(e.k), '', 'isle') : '', dkAyni(e, n) || '', kontM() && e.tip === 'nokta' && KASA[e.c] ? dug(boAd(e.bo), () => boAc(e.c, e), '', 'ayar') : '', dug('Planda göster', () => planda(e)),
    E('button.yuv', { type: 'button', 'aria-label': 'Kapat', onclick: () => ucSec3(null) }, ik('kapat')));
  if (!b3.tek && HALT.has(e.tip)) k.append(E('div.halK', halSer([e])));
  if (b3.tek) {
    const L = asL(e), F = fark(e) || [], T = ['kolon', 'perde', 'kiris', 'doseme', 'temel', 'merdiven'].includes(e.tip), adi = a => T ? { kalip: 'Boş kalıp', demir: 'Kalıp ve demir', beton: 'Beton dökülmüş', sokum: 'Kalıbı sökülmüş' }[a] || AS[a][0] : asN(a, e);
    k.append(E('div.cipler.evr', [[null, 'Şimdiki hali'], ...L.map(a => [a, adi(a)])].map(([a, ad]) => E('button.cip', { type: 'button', 'aria-pressed': String((b3.asm || null) === a), onclick: () => { b3.asm = a; ucBilgi(); ucKur(); } }, ad))));
    k.append(E('span.kucuk', F.length ? 'Projeden fark: ' + F.map(farkY).join(', ') + '.' : e.p ? 'Projedeki ölçüsünde ve yerinde.' : 'Projede ölçüsü yok.'), dug('Ölçü gir', () => olcAc(e), '', 'lazer'), dug('Yerini ölç', () => yerOlc(e)));
  }
}
function ucTek(v) {
  const e = al(b3.sec); if (!e) return; oynDur(); b3.tek = v; b3.asm = null;
  if (v) { const [z0, z1] = zAra(e), P = izd(e, kg(e.k)) || e.tip === 'oda' && odaP(e) || [e.pt || [[e.x, e.y]]], b = kutuR(P[0]); if (b3.mod === 'gez') b3.mod = 'dis'; S3.t = [(b[0] + b[2]) / 2000, (z0 + z1) / 2000, (b[1] + b[3]) / 2000]; S3.cam.uz = Math.max(2.5, Math.hypot(b[2] - b[0], b[3] - b[1], z1 - z0) / 1000 * 1.7 / Math.max(.45, 1 - ucBar() / (S3.c.clientHeight || 1))); S3.cam.pit = Math.min(S3.cam.pit, -.45); const kw = e.dv && al(e.dv); if (kw) { dkBak(kw, e.yz, dkKe(kw, e.yz, dkSZ(e, kw)[0][0])); S3.cam.yaw += .3; S3.cam.pit = -.12; S3.cam.uz *= 1.1; } if (!asL(e).some(a => basladi(e, a, A.gun))) b3.asm = asL(e).includes('kalip') ? 'kalip' : asL(e)[0] || null; }
  else ucSigdir();
  ucUi(); ucKur();
}

/* ---------- 3B üstünde çizim ----------
   Plan ekranının araçları aynen kullanılır; ekrandaki yer, seçili katın düzlemine indirilir. */
const UCA = ['kolon', 'perde', 'kiris', 'doseme', 'temel', 'merdiven', 'duvar', 'kapi', 'pencere', 'oda', 'boru', 'nokta', 'cati'];
const ucKatZ = () => { const q = katE(A.kat), t = arac === 'tasi' ? (al(hedefT) || {}).tip : arac; return katZ(A.kat) + (['kiris', 'doseme', 'bosluk'].includes(t) ? q.h : 0); };
function ucPalet() {
  $('ucCiz').replaceChildren(E('button', { type: 'button', 'aria-pressed': String(arac === 'sec'), onclick: () => aracSec('sec', true) }, ik('sec'), E('span', 'Seç, çevir')), ...ucaL().map(t => E('button', { type: 'button', 'aria-pressed': String(arac === t), onclick: () => { if (t === 'tavan') { aracSec('kanal', true); return tvBas(); } aracSec(t); if (t === 'boru' || t === 'nokta') cinsSec(t); } }, ik(t), E('span', t === 'kanal' ? 'Duvarda kanal' : t === 'tavan' ? 'Tavanda boru' : TIP[t].c))));
}
function ucNokta(x, y) {
  const o = S3.goz(), d = S3.isin(x, y), yaz1 = L => { V.s = S3.fv * S3.c.clientHeight / 2 / (L * 1000); V.k = null; };
  if (['kapi', 'pencere', 'nokta'].includes(arac)) { const v = S3.vur(x, y), e = v && al(v[1]); if (e && e.k === A.kat) { yaz1(v[0]); return [(o[0] + d[0] * v[0]) * 1000, (o[2] + d[2] * v[0]) * 1000]; } }
  const L = (ucKatZ() / 1000 - o[1]) / d[1]; if (!(L > 0) || L > 400) return null; yaz1(L);
  return [(o[0] + d[0] * L) * 1000, (o[2] + d[2] * L) * 1000];
}
const ucSurer = () => b3.mod === 'ciz' && (arac === 'kanal' && !!DK || TIP[arac] && (TIP[arac].sek === 'cizgi' || TIP[arac].sek === 'alan' && !(Cz && Cz.pts)) || arac === 'bosluk' && !(Cz && Cz.pts));
let ucBas = null;
const ucEl = {
  al: () => ucSurer(),
  bas: (x, y) => { if (dkYak()) return dkSur.bas(x, y); const p = ucNokta(x, y); ucBas = p && { p, q: [x, y] }; },
  sur: (x, y) => { if (dkYak()) return dkSur.sur(x, y); const p = ucBas && ucNokta(x, y); if (p) { cizSur(ucBas, p); S3.ciz(); } },
  bit: () => { if (dkYak()) return dkSur.bit(); ucBas = null; cizBit(); },
  birak: () => { if (dkYak()) return dkSur.birak(); ucBas = null; if (Cz && Cz.g) Cz = null; S3.ciz(); },
  uzer: (x, y) => { if (dkYak()) return dkSur.uzer(x, y); if (b3.mod !== 'ciz' || !Cz || !Cz.pts || !Cz.pts.length) return; const p = ucNokta(x, y); if (p) { Cz.im = yakala(p, Cz.pts[Cz.pts.length - 1]); S3.ciz(); } }
};
function ucOniz(iz, cizgi) {
  const z = ucKatZ(), r = '#e8590c';
  if (Cz.g) {
    const g = { id: '_', k: A.kat, as: {}, ...Cz.g }, P = izd(g), [z0, z1] = zAra(g); if (P) for (const R of P) R.forEach((p, i) => { const q = R[(i + 1) % R.length]; cizgi([...p, z0], [...q, z0], r, 2); cizgi([...p, z1], [...q, z1], r, 2); cizgi([...p, z0], [...p, z1], r, 1.5); });
    const b = g.r && kutuR(g.r), m = iz(g.a ? [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2, z1] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, z1]); if (m) yazi(g.a ? mt(uzk(g.a, g.b)) : mt(b[2] - b[0]) + ' × ' + mt(b[3] - b[1]), m[0], m[1] - 14, { b: 16, zor: true, r: '#c0430a' });
  }
  if (Cz.pts) { const L = [...Cz.pts, ...(Cz.im ? [Cz.im] : [])].map(p => [p[0], p[1], p[2] != null ? katZ(A.kat) + p[2] : z]); L.forEach((p, i) => { const m = cizgi(L[Math.max(0, i - 1)], p, r, 2.5, true); if (i && m && m[2] > 30) yazi(mt(uzk(L[i - 1], p)), m[0], m[1] - 12, { b: 14, zor: true, r: '#c0430a' }); }); }
}
/* plan araçları bir şey değiştirince çağrılır */
let ucKV = '';
function ucTaz() { if (!S3 || b3.mod !== 'ciz') return S3 && S3.ciz(); const k = KV + '|' + sec.join() + '|' + arac + '|' + A.kat; if (k !== ucKV) { ucKV = k; ucPalet(); ucKur(); } else S3.ciz(); }
function ucCizDokun(x, y) {
  if (arac === 'kanal') return dkDokun(x, y);
  if (arac === 'sec') { const id = S3.sec(x, y), e = al(id); sec = e && e.t === 'el' && e.k === A.kat ? [id] : []; if (e && e.t === 'el' && e.k !== A.kat) bildir('Bu eleman ' + katE(e.k).ad + ' katında. Üstten o katı seç.'); secimUi(); return ucTaz(); }
  const p = ucNokta(x, y); if (!p) return bildir('Katın üstüne dokun.'); dokun(p, x, y); ucTaz();
}
