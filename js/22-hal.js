'use strict';
/* Yapılan işi tek dokunuşla işleme: aşama şeridi, kat durumu penceresi ve bunların plandaki görünüşü.
   Kayıt biçimi "isle" penceresininkiyle aynıdır (e.as[aşama] = {t, b, kisi, not}). */
const HALT = new Set(['kazi', 'temel', 'kolon', 'perde', 'kiris', 'doseme', 'merdiven', 'cati', 'duvar', 'kapi', 'pencere']);
const HALB = new Set(['temel', 'kolon', 'perde', 'kiris', 'doseme', 'merdiven']); /* betonarme */
const HALA = { kazi: 'Kazı', dolgu: 'Geri dolgu', sokum: 'Kalıp sökümü', orgu: 'Örme' };
const halAd = (a, e) => HALA[a] || asN(a, e);
/* sonraki aşama işlenirken kendiliğinden bitmiş sayılmayanlar: her işte olmayabilir */
const HALS = new Set(['grobeton', 'yalitim', 'test', 'catiyal']);

/* 3B "Bitmiş hali"nde kaldıysa işlenen iş görünmez; iş işlenince gerçek hale dönülür */
const halGor = () => { if (b3.evre && b3.evre !== 'yap') { b3.evre = 'yap'; b3.asm = null; if (ekran === 'uc' && S3) ucUi(); } };
/* o gün puantajı olan ilgili işçiler, "isle" penceresindeki hazır seçimle aynı */
const halKisi = (a, e, g) => { if (kontM()) return undefined; const P = gunKay(g).puan || {}, k = asKat(a, e); return tur('isci').filter(i => (!i.cikis || i.cikis >= g) && P[i.id] && i.kat === k).map(i => i.id); };

/* işi hemen işler, pencere açmaz. soyle(yazı, geriAl) sonucu nerede göstereceğimiz */
function halYap(L, a, soyle = halSoyle) {
  L = L.map(e => al(e.id)).filter(Boolean); if (!L.length) return;
  const e0 = L[0], S = asL(e0), i = S.indexOf(a), eksik = L.filter(e => !bitti(e, a));
  /* tarihleri farklıysa toplu pencere hepsini tek tarihe çekerdi */
  if (!eksik.length) { if (new Set(L.map(e => e.as[a].t)).size > 1) return soyle(halAd(a, e0) + ' hepsinde bitmiş, tarihleri farklı. Birinin tarihini değiştirmek için planda ona dokun.'); return isle(L, a); }
  if (!kontM() && HALB.has(e0.tip)) {
    const bz = eksik.filter(e => !bitti(e, 'beton'));
    if (a === 'beton') return isle(eksik, 'beton');
    if (a === 'sokum') { if (bz.length) { bildir('Önce beton dökümünü yaz, sonra kalıp sökümünü.', 5000); return isle(bz, 'beton'); } return isle(eksik, 'sokum'); }
  }
  const ek = new Set(), Y = eksik.map(e => {
    const as = { ...e.as }; S.forEach((x, j) => {
      if (j > i || bitti(e, x) || j < i && HALS.has(x)) return;
      /* sonraki iş daha önce bittiyse bu iş ondan geç olamaz */
      const g = S.slice(j + 1).map(y => e.as && e.as[y] && !e.as[y].dev && e.as[y].t).filter(Boolean).concat(A.gun).sort()[0], v = as[x] || {}, k = v.kisi || halKisi(x, e, g);
      as[x] = { ...v, t: g, b: v.b && v.b <= g ? v.b : undefined, ...(k ? { kisi: k } : {}), dev: undefined }; if (j < i) ek.add(x);
    }); return { ...e, as };
  });
  const kim = L.length === 1 ? elAd(e0) : eksik.length + ' ' + kucuk(TIP[e0.tip].c), ne = [...ek, a].sort((x, y) => S.indexOf(x) - S.indexOf(y)).map((x, n) => n ? kucuk(halAd(x, e0)) : halAd(x, e0)).join(', ');
  halGor(); yaz(Y, ne + ' bitti: ' + kim); const son = gerAl[gerAl.length - 1];
  let uy = ''; if (a === 'sokum') { const d = eksik.map(e => e.as && e.as.beton && !e.as.beton.dev && e.as.beton.t).filter(Boolean).sort().pop(); if (d) uy = ' Beton döküleli ' + gunF(d, A.gun) + ' gün olmuş.'; }
  secimUi(); tazele();
  soyle(kim + ': ' + kucuk(ne) + ' bitti, ' + gunK(A.gun) + '.' + uy, () => { if (gerAl[gerAl.length - 1] !== son) return bildir('Arada başka değişiklik oldu, üstteki geri al okunu kullan.'); if (geriGit(-1)) { secimUi(); tazele(); } });
}
function halSoyle(s, geri) { bildir(s, 7000); const b = $('bildir'); if (geri) b.append(E('button.bg', { type: 'button', onclick: () => { b.hidden = true; geri(); } }, 'Geri al')); }

/* aşama şeridi: biten yeşil tikli, sıradaki belirgin. Hepsi aynı türden olmalı */
function halSer(L, soyle, kapaninca) {
  const e0 = L[0], S = asL(e0), g = A.gun, n = S.map(a => L.filter(e => bitti(e, a, g)).length), son = n.reduce((t, k, j) => k === L.length ? j : t, -1), sr = S.findIndex((a, j) => j > son && n[j] < L.length && (a !== 'dolgu' || kt(e0.k, 'temel').some(e => bitti(e, 'beton', g))));
  return E('div.hal', S.map((a, j) => {
    const ok = n[j] === L.length, yari = !ok && (n[j] > 0 || L.some(e => basladi(e, a, g))), v = L.length === 1 && e0.as && e0.as[a], alt = ok ? (L.length > 1 ? 'hepsi bitti' : v.dev ? 'görevden önce' : gunK(v.t)) : n[j] ? n[j] + ' / ' + L.length : yari ? 'sürüyor' : a === 'dolgu' && !ok ? 'temelden sonra' : j === sr ? 'bitti yap' : ' ';
    return E('button.ha' + (ok ? '.ok' : yari ? '.yari' : '') + (j === sr ? '.sr' : ''), { type: 'button', style: '--r:' + AS[a][3], 'aria-label': halAd(a, e0) + ', ' + (ok ? 'bitti, ayrıntısını aç' : 'bitti olarak işle'), onclick: () => { const q = document.querySelectorAll('dialog').length; halYap(L, a, soyle); if (kapaninca) { const D = [...document.querySelectorAll('dialog')]; if (D.length > q) D.pop().addEventListener('close', () => setTimeout(kapaninca)); else kapaninca(); } } }, E('i', ok ? '✓' : String(j + 1)), E('span', E('b', halAd(a, e0)), E('small', alt)));
  }));
}
/* seçili elemanın altında: şerit, aynı türün hepsi, ayrıntı */
function halCub(e) {
  const T = kt(e.k, e.tip), n = asL(e).find(a => !bitti(e, a, A.gun)) || asL(e)[0];
  if (asL(e).every(a => bitti(e, a, A.gun))) return [E('div.halK', halSer([e]))]; /* hepsi bitti: yalnız şerit */
  const t = e.tip === 'kazi' && bitti(e, 'kazi', A.gun) && !bitti(e, 'dolgu', A.gun) && kt(e.k, 'temel'), tb = t && t.find(x => !bitti(x, 'beton', A.gun));
  return [t && !t.length && dug('Sıradaki: temeli çiz', () => aracSec('temel'), 'ana', 'arti'), tb && dug('Sıradaki: ' + elAd(tb), () => { sec = [tb.id]; duzen = null; burada = []; secimUi(); ciz(); }, 'ana'), T.length > 1 && dug('Kattaki hepsi (' + T.length + ')', () => halSec(T)), dug('Tarihle işle', () => isle([e], n)),
    E('div.halK', E('span.kucuk', 'Hangi iş bittiyse ona dokun. Bitmiş işe dokununca tarihi ve notu açılır.'), halSer([e]))];
}
/* bu türün hepsini seçip plana geçer, dokunarak eksiltilir */
function halSec(T) { if (!T.length) return; A.kat = T[0].k; if (ekran !== 'plan') { ekranAc('plan'); sigdir(); } if (gor !== 'hepsi' && gor !== 'kaba') gor = 'hepsi'; aracSec('isle', true); sec = T.map(e => e.id); secimUi(); ciz(); bildir('Hepsi seçildi. İstemediğine dokunup çıkar, sonra biten işe dokun.', 5000); }

/* ---------- kat durumu ---------- */
function halPen(k = A.kat) {
  const kutu = E('div'), msj = E('div.halM', { hidden: true, role: 'status' }), kat = E('select', { 'aria-label': 'Kat', onchange: e => { k = e.target.value; msj.hidden = true; doldur(); } }, katlar().slice().reverse().map(q => new Option(q.ad, q.id, false, q.id === k)));
  const soyle = (s, geri) => { msj.replaceChildren(E('span', s), geri ? dug('Geri al', () => { geri(); msj.hidden = true; doldur(); }) : ''); msj.hidden = false; };
  function doldur() {
    const S = [...HALT].map(t => [t, kt(k, t)]).filter(([, L]) => L.length);
    kutu.replaceChildren(...(S.length ? S.map(([t, L]) => E('div.halS', E('div.halB', E('b', TIP[t].ad), E('span.kucuk', L.length === 1 ? elAd(L[0]) + ', ' + boyut(L[0]) : L.length + ' adet'), L.length > 1 && dug('Tek tek seç', () => { d.close(); A.kat = k; halSec(L); })), halSer(L, soyle, doldur))) : [bos('Bu katta çizilmiş eleman yok. Önce Çiz düğmesiyle kazıyı, temeli veya kolonları çiz.')]));
  }
  const d = pencere({ ad: 'Kat durumu, ' + gunK(A.gun), sinif: 'genis', ic: [E('div.sira', kat), E('p.kucuk', 'Bir işe dokununca o türün kattaki hepsine işlenir. Bir kısmı bittiyse Tek tek seç.'), msj, kutu], dugme: [['3B’de gör', () => { ekranAc('uc'); }], ['Kapat', null, 'ana']] });
  doldur();
}

/* ---------- plandaki görünüş ---------- */
const HALR = { kalip: '#c98a2e', demir: '#c23b22' };
/* planda yazan kısa durum */
function halYaz(e, g = A.gun) { const L = asL(e), s = sonA(e, g), b = L.find(a => basladi(e, a, g) && !bitti(e, a, g)); return b && L.indexOf(b) > L.indexOf(s) ? halAd(b, e) + ' sürüyor' : s ? halAd(s, e) + ' bitti' : 'Yapılmadı'; }
/* P'nin içini eğik çizgiyle tarar; iki yönlü olursa donatı gibi görünür */
function halTara(P, r, ad, iki, w = 1) {
  const c = cx, b = kutuR(P[0]), x1 = X([b[0]]), x2 = X([b[2]]), y1 = Y([0, b[1]]), y2 = Y([0, b[3]]); c.save(); halka(P); c.clip('evenodd'); c.setLineDash([]); c.strokeStyle = r; c.lineWidth = w; c.beginPath();
  const u0 = Math.max(x1, -20), u1 = Math.min(x2, V.w + 20), v0 = Math.max(y1, -20), v1 = Math.min(y2, V.h + 20), bas = (o, s) => s + Math.ceil((o - s) / ad) * ad;
  if (iki) { for (let q = bas(u0, x1 + ad / 2); q < u1; q += ad) { c.moveTo(q, v0); c.lineTo(q, v1); } for (let q = bas(v0, y1 + ad / 2); q < v1; q += ad) { c.moveTo(u0, q); c.lineTo(u1, q); } }
  else for (let q = bas(u0 - (y2 - y1), x1 - (y2 - y1)); q < u1; q += ad) { c.moveTo(q, y2); c.lineTo(q + (y2 - y1), y1); }
  c.stroke(); c.restore();
}
function halKazi(e, P, g, se) {
  const b = basladi(e, 'kazi', g), d = bitti(e, 'dolgu', g), r = d ? '#6f8f4e' : '#9a6b3f'; cx.setLineDash(b ? [] : [8, 6]); dolu(P, d ? '#8fae6b55' : b ? '#9a6b3f4d' : '#9a6b3f12', se ? '#e8590c' : r, se ? 3 : b ? 2.4 : 1.4); cx.setLineDash([]); if (b && !d) halTara(P, '#7a4f2a66', 13, false, 1.2);
}
/* betonarme eleman: kalıp ahşap renkli kalın çevre, demir kırmızı ızgara, beton dolu renk */
function halBeton(e, P, g, se) {
  const alan = !!e.r, cz = alan || e.tip === 'kiris', k = basladi(e, 'kalip', g) && !bitti(e, 'sokum', g), d = basladi(e, 'demir', g), b = bitti(e, 'beton', g), gr = e.tip === 'temel' && basladi(e, 'grobeton', g), r = RNK(e.tip), kn = se ? '#e8590c' : alan ? '#5b6b8a' : e.tip === 'kiris' ? koyuR(r) : '#26324d', V0 = k || d || b;
  dolu(P, b ? saydam(r, alan ? bitti(e, 'sokum', g) ? .28 : .5 : e.tip === 'kiris' ? .75 : 1) : k || d ? '#fff6e6' + (alan ? '66' : '') : gr ? '#9a9a9433' : alan ? '#5b6b8a0d' : e.tip === 'kiris' ? r + '22' : acikR(r, .2), null);
  if (d && !b) halTara(P, HALR.demir + (alan ? '99' : ''), alan ? 15 : 6, true, alan ? 1 : 1.4);
  if (!V0 && !cz && e.tip !== 'merdiven') halTara(P, r, 6);
  if (k) { cx.setLineDash([]); dolu(P, null, HALR.kalip, alan ? 6 : 5); }
  cx.setLineDash(cz && !(alan && V0) ? e.tip === 'kiris' ? [9, 5] : e.tip === 'doseme' ? [10, 5] : [] : []); dolu(P, null, kn, se ? 3 : k ? 1 : alan ? 2 : 1.6); cx.setLineDash([]);
}
