import { bacak, boru, boya, diken, goz, iki, kristal, top, topla, tuy, zar, zarKanadi, type EklemAdi, type Parca, type Uclu, type YarenGorunumu, type Yol } from "../yarenTuru";
import { kayaYigini, sapma, sirtDikenleri, yolda, zirh } from "./anatomi";

// ===========================================================================
// Alfa yarenler: küçük biçimleri yavru gibi iri başlı ve iri gözlü, dövüş
// biçimleri aynı soyun ağır ve yetişkin halidir.
// ===========================================================================

/** Alfa yarenlerin alnındaki ışıyan yıldız; küçük biçimde onları ele veren tek işaret. */
function alfaYildizi(y: number, z: number, r: number): Parca[] {
  return Array.from({ length: 4 }, (_, i) => {
    const a = (i / 4) * Math.PI * 2;
    const u = i % 2 === 0 ? r * 1.35 : r * 0.85;
    return diken("alfa", [[0, y, z, r * 0.3], [Math.sin(a) * u, y + Math.cos(a) * u, z - r * 0.15, r * 0.02]], { eklem: "bas", isiyan: true, kenar: 4, sabit: true });
  });
}
const ALFA_RENGI = [1, 0.84, 0.3] as const;

/** Koç boynuzu: yandan çıkıp geriye, aşağı ve öne dolanır. */
function kocBoynuzu(kok: Uclu, r: number, kalinlik: number, renk: string, uc: string): Parca {
  const yol: Yol = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const a = 0.9 + t * 4.6;
    const s = r * (1 - t * 0.42);
    return [kok[0] + 0.12 * r + t * r * 1.05, kok[1] + Math.sin(a) * s - r * 0.55, kok[2] + Math.cos(a) * s - r * 0.6, kalinlik * (1 - t * 0.86)] as const;
  });
  return diken(renk, yol, { eklem: "bas", ucRengi: uc, yiv: 13, kenar: 11 });
}

// --- Bıdık → Dağkoç (Kaya) --------------------------------------------------
const bidikBacak = topla(
  bacak("on", { x: 0.075, ayakX: 0.082, kalca: [0.13, 0.08], diz: [0.08, 0.08], bilek: [0.035, 0.085], r: [0.045, 0.034, 0.03], renk: "govde", altRenk: "koyu", ayak: { tur: "toynak", renk: "toynak", boy: 0.06 } }),
  bacak("arka", { x: 0.075, ayakX: 0.082, kalca: [0.13, -0.09], diz: [0.085, -0.07], bilek: [0.035, -0.095], r: [0.05, 0.036, 0.03], renk: "govde", altRenk: "koyu", ayak: { tur: "toynak", renk: "toynak", boy: 0.06 } }),
);
export const BIDIK_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.78, 0.71, 0.62], karin: [0.93, 0.88, 0.78], koyu: [0.42, 0.33, 0.32], toynak: [0.22, 0.2, 0.2], boynuz: [0.84, 0.76, 0.58], boynuzUcu: [0.6, 0.5, 0.36], burun: [0.2, 0.15, 0.15], goz: [0.55, 0.36, 0.14], alfa: ALFA_RENGI },
  eklemler: { govde: [0, 0.18, 0], bas: [0, 0.24, 0.11], cene: [0, 0.215, 0.18], kuyruk: [0, 0.2, -0.15], ...bidikBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.02,
  parcalar: [
    boru("govde", [[0, 0.185, -0.08, 0.115], [0, 0.19, 0.03, 0.12]]),
    boya("karin", [0, 0.09, 0.03], [0.2, 0.12, 0.3], { yumusak: 0.02 }),
    // Sırtında ilk taş pulları
    ...kayaYigini({ yer: [0, 0.295, -0.04], boy: [0.15, 0.05, 0.19], adet: 5, renkler: ["koyu", "govde"], tohum: 2 }),
    top("govde", [0, 0.275, 0.17], [0.2, 0.18, 0.175], { eklem: "bas" }),
    top("karin", [0, 0.235, 0.245], [0.105, 0.08, 0.085], { eklem: "bas", kaynas: 0.022 }),
    top("burun", [0, 0.253, 0.287], [0.036, 0.022, 0.018], { eklem: "bas", doku: "islak", kaynas: 0.004 }),
    top("karin", [0, 0.207, 0.235], [0.075, 0.035, 0.07], { eklem: "cene", kaynas: 0.01 }),
    ...iki(
      goz("goz", [0.058, 0.288, 0.235], 0.026, [0.6, 0.1, 0.8], { eklem: "bas", kapak: "koyu", irisBoyu: 1.15, kapali: 0.2 }),
      tuy("govde", [0.085, 0.29, 0.15], [0.155, 0.265, 0.13], 0.05, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0, 0.5, 0.9], kubbe: 0.3 }),
      kocBoynuzu([0.05, 0.335, 0.165], 0.044, 0.021, "boynuz", "boynuzUcu"),
    ),
    ...alfaYildizi(0.332, 0.245, 0.024),
    top("karin", [0, 0.215, -0.19], [0.07, 0.07, 0.07], { eklem: "kuyruk" }),
    ...bidikBacak.parcalar,
  ],
  bacakGenligi: 0.45,
  ziplama: 0.018,
  yaricap: 0.17,
  boy: 0.38,
};

const dagkocBacak = topla(
  bacak("on", { x: 0.55, ayakX: 0.6, kalca: [1.45, 0.75], diz: [0.82, 0.78], bilek: [0.26, 0.78], r: [0.42, 0.23, 0.16], renk: "govde", altRenk: "koyu", altDoku: "kaya", ayak: { tur: "toynak", renk: "toynak", boy: 0.4 } }),
  bacak("arka", { x: 0.5, ayakX: 0.56, kalca: [1.4, -0.85], diz: [0.88, -0.62], bilek: [0.28, -0.95], r: [0.46, 0.24, 0.16], renk: "govde", altRenk: "koyu", altDoku: "kaya", ayak: { tur: "toynak", renk: "toynak", boy: 0.4 } }),
);
export const DAGKOC_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.62, 0.53, 0.45], yele: [0.86, 0.79, 0.67], kaya: [0.66, 0.62, 0.56], koyu: [0.42, 0.37, 0.34], toynak: [0.14, 0.12, 0.12], boynuz: [0.72, 0.63, 0.46], boynuzUcu: [0.95, 0.76, 0.34], kristal: [0.95, 0.5, 0.08], kristalUcu: [1, 0.84, 0.36], burun: [0.16, 0.12, 0.12], goz: [1, 0.72, 0.2] },
  eklemler: { govde: [0, 1.6, 0], boyun: [0, 1.85, 0.9], bas: [0, 2.2, 1.25], cene: [0, 1.98, 1.5], kuyruk: [0, 1.7, -1.3], ozel: [0, 1.5, 1.2], ...dagkocBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.09,
  puruz: 0.03,
  parcalar: [
    boru("govde", [[0, 1.58, -1.0, 0.55], [0, 1.6, -0.2, 0.66], [0, 1.72, 0.65, 0.68]], { basik: [0.94, 1.05, 1] }),
    boru("yele", [[0, 1.8, 0.75, 0.62], [0, 2.1, 1.2, 0.42]], { eklem: "boyun" }),
    boya("yele", [0, 1.45, 1.15], [1.1, 1.3, 0.8], { yumusak: 0.12 }),
    // Omuz ve sırt kayaları
    ...kayaYigini({ yer: [0, 2.3, 0.05], boy: [1.15, 0.55, 1.9], adet: 11, renkler: ["kaya", "koyu", "kaya", "govde"], tohum: 5 }),
    ...iki(...kayaYigini({ yer: [0.62, 1.95, 0.72], boy: [0.4, 0.75, 0.7], adet: 4, renkler: ["kaya", "koyu"], tohum: 6 })),
    // Göğsünde yanan kristal
    ...([[0, 0, 0.42, 0.13], [0.17, 0.05, 0.28, 0.085], [-0.17, 0.05, 0.3, 0.085], [0.06, -0.2, 0.24, 0.07]] as const).map(([x, y, h, r]) => kristal("kristal", [x, 1.48 + y, 1.12], [x * 1.9, 1.52 + y * 2.2, 1.24 + h], r, { eklem: "ozel", ucRengi: "kristalUcu", isiyan: true })),
    // Baş: kemerli koç burnu
    top("govde", [0, 2.32, 1.42], [0.66, 0.66, 0.68], { eklem: "bas" }),
    boru("govde", [[0, 2.28, 1.6, 0.26], [0, 2.1, 1.92, 0.2], [0, 1.94, 2.12, 0.15]], { eklem: "bas", basik: [0.95, 1.1, 1] }),
    top("burun", [0, 1.93, 2.24], [0.22, 0.12, 0.08], { eklem: "bas", doku: "islak", kaynas: 0.02 }),
    boru("yele", [[0, 1.98, 1.55, 0.17], [0, 1.83, 2.02, 0.1]], { eklem: "cene", kaynas: 0.04 }),
    ...Array.from({ length: 9 }, (_, i) => tuy("yele", [(i - 4) * 0.035, 1.9, 1.72 + 0.03 * sapma(i)], [(i - 4) * 0.055, 1.4 + Math.abs(i - 4) * 0.06, 1.74], 0.13, { eklem: "cene", doku: "kurk", ust: [0, 0, 1] })),
    ...iki(
      goz("goz", [0.255, 2.36, 1.69], 0.06, [0.8, 0.02, 0.6], { eklem: "bas", kapak: "koyu", irisBoyu: 1.0, kizgin: 0.65, isiyan: true, kapali: 0.4 }),
      kocBoynuzu([0.2, 2.47, 1.44], 0.47, 0.19, "boynuz", "boynuzUcu"),
      tuy("govde", [0.3, 2.28, 1.34], [0.62, 2.12, 1.22], 0.17, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0, 0.5, 0.9], kubbe: 0.3 }),
    ),
    // Ucu taş topuzlu kısa kuyruk
    boru("govde", [[0, 1.7, -1.3, 0.24], [0, 1.45, -1.7, 0.15]], { eklem: "kuyruk" }),
    ...kayaYigini({ yer: [0, 1.38, -1.82], boy: [0.45, 0.42, 0.45], adet: 3, renkler: ["kaya", "koyu"], tohum: 7, eklem: "kuyruk" }),
    ...dagkocBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  bacakGenligi: 0.36,
  ziplama: 0.07,
  binis: [0, 2.5, -0.35],
  yaricap: 1.15,
  boy: 2.9,
};

// --- Kabarcık → Kabaran (Dalga) ---------------------------------------------

/** Küre gövdenin yüzüne eşit dağılmış dikenler; önde yüz, altta karın seyrek kalır. */
function balikDikenleri(merkez: Uclu, r: Uclu, adet: number, boy: number, kalin: number): Parca[] {
  return Array.from({ length: adet }, (_, i) => {
    const h = 1 - (2 * (i + 0.5)) / adet;
    const a = i * 2.39996;
    const c = Math.sqrt(1 - h * h);
    return [Math.sin(a) * c, h, Math.cos(a) * c] as const;
  })
    .filter((n) => n[2] < 0.55 && n[1] > -0.75)
    .map((n) => {
      const p: Uclu = [merkez[0] + n[0] * r[0], merkez[1] + n[1] * r[1], merkez[2] + n[2] * r[2]];
      return diken("diken", [[p[0] - n[0] * kalin, p[1] - n[1] * kalin, p[2] - n[2] * kalin, kalin], [p[0] + n[0] * boy * 0.5, p[1] + n[1] * boy * 0.5, p[2] + n[2] * boy * 0.5 - boy * 0.08, kalin * 0.6], [p[0] + n[0] * boy, p[1] + n[1] * boy, p[2] + n[2] * boy - boy * 0.28, kalin * 0.05]], { ucRengi: "dikenUcu", kenar: 7 });
    });
}
function balonBalik(s: number, buyuk: boolean): YarenGorunumu["parcalar"] {
  const m: Uclu = [0, 1.5 * s, 0];
  return [
    top("govde", m, [2.5 * s, 2.35 * s, 2.6 * s]),
    boya("sirt", [0, 2.55 * s, -0.1 * s], [2.5 * s, 1.5 * s, 3.2 * s], { yumusak: 0.2 * s }),
    boya("karin", [0, 0.55 * s, 0.2 * s], [2.3 * s, 1.55 * s, 3.0 * s], { yumusak: 0.12 * s }),
    ...Array.from({ length: 18 }, (_, i) => boya("benek", [sapma(i) * 1.1 * s, (1.9 + 0.6 * Math.abs(sapma(i, 2))) * s, (0.8 - (i / 18) * 2) * s], [0.26 * s, 0.4 * s, 0.24 * s], { yumusak: 0.03 * s })),
    // Yüz
    top("govde", [0, 1.55 * s, 0.75 * s], [2.0 * s, 1.75 * s, 1.35 * s], { eklem: "bas" }),
    boya("karin", [0, 0.95 * s, 1.1 * s], [1.7 * s, 0.95 * s, 1.5 * s], { eklem: "bas", yumusak: 0.1 * s }),
    boru("dudak", [[-0.42 * s, 1.24 * s, 1.24 * s, 0.075 * s], [0, 1.32 * s, 1.44 * s, 0.1 * s], [0.42 * s, 1.24 * s, 1.24 * s, 0.075 * s]], { eklem: "bas", kaynas: 0.05 * s }),
    boru("dudak", [[-0.4 * s, 1.17 * s, 1.24 * s, 0.07 * s], [0, 1.07 * s, 1.42 * s, 0.095 * s], [0.4 * s, 1.17 * s, 1.24 * s, 0.07 * s]], { eklem: "cene", kaynas: 0.03 * s }),
    top("agiz", [0, 1.2 * s, 1.36 * s], [0.66 * s, 0.13 * s, 0.14 * s], { eklem: "bas", kaynas: 0.015 * s }),
    ...iki(
      goz("goz", [0.66 * s, 1.88 * s, 1.08 * s], (buyuk ? 0.19 : 0.25) * s, [0.66, 0.1, 0.75], { eklem: "bas", kapak: "sirt", irisBoyu: buyuk ? 0.98 : 1.2, kizgin: buyuk ? 0.75 : 0, kapali: buyuk ? 0.4 : 0.18, isiyan: buyuk }),
      zar("yuzgec", [[[1.16 * s, 1.68 * s, 0.32 * s], [1.2 * s, 1.45 * s, 0.3 * s], [1.16 * s, 1.22 * s, 0.32 * s]], [[1.55 * s, 1.9 * s, 0.02 * s], [1.62 * s, 1.45 * s, -0.02 * s], [1.55 * s, 1.02 * s, 0.02 * s]], [[1.86 * s, 2.02 * s, -0.35 * s], [2.0 * s, 1.45 * s, -0.42 * s], [1.86 * s, 0.88 * s, -0.35 * s]]], { ucRengi: "yuzgecUcu", kemik: true, doku: "islak", eklem: "onSag" }),
    ),
    zar("yuzgec", [[[0, 2.6 * s, 0.05 * s], [0, 2.6 * s, -0.35 * s], [0, 2.35 * s, -0.8 * s]], [[0, 3.05 * s, -0.25 * s], [0, 2.98 * s, -0.62 * s], [0, 2.62 * s, -1.02 * s]], [[0, 3.3 * s, -0.6 * s], [0, 3.18 * s, -0.92 * s], [0, 2.75 * s, -1.25 * s]]], { ucRengi: "yuzgecUcu", kemik: true, doku: "islak" }),
    boru("govde", [[0, 1.5 * s, -1.0 * s, 0.5 * s], [0, 1.5 * s, -1.55 * s, 0.22 * s]], { eklem: "kuyruk" }),
    zar("yuzgec", [[[0, 1.68 * s, -1.5 * s], [0, 1.5 * s, -1.48 * s], [0, 1.32 * s, -1.5 * s]], [[0, 2.02 * s, -1.9 * s], [0, 1.5 * s, -1.92 * s], [0, 0.98 * s, -1.9 * s]], [[0, 2.3 * s, -2.35 * s], [0, 1.5 * s, -2.12 * s], [0, 0.7 * s, -2.35 * s]]], { ucRengi: "yuzgecUcu", kemik: true, doku: "islak", eklem: "kuyruk" }),
  ];
}
const balikEklemleri = (s: number): YarenGorunumu["eklemler"] => ({ govde: [0, 1.5 * s, 0], bas: [0, 1.5 * s, 0.6 * s], cene: [0, 1.2 * s, 1.0 * s], kuyruk: [0, 1.5 * s, -1.1 * s], onSag: [1.15 * s, 1.45 * s, 0.3 * s], onSol: [-1.15 * s, 1.45 * s, 0.3 * s] });
export const KABARCIK_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.4, 0.68, 0.88], sirt: [0.2, 0.44, 0.72], benek: [0.14, 0.32, 0.58], karin: [0.96, 0.93, 0.82], yuzgec: [0.98, 0.72, 0.34], yuzgecUcu: [1, 0.9, 0.6], dudak: [0.94, 0.62, 0.58], agiz: [0.35, 0.12, 0.16], diken: [0.92, 0.88, 0.74], dikenUcu: [0.98, 0.95, 0.86], goz: [0.2, 0.42, 0.5], alfa: ALFA_RENGI },
  eklemler: balikEklemleri(0.13),
  doku: "islak",
  parcalar: [...balonBalik(0.13, false), ...balikDikenleri([0, 0.195, 0], [0.16, 0.15, 0.165], 34, 0.018, 0.0065), ...alfaYildizi(0.318, 0.155, 0.03)],
  bacakGenligi: 0.5,
  ziplama: 0.02,
  yaricap: 0.2,
  boy: 0.43,
};
export const KABARAN_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.2, 0.42, 0.62], sirt: [0.09, 0.22, 0.4], benek: [0.05, 0.13, 0.26], karin: [0.9, 0.85, 0.66], yuzgec: [0.16, 0.42, 0.56], yuzgecUcu: [0.5, 0.95, 0.88], dudak: [0.62, 0.34, 0.34], agiz: [0.2, 0.06, 0.09], diken: [0.84, 0.78, 0.6], dikenUcu: [0.55, 0.95, 0.85], dis: [0.95, 0.93, 0.85], goz: [0.5, 1, 0.82] },
  eklemler: balikEklemleri(1.05),
  doku: "islak",
  parcalar: [
    ...balonBalik(1.05, true),
    ...balikDikenleri([0, 1.575, 0], [1.29, 1.21, 1.34], 110, 0.62, 0.085),
    ...iki(...[0.08, 0.22, 0.34].map((x, i) => diken("dis", [[x, 1.3, 1.46 - i * 0.07, 0.05], [x, 1.2, 1.5 - i * 0.07, 0.035], [x, 1.08 + i * 0.03, 1.47 - i * 0.07, 0.004]], { eklem: "bas", kenar: 6 })), ...[0.15, 0.29].map((x, i) => diken("dis", [[x, 1.14, 1.45 - i * 0.07, 0.045], [x, 1.26, 1.49 - i * 0.07, 0.03], [x, 1.38, 1.46 - i * 0.07, 0.004]], { eklem: "cene", kenar: 6 }))),
  ],
  bacakGenligi: 0.5,
  ziplama: 0.09,
  binis: [0, 2.78, 0.35],
  yaricap: 1.55,
  boy: 3.47,
};

// --- Kıvılca → Gökgürler (Fırtına) -------------------------------------------

/** Zikzak şimşek: iki kırıklı, ucu sivri. */
function simsek(kok: Uclu, uc: Uclu, r: number, eklem: EklemAdi): Parca {
  const n = (t: number, x: number): readonly [number, number, number, number] => [kok[0] + (uc[0] - kok[0]) * t + x * r * 2, kok[1] + (uc[1] - kok[1]) * t + x * r * 1.4, kok[2] + (uc[2] - kok[2]) * t, r * (1.1 - t)];
  return kristalZinciri([n(0, 0), n(0.36, 0.9), n(0.42, -0.9), n(0.74, 0.7), n(0.8, -0.5), [uc[0], uc[1], uc[2], r * 0.05]], eklem);
}
function kristalZinciri(yol: Yol, eklem: EklemAdi): Parca {
  return diken("simsek", yol, { eklem, isiyan: true, kenar: 5, sabit: true });
}
/** Yusufçuk kanadı: uzun, saydam, damarlı. */
function bocekKanadi(kok: Uclu, uc: Uclu, en: number, ucEklemi: EklemAdi): Parca {
  const satir = (t: number): Uclu[] => {
    const w = en * (0.25 + 0.9 * Math.sin(Math.min(1, t * 1.02 + 0.05) * Math.PI * 0.86));
    const p: Uclu = [kok[0] + (uc[0] - kok[0]) * t, kok[1] + (uc[1] - kok[1]) * t + Math.sin(t * Math.PI) * en * 0.25, kok[2] + (uc[2] - kok[2]) * t];
    return [-1, -0.33, 0.33, 1].map((k) => [p[0], p[1], p[2] + k * w * 0.5] as const);
  };
  return zar("kanat", [0, 0.25, 0.5, 0.75, 1].map(satir), { ucRengi: "kanatUcu", eklem: "kanatSag", ucEklemi, ucSiniri: 0.5, kemik: true, doku: "buz" });
}
export const KIVILCA_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.56, 0.47, 0.8], koyu: [0.34, 0.27, 0.56], karin: [0.92, 0.88, 0.98], kanat: [0.5, 0.58, 0.78], kanatUcu: [0.7, 0.78, 0.9], simsek: [1, 0.9, 0.35], goz: [0.5, 0.36, 0.75], burun: [0.16, 0.1, 0.2], alfa: ALFA_RENGI },
  eklemler: { govde: [0, 0.24, 0], bas: [0, 0.28, 0.08], cene: [0, 0.255, 0.14], kuyruk: [0, 0.22, -0.08], kuyrukUc: [0, 0.2, -0.2], kanatSag: [0.05, 0.3, 0], kanatSol: [-0.05, 0.3, 0], kanatSagUc: [0.17, 0.34, -0.03], kanatSolUc: [-0.17, 0.34, -0.03], arkaSag: [0.04, 0.17, 0.01], arkaSol: [-0.04, 0.17, 0.01] },
  doku: "kurk",
  kurkBoyu: 0.016,
  parcalar: [
    boru("govde", [[0, 0.215, -0.07, 0.055], [0, 0.23, 0.0, 0.075], [0, 0.26, 0.06, 0.062]]),
    boya("karin", [0, 0.19, 0.05], [0.12, 0.12, 0.16], { yumusak: 0.014 }),
    top("govde", [0, 0.305, 0.115], [0.16, 0.145, 0.145], { eklem: "bas" }),
    boya("karin", [0, 0.262, 0.17], [0.11, 0.075, 0.1], { eklem: "bas", yumusak: 0.012 }),
    top("burun", [0, 0.288, 0.19], [0.02, 0.014, 0.012], { eklem: "bas", doku: "islak", kaynas: 0.003 }),
    top("karin", [0, 0.252, 0.155], [0.05, 0.025, 0.05], { eklem: "cene", kaynas: 0.008 }),
    ...iki(
      goz("goz", [0.045, 0.308, 0.163], 0.0245, [0.6, 0.08, 0.8], { eklem: "bas", kapak: "koyu", irisBoyu: 1.2, kapali: 0.17 }),
      tuy("koyu", [0.04, 0.365, 0.1], [0.11, 0.455, 0.06], 0.045, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0.3, 0.2, 0.9], ucRengi: "simsek", kubbe: 0.3 }),
      bocekKanadi([0.045, 0.3, 0.015], [0.3, 0.37, 0.0], 0.1, "kanatSagUc"),
      bocekKanadi([0.045, 0.295, -0.02], [0.24, 0.33, -0.12], 0.075, "kanatSagUc"),
      boru("koyu", [[0.035, 0.18, 0.02, 0.02], [0.045, 0.12, 0.035, 0.013], [0.045, 0.075, 0.02, 0.012]], { eklem: "arkaSag" }),
    ),
    ...alfaYildizi(0.35, 0.168, 0.02),
    boru("govde", [[0, 0.215, -0.07, 0.052], [0, 0.2, -0.14, 0.036], [0, 0.2, -0.2, 0.024]], { eklem: "kuyruk" }),
    ...[0, 1].map((i) => boya("simsek", [0, 0.205, -0.115 - i * 0.045], [0.12, 0.12, 0.016], { eklem: "kuyruk", yumusak: 0.004, isiyan: true })),
    simsek([0, 0.2, -0.2], [0, 0.27, -0.33], 0.018, "kuyrukUc"),
  ],
  bacakGenligi: 0.4,
  ziplama: 0.03,
  kanatGenligi: 0.6,
  kanatSikligi: 24,
  kanatKatlanir: false,
  yaricap: 0.13,
  boy: 0.45,
};

const gurlerKuyruk: Yol = [[0, 1.55, -1.0, 0.34], [0, 1.6, -1.9, 0.24], [0, 1.75, -2.8, 0.15]];
export const GOKGURLER_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.4, 0.36, 0.6], koyu: [0.22, 0.18, 0.38], karin: [0.74, 0.7, 0.88], kanat: [0.36, 0.33, 0.62], kanatUcu: [0.66, 0.68, 0.88], simsek: [1, 0.92, 0.42], gaga: [0.86, 0.7, 0.32], goz: [1, 0.9, 0.35], pence: [0.12, 0.1, 0.18] },
  eklemler: { govde: [0, 1.5, 0], boyun: [0, 1.65, 0.75], bas: [0, 2.25, 1.35], cene: [0, 2.15, 1.55], kuyruk: [0, 1.55, -0.95], kuyrukUc: [0, 1.75, -2.8], ozel: [0, 2.45, 1.25], kanatSag: [0.36, 1.8, 0.35], kanatSol: [-0.36, 1.8, 0.35], kanatSagUc: [1.8, 2.15, 0.25], kanatSolUc: [-1.8, 2.15, 0.25], arkaSag: [0.32, 1.25, -0.35], arkaSol: [-0.32, 1.25, -0.35], arkaSagAlt: [0.42, 0.75, -0.2], arkaSolAlt: [-0.42, 0.75, -0.2], onSag: [0.32, 1.3, 0.55], onSol: [-0.32, 1.3, 0.55], onSagAlt: [0.42, 0.8, 0.6], onSolAlt: [-0.42, 0.8, 0.6] },
  doku: "pul",
  parcalar: [
    boru("govde", [[0, 1.55, -1.0, 0.36], [0, 1.48, -0.3, 0.44], [0, 1.52, 0.35, 0.47], [0, 1.66, 0.78, 0.35]]),
    boru("govde", [[0, 1.64, 0.72, 0.35], [0, 1.95, 1.1, 0.24], [0, 2.22, 1.34, 0.21]], { eklem: "boyun" }),
    boya("karin", [0, 1.05, 0], [0.65, 0.7, 2.2], { yumusak: 0.06, doku: "boynuz" }),
    boya("karin", [0, 1.72, 1.24], [0.3, 0.9, 0.42], { eklem: "boyun", yumusak: 0.04, doku: "boynuz" }),
    ...zirh({ yol: [[0, 1.8, 0.62, 0.32], [0, 1.52, 0.3, 0.46], [0, 1.5, -0.4, 0.42], [0, 1.56, -1.0, 0.32]], sira: 9, adet: 6, aci: 1.15, boy: 0.4, en: 0.28, renk: "koyu", ucRengi: "kanat", kalkik: 0.2, bicim: "yaprak" }),
    // Baş: gagalı ejderha yüzü, şimşek sorguç
    top("govde", [0, 2.34, 1.5], [0.48, 0.44, 0.6], { eklem: "bas" }),
    diken("gaga", [[0, 2.3, 1.72, 0.17], [0, 2.26, 2.05, 0.1], [0, 2.1, 2.3, 0.01]], { eklem: "bas", kenar: 12, basik: [0.8, 1], sabit: true }),
    diken("gaga", [[0, 2.17, 1.66, 0.115], [0, 2.11, 1.98, 0.065], [0, 2.09, 2.18, 0.008]], { eklem: "cene", kenar: 10, basik: [0.95, 0.65], sabit: true }),
    ...iki(
      goz("goz", [0.18, 2.41, 1.7], 0.058, [0.74, 0.08, 0.7], { eklem: "bas", kapak: "koyu", bebek: "yarik", irisBoyu: 1.05, kizgin: 0.7, kapali: 0.36, isiyan: true }),
      diken("koyu", [[0.15, 2.52, 1.42, 0.075], [0.3, 2.68, 1.0, 0.055], [0.36, 2.72, 0.55, 0.005]], { eklem: "bas" }),
      // Bacaklar: ince, pençeli
      ...([["onSag", "onSagAlt", 0.55, 0.6], ["arkaSag", "arkaSagAlt", -0.35, -0.2]] as const).flatMap(([ust, alt, z, dz]) => [
        boru("govde", [[0.26, 1.35, z, 0.22], [0.36, 1.05, z + 0.02, 0.18], [0.42, 0.78, dz, 0.115]], { eklem: ust }),
        boru("koyu", [[0.42, 0.78, dz, 0.11], [0.44, 0.4, dz - 0.1, 0.08], [0.45, 0.12, dz, 0.075]], { eklem: alt }),
        ...[-0.4, 0, 0.4].map((a) => boru("koyu", [[0.45, 0.1, dz, 0.065], [0.45 + Math.sin(a) * 0.26, 0.055, dz + Math.cos(a) * 0.26, 0.048]], { eklem: alt })),
        ...[-0.4, 0, 0.4].map((a) => diken("pence", [[0.45 + Math.sin(a) * 0.25, 0.07, dz + Math.cos(a) * 0.25, 0.04], [0.45 + Math.sin(a) * 0.34, 0.08, dz + Math.cos(a) * 0.34, 0.025], [0.45 + Math.sin(a) * 0.4, 0, dz + Math.cos(a) * 0.4, 0.002]], { eklem: alt, kenar: 6 })),
      ]),
      // İki çift kanat
      boru("koyu", [[0.25, 1.78, 0.38, 0.13], [1.0, 2.05, 0.42, 0.075], [1.8, 2.17, 0.42, 0.045]], { eklem: "kanatSag" }),
      bocekKanadi([0.3, 1.82, 0.3], [3.6, 2.35, -0.1], 1.25, "kanatSagUc"),
      bocekKanadi([0.3, 1.74, -0.25], [2.6, 2.0, -1.35], 0.95, "kanatSagUc"),
    ),
    simsek([0, 2.52, 1.42], [0, 3.1, 0.85], 0.075, "ozel"),
    ...iki(simsek([0.09, 2.52, 1.36], [0.24, 2.95, 0.72], 0.055, "ozel")),
    boru("govde", gurlerKuyruk, { eklem: "kuyruk" }),
    ...sirtDikenleri({ yol: gurlerKuyruk, adet: 7, boy: 0.24, r: 0.06, renk: "koyu", ucRengi: "simsek", eklem: "kuyruk", yatik: 0.8 }),
    simsek([0, 1.75, -2.8], [0, 2.3, -3.9], 0.14, "kuyrukUc"),
    ...iki(simsek([0.03, 1.75, -2.85], [0.5, 1.95, -3.6], 0.09, "kuyrukUc")),
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.4,
  ziplama: 0.08,
  kanatGenligi: 0.5,
  kanatSikligi: 5.5,
  binis: [0, 2.02, 0.2],
  yaricap: 1.05,
  boy: 3.1,
};

// --- Pırtık → Ayazejder (Ayaz) ------------------------------------------------
const pirtikKanat = zarKanadi({ omuz: [0.055, 0.24, 0.0], bilek: [0.17, 0.32, 0.03], parmaklar: [[0.35, 0.31, -0.03], [0.31, 0.28, -0.13], [0.21, 0.25, -0.18]], govde: [0.045, 0.21, -0.12], kol: "govde", zar: "zar", uc: "zarUcu", r: 0.013 });
const pirtikBacak = topla(
  bacak("on", { x: 0.055, ayakX: 0.062, kalca: [0.13, 0.055], diz: [0.075, 0.06], bilek: [0.026, 0.06], r: [0.028, 0.019, 0.016], renk: "govde", ayak: { tur: "pati", renk: "govde", boy: 0.05, tirnak: "pence" } }),
  bacak("arka", { x: 0.062, ayakX: 0.072, kalca: [0.13, -0.07], diz: [0.08, -0.04], bilek: [0.028, -0.07], r: [0.04, 0.024, 0.017], renk: "govde", ayak: { tur: "pati", renk: "govde", boy: 0.055, tirnak: "pence" } }),
);
export const PIRTIK_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.42, 0.66, 0.84], sirt: [0.24, 0.46, 0.7], karin: [0.94, 0.95, 0.92], zar: [0.56, 0.8, 0.94], zarUcu: [0.9, 0.98, 1], buz: [0.46, 0.8, 0.96], buzUcu: [0.92, 1, 1], pence: [0.24, 0.32, 0.44], burun: [0.2, 0.3, 0.44], goz: [0.95, 0.68, 0.25], alfa: ALFA_RENGI },
  eklemler: { govde: [0, 0.17, 0], boyun: [0, 0.21, 0.07], bas: [0, 0.3, 0.12], cene: [0, 0.285, 0.16], kuyruk: [0, 0.16, -0.1], kuyrukUc: [0, 0.12, -0.27], ...pirtikKanat.eklemler, ...pirtikBacak.eklemler },
  doku: "pul",
  parcalar: [
    boru("govde", [[0, 0.16, -0.1, 0.058], [0, 0.165, -0.01, 0.078], [0, 0.195, 0.07, 0.062]]),
    boru("govde", [[0, 0.2, 0.065, 0.056], [0, 0.26, 0.105, 0.045]], { eklem: "boyun" }),
    boya("karin", [0, 0.105, 0.03], [0.1, 0.1, 0.24], { yumusak: 0.01, doku: "boynuz" }),
    boya("karin", [0, 0.22, 0.13], [0.06, 0.13, 0.06], { eklem: "boyun", yumusak: 0.008, doku: "boynuz" }),
    top("govde", [0, 0.33, 0.14], [0.155, 0.14, 0.15], { eklem: "bas" }),
    boru("govde", [[0, 0.315, 0.175, 0.045], [0, 0.305, 0.225, 0.03]], { eklem: "bas", basik: [1.15, 0.85, 1] }),
    top("burun", [0, 0.32, 0.25], [0.03, 0.014, 0.014], { eklem: "bas", doku: "islak", kaynas: 0.004 }),
    boru("karin", [[0, 0.283, 0.16, 0.036], [0, 0.279, 0.22, 0.02]], { eklem: "cene", basik: [1.2, 0.65, 1], kaynas: 0.008 }),
    ...iki(
      goz("goz", [0.052, 0.34, 0.18], 0.0245, [0.68, 0.08, 0.72], { eklem: "bas", kapak: "sirt", bebek: "yarik", irisBoyu: 1.2, kapali: 0.18 }),
      diken("buz", [[0.042, 0.385, 0.12, 0.012], [0.065, 0.425, 0.085, 0.009], [0.07, 0.445, 0.045, 0.001]], { eklem: "bas", ucRengi: "buzUcu", doku: "buz" }),
    ),
    ...sirtDikenleri({ yol: [[0, 0.225, 0.06, 0.04], [0, 0.175, 0, 0.076], [0, 0.17, -0.1, 0.056]], adet: 6, boy: 0.032, r: 0.012, renk: "buz", ucRengi: "buzUcu" }),
    ...alfaYildizi(0.378, 0.185, 0.02),
    boru("govde", [[0, 0.16, -0.09, 0.055], [0, 0.13, -0.18, 0.035], [0, 0.115, -0.28, 0.018]], { eklem: "kuyruk" }),
    boru("govde", [[0, 0.115, -0.28, 0.018], [0, 0.135, -0.35, 0.009]], { eklem: "kuyrukUc" }),
    ...sirtDikenleri({ yol: [[0, 0.15, -0.12, 0.048], [0, 0.118, -0.26, 0.02]], adet: 4, boy: 0.026, r: 0.01, renk: "buz", ucRengi: "buzUcu", eklem: "kuyruk" }),
    kristal("buz", [0, 0.132, -0.34], [0, 0.17, -0.42], 0.015, { eklem: "kuyrukUc", ucRengi: "buzUcu" }),
    ...pirtikKanat.parcalar,
    ...pirtikBacak.parcalar,
  ],
  bacakGenligi: 0.45,
  ziplama: 0.02,
  kanatGenligi: 0.7,
  kanatSikligi: 15,
  yaricap: 0.15,
  boy: 0.44,
};

const ejderKanat = zarKanadi({ omuz: [0.5, 2.1, 0.45], bilek: [1.75, 2.75, 0.8], parmaklar: [[4.4, 2.75, 0.25], [4.0, 2.55, -0.95], [3.1, 2.4, -1.75], [2.0, 2.25, -2.0]], govde: [0.4, 1.8, -1.15], kol: "govde", zar: "zar", uc: "zarUcu", r: 0.15, tirnak: "pence" });
const ejderBacak = topla(
  bacak("on", { x: 0.52, ayakX: 0.6, kalca: [1.45, 0.75], diz: [0.85, 0.62], bilek: [0.22, 0.78], r: [0.34, 0.2, 0.135], renk: "govde", ayak: { tur: "pati", renk: "govde", boy: 0.5, tirnak: "pence" } }),
  bacak("arka", { x: 0.52, ayakX: 0.62, kalca: [1.45, -0.85], diz: [0.95, -0.45], bilek: [0.26, -0.95], r: [0.48, 0.25, 0.14], renk: "govde", ayak: { tur: "pati", renk: "govde", boy: 0.55, tirnak: "pence" } }),
);
const ejderSirt: Yol = [[0, 1.98, 0.75, 0.4], [0, 1.72, 0.2, 0.58], [0, 1.65, -0.5, 0.55], [0, 1.65, -1.2, 0.38]];
const ejderKuyruk: Yol = [[0, 1.6, -1.15, 0.42], [0, 1.25, -2.0, 0.29], [0, 0.95, -3.0, 0.18]];
export const AYAZEJDER_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.42, 0.62, 0.78], sirt: [0.22, 0.38, 0.58], karin: [0.86, 0.9, 0.92], zar: [0.36, 0.6, 0.78], zarUcu: [0.84, 0.96, 1], buz: [0.4, 0.74, 0.92], buzUcu: [0.92, 1, 1], pence: [0.13, 0.17, 0.25], goz: [1, 0.85, 0.35], dis: [0.95, 0.95, 0.9], burun: [0.1, 0.16, 0.26] },
  eklemler: { govde: [0, 1.65, 0], boyun: [0, 1.95, 0.85], bas: [0, 2.9, 1.8], cene: [0, 2.75, 2.05], kuyruk: [0, 1.6, -1.2], kuyrukUc: [0, 0.95, -3.0], ...ejderKanat.eklemler, ...ejderBacak.eklemler },
  doku: "pul",
  parcalar: [
    boru("govde", [[0, 1.62, -1.2, 0.42], [0, 1.6, -0.5, 0.58], [0, 1.68, 0.3, 0.64], [0, 1.9, 0.85, 0.48]]),
    boru("govde", [[0, 1.9, 0.8, 0.47], [0, 2.3, 1.3, 0.31], [0, 2.65, 1.52, 0.25], [0, 2.9, 1.75, 0.25]], { eklem: "boyun" }),
    boya("karin", [0, 1.02, -0.1], [0.85, 0.75, 2.8], { yumusak: 0.07, doku: "boynuz" }),
    ...([[1.55, 1.28, 0.85], [2.05, 1.62, 0.7], [2.55, 1.92, 0.6]] as const).map(([y, z, h]) => boya("karin", [0, y, z], [0.42, h, 0.42], { eklem: "boyun", yumusak: 0.05, doku: "boynuz" })),
    boya("sirt", [0, 2.35, -0.2], [0.8, 0.85, 3], { yumusak: 0.09 }),
    // Baş: uzun çene, geriye yatık taç boynuzlar
    top("govde", [0, 3.0, 1.98], [0.62, 0.55, 0.72], { eklem: "bas" }),
    boru("govde", [[0, 2.96, 2.2, 0.23], [0, 2.87, 2.6, 0.17], [0, 2.86, 2.86, 0.125]], { eklem: "bas", basik: [1.15, 0.85, 1] }),
    ...iki(top("burun", [0.075, 2.94, 2.93], [0.07, 0.045, 0.06], { eklem: "bas", doku: "islak", kaynas: 0.03 })),
    boru("karin", [[0, 2.74, 2.05, 0.2], [0, 2.68, 2.5, 0.13], [0, 2.7, 2.8, 0.085]], { eklem: "cene", basik: [1.2, 0.62, 1], kaynas: 0.035 }),
    boya("sirt", [0, 3.25, 2.1], [0.4, 0.4, 1.4], { eklem: "bas", yumusak: 0.05 }),
    ...iki(
      goz("goz", [0.235, 3.08, 2.24], 0.068, [0.76, 0.12, 0.64], { eklem: "bas", kapak: "sirt", bebek: "yarik", irisBoyu: 1.05, kizgin: 0.7, kapali: 0.36 }),
      diken("buz", [[0.18, 3.2, 1.9, 0.095], [0.34, 3.5, 1.5, 0.07], [0.38, 3.62, 0.98, 0.006]], { eklem: "bas", ucRengi: "buzUcu", doku: "buz", yiv: 7 }),
      diken("buz", [[0.27, 3.05, 1.85, 0.07], [0.5, 3.15, 1.55, 0.05], [0.62, 3.12, 1.2, 0.005]], { eklem: "bas", ucRengi: "buzUcu", doku: "buz" }),
      diken("buz", [[0.24, 2.8, 1.95, 0.05], [0.4, 2.72, 1.72, 0.035], [0.48, 2.66, 1.5, 0.004]], { eklem: "bas", ucRengi: "buzUcu", doku: "buz" }),
      ...[0, 1, 2, 3].map((i) => diken("dis", [[0.15 - i * 0.012, 2.8, 2.45 + i * 0.12, 0.024], [0.155 - i * 0.012, 2.73, 2.46 + i * 0.12, 0.016], [0.15 - i * 0.012, 2.64, 2.45 + i * 0.12, 0.002]], { eklem: "bas", kenar: 6 })),
    ),
    // Boyundan kuyruğa buz yele
    ...Array.from({ length: 6 }, (_, i) => {
      const [, y, z, r] = yolda([[0, 2.95, 1.62, 0.22], [0, 2.4, 1.28, 0.32], [0, 2.05, 0.85, 0.44]], i / 5);
      return kristal("buz", [0, y + r * 0.6, z - r * 0.4], [0, y + r + 0.34, z - r - 0.34], 0.065, { eklem: "boyun", ucRengi: "buzUcu" });
    }),
    ...Array.from({ length: 9 }, (_, i) => {
      const [, y, z, r] = yolda(ejderSirt, i / 8);
      const h = 0.34 + 0.22 * Math.sin((i / 8) * Math.PI);
      return kristal("buz", [0, y + r * 0.75, z], [0, y + r + h, z - h * 0.75], 0.08, { ucRengi: "buzUcu" });
    }),
    ...ejderKanat.parcalar,
    boru("govde", ejderKuyruk, { eklem: "kuyruk" }),
    boru("govde", [[0, 0.95, -3.0, 0.18], [0, 0.95, -3.8, 0.1], [0, 1.1, -4.4, 0.05]], { eklem: "kuyrukUc" }),
    ...Array.from({ length: 7 }, (_, i) => {
      const [, y, z, r] = yolda(ejderKuyruk, i / 6);
      return kristal("buz", [0, y + r * 0.7, z], [0, y + r + 0.3 - i * 0.02, z - 0.24], 0.06, { eklem: "kuyruk", ucRengi: "buzUcu" });
    }),
    kristal("buz", [0, 1.08, -4.3], [0, 1.4, -5.05], 0.12, { eklem: "kuyrukUc", ucRengi: "buzUcu" }),
    ...iki(kristal("buz", [0.03, 1.08, -4.3], [0.36, 1.2, -4.8], 0.075, { eklem: "kuyrukUc", ucRengi: "buzUcu" })),
    ...ejderBacak.parcalar,
  ],
  bacakGenligi: 0.4,
  ziplama: 0.07,
  kanatGenligi: 0.52,
  kanatSikligi: 3.8,
  binis: [0, 2.4, 0.62],
  yaricap: 1.25,
  boy: 3.65,
};
