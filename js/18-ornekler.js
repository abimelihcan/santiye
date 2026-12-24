'use strict';
/* Öbür örnek şantiyeler. Hepsi uydurmadır; adres, kişi ve firma gerçek değildir. İlk örnek 11-ornek.js içindedir. */
const ORN = [
  ['3 katlı küçük bina', 'Kaba yapısı bitmiş, ince işleri süren bina. Para, puantaj ve programı da dolu.', () => ornekKur()],
  ['5 katlı apartman, bodrumlu', 'Katta iki daire, asansör perdesi, balkonlar. 3. katın kolonu dökülmüş, tabliyesi kalıpta.', () => ornYap(ornApart)],
  ['İki katlı villa', 'L biçimli, çatılı ve neredeyse bitmiş. İnce işler ve tesisat için uygun.', () => ornYap(ornVilla)],
  ['Depo binası', 'Geniş açıklık, 6 metre yükseklik, tekil temeller. Yarısı sökülmüş, yarısı kalıpta.', () => ornYap(ornDepo)],
  ['Kalıp ve demir kontrolü', 'Boş kalıp, demirli kalıp, dökülmüş ve sökülmüş elemanlar yan yana. Bazısı projeden kaymış.', () => ornYap(ornKalip)]
];
function ornekSec() { const d = pencere({ ad: 'Örnek şantiyeler', sinif: 'genis', ic: [E('p.kucuk', 'Hepsi uydurma kayıttır, istediğin gibi değiştirip dene. İşin bitince Şantiye ekranından listeden kaldırabilirsin.'), E('div.liste', ORN.map(([ad, ac, f]) => E('button.satir', { type: 'button', onclick: () => { d.close(); f(); } }, E('b', ad), E('span', ac))))] }); }

/* ortak kurucu: sure = şantiyenin kaçıncı günündeyiz */
function ornKur(ad, sure, ekipler) {
  const R = [], sid = uid(), son = bugun(), G0 = gunEk(son, -sure), g = n => gunEk(G0, n); let no = 0;
  const ek = r => { r = { id: sid + 'x' + (no++).toString(36), sid, ...r }; R.push(r); return r; };
  R.push({ id: sid, sid: '*', t: 'santiye', ad, adres: 'Uydurma kayıt, deneyip silebilirsin' });
  const W = {}, P = new Map(), sy = {}; for (const [kat, n, firma] of ekipler) { W[kat] = []; for (let i = 1; i <= n; i++) W[kat].push(ek({ t: 'isci', ad: KATE[kat].split(',')[0] + ' ' + i, kat, firma, giris: G0 }).id); }
  const kat = (no, ad, h = 3000, dk = 150) => ek({ t: 'kat', no, ad, h, dk });
  /* as: {aşama: [gün, ekip]}; günü gelmemiş ama başlamış iş "sürüyor" olur */
  const el = (tip, k, geo, as = {}, x = {}) => {
    const f = TIP[tip].on + (k.no < 0 ? 'B' : k.no === 0 ? 'Z' : k.no === 99 ? 'C' : k.no), n = sy[f + k.id] = (sy[f + k.id] || 0) + 1, A1 = {};
    for (const a in as) { const [d, kt1] = as[a], w = W[kt1]; if (d - 2 > sure) continue; A1[a] = d > sure ? { b: g(d - 2), kisi: w } : { t: g(d), b: d > 2 && ['kalip', 'demir', 'orgu', 'siva'].includes(a) ? g(d - 2) : undefined, kisi: w }; if (w) for (let q = Math.max(0, d - 2); q <= Math.min(d, sure); q++) { const h = P.get(q) || new Set(); w.forEach(i => h.add(i)); P.set(q, h); } }
    const e = ek({ t: 'el', tip, k: k.id, kod: f + String(n).padStart(2, '0'), ...geo, as: A1 }); if (tip !== 'oda' && tip !== 'cephe') e.p = geoA(e); return Object.assign(e, x);
  };
  const hc = e => e.tip === 'kolon' ? e.w * e.h * 2850 : e.tip === 'perde' ? uzk(e.a, e.b) * e.w * 2850 : e.tip === 'kiris' ? uzk(e.a, e.b) * e.w * (e.h - 150) : e.r ? alanP([e.r, ...(e.bos || [])]) * e.d : 2.5e9;
  const dok = (L, d, sinif = 'C30/37') => {
    L = L.filter(e => e.as.beton && e.as.beton.t); if (d > sure || !L.length) return; const h = ek({ t: 'dokum', tarih: g(d), els: L.map(e => e.id), sinif, firma: 'Örnek Beton', num: 6, irs: [], kisi: W.beton });
    let m = L.reduce((t, e) => t + hc(e), 0) / 1e9 * 1.03, n = 1; while (m > .2) { const v = Math.min(9, Math.round(m * 2) / 2 || .5); h.irs.push({ m3: v, no: 'B' + d + '-' + n, saat: String(8 + n % 10).padStart(2, '0') + ':30' }); m -= v; n++; }
    if (d + 7 <= sure) h.son = { 7: { v: 28.5, t: g(d + 7) }, ...(d + 28 <= sure ? { 28: { v: 40.5, t: g(d + 28) } } : {}) }; for (const e of L) e.as.beton.dok = h.id;
  };
  const dik = t => ({ demir: [t + 1, 'demir'], kalip: [t + 3, 'kalip'], beton: [t + 4, 'beton'], sokum: [t + 6, 'kalip'] }), yat = t => ({ kalip: [t + 10, 'kalip'], demir: [t + 13, 'demir'], beton: [t + 15, 'beton'], sokum: [t + 29, 'kalip'] });
  const is = (ad, b, s, tip, as, k, c) => ek({ t: 'is', ad, bas: g(b), bit: g(b + s - 1), sira: no, bag: { k: k ? k.id : '', tip, as, ...(c ? { c } : {}) } });
  const oda = (k, ad, x, y, o) => { const e = el('oda', k, { x, y, ad }), F = { siva: 0, suyal: 4, sap: 7, alci: 12, serz: 17, serd: 19, asma: 22, boya1: 25, parke: 31, supur: 33, dolap: 36, boya2: 39 }; for (const a of asL(e)) if (o + F[a] <= sure) e.as[a] = { t: g(o + F[a]), kisi: W[AS[a][2]] }; return e; };
  const bit = async (ilkKat, ekran1 = 'uc') => {
    for (const e of R) if (e.t === 'el') { if (e.tip === 'kolon') e.don = { pas: 30, s: [{ tur: 'boy', cap: 16, n: 10, ek: 800 }, { tur: 'etr', cap: 8, ara: 200, arS: 100, blS: 600, ek: 200, n: 1 }] }; if (e.tip === 'kiris') e.don = { pas: 30, s: [{ tur: 'boy', ad: 'Üst', cap: 14, n: 3, ek: 600 }, { tur: 'boy', ad: 'Alt', cap: 14, n: 4, ek: 600 }, { tur: 'etr', cap: 8, ara: 200, arS: 100, blS: 800, ek: 200, n: 1 }] }; }
    for (let d = 0; d <= sure; d++) { const t = g(d); if (gunD(t).getDay() === 0) continue; const p = {}; for (const i of [...(P.get(d) || []), ...(W.teknik || []), ...(W.duz || [])]) p[i] = { g: 1 }; R.push({ id: 'g:' + sid + ':' + t, sid, t: 'gun', tarih: t, puan: p, hava: HAVA[d % 3], sic: 10 + d % 11 }); }
    await yaz(R.map(r => ({ ...r })), ad, { geri: false }); await santiyeAc(sid); A.kat = ilkKat.id; ekranAc(ekran1); bildir(ad + ' hazır.');
  };
  return { R, ek, el, kat, dok, dik, yat, is, oda, bit, g, W, sure };
}
async function ornYap(f) { bildir('Örnek şantiye kuruluyor.', 20000); await f(); }
const orDis = (r, o) => { const b = kutuR(r); return dik4([b[0] - o, b[1] - o], [b[2] + o, b[3] + o]); };

/* ---------- 5 katlı apartman ---------- */
async function ornApart() {
  const q = ornKur('Örnek apartman', 104, [['kalip', 8, 'Kalıp ekibi'], ['demir', 6, 'Demir ekibi'], ['beton', 3], ['duvar', 5, 'Duvar ekibi'], ['siva', 4], ['mekanik', 2, 'Tesisatçı'], ['elektrik', 2, 'Elektrikçi'], ['dograma', 2], ['duz', 3], ['teknik', 1]]), { el } = q;
  const KT = [-1, 0, 1, 2, 3, 4].map(n => q.kat(n, n < 0 ? 'Bodrum' : n ? n + '. Kat' : 'Zemin Kat')), KC = q.kat(99, 'Çatı'), XX = [0, 5000, 8500, 11500, 15000, 20000], YY = [0, 4500, 7500, 12000], dis = dik4([-300, -300], [20300, 12300]), av = x => 20000 - x;
  el('kazi', KT[0], { r: orDis(dis, 1000), ust: 0, alt: -3700, sev: .3 }, { kazi: [7, 'duz'], dolgu: [44, 'duz'] });
  const tm = el('temel', KT[0], { r: orDis(dis, 400), d: 600 }, { grobeton: [9, 'beton'], yalitim: [11, 'duz'], kalip: [13, 'kalip'], demir: [18, 'demir'], beton: [20, 'beton'], sokum: [22, 'kalip'] }); q.dok([tm], 20);
  KT.forEach((k, i) => {
    const t = 21 + i * 16, D1 = q.dik(t), Y = q.yat(t), dik = [], yat = [];
    for (const y of YY) for (const x of XX) { if (x === 8500 && y === 12000) continue; dik.push(el('kolon', k, { x, y, w: 300, h: 600, an: 0 }, D1)); }
    const pr = (a, b, w = 200) => dik.push(el('perde', k, { a, b, w }, D1)); pr([8500, 9800], [8500, 12000]); pr([10000, 9800], [10000, 12000]); if (i) pr([8500, 12000], [10000, 12000]); else { pr([0, 0], [20000, 0], 250); pr([20000, 0], [20000, 12000], 250); pr([20000, 12000], [0, 12000], 250); pr([0, 12000], [0, 0], 250); }
    q.dok(dik, t + 4, 'C35/45');
    const kr = (a, b) => yat.push(el('kiris', k, { a, b, w: 250, h: 500 }, Y)); for (const y of YY) for (let j = 0; j < 5; j++) if (!(y === 12000 && j === 2)) kr([XX[j], y], [y === 12000 && j === 1 ? 8400 : XX[j + 1], y]); for (const x of XX) for (let j = 0; j < 3; j++) kr([x, YY[j]], [x, x === 8500 && j === 2 ? 9700 : YY[j + 1]]);
    const balk = i > 0 && i < 5, r = balk ? [[-300, -1600], [5000, -1600], [5000, -300], [15000, -300], [15000, -1600], [20300, -1600], [20300, 12300], [-300, 12300]] : dis;
    yat.push(el('doseme', k, { r, d: 150, bos: i < 5 ? [[[8600, 9900], [9900, 9900], [9900, 11900], [8600, 11900]], [[10150, 7650], [11250, 7650], [11250, 11800], [10150, 11800]]] : [[[8600, 9900], [9900, 9900], [9900, 11900], [8600, 11900]]] }, Y));
    if (i < 5) yat.push(el('merdiven', k, { a: [10700, 7700], b: [10700, 11700], w: 1050, d: 150, n: 17 }, Y)); q.dok(yat, t + 15);
    const o = 62 + i * 13, DV = { orgu: [o, 'duvar'] }, w = (a, b, g, x) => el('duvar', k, { a, b, w: g, ...x }, DV), kp = (v, u, g = 900, h = 2100) => el('kapi', k, { wid: v.id, u: u / uzk(v.a, v.b), w: g, h, yn: 0 }, { kasa: [o + 18, 'dograma'], kanat: [o + 36, 'dograma'] }), pn = (v, u, g, h, pa) => el('pencere', k, { wid: v.id, u: u / uzk(v.a, v.b), w: g, h, pa }, { dograma: [o + 20, 'dograma'], cam: [o + 22, 'dograma'] });
    const c1 = w([8500, 4500], [8500, 9800], 200), c2 = w([11500, 4500], [11500, 12000], 200), as1 = w([8500, 9800], [10000, 9800], 200); kp(as1, 750); kp(c1, 1000, 1000);
    if (!i) { w([8500, 4500], [11500, 4500], 200); q.oda(k, 'Otopark', 4000, 6000, o + 8); q.oda(k, 'Kat holü ve merdiven', 9500, 7000, o + 8); q.oda(k, 'Asansör', 9250, 11000, o + 8); return; }
    kp(c2, 1000, 1000);
    const d1 = w([0, 0], [20000, 0], 200), d2 = w([20000, 0], [20000, 12000], 200), d3 = w([20000, 12000], [10000, 12000], 200), d3b = w([8500, 12000], [0, 12000], 200), d4 = w([0, 12000], [0, 0], 200), a1 = w([0, 4500], [20000, 4500], 100); w([10000, 0], [10000, 4500], 200); pn(d3, 9250, 900, 900, 1200); pn(d4, 6000, 600, 600, 1500); pn(d2, 6000, 600, 600, 1500);
    for (const m of [x => x, av]) {
      const u = (v, x) => uzk(v.a, [m(x), v.a[1]]), n = m(0) ? ' (sağ)' : ' (sol)'; w([m(5000), 0], [m(5000), 4500], 100); const b1 = w([m(2500), 4500], [m(2500), 7500], 100), a2 = w([m(0), 7500], [m(8500), 7500], 100); w([m(5000), 7500], [m(5000), 12000], 100);
      kp(a1, u(a1, 4000)); kp(a1, u(a1, 6500)); kp(b1, 1500, 800); kp(a2, 4000); kp(a2, 6500); if (balk && i > 1) { kp(d1, u(d1, 2500), 1600, 2200); w([m(50), 0], [m(50), -1500], 100, { boy: 1000 }); w([m(50), -1500], [m(4950), -1500], 100, { boy: 1000 }); w([m(4950), -1500], [m(4950), 0], 100, { boy: 1000 }); q.oda(k, 'Balkon', m(2500), -700, o + 10); } else pn(d1, u(d1, 2500), 2000, 1500, 900);
      pn(d1, u(d1, 7500), 1200, 1200, 1000); const dz = m(0) ? d3 : d3b; pn(dz, uzk(dz.a, [m(2500), 12000]), 1600, 1400, 900); pn(dz, uzk(dz.a, [m(6700), 12000]), 1400, 1400, 900);
      const L = [['Salon', 2500, 2200], ['Mutfak', 7500, 2200], ['Banyo', 1250, 6000], ['Antre', 5500, 6000], ['Ebeveyn yatak odası', 2500, 9700], ['Çocuk odası', 6700, 9700]].map(([ad, x, y]) => q.oda(k, ad, m(x), y, o + 10)); q.ek({ t: 'daire', k: k.id, ad: 'Daire ' + ((i - 1) * 2 + (m(0) ? 2 : 1)) + n, od: L.map(e => e.id) });
      const bo = (c, cap, pt) => el('boru', k, { c, cap, pt: pt.map(([x, y, z]) => [m(x), y, z]) }, { kanal: [o + 4, 'mekanik'], doseme: [o + 6, ELEK(c) ? 'elektrik' : 'mekanik'], ...(ELEK(c) ? { kablo: [o + 28, 'elektrik'] } : { test: [o + 7, 'mekanik'] }), kapama: [o + 11, 'duz'] });
      bo('pis', 100, [[600, 7100, -90], [600, 7100, -90], [2700, 7100, -110]].slice(1)); bo('pis', 100, [[2700, 7100, 0], [2700, 7100, 3000]]); bo('soguk', 25, [[8000, 4700, -50], [2700, 4700, -50], [600, 4700, -50], [600, 4700, 550]]); bo('sicak', 25, [[8000, 4850, -50], [900, 4850, -50], [900, 4700, 550]]); bo('elektrik', 20, [[8300, 6500, 2700], [4000, 6500, 2700], [4000, 2500, 2700]]);
      const nk = (c, x, y, z) => el('nokta', k, { c, x: m(x), y, z }, { altyapi: [o + 6, ELEK(NOK[c][1]) ? 'elektrik' : 'mekanik'], montaj: [o + 40, 'elektrik'] }); nk('priz', 110, 3000, 400); nk('priz', 4940, 1500, 400); nk('priz', 110, 9500, 400); nk('lamba', 2500, 2200, 2850); nk('lamba', 5500, 6000, 2850); nk('lamba', 2500, 9700, 2850); nk('pano', 8390, 6500, 1700); nk('klozet', 700, 7440, 0); nk('lavabo', 1600, 7440, 850); nk('musluk', 6500, 110, 550); nk('radyator', 2500, 11890, 150);
    }
    q.oda(k, 'Kat holü ve merdiven', 9200, 7000, o + 10); q.oda(k, 'Asansör', 9250, 11000, o + 10); el('cephe', k, {}, { dsiva: [o + 50, 'siva'] });
  });
  el('cati', KC, { r: orDis(dis, 500), h: 2600 }, { karkas: [150] });
  q.is('Kazı', 0, 8, ['kazi'], 'kazi'); q.is('Temel', 9, 12, ['temel'], 'beton'); KT.forEach((k, i) => { const t = 21 + i * 15; q.is(k.ad + ' kolon ve perdeleri', t, 5, ['kolon', 'perde'], 'beton', k); q.is(k.ad + ' kiriş ve tabliye', t + 5, 11, ['kiris', 'doseme'], 'beton', k); q.is(k.ad + ' duvarları', 58 + i * 13, 6, ['duvar'], 'orgu', k); q.is(k.ad + ' sıva', 72 + i * 13, 8, ['oda'], 'siva', k); });
  q.ek({ t: 'not', tarih: q.g(98), k: KT[4].id, x: 15000, y: 4500, cins: 'kusur', s: 'Kolonun alt ucunda segregasyon var, tamir harcıyla kapatılacak.' });
  await q.bit(KT[4]);
}

/* ---------- villa ---------- */
async function ornVilla() {
  const q = ornKur('Örnek villa', 172, [['kalip', 5, 'Kalıp ekibi'], ['demir', 4, 'Demir ekibi'], ['beton', 3], ['duvar', 3, 'Duvar ekibi'], ['siva', 3], ['alci', 2], ['boya', 3, 'Boya ekibi'], ['seramik', 2], ['mekanik', 2], ['elektrik', 2], ['dograma', 2], ['cati', 3], ['duz', 2], ['teknik', 1]]), { el } = q;
  const KT = [q.kat(0, 'Zemin Kat', 3200), q.kat(1, '1. Kat')], KC = q.kat(99, 'Çatı'), pts = [[0, 0], [4000, 0], [8000, 0], [0, 4500], [4000, 4500], [8000, 4500], [12000, 4500], [0, 9000], [4000, 9000], [8000, 9000], [12000, 9000]];
  const dis = [[-250, -250], [8250, -250], [8250, 4250], [12250, 4250], [12250, 9250], [-250, 9250]], gen = [[-700, -700], [8700, -700], [8700, 3800], [12700, 3800], [12700, 9700], [-700, 9700]];
  el('kazi', KT[0], { r: [[-1300, -1300], [9300, -1300], [9300, 3200], [13300, 3200], [13300, 10300], [-1300, 10300]], ust: 0, alt: -1200, sev: .3 }, { kazi: [5, 'duz'], dolgu: [24, 'duz'] });
  const tm = el('temel', KT[0], { r: gen, d: 500 }, { grobeton: [7, 'beton'], yalitim: [9, 'duz'], kalip: [11, 'kalip'], demir: [14, 'demir'], beton: [16, 'beton'], sokum: [18, 'kalip'] }); q.dok([tm], 16);
  KT.forEach((k, i) => {
    const t = 17 + i * 18, D1 = q.dik(t), Y = q.yat(t), dik = pts.map(([x, y]) => el('kolon', k, { x, y, w: 300, h: 400, an: 0 }, D1)), yat = []; q.dok(dik, t + 4, 'C25/30');
    const kr = (a, b) => yat.push(el('kiris', k, { a, b, w: 250, h: 450 }, Y)); for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 10], [0, 3], [3, 7], [1, 4], [4, 8], [2, 5], [5, 9], [6, 10]]) kr(pts[a], pts[b]);
    yat.push(el('doseme', k, { r: dis, d: 150, bos: i ? [] : [[[4200, 500], [5350, 500], [5350, 4100], [4200, 4100]]] }, Y)); if (!i) yat.push(el('merdiven', k, { a: [4780, 600], b: [4780, 4000], w: 1050, d: 150, n: 18 }, Y)); q.dok(yat, t + 15, 'C25/30');
    const o = 66 + i * 14, w = (a, b, g) => el('duvar', k, { a, b, w: g }, { orgu: [o, 'duvar'] }), kp = (v, u, g = 900, h = 2100) => el('kapi', k, { wid: v.id, u: u / uzk(v.a, v.b), w: g, h, yn: 0 }, { kasa: [o + 16, 'dograma'], kanat: [o + 48, 'dograma'] }), pn = (v, u, g, h, pa) => el('pencere', k, { wid: v.id, u: u / uzk(v.a, v.b), w: g, h, pa }, { dograma: [o + 18, 'dograma'], cam: [o + 20, 'dograma'] });
    const d1 = w([0, 0], [8000, 0], 250), d2 = w([8000, 0], [8000, 4500], 250), d3 = w([8000, 4500], [12000, 4500], 250), d4 = w([12000, 4500], [12000, 9000], 250), d5 = w([12000, 9000], [0, 9000], 250), d6 = w([0, 9000], [0, 0], 250), i1 = w([4000, 0], [4000, 4500], 100), i3 = w([8000, 4500], [8000, 9000], 100); const oo = o + 10;
    pn(d1, 2000, 1400, 1300, 900); pn(d6, 6700, 1200, 1300, 900); pn(d5, 2000, 1800, 1400, 800); pn(d4, 2250, 1600, 1400, 800); pn(d3, 2000, 1400, 1400, 800); pn(d6, 2250, 1600, 1400, 800);
    if (!i) { const i2 = w([0, 4500], [8000, 4500], 100); kp(d1, 6700, 1100, 2300); kp(i1, 700); kp(i2, 6800, 1400); kp(i3, 2250); pn(d5, 7500, 3000, 2200, 0); q.oda(k, 'Mutfak', 2000, 2200, oo); q.oda(k, 'Giriş holü ve merdiven', 6700, 2200, oo); q.oda(k, 'Salon', 4000, 6800, oo); q.oda(k, 'Çalışma odası', 10000, 6800, oo); }
    else { const i2 = w([0, 4500], [6500, 4500], 100), i4 = w([4000, 4500], [4000, 9000], 100), i5 = w([6500, 4500], [6500, 9000], 100); kp(i1, 4000, 800); kp(i5, 1000, 800); kp(i3, 1200); kp(i4, 800, 800); pn(d5, 6800, 700, 600, 1500); pn(d2, 2250, 1000, 1300, 900); q.oda(k, 'Ebeveyn yatak odası', 2000, 2200, oo); q.oda(k, 'Hol', 7200, 6000, oo); q.oda(k, 'Çocuk odası', 2000, 6800, oo); q.oda(k, 'Banyo', 5200, 6800, oo); q.oda(k, 'Yatak odası', 10000, 6800, oo); }
    const bo = (c, cap, pt) => el('boru', k, { c, cap, pt }, { kanal: [o + 4, 'mekanik'], doseme: [o + 5, 'mekanik'], ...(ELEK(c) ? { kablo: [o + 24, 'elektrik'] } : { test: [o + 6, 'mekanik'] }), kapama: [o + 9, 'duz'] }), nk = (c, x, y, z) => el('nokta', k, { c, x, y, z }, { altyapi: [o + 6, 'elektrik'], montaj: [o + 52, 'elektrik'] });
    bo('elektrik', 20, [[7800, 700, 2750], [6700, 700, 2750], [6700, 6800, 2750], [2000, 6800, 2750]]); bo('kalor', 20, [[3800, 4300, -50], [3800, 300, -50], [2000, 300, -50]]); nk('radyator', 2000, 135, 150); nk('radyator', 2000, 8865, 150); nk('lamba', 2000, 2200, 2850); nk('lamba', 10000, 6800, 2850); nk('priz', 135, 3000, 400); nk('priz', 11865, 8000, 400); nk('pano', 7865, 600, 1700); nk('klima', 10000, 8865, 2300);
    if (i) { bo('pis', 100, [[5200, 8700, -80], [4300, 8700, -100]]); bo('soguk', 25, [[4300, 8300, -50], [4300, 8300, 550]]); nk('klozet', 5200, 8865, 0); nk('lavabo', 4060, 7200, 850); nk('dus', 6440, 8200, 1100); } else { bo('pis', 100, [[300, 2000, -80], [300, 4200, -110]]); bo('soguk', 25, [[3700, 4200, -50], [300, 4200, -50], [300, 1500, -50], [135, 1500, 550]]); nk('musluk', 135, 1500, 550); nk('kombi', 135, 4000, 1300); }
    el('cephe', k, {}, { dsiva: [118 + i * 4, 'siva'], manto: [130 + i * 4, 'duz'], dboya: [146 + i * 4, 'boya'] });
  });
  const cs = { karkas: [76, 'cati'], catiyal: [80, 'cati'], kaplama: [86, 'cati'] }; el('cati', KC, { r: dik4([-600, -600], [8600, 9600]), h: 2300 }, cs); el('cati', KC, { r: dik4([8000, 3900], [12600, 9600]), h: 1300 }, cs);
  q.is('Kazı ve temel', 0, 17, ['temel'], 'beton'); KT.forEach((k, i) => { q.is(k.ad + ' kaba yapı', 17 + i * 18, 16, ['kiris', 'doseme'], 'beton', k); q.is(k.ad + ' duvarları', 60 + i * 14, 6, ['duvar'], 'orgu', k); q.is(k.ad + ' sıva', 74 + i * 14, 8, ['oda'], 'siva', k); q.is(k.ad + ' boya', 115 + i * 14, 12, ['oda'], 'boya2', k); }); q.is('Çatı', 70, 16, ['cati'], 'kaplama');
  q.ek({ t: 'not', tarih: q.g(150), k: KT[1].id, x: 5200, y: 6800, cins: 'kusur', s: 'Banyoda duş teknesi sızdırıyor, silikon yenilenecek.', kim: 'Tesisatçı' });
  await q.bit(KT[0]);
}

/* ---------- depo ---------- */
async function ornDepo() {
  const q = ornKur('Örnek depo', 74, [['kalip', 8, 'Kalıp ekibi'], ['demir', 6, 'Demir ekibi'], ['beton', 4], ['duvar', 4, 'Duvar ekibi'], ['duz', 3], ['teknik', 1]]), { el } = q;
  const k = q.kat(0, 'Zemin Kat', 6000, 200), XX = [0, 6000, 12000, 18000, 24000, 30000], YY = [0, 9000, 18000];
  el('kazi', k, { r: dik4([-1800, -1800], [31800, 19800]), ust: 0, alt: -1000, sev: .3 }, { kazi: [6, 'duz'], dolgu: [30, 'duz'] });
  XX.forEach((x, i) => {
    const t = 12 + (i < 4 ? 0 : 6) + i, T = YY.map(y => el('temel', k, { r: dik4([x - 1100, y - 1100], [x + 1100, y + 1100]), d: 600 }, { grobeton: [7, 'beton'], kalip: [t - 2, 'kalip'], demir: [t, 'demir'], beton: [t + 1, 'beton'], sokum: [t + 3, 'kalip'] })); q.dok(T, t + 1);
    const D1 = q.dik(24 + i * 6), L = YY.map(y => el('kolon', k, { x, y, w: 500, h: 500, an: 0 }, D1)); q.dok(L, 28 + i * 6, 'C35/45');
  });
  const ks = i => i < 3 ? { kalip: [44, 'kalip'], demir: [49, 'demir'], beton: [52, 'beton'], sokum: [70, 'kalip'] } : { kalip: [70, 'kalip'], demir: [75, 'demir'], beton: [80, 'beton'], sokum: [100] }, Y = [];
  for (const y of YY) for (let i = 0; i < 5; i++) Y.push(el('kiris', k, { a: [XX[i], y], b: [XX[i + 1], y], w: 400, h: 800 }, ks(i))); XX.forEach((x, i) => { for (let j = 0; j < 2; j++) Y.push(el('kiris', k, { a: [x, YY[j]], b: [x, YY[j + 1]], w: 400, h: 800 }, ks(i < 4 ? 0 : 3))); });
  Y.push(el('doseme', k, { r: dik4([-250, -250], [18000, 18250]), d: 200 }, ks(0)), el('doseme', k, { r: dik4([18000, -250], [30250, 18250]), d: 200 }, ks(3))); q.dok(Y, 52);
  const w = (a, b, g, o, x) => el('duvar', k, { a, b, w: g, ...x }, { orgu: [o, 'duvar'] }), d1 = w([0, 0], [30000, 0], 200, 82), d2 = w([30000, 0], [30000, 18000], 200, 88), d3 = w([30000, 18000], [0, 18000], 200, 76), d4 = w([0, 18000], [0, 0], 200, 72), kp = (v, u, g, h) => el('kapi', k, { wid: v.id, u: u / uzk(v.a, v.b), w: g, h, yn: 0 }, { kasa: [90], kanat: [96] }), pn = (v, u) => el('pencere', k, { wid: v.id, u: u / uzk(v.a, v.b), w: 3000, h: 1000, pa: 3600 }, { dograma: [92], cam: [95] });
  kp(d1, 15000, 4000, 4200); kp(d2, 9000, 4000, 4200); for (const x of [3000, 9000, 21000, 27000]) { pn(d1, x); pn(d3, x); } pn(d4, 4500); pn(d4, 13500);
  const o1 = w([6000, 18000], [6000, 13000], 100, 74, { boy: 3000 }), o2 = w([6000, 13000], [0, 13000], 100, 74, { boy: 3000 }); w([3800, 18000], [3800, 13000], 100, 74, { boy: 3000 }); kp(o1, 3500, 900, 2100); kp(o2, 4500, 900, 2100);
  q.oda(k, 'Depo alanı', 15000, 5000, 90); q.oda(k, 'Ofis', 1800, 15500, 90); q.oda(k, 'WC', 4900, 15500, 90);
  q.is('Kazı', 0, 7, ['kazi'], 'kazi', k); q.is('Tekil temeller', 8, 16, ['temel'], 'beton', k); q.is('Kolonlar', 24, 34, ['kolon'], 'beton', k); q.is('Çatı kirişleri ve tabliye', 40, 38, ['kiris', 'doseme'], 'beton', k); q.is('Duvarlar', 68, 20, ['duvar'], 'orgu', k);
  await q.bit(k);
}

/* ---------- kalıp ve demir kontrolü ---------- */
async function ornKalip() {
  const q = ornKur('Örnek kalıp kontrolü', 40, [['kalip', 6, 'Kalıp ekibi'], ['demir', 4, 'Demir ekibi'], ['beton', 3], ['duz', 2], ['teknik', 1]]), { el } = q, k = q.kat(0, 'Zemin Kat');
  const tm = el('temel', k, { r: dik4([-700, -700], [21700, 5700]), d: 500 }, { grobeton: [5, 'beton'], kalip: [8, 'kalip'], demir: [12, 'demir'], beton: [14, 'beton'], sokum: [16, 'kalip'] }); q.dok([tm], 14);
  /* soldaki altı kolon altı ayrı aşamada */
  const S = [{ demir: [38, 'demir'] }, { kalip: [39, 'kalip'] }, { demir: [37, 'demir'], kalip: [39, 'kalip'] }, { demir: [34, 'demir'], kalip: [36, 'kalip'], beton: [38, 'beton'] }, { demir: [22, 'demir'], kalip: [24, 'kalip'], beton: [25, 'beton'], sokum: [28, 'kalip'] }, {}], L = [];
  [[0, 0], [4000, 0], [8000, 0], [0, 5000], [4000, 5000], [8000, 5000]].forEach(([x, y], i) => L.push(el('kolon', k, { x, y, w: 300, h: 600, an: 0 }, S[i])));
  const olc = (e, d, as, v, geo) => { Object.assign(e, geo); e.olc = [{ t: q.g(d), as, v }]; };
  olc(L[1], 40, 'kalip', { w: 285 }, { w: 285 }); L[2].x += 35; L[4].y -= 20; olc(L[4], 29, 'sokum', { h: 612 }, { h: 612 }); q.dok([L[3]], 38); q.dok([L[4]], 25);
  /* sağdaki blokta kolonlar bitmiş, kiriş ve tabliye boş kalıpta */
  const D1 = q.dik(18), C = []; for (const y of [0, 5000]) for (const x of [13000, 17000, 21000]) C.push(el('kolon', k, { x, y, w: 300, h: 600, an: 0 }, D1)); q.dok(C, 22);
  const kb = { kalip: [36, 'kalip'] }, kd = { kalip: [36, 'kalip'], demir: [39, 'demir'] }; for (const y of [0, 5000]) { el('kiris', k, { a: [13000, y], b: [17000, y], w: 250, h: 500 }, kb); el('kiris', k, { a: [17000, y], b: [21000, y], w: 250, h: 500 }, kd); } for (const x of [13000, 17000, 21000]) el('kiris', k, { a: [x, 0], b: [x, 5000], w: 250, h: 500 }, x < 21000 ? kb : kd);
  el('doseme', k, { r: dik4([12700, -300], [17000, 5300]), d: 150, bos: [[[14000, 1500], [15000, 1500], [15000, 2500], [14000, 2500]]] }, kb); el('doseme', k, { r: dik4([17000, -300], [21300, 5300]), d: 150 }, kd);
  el('perde', k, { a: [10500, 0], b: [10500, 4000], w: 250 }, { demir: [38, 'demir'], kalip: [40, 'kalip'] });
  q.is('Temel', 5, 10, ['temel'], 'beton', k); q.is('Kolon ve perdeler', 18, 25, ['kolon', 'perde'], 'beton', k); q.is('Kiriş ve tabliye', 32, 14, ['kiris', 'doseme'], 'beton', k);
  q.ek({ t: 'not', tarih: q.g(40), k: k.id, x: 4000, y: 0, cins: 'kusur', s: 'Kolon kalıbı 1,5 cm dar kurulmuş, beton dökülmeden düzeltilecek.', kim: 'Kalıp ekibi' });
  await q.bit(k);
}
