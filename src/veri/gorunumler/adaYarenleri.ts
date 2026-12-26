import { bacak, boru, boya, diken, goz, iki, top, topla, tuy, type Parca, type Uclu, type YarenGorunumu, type Yol } from "../yarenTuru";
import { kayaYigini, sapma, sirtDikenleri } from "./anatomi";

// ---------------------------------------------------------------------------
// Lavhan: sırtında tüten bacalar taşıyan, çatlaklarından kor sızan dev.
// ---------------------------------------------------------------------------
const lavhanBacak = topla(
  bacak("on", { x: 0.85, ayakX: 0.98, kalca: [1.3, 0.95], diz: [0.78, 1.0], bilek: [0.28, 1.0], r: [0.48, 0.35, 0.31], renk: "kabuk", altRenk: "govde", ayak: { tur: "sutun", renk: "boynuz", boy: 0.62 } }),
  bacak("arka", { x: 0.82, ayakX: 0.94, kalca: [1.25, -1.05], diz: [0.78, -0.9], bilek: [0.28, -1.05], r: [0.52, 0.36, 0.31], renk: "kabuk", altRenk: "govde", ayak: { tur: "sutun", renk: "boynuz", boy: 0.62 } }),
);
function bacalar(): Parca[] {
  return ([[0.42, 0.45, 0.72, 0.36], [-0.45, 0.2, 0.6, 0.33], [0.36, -0.6, 0.62, 0.34], [-0.38, -0.85, 0.5, 0.3]] as const).flatMap(([x, z, h, r]) => {
    const y = 2.2 - Math.abs(z) * 0.1;
    return [
      boru("kabuk", [[x, y, z, r * 1.25], [x * 1.03, y + h * 0.55, z, r * 0.85], [x * 1.05, y + h, z, r * 0.68]], { kaynas: 0.14 }),
      top("kor", [x * 1.05, y + h + r * 0.5, z], [r * 1.05, r * 0.55, r * 1.05], { isiyan: true, kaynas: 0.02 }),
      // Ağızdan yana akan lav dili
      boru("kor", [[x * 1.05, y + h + r * 0.6, z + r * 0.35, r * 0.2], [x * 1.12, y + h * 0.6, z + r * 0.95, r * 0.17], [x * 1.2, y + h * 0.1, z + r * 1.25, r * 0.1]], { isiyan: true, kaynas: 0.03 }),
    ];
  });
}
/** Gövdeyi saran kor çatlaklar: kırık çizgiler halinde ışıyan ince şeritler. */
function korCatlaklari(): Parca[] {
  return Array.from({ length: 26 }, (_, i) => {
    const z = 1.05 - (i / 26) * 2.3;
    const y = 1.55 + sapma(i, 1) * 0.55;
    const x = i % 2 ? 1.02 : -1.02;
    return boya("kor", [x, y, z], [0.7, 0.05 + 0.02 * Math.abs(sapma(i, 4)), 0.42 + 0.14 * sapma(i, 2)], { donus: [sapma(i, 3) * 1.3, 0, 0], yumusak: 0.022, isiyan: true });
  });
}
export const LAVHAN_GORUNUMU: YarenGorunumu = {
  renkler: { kabuk: [0.3, 0.25, 0.25], govde: [0.42, 0.32, 0.29], koyu: [0.18, 0.15, 0.16], karin: [0.62, 0.4, 0.28], kor: [1, 0.42, 0.08], boynuz: [0.72, 0.63, 0.5], goz: [1, 0.7, 0.15], burun: [0.14, 0.1, 0.1] },
  eklemler: { govde: [0, 1.55, 0], bas: [0, 1.6, 1.4], cene: [0, 1.32, 1.6], kuyruk: [0, 1.4, -1.45], kuyrukUc: [0, 0.85, -2.6], ...lavhanBacak.eklemler },
  doku: "kaya",
  puruz: 0.04,
  parcalar: [
    boru("kabuk", [[0, 1.45, -1.15, 0.82], [0, 1.55, -0.1, 1.05], [0, 1.6, 0.95, 0.82]], { basik: [1.12, 0.84, 1] }),
    boya("karin", [0, 0.85, 0], [1.7, 0.6, 3.2], { yumusak: 0.1, doku: "pul" }),
    ...kayaYigini({ yer: [0, 2.02, -0.1], boy: [1.9, 0.55, 2.5], adet: 9, renkler: ["kabuk", "koyu", "govde"], tohum: 11 }),
    ...bacalar(),
    ...korCatlaklari(),
    // Baş: kalın çene, burnunda tek boynuz
    top("govde", [0, 1.65, 1.68], [1.1, 0.92, 0.95], { eklem: "bas", doku: "pul" }),
    boru("govde", [[0, 1.6, 1.85, 0.4], [0, 1.47, 2.3, 0.29], [0, 1.42, 2.55, 0.22]], { eklem: "bas", basik: [1.2, 0.85, 1], doku: "pul" }),
    boru("koyu", [[-0.44, 1.9, 1.9, 0.11], [0, 1.95, 2.02, 0.13], [0.44, 1.9, 1.9, 0.11]], { eklem: "bas", kaynas: 0.07 }),
    ...iki(top("burun", [0.13, 1.52, 2.72], [0.12, 0.09, 0.09], { eklem: "bas", kaynas: 0.03 })),
    boru("karin", [[0, 1.28, 1.7, 0.36], [0, 1.18, 2.4, 0.2]], { eklem: "cene", basik: [1.35, 0.62, 1], kaynas: 0.06, doku: "pul" }),
    diken("boynuz", [[0, 1.66, 2.42, 0.17], [0, 1.95, 2.55, 0.115], [0, 2.3, 2.5, 0.01]], { eklem: "bas", yiv: 6 }),
    ...iki(
      goz("goz", [0.4, 1.76, 2.04], 0.092, [0.74, 0.05, 0.66], { eklem: "bas", kapak: "koyu", bebek: "yarik", irisBoyu: 1.0, kizgin: 0.55, kapali: 0.4, isiyan: true }),
      diken("boynuz", [[0.36, 2.0, 1.6, 0.14], [0.68, 2.3, 1.55, 0.1], [0.72, 2.65, 1.85, 0.008]], { eklem: "bas", yiv: 8 }),
      diken("boynuz", [[0.27, 1.25, 2.3, 0.05], [0.31, 1.38, 2.38, 0.035], [0.3, 1.52, 2.36, 0.004]], { eklem: "cene" }),
    ),
    // Kuyruk: boğumlu, ucu korlu
    boru("kabuk", [[0, 1.4, -1.4, 0.55], [0, 1.05, -2.0, 0.38], [0, 0.85, -2.6, 0.27]], { eklem: "kuyruk" }),
    boru("govde", [[0, 0.85, -2.6, 0.27], [0, 0.72, -3.1, 0.17]], { eklem: "kuyrukUc" }),
    top("kor", [0, 0.7, -3.25], [0.34, 0.34, 0.4], { eklem: "kuyrukUc", isiyan: true, kaynas: 0.05 }),
    ...sirtDikenleri({ yol: [[0, 1.45, -1.55, 0.5], [0, 1.05, -2.0, 0.38], [0, 0.85, -2.6, 0.26]], adet: 5, boy: 0.3, r: 0.12, renk: "koyu", ucRengi: "kor", eklem: "kuyruk" }),
    ...lavhanBacak.parcalar,
  ],
  bacakGenligi: 0.27,
  ziplama: 0.05,
  binis: [0, 2.35, 1.02],
  yaricap: 1.5,
  boy: 3.1,
};

// ---------------------------------------------------------------------------
// Kırmamut: uzun tüylü, buz dişli buzul mamutu.
// ---------------------------------------------------------------------------
const mamutBacak = topla(
  bacak("on", { x: 0.7, ayakX: 0.74, kalca: [1.75, 0.95], diz: [0.95, 0.98], bilek: [0.3, 0.95], r: [0.46, 0.33, 0.29], renk: "govde", altRenk: "tuy", ayak: { tur: "sutun", renk: "tirnak", boy: 0.58 } }),
  bacak("arka", { x: 0.66, ayakX: 0.7, kalca: [1.6, -0.95], diz: [0.95, -0.82], bilek: [0.3, -0.98], r: [0.5, 0.33, 0.29], renk: "govde", altRenk: "tuy", ayak: { tur: "sutun", renk: "tirnak", boy: 0.58 } }),
);
export const KIRMAMUT_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.46, 0.33, 0.26], tuy: [0.38, 0.26, 0.2], acik: [0.62, 0.47, 0.36], kar: [0.93, 0.96, 1], dis: [0.5, 0.78, 0.92], disUcu: [0.92, 1, 1], tirnak: [0.5, 0.44, 0.38], goz: [0.4, 0.75, 0.9] },
  eklemler: { govde: [0, 2.0, 0], boyun: [0, 2.4, 0.95], bas: [0, 2.75, 1.35], cene: [0, 2.15, 1.75], kuyruk: [0, 2.1, -1.4], ozel: [0, 2.2, 2.15], ...mamutBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.13,
  parcalar: [
    boru("govde", [[0, 1.95, -1.05, 0.72], [0, 2.0, -0.2, 0.88], [0, 2.2, 0.7, 0.9]], { basik: [0.92, 1.02, 1] }),
    top("govde", [0, 2.85, 0.62], [1.05, 0.9, 1.15]),
    boru("govde", [[0, 2.4, 0.85, 0.72], [0, 2.65, 1.35, 0.6]], { eklem: "boyun" }),
    boya("kar", [0, 3.45, 0.55], [1.3, 0.75, 1.6], { yumusak: 0.13 }),
    boya("kar", [0, 2.95, -0.75], [1.1, 0.55, 1.6], { yumusak: 0.13 }),
    // Karnından ve göğsünden sarkan uzun tüyler
    ...iki(
      ...Array.from({ length: 16 }, (_, i) => {
        const z = 1.05 - i * 0.14;
        return tuy("tuy", [0.68, 1.62 + 0.07 * sapma(i), z], [0.78, 0.78 + 0.12 * sapma(i, 3), z - 0.05], 0.32, { doku: "kurk", ust: [1, 0.1, 0], ucRengi: "govde", kubbe: 0.2 });
      }),
      ...Array.from({ length: 14 }, (_, i) => {
        const z = 0.95 - i * 0.15;
        return tuy("govde", [0.76, 2.0 + 0.07 * sapma(i, 5), z], [0.86, 1.3 + 0.1 * sapma(i, 6), z - 0.05], 0.34, { doku: "kurk", ust: [1, 0.2, 0], ucRengi: "tuy", kubbe: 0.2 });
      }),
    ),
    // Baş: yüksek tepe
    top("govde", [0, 2.9, 1.65], [1.15, 1.25, 1.05], { eklem: "bas" }),
    top("tuy", [0, 3.42, 1.55], [0.72, 0.55, 0.72], { eklem: "bas" }),
    ...Array.from({ length: 9 }, (_, i) => tuy("tuy", [(i - 4) * 0.075, 3.55, 1.72], [(i - 4) * 0.12, 3.08 + 0.05 * sapma(i), 2.12 - Math.abs(i - 4) * 0.03], 0.17, { eklem: "bas", doku: "kurk", ust: [0, 0.4, 1], ucRengi: "govde" })),
    boru("govde", [[0, 2.35, 1.72, 0.34], [0, 2.1, 1.95, 0.2]], { eklem: "cene", kaynas: 0.08 }),
    // Hortum
    boru("govde", [[0, 2.65, 2.0, 0.36], [0, 2.1, 2.32, 0.26], [0, 1.4, 2.42, 0.19], [0, 0.85, 2.42, 0.15], [0, 0.62, 2.62, 0.12], [0, 0.72, 2.82, 0.1]], { eklem: "ozel", kaynas: 0.12 }),
    ...iki(
      goz("goz", [0.47, 2.86, 1.98], 0.072, [0.84, 0, 0.5], { eklem: "bas", kapak: "tuy", irisBoyu: 1.05, kapali: 0.42 }),
      tuy("tuy", [0.5, 3.05, 1.45], [1.05, 2.55, 1.25], 0.55, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0.4, 0.3, 0.9], ucRengi: "govde", kubbe: 0.2 }),
      // Buz dişler: aşağı çıkıp dışa, öne ve yukarı kıvrılır
      diken("dis", [[0.3, 2.3, 2.02, 0.15], [0.42, 1.72, 2.35, 0.14], [0.6, 1.3, 2.85, 0.115], [0.55, 1.35, 3.35, 0.075], [0.32, 1.72, 3.65, 0.01]], { eklem: "bas", ucRengi: "disUcu", doku: "buz", kenar: 12 }),
    ),
    boru("govde", [[0, 2.1, -1.4, 0.18], [0, 1.65, -1.62, 0.1], [0, 1.2, -1.62, 0.08]], { eklem: "kuyruk" }),
    ...Array.from({ length: 6 }, (_, i) => tuy("tuy", [0, 1.25, -1.62], [Math.sin(i) * 0.09, 0.8, -1.62 + Math.cos(i * 2) * 0.08], 0.12, { eklem: "kuyruk", doku: "kurk", ust: [Math.sin(i), 0, Math.cos(i)] })),
    ...mamutBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.28,
  ziplama: 0.05,
  binis: [0, 3.24, 0.55],
  yaricap: 1.35,
  boy: 3.75,
};

// ---------------------------------------------------------------------------
// Dalgeyik: boynuzları yapraklanan orman geyiği.
// ---------------------------------------------------------------------------
const geyikBacak = topla(
  bacak("on", { x: 0.24, ayakX: 0.24, kalca: [1.22, 0.52], diz: [0.68, 0.52], bilek: [0.15, 0.54], r: [0.22, 0.095, 0.052], renk: "govde", altRenk: "koyu", ayak: { tur: "toynak", renk: "toynak", boy: 0.16 } }),
  bacak("arka", { x: 0.24, ayakX: 0.24, kalca: [1.25, -0.6], diz: [0.8, -0.42], bilek: [0.17, -0.72], r: [0.29, 0.115, 0.054], renk: "govde", altRenk: "koyu", ayak: { tur: "toynak", renk: "toynak", boy: 0.16 } }),
);
function dalBoynuz(): Parca[] {
  const ana: Yol = [[0.09, 2.2, 1.06, 0.055], [0.26, 2.5, 0.9, 0.047], [0.56, 2.8, 0.8, 0.038], [0.66, 3.15, 0.92, 0.012]];
  const dallar: Array<readonly [Uclu, Uclu]> = [[[0.17, 2.36, 0.98], [0.2, 2.56, 1.32]], [[0.3, 2.55, 0.88], [0.24, 2.98, 0.72]], [[0.46, 2.72, 0.82], [0.78, 2.72, 0.95]], [[0.58, 2.86, 0.82], [0.42, 3.15, 0.66]], [[0.63, 3.0, 0.86], [0.88, 3.12, 0.78]]];
  return iki(
    diken("dal", ana, { eklem: "bas", doku: "agac", kenar: 8 }),
    ...dallar.flatMap(([a, b], i) => [
      diken("dal", [[...a, 0.034], [(a[0] + b[0]) / 2 + 0.03, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.03, 0.025], [...b, 0.005]], { eklem: "bas", doku: "agac", kenar: 6 }),
      ...[0, 1, 2, 3, 4].map((k) => {
        const t = 0.45 + k * 0.14;
        const p: Uclu = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const q = i * 5 + k;
        return tuy(q % 3 ? "yaprak" : "yaprakAcik", p, [p[0] + 0.15 * sapma(q, 1), p[1] + 0.07 + 0.06 * sapma(q, 2), p[2] + 0.15 * sapma(q, 3)], 0.095, { ucRengi: "yaprakAcik", eklem: "bas", doku: "yaprak", bicim: "yaprak", kubbe: 0.25 });
      }),
      top("cicek", [b[0], b[1], b[2]], [0.065, 0.06, 0.065], { eklem: "bas", doku: "yaprak", kaynas: 0.005 }),
    ]),
  );
}
export const DALGEYIK_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.72, 0.47, 0.27], koyu: [0.42, 0.27, 0.17], karin: [0.92, 0.83, 0.67], benek: [0.94, 0.86, 0.7], dal: [0.4, 0.28, 0.17], yaprak: [0.3, 0.54, 0.18], yaprakAcik: [0.56, 0.74, 0.26], cicek: [1, 0.8, 0.42], toynak: [0.12, 0.09, 0.08], burun: [0.1, 0.07, 0.07], goz: [0.45, 0.27, 0.12] },
  eklemler: { govde: [0, 1.3, 0], boyun: [0, 1.45, 0.62], bas: [0, 2.05, 1.05], cene: [0, 2.0, 1.2], kuyruk: [0, 1.45, -0.85], ...geyikBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.035,
  parcalar: [
    boru("govde", [[0, 1.35, -0.72, 0.31], [0, 1.28, -0.15, 0.34], [0, 1.32, 0.45, 0.35]], { basik: [0.86, 1.02, 1] }),
    boru("govde", [[0, 1.4, 0.5, 0.31], [0, 1.72, 0.82, 0.2], [0, 2.02, 1.02, 0.15]], { eklem: "boyun" }),
    boya("koyu", [0, 1.75, -0.1], [0.2, 0.4, 2.0], { yumusak: 0.06 }),
    boya("karin", [0, 0.92, 0], [0.55, 0.36, 1.6], { yumusak: 0.06 }),
    boya("karin", [0, 1.42, -1.02], [0.4, 0.45, 0.3], { yumusak: 0.05 }),
    boya("karin", [0, 1.8, 1.08], [0.24, 0.5, 0.3], { eklem: "boyun", yumusak: 0.05 }),
    ...iki(...Array.from({ length: 13 }, (_, i) => boya("benek", [0.29, 1.4 + 0.13 * sapma(i, 1), 0.32 - i * 0.085], [0.2, 0.06, 0.07], { yumusak: 0.014 }))),
    // Boynunda yaprak yele
    ...Array.from({ length: 34 }, (_, i) => {
      const t = i / 33;
      const a = sapma(i, 4) * 1.5;
      const y = 1.92 - t * 0.6;
      const z = 0.98 - t * 0.36;
      const r = 0.15 + t * 0.15;
      return tuy(i % 3 ? "yaprak" : "yaprakAcik", [Math.sin(a) * r, y, z + Math.cos(a) * r], [Math.sin(a) * (r + 0.09), y - 0.24, z + Math.cos(a) * (r + 0.09)], 0.13, { ucRengi: "yaprakAcik", eklem: "boyun", doku: "yaprak", bicim: "yaprak", ust: [Math.sin(a), 0.3, Math.cos(a)], kubbe: 0.25 });
    }),
    // Baş
    top("govde", [0, 2.12, 1.14], [0.29, 0.29, 0.34], { eklem: "bas" }),
    boru("govde", [[0, 2.09, 1.24, 0.115], [0, 2.02, 1.42, 0.08], [0, 1.98, 1.54, 0.062]], { eklem: "bas" }),
    boya("koyu", [0, 2.1, 1.44], [0.1, 0.1, 0.36], { eklem: "bas", yumusak: 0.025 }),
    top("burun", [0, 2.0, 1.605], [0.09, 0.065, 0.05], { eklem: "bas", doku: "islak", kaynas: 0.01 }),
    boru("karin", [[0, 2.0, 1.2, 0.075], [0, 1.94, 1.5, 0.036]], { eklem: "cene", kaynas: 0.02 }),
    ...iki(
      goz("goz", [0.115, 2.14, 1.26], 0.035, [0.84, 0.06, 0.52], { eklem: "bas", kapak: "koyu", irisBoyu: 1.15, kapali: 0.3 }),
      tuy("govde", [0.11, 2.2, 1.05], [0.36, 2.26, 0.94], 0.12, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0, 0.4, 0.9], ucRengi: "koyu", kubbe: 0.35 }),
    ),
    ...dalBoynuz(),
    top("karin", [0, 1.4, -1.0], [0.16, 0.26, 0.16], { eklem: "kuyruk" }),
    ...geyikBacak.parcalar,
  ],
  bacakGenligi: 0.42,
  ziplama: 0.05,
  binis: [0, 1.62, 0.1],
  yaricap: 0.74,
  boy: 3.18,
};
