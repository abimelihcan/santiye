'use strict';
/* 3B'de okunur ölçüler, yalnız kontrolör tarafında (şefte ucYazi eskisi gibi çalışır).
   İçeride: bulunulan odanın duvar boyları ve tavan yüksekliği çizgisiyle, kapı, pencere, kolon ve kirişin ölçüsü üstünde.
   Dışarıda: binanın toplam eni, boyu, yüksekliği; "Üstü aç" ile odaların ölçüsü. Arkada kalan ölçü yazılmaz (olGor),
   çizginin yalnız ekranda görünen kısmı çizilir ve yazı onun üstünde durur (olCiz). Hiçbir şey kaydedilmez. */
let olM = null, olR = [];
/* modeldeki üçgenler eleman eleman kutulanır, görünürlük sorusu hızlı olsun diye */
function olKur() {
  if (olM === S3.M) return; olM = S3.M; olR = [];
  const D = olM.d, I = olM.id; let r = null;
  for (let t = 0; t < I.length; t++) {
    if (!r || I[t] !== r.id || t - r.a > 200) { r = { id: I[t], a: t, b: t, k: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }; olR.push(r); }
    r.b = t + 1; for (let v = 0; v < 3; v++) for (let j = 0; j < 3; j++) { const x = D[t * 18 + v * 6 + j]; if (x < r.k[j]) r.k[j] = x; if (x > r.k[j + 3]) r.k[j + 3] = x; }
  }
}
/* p (mm: x, y, kot) gözden görünüyor mu; kendi: sayılmayacak eleman */
function olGor(p, kendi) {
  const o = S3.goz(), q = [p[0] / 1000, p[2] / 1000, p[1] / 1000], d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], L = Math.hypot(...d); if (L < .02) return true;
  const son = 1 - .012 / L, D = olM.d;
  for (const r of olR) {
    if (r.id === kendi && kendi) continue; let a = .0001, b = son;
    for (let j = 0; j < 3 && a <= b; j++) { if (Math.abs(d[j]) < 1e-9) { if (o[j] < r.k[j] || o[j] > r.k[j + 3]) a = 2; } else { const u = (r.k[j] - o[j]) / d[j], v = (r.k[j + 3] - o[j]) / d[j]; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } }
    if (a > b) continue;
    for (let t = r.a; t < r.b; t++) {
      const i = t * 18, ax = D[i], ay = D[i + 1], az = D[i + 2], e1x = D[i + 6] - ax, e1y = D[i + 7] - ay, e1z = D[i + 8] - az, e2x = D[i + 12] - ax, e2y = D[i + 13] - ay, e2z = D[i + 14] - az, px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, dt = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(dt) < 1e-12) continue; const f = 1 / dt, tx = o[0] - ax, ty = o[1] - ay, tz = o[2] - az, u = (tx * px + ty * py + tz * pz) * f; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * f; if (v < 0 || u + v > 1) continue;
      const s = (e2x * qx + e2y * qy + e2z * qz) * f; if (s > .0001 && s < son) return false;
    }
  }
  return true;
}
const olB = v => v < 1000 ? cm(v) : mt(v), olAra = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/* düğmelerin altına yazı gelmesin */
function olYer(c) {
  const k = c.getBoundingClientRect(), L = [];
  for (const id of ['ucUst', 'ucLej', 'ucBil', 'ucTar', 'joy']) for (const e of id === 'ucUst' ? $(id).children : [$(id)]) { const r = e.getBoundingClientRect(); if (e.hidden || !r.width) continue; L.push([(r.left + r.right) / 2 - k.left, (r.top + r.bottom) / 2 - k.top, r.width / 2 + 3, r.height / 2 + 3]); }
  return L;
}
/* yazılar en son çizilir, çizgi yazının üstünden geçmesin */
let olSu = 0, olZa = 0, olSon = 0;
function olYaz(g, w, h) {
  /* büyük binada çevirirken takılmasın: hesap uzunsa yazılar hareket durunca gelir */
  const t = performance.now(), son = []; if (olSu > 25 && t - olSon < 200) { olSon = t; clearTimeout(olZa); olZa = setTimeout(() => { olSon = 0; S3.ciz(); }, 160); return; }
  olYaz1(g, w, h, son); for (const f of son) f(); olSon = performance.now(); olSu = olSon - t;
}
function olYaz1(g, w, h, son) {
  olKur(); const iz = izdus(), m = S3.mat(), gez = b3.mod === 'gez', bz = gez ? 17 : 15, goz = S3.goz(), G = [goz[0] * 1000, goz[2] * 1000, goz[1] * 1000], Y = olYer(S3.c);
  const W = p => m[3] * p[0] / 1000 + m[7] * p[2] / 1000 + m[11] * p[1] / 1000 + m[15];
  /* zeminli yazı; yer yoksa false */
  const et = (s, x, y, r, b = bz, zor) => {
    g.font = '700 ' + b + 'px ' + FONT; const e = g.measureText(s).width / 2 + 7, u = b * .5 + 5; if (x - e < 2 || x + e > w - 2 || y - u < 2 || y + u > h - 2) return false;
    if (!zor && Y.some(q => Math.abs(q[0] - x) < q[2] + e && Math.abs(q[1] - y) < q[3] + u)) return false; Y.push([x, y, e, u]);
    son.push(() => { g.font = '700 ' + b + 'px ' + FONT; g.fillStyle = '#ffffff'; g.strokeStyle = r; g.lineWidth = 1.8; g.beginPath(); g.roundRect ? g.roundRect(x - e, y - u, 2 * e, 2 * u, 5) : g.rect(x - e, y - u, 2 * e, 2 * u); g.fill(); g.stroke();
    g.fillStyle = '#14213d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); }); return true;
  };
  /* ölçü çizgisi: a-b mm; hep: önünde bir şey olsa da çiz; az: yazı sığmıyorsa çizgiyi de çizme */
  const cz = (a, b, s, r, { hep = false, az = true, k = 2.4, b: by = bz } = {}) => {
    let t0 = 0, t1 = 1; const wa = W(a), wb = W(b), y = .08; if (wa < y && wb < y) return false; if (wa < y) t0 = (y - wa) / (wb - wa); if (wb < y) t1 = (y - wa) / (wb - wa);
    const N = hep ? 1 : 16, v = []; let ilk = -1, en = null;
    for (let i = 0; i < N; i++) { const o = t0 + (t1 - t0) * (i + .5) / N, ok = hep || olGor(olAra(a, b, o)); v.push(ok); if (ok && ilk < 0) ilk = i; if ((!ok || i === N - 1) && ilk >= 0) { const q = [ilk, ok ? i + 1 : i]; ilk = -1; (en = en || []).push(q); } }
    if (!en) return false; const P = en.map(q => [t0 + (t1 - t0) * q[0] / N, t0 + (t1 - t0) * q[1] / N]).map(q => { const p = iz(olAra(a, b, q[0])), z = iz(olAra(a, b, q[1])); return p && z && kirp(p, z, q); }).filter(Boolean); if (!P.length) return false;
    const u = P.reduce((x, z) => z.L > x.L ? z : x); g.font = '700 ' + by + 'px ' + FONT; const ge = g.measureText(s).width + 14; if (az && u.L < Math.min(ge * .75, 46)) return false;
    let yer = null; const dik = Math.abs(u.q[1] - u.p[1]) > Math.abs(u.q[0] - u.p[0]);
    for (const o of [.5, .38, .62, .25, .75]) { const x = u.p[0] + (u.q[0] - u.p[0]) * o, z = u.p[1] + (u.q[1] - u.p[1]) * o; const e = ge / 2, d = by * .5 + 5; if (x - e < 2 || x + e > w - 2 || z - d < 2 || z + d > h - 2) continue; if (!Y.some(q => Math.abs(q[0] - x) < q[2] + e && Math.abs(q[1] - z) < q[3] + d)) { yer = [x, z]; break; } }
    if (!yer && u.L < ge * 1.4) { const n = u.L ? [-(u.q[1] - u.p[1]) / u.L, (u.q[0] - u.p[0]) / u.L] : [0, 1], x = (u.p[0] + u.q[0]) / 2, z = (u.p[1] + u.q[1]) / 2, d = dik ? ge / 2 + 8 : by + 6; for (const e of [1, -1]) { const q = [x + n[0] * d * e, z + n[1] * d * e]; if (!Y.some(f => Math.abs(f[0] - q[0]) < f[2] + ge / 2 && Math.abs(f[1] - q[1]) < f[3] + by * .5 + 5)) { yer = q; break; } } }
    if (!yer && az) return false;
    for (const z of P) { g.lineCap = 'round'; for (const [c, kk] of [['#ffffffcc', k + 2.6], [r, k]]) { g.strokeStyle = c; g.lineWidth = kk; g.beginPath(); g.moveTo(z.p[0], z.p[1]); g.lineTo(z.q[0], z.q[1]); g.stroke(); }
      /* gerçek uçlarda kısa dik çentik */
      const n = [-(z.q[1] - z.p[1]) / (z.L || 1) * 7, (z.q[0] - z.p[0]) / (z.L || 1) * 7]; for (const [c, t] of [[z.p, z.t[0] < .002], [z.q, z.t[1] > .998]]) if (t) { g.beginPath(); g.moveTo(c[0] - n[0], c[1] - n[1]); g.lineTo(c[0] + n[0], c[1] + n[1]); g.stroke(); } }
    return yer ? et(s, yer[0], yer[1], r, by, true) : true;
  };
  function kirp(p, q, t) { let a = 0, b = 1; const d = [q[0] - p[0], q[1] - p[1]]; for (const [j, x] of [[0, w], [1, h]]) { if (Math.abs(d[j]) < 1e-6) { if (p[j] < 0 || p[j] > x) return null; continue; } const u = -p[j] / d[j], v = (x - p[j]) / d[j]; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } if (a >= b) return null; const f = o => [p[0] + d[0] * o, p[1] + d[1] * o], P = f(a), Q = f(b); return { p: P, q: Q, L: uzk(P, Q), t: [t[0] + (t[1] - t[0]) * a, t[0] + (t[1] - t[0]) * b] }; }
  const e = al(b3.sec), T1 = '#c0430a', T2 = '#2a3cad';
  if (e && e.t === 'el') olSec(e, G, gez).forEach(([a, b, s, c]) => cz(a, b, s, c ? '#8a2be2' : T1, { hep: true, az: !!c, k: 2.8 }));
  if (!b3.yaz || b3.tek) return;
  const oda = gez && kt(b3.kat, 'oda').map(o => ({ o, P: odaP(o) })).find(q => q.P && icP(G, q.P));
  if (gez) { if (oda) olOda(oda.o, oda.P, G, cz, T2); }
  else if (b3.ust) for (const o of kt(olUst(), 'oda')) { const P = odaP(o); if (P) olOda(o, P, G, cz, T2, et, iz); }
  if (!gez) olDis(G, cz);
  /* elemanların üstündeki yazılar: gözün gördüğü yüzde */
  const L = [];
  for (const t of ['kapi', 'pencere', 'kolon', 'perde', 'kiris', 'temel', 'merdiven', ...((gez ? oda : b3.ust) ? [] : ['duvar'])]) for (const q of tur('el')) {
    if (q.tip !== t || b3.kat && q.k !== b3.kat || e && q.id === e.id || !(ucGor(q) || q.wid && al(q.wid) && ucGor(al(q.wid))) || !gez && b3.ust && q.k === olUst() && t === 'kiris') continue;
    const [z0, z1] = zAra(q), P = izd(q, kg(q.k)); if (!P) continue; const C = kutuR(P[0]), o = [(C[0] + C[2]) / 2, (C[1] + C[3]) / 2], uz = Math.hypot(o[0] - G[0], o[1] - G[1], (z0 + z1) / 2 - G[2]); if (gez && uz > 9000) continue;
    let yz = null; P[0].forEach((p, i) => { const r = P[0][(i + 1) % P[0].length], l = uzk(p, r); if (l < 120) return; const n = [(r[1] - p[1]) / l, -(r[0] - p[0]) / l], y = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], s = ((y[0] - o[0]) * n[0] + (y[1] - o[1]) * n[1]) < 0 ? -1 : 1, b = ((G[0] - y[0]) * n[0] + (G[1] - y[1]) * n[1]) * s; if (b <= 0) return; const f = b / uzk(y, G) * l; if (!yz || f > yz.f) yz = { f, p, r, n: [n[0] * s, n[1] * s], l }; });
    if (!yz) continue; L.push({ q, uz, yz, z0, z1 });
  }
  L.sort((a, b) => a.uz - b.uz); let n = 0;
  for (const { q, yz, z0, z1 } of L) {
    if (n > 40) break; const D = f => [yz.p[0] + (yz.r[0] - yz.p[0]) * f + yz.n[0] * 25, yz.p[1] + (yz.r[1] - yz.p[1]) * f + yz.n[1] * 25], s = olAd(q); g.font = '700 ' + (bz - 2) + 'px ' + FONT; const ge = g.measureText(s).width;
    const a = iz([...D(0), (z0 + z1) / 2]), b = iz([...D(1), (z0 + z1) / 2]), c = iz([...D(.5), z0]), d = iz([...D(.5), z1]); if (a && b && c && d && Math.max(uzk(a, b), uzk(c, d)) < ge * (gez ? .55 : .7)) continue;
    const kr = gez ? Math.max(z0 + 60, Math.min(z1 - 60, G[2] + (q.tip === 'kolon' || q.tip === 'perde' ? 150 : 0))) : (z0 + z1) / 2;
    dis: for (const f of [.5, .25, .75, .1, .9]) for (const z of [kr, (z0 + z1) / 2, z0 + (z1 - z0) * .75, z0 + (z1 - z0) * .25]) { const y = [...D(f), z]; if (W(y) < .1) continue; const p = iz(y); if (!p || !olGor(y, ['kapi', 'pencere'].includes(q.tip) ? q.id : null)) continue; if (et(s, p[0], p[1], RNKS.Canlı[q.tip] ? koyuR(RNK(q.tip)) : '#5b6478', bz - 2)) { n++; break dis; } }
  }
}
/* yazı: adı ve birimiyle ölçüsü */
function olAd(e) {
  const c = v => kis(v / 10, 1), k = e.kod ? e.kod + '  ' : TIP[e.tip].c + ' ';
  switch (e.tip) {
    case 'kapi': return 'Kapı ' + c(e.w) + ' × ' + c(e.h) + ' cm'; case 'pencere': return 'Pencere ' + c(e.w) + ' × ' + c(e.h) + ' cm' + (e.pa ? ', yerden ' + c(e.pa) : '');
    case 'kolon': return k + (e.yv ? 'Ø' + c(e.w) : c(e.w) + ' × ' + c(e.h)) + ' cm'; case 'kiris': return k + c(e.w) + ' × ' + c(e.h) + ' cm';
    case 'duvar': return mt(uzk(e.a, e.b)) + ', kalınlık ' + c(e.w) + ' cm'; case 'perde': return k + mt(uzk(e.a, e.b)) + ', ' + c(e.w) + ' cm';
  }
  return k + boyut(e);
}
/* üstü açılan kat: seçili kat, yoksa en üstteki dolu kat */
const olUst = () => b3.kat || (katlar().filter(k => (kg(k.id).L || []).some(e => ['oda', 'duvar', 'kolon'].includes(e.tip))).pop() || {}).id;
/* odanın duvar boyları; içeride göz altı hizasında, üstten bakınca duvarın üst kenarında */
function olOda(o, P, G, cz, r, et, iz) {
  const z0 = katZ(o.k), h = o.boy || NETH(o.k), gez = !et, z = gez ? z0 + 1150 : z0 + h; const K = [];
  if (et) { const m = icNokta(P), p = iz([m[0], m[1], z0 + 50]); if (p) et(elAd(o) + '  ' + say(alanP(P) / 1e6) + ' m²', p[0], p[1], '#14213d', 14); }
  for (const R of P) { const yn = (alanIs(R) > 0 ? 1 : -1) * (R === P[0] ? 1 : -1); R.forEach((p, i) => { const q = R[(i + 1) % R.length], L = uzk(p, q); if (L < 200) return; const d = bir(p, q), n = [-d[1] * yn, d[0] * yn], b = (G[0] - p[0]) * n[0] + (G[1] - p[1]) * n[1]; if (gez && b < 20) return; K.push({ L, b, a: [p[0] + n[0] * 35, p[1] + n[1] * 35], c: [q[0] + n[0] * 35, q[1] + n[1] * 35] }); }); }
  K.sort((a, b) => b.L - a.L);
  for (const k of K) cz([...k.a, z], [...k.c, z], olB(k.L), r, { b: gez ? 17 : 14 });
  /* kolonla bölünen kenarın bir uçtan bir uca boyu */
  if (P[0].every((p, i) => { const q = P[0][(i + 1) % P[0].length]; return uzk(p, q) < 60 || Math.min(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) < 25; })) {
    const k = kutuR(P[0]), f = 60;
    for (const [a, b, l, yon] of [[[k[0], k[1] + f], [k[2], k[1] + f], k[2] - k[0], G[1] - k[1]], [[k[0], k[3] - f], [k[2], k[3] - f], k[2] - k[0], k[3] - G[1]], [[k[0] + f, k[1]], [k[0] + f, k[3]], k[3] - k[1], G[0] - k[0]], [[k[2] - f, k[1]], [k[2] - f, k[3]], k[3] - k[1], k[2] - G[0]]]) {
      if (!gez || yon < 20) continue; const c = a[0] === b[0] ? 0 : 1, T = P[0].map((p, i) => [p, P[0][(i + 1) % P[0].length]]).filter(([p, q]) => Math.abs(p[c] - q[c]) < 25 && Math.abs(p[c] - a[c]) < f + 25);
      if (T.length && !T.some(([p, q]) => uzk(p, q) > l - 60)) cz([...a, z - 450], [...b, z - 450], 'Toplam ' + olB(l), '#a3195b', { b: 17 });
    }
  }
  if (gez) { /* tavan yüksekliği: görünen köşelerden ilki */
    const S = K.flatMap(k => [k.a, k.c]).sort((a, b) => uzk(b, G) - uzk(a, G)); for (const p of S) if (cz([...p, z0 + 10], [...p, z0 + h - 10], 'Yükseklik ' + olB(h), '#0b6b4f')) break;
  }
}
/* binanın bakana yakın iki kenarı ve yüksekliği */
function olDis(G, cz) {
  const B = []; let z0 = 1e9, z1 = -1e9;
  for (const q of tur('el')) { if (!['kolon', 'perde', 'duvar', 'doseme', 'kiris', 'temel'].includes(q.tip) || b3.kat && q.k !== b3.kat || !ucGor(q)) continue; const P = izd(q, kg(q.k)); if (!P) continue; B.push(...P[0]); const [a, b] = zAra(q); if (q.tip !== 'temel') z0 = Math.min(z0, a); if (!(b3.ust && q.k === olUst() && ['doseme', 'kiris'].includes(q.tip))) z1 = Math.max(z1, b); }
  if (B.length < 3 || z1 <= z0) return; const k = kutuR(B), o = 450, sx = Math.abs(G[0] - k[0]) < Math.abs(G[0] - k[2]) ? 0 : 2, sy = Math.abs(G[1] - k[1]) < Math.abs(G[1] - k[3]) ? 1 : 3, x = k[sx] + (sx ? o : -o), y = k[sy] + (sy > 1 ? o : -o), r = '#a3195b', zt = Math.max(z0, ...katlar().filter(q => q.no === 0 && (!b3.kat || q.id === b3.kat)).map(q => katZ(q.id)));
  cz([k[0], y, zt], [k[2], y, zt], 'Toplam ' + mt(k[2] - k[0]), r, { b: 16, hep: true }); cz([x, k[1], zt], [x, k[3], zt], 'Toplam ' + mt(k[3] - k[1]), r, { b: 16, hep: true });
  const u = [[k[0] - o, k[sy]], [k[2] + o, k[sy]]].sort((a, b) => uzk(b, G) - uzk(a, G))[0]; cz([...u, z0], [...u, z1], 'Yükseklik ' + mt(z1 - z0), r, { b: 16, hep: true });
}
/* seçili eleman: ölçü çizgileri bakan yüze ve göz hizasına gelir */
function olSec(e, G, gez) {
  const P = izd(e, kg(e.k)), R = P && P[0];
  if (!R || R.length !== 4 || !['kolon', 'perde', 'duvar', 'kiris', 'kapi', 'pencere'].includes(e.tip)) return olcuL(e);
  const kr = e.tip === 'kiris' && netKir(e), Q = kr ? cizR(kr.a, kr.b, e.w) : R, [z0, z1] = zAra(e), Z = katZ(e.k), O = [];
  const uz = (a, b) => { const s = dogU(G, a, b); return s.d; }, sc = (i, j) => uz(Q[i], Q[(i + 1) % 4]) <= uz(Q[j], Q[(j + 1) % 4]) ? i : j, A1 = sc(0, 2), B1 = sc(1, 3), ks = A1 === 0 ? (B1 === 1 ? 1 : 0) : (B1 === 1 ? 2 : 3);
  const m = kutuR(Q), o = [(m[0] + m[2]) / 2, (m[1] + m[3]) / 2], dis = p => { const l = uzk(o, p) || 1; return p.map((v, i) => v + (v - o[i]) / l * 30); }, ac = ['kapi', 'pencere'].includes(e.tip);
  const z = e.tip === 'kiris' ? (G[2] < z0 ? z0 : z1) : ac ? z0 + (z1 - z0) * .5 : gez ? Math.min(z1 - 100, z0 + 1250) : z1;
  const ln = (i, za) => [[...dis(Q[i]), za], [...dis(Q[(i + 1) % 4]), za], olB(uzk(Q[i], Q[(i + 1) % 4]))];
  O.push(ln(A1, z)); if (!ac) O.push(ln(B1, z));
  const c = dis(Q[ks]); O.push([[...c, z0], [...c, z1], olB(z1 - z0)]); if (e.tip === 'pencere' && e.pa) O.push([[...c, Z], [...c, z0], 'yerden ' + olB(e.pa)]);
  if (['kolon', 'perde'].includes(e.tip)) O.push(...olcuL(e).filter(q => q[3]));
  return O;
}
