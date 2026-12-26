import { boru, boya, diken, goz, iki, kristal, kusBacagi, oyuk, top, tuy, tuyKanadi, zar, zarKanadi, type EklemAdi, type Parca, type Uclu, type YarenGorunumu, type Yol } from "../yarenTuru";
import { sapma, sirtDikenleri, zirh } from "./anatomi";

/** Yelpaze gibi açılan kuyruk telekleri. */
function kuyrukYelpazesi(o: { kok: Uclu; adet: number; aci: number; boy: number; en: number; renk: string; uc: string; eklem: EklemAdi; egim?: number; catal?: number }): Parca[] {
  return Array.from({ length: o.adet }, (_, i) => {
    const t = o.adet === 1 ? 0 : (i / (o.adet - 1)) * 2 - 1;
    const a = t * o.aci;
    const boy = o.boy * (1 + (o.catal ?? -0.12) * t * t);
    return tuy(o.renk, [o.kok[0], o.kok[1] - Math.abs(t) * o.en * 0.08, o.kok[2]], [o.kok[0] + Math.sin(a) * boy, o.kok[1] + (o.egim ?? -0.15) * boy, o.kok[2] - Math.cos(a) * boy], o.en, { ucRengi: o.uc, eklem: o.eklem, kivrim: 0.05 });
  });
}

// ---------------------------------------------------------------------------
// Çırpı: avuç içi kadar, çatal kuyruklu fırtına kırlangıcı.
// ---------------------------------------------------------------------------
const cirpiKanat = tuyKanadi({ omuz: [0.045, 0.2, 0.03], acik: 0.27, en: 0.095, kol: "govde", ortu: "govde", tel: "kanat", uc: "koyu", r: 0.019, tel1: 8, tel2: 6 });
const cirpiAyak = kusBacagi({ x: 0.028, kalca: [0.11, -0.02], diz: [0.06, -0.015], bilek: [0.014, -0.005], r: [0.024, 0.012, 0.007], but: "karin", incik: "gaga", tirnak: "koyu", parmak: 0.034 });
export const CIRPI_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.3, 0.53, 0.78], kanat: [0.2, 0.33, 0.62], koyu: [0.1, 0.14, 0.3], karin: [0.95, 0.94, 0.9], gogus: [0.96, 0.62, 0.3], uc: [1, 0.86, 0.4], gaga: [0.86, 0.55, 0.2], goz: [0.36, 0.2, 0.08] },
  eklemler: { govde: [0, 0.16, 0], bas: [0, 0.225, 0.075], cene: [0, 0.225, 0.125], kuyruk: [0, 0.15, -0.1], ...cirpiKanat.eklemler, ...cirpiAyak.eklemler },
  doku: "tuy",
  parcalar: [
    boru("govde", [[0, 0.14, -0.11, 0.035], [0, 0.155, -0.03, 0.066], [0, 0.18, 0.045, 0.068], [0, 0.22, 0.08, 0.05]]),
    boya("karin", [0, 0.09, 0], [0.13, 0.13, 0.32], { yumusak: 0.012 }),
    boya("gogus", [0, 0.165, 0.115], [0.09, 0.09, 0.06], { yumusak: 0.01 }),
    top("govde", [0, 0.25, 0.1], [0.115, 0.108, 0.115], { eklem: "bas" }),
    boya("koyu", [0, 0.31, 0.09], [0.1, 0.07, 0.12], { eklem: "bas", yumusak: 0.01 }),
    boya("gogus", [0, 0.215, 0.145], [0.075, 0.045, 0.05], { eklem: "bas", yumusak: 0.008 }),
    diken("gaga", [[0, 0.246, 0.145, 0.017], [0, 0.243, 0.172, 0.009], [0, 0.236, 0.195, 0.001]], { eklem: "bas", sabit: true, ucRengi: "koyu", basik: [1.1, 0.7] }),
    diken("gaga", [[0, 0.234, 0.143, 0.012], [0, 0.233, 0.183, 0.001]], { eklem: "cene", sabit: true, basik: [1.1, 0.5] }),
    ...iki(
      goz("goz", [0.041, 0.262, 0.132], 0.0145, [0.75, 0.1, 0.65], { eklem: "bas", kapak: "koyu", irisBoyu: 1.2, kapali: 0.16 }),
      tuy("uc", [0.012, 0.298, 0.1], [0.035, 0.345, 0.03], 0.024, { eklem: "bas", bicim: "yaprak", ust: [0.4, 0.9, 0] }),
      // Çatal kuyruk
      ...[0, 1, 2, 3].map((i) => tuy(i === 3 ? "koyu" : "kanat", [0.004 + i * 0.004, 0.142, -0.115], [0.012 + i * 0.022, 0.128, -0.2 - i * i * 0.013], 0.026, { ucRengi: i === 3 ? "uc" : "koyu", eklem: "kuyruk" })),
    ),
    tuy("uc", [0, 0.3, 0.105], [0, 0.36, 0.045], 0.026, { eklem: "bas", bicim: "yaprak" }),
    ...cirpiKanat.parcalar,
    ...cirpiAyak.parcalar,
  ],
  bacakGenligi: 0.4,
  ziplama: 0.02,
  kanatGenligi: 0.75,
  kanatSikligi: 17,
  yaricap: 0.13,
  boy: 0.35,
};

// ---------------------------------------------------------------------------
// Korkanat: kömür karası gövdeli, kor zarlı kanatları olan yırtıcı uçan.
// ---------------------------------------------------------------------------
const korkanatKanat = zarKanadi({
  omuz: [0.36, 1.62, 0.3],
  bilek: [1.35, 1.95, 0.55],
  parmaklar: [[3.35, 1.95, 0.1], [3.0, 1.85, -0.75], [2.35, 1.75, -1.3], [1.55, 1.68, -1.45]],
  govde: [0.3, 1.45, -0.95],
  kol: "govde",
  zar: "zar",
  uc: "zarUcu",
  r: 0.115,
  tirnak: "gaga",
});
const korkanatBacak = kusBacagi({ x: 0.33, kalca: [1.2, -0.28], diz: [0.72, -0.05], bilek: [0.14, -0.22], r: [0.3, 0.14, 0.085], but: "govde", incik: "pul", tirnak: "gaga", parmak: 0.34 });
const korkanatSirt: Yol = [[0, 1.72, 0.6, 0.13], [0, 1.6, 0.1, 0.32], [0, 1.45, -0.45, 0.32], [0, 1.35, -0.9, 0.2]];
const korkanatKuyruk: Yol = [[0, 1.35, -0.8, 0.25], [0, 1.2, -1.4, 0.16], [0, 1.15, -2.0, 0.1]];
export const KORKANAT_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.29, 0.23, 0.25], pul: [0.45, 0.3, 0.28], karin: [0.56, 0.22, 0.13], zar: [0.56, 0.14, 0.05], zarUcu: [1, 0.55, 0.14], kor: [1, 0.62, 0.18], gaga: [0.62, 0.54, 0.44], goz: [1, 0.78, 0.2] },
  eklemler: { govde: [0, 1.42, 0], boyun: [0, 1.6, 0.6], bas: [0, 2.32, 1.12], cene: [0, 2.26, 1.3], kuyruk: [0, 1.36, -0.85], kuyrukUc: [0, 1.15, -2.0], ozel: [0, 2.46, 1.05], ...korkanatKanat.eklemler, ...korkanatBacak.eklemler },
  doku: "pul",
  parcalar: [
    boru("govde", [[0, 1.35, -0.85, 0.24], [0, 1.4, -0.35, 0.37], [0, 1.48, 0.2, 0.44], [0, 1.58, 0.6, 0.3]], { basik: [0.95, 1.05, 1] }),
    boya("karin", [0, 1.08, 0.1], [0.55, 0.6, 1.9], { yumusak: 0.06, doku: "boynuz" }),
    boru("govde", [[0, 1.58, 0.55, 0.28], [0, 1.85, 0.92, 0.185], [0, 2.15, 1.05, 0.15], [0, 2.34, 1.14, 0.15]], { eklem: "boyun" }),
    boya("karin", [0, 1.85, 1.12], [0.2, 0.85, 0.32], { eklem: "boyun", yumusak: 0.04, doku: "boynuz" }),
    // Sırt boyunca kor pulları
    ...zirh({ yol: korkanatSirt, sira: 9, adet: 5, aci: 1.15, boy: 0.34, en: 0.26, renk: "pul", ucRengi: "zarUcu", kalkik: 0.22, bicim: "yaprak" }),
    ...sirtDikenleri({ yol: [[0, 2.32, 1.02, 0.13], [0, 2.0, 0.85, 0.15], [0, 1.78, 0.55, 0.2]], adet: 5, boy: 0.2, r: 0.045, renk: "pul", ucRengi: "kor", eklem: "boyun" }),
    // Baş: gagamsı burun, geriye uzanan kor ibik
    top("govde", [0, 2.4, 1.22], [0.36, 0.33, 0.46], { eklem: "bas" }),
    diken("gaga", [[0, 2.38, 1.38, 0.135], [0, 2.34, 1.65, 0.085], [0, 2.22, 1.88, 0.01]], { eklem: "bas", sabit: true, kenar: 12, basik: [0.8, 1], ucRengi: "govde" }),
    diken("gaga", [[0, 2.28, 1.32, 0.09], [0, 2.23, 1.58, 0.055], [0, 2.2, 1.78, 0.008]], { eklem: "cene", sabit: true, kenar: 10, basik: [0.95, 0.65] }),
    ...iki(
      goz("goz", [0.135, 2.45, 1.36], 0.046, [0.72, 0.1, 0.7], { eklem: "bas", kapak: "govde", bebek: "yarik", irisBoyu: 1.05, kizgin: 0.7, kapali: 0.36, isiyan: true }),
      diken("pul", [[0.1, 2.52, 1.35, 0.05], [0.17, 2.55, 1.12, 0.045], [0.22, 2.56, 0.88, 0.004]], { eklem: "bas" }),
      diken("kor", [[0.05, 2.52, 1.12, 0.045], [0.09, 2.7, 0.85, 0.034], [0.11, 2.72, 0.52, 0.003]], { eklem: "ozel", isiyan: true, ucRengi: "zarUcu" }),
    ),
    diken("kor", [[0, 2.54, 1.15, 0.05], [0, 2.78, 0.88, 0.04], [0, 2.84, 0.5, 0.003]], { eklem: "ozel", isiyan: true, ucRengi: "zarUcu" }),
    ...korkanatKanat.parcalar,
    // Kuyruk: uzun sap, ucunda kor yelpaze
    boru("govde", korkanatKuyruk, { eklem: "kuyruk" }),
    boru("govde", [[0, 1.15, -2.0, 0.1], [0, 1.25, -2.55, 0.05]], { eklem: "kuyrukUc" }),
    ...sirtDikenleri({ yol: korkanatKuyruk, adet: 6, boy: 0.16, r: 0.045, renk: "pul", ucRengi: "kor", eklem: "kuyruk", yatik: 0.8 }),
    ...[-0.5, -0.25, 0, 0.25, 0.5].map((a) => tuy("zar", [0, 1.24, -2.5], [Math.sin(a) * 0.75, 1.34, -2.5 - Math.cos(a) * 0.8], 0.24, { ucRengi: "zarUcu", eklem: "kuyrukUc", bicim: "yaprak", isiyan: true })),
    ...korkanatBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.4,
  ziplama: 0.07,
  kanatGenligi: 0.5,
  kanatSikligi: 5.4,
  binis: [0, 1.93, 0.22],
  yaricap: 0.95,
  boy: 2.83,
};

// ---------------------------------------------------------------------------
// Bulutay: denizin üstünde süzülen dev gök vatozu.
// ---------------------------------------------------------------------------
export const BULUTAY_GORUNUMU: YarenGorunumu = {
  renkler: { sirt: [0.27, 0.43, 0.68], koyu: [0.12, 0.2, 0.4], karin: [0.93, 0.95, 0.97], benek: [0.62, 0.92, 1], goz: [0.9, 0.7, 0.25], solungac: [0.42, 0.52, 0.66] },
  eklemler: { govde: [0, 0.55, 0], bas: [0, 0.55, 1.1], kuyruk: [0, 0.5, -1.35], kuyrukUc: [0, 0.5, -2.7], ozel: [0, 0.8, -0.1], kanatSag: [0.62, 0.55, 0.05], kanatSol: [-0.62, 0.55, 0.05], kanatSagUc: [1.75, 0.55, -0.15], kanatSolUc: [-1.75, 0.55, -0.15] },
  doku: "islak",
  parcalar: [
    top("sirt", [0, 0.55, 0], [1.75, 0.66, 2.75]),
    top("sirt", [0, 0.6, 0.9], [1.35, 0.5, 1.0], { eklem: "bas" }),
    ...iki(
      top("sirt", [0.85, 0.55, 0.05], [1.5, 0.4, 2.1], { eklem: "kanatSag" }),
      boru("sirt", [[0.7, 0.55, 0.45, 0.34], [1.35, 0.55, 0.2, 0.26], [1.85, 0.55, -0.05, 0.19]], { eklem: "kanatSag", basik: [1, 0.42, 2.0] }),
      boru("sirt", [[1.7, 0.55, 0.0, 0.2], [2.35, 0.58, -0.3, 0.13], [3.0, 0.62, -0.75, 0.045]], { eklem: "kanatSagUc", basik: [1, 0.4, 2.1] }),
      boya("koyu", [2.3, 0.7, -0.3], [2.4, 0.42, 0.5], { yumusak: 0.09, donus: [0, 0.42, 0] }),
      // Ağzın iki yanındaki boynuz yüzgeçler
      boru("koyu", [[0.42, 0.58, 1.2, 0.14], [0.52, 0.55, 1.6, 0.1], [0.42, 0.5, 1.92, 0.04]], { eklem: "bas", basik: [0.55, 1.2, 1] }),
      goz("goz", [0.6, 0.62, 1.22], 0.072, [0.9, 0.12, 0.42], { eklem: "bas", kapak: "koyu", irisBoyu: 1.05, kapali: 0.34 }),
      ...[0, 1, 2, 3, 4].map((i) => oyuk([0.36, 0.3, 0.62 - i * 0.16], [0.36, 0.14, 0.035], { renk: "solungac", donus: [0, 0.35, 0] })),
      ...([[0.55, 0.35, 0.16], [0.9, -0.2, 0.13], [0.42, -0.5, 0.12], [1.35, 0.05, 0.12], [1.15, -0.55, 0.09], [1.8, -0.2, 0.1], [0.22, 0.75, 0.1], [2.25, -0.4, 0.08]] as const).map(([x, z, r]) => boya("benek", [x, 0.78, z], [r, 0.5, r], { yumusak: 0.02, isiyan: true })),
    ),
    boya("karin", [0, 0.2, 0.15], [5.4, 0.56, 3.0], { yumusak: 0.05 }),
    boya("koyu", [0, 0.92, 0.1], [0.5, 0.36, 2.6], { yumusak: 0.1 }),
    top("koyu", [0, 0.44, 1.32], [0.66, 0.12, 0.2], { eklem: "bas", kaynas: 0.04 }),
    ...[0, 1, 2, 3, 4].map((i) => diken("benek", [[0, 0.82 - Math.abs(i - 1.5) * 0.02, 0.55 - i * 0.32, 0.055], [0, 1.0, 0.45 - i * 0.32, 0.035], [0, 1.12 - Math.abs(i - 1.5) * 0.04, 0.28 - i * 0.32, 0.004]], { eklem: "ozel", isiyan: true })),
    zar("sirt", [[[0, 0.72, -1.05], [0, 0.68, -1.25], [0, 0.62, -1.45]], [[0, 0.9, -1.25], [0, 0.86, -1.42], [0, 0.76, -1.6]], [[0, 1.02, -1.5], [0, 0.96, -1.62], [0, 0.86, -1.75]]], { ucRengi: "koyu", doku: "islak" }),
    boru("sirt", [[0, 0.52, -1.2, 0.16], [0, 0.5, -1.9, 0.075], [0, 0.5, -2.7, 0.05]], { eklem: "kuyruk" }),
    boru("koyu", [[0, 0.5, -2.7, 0.05], [0, 0.52, -3.5, 0.04], [0, 0.56, -4.2, 0.032]], { eklem: "kuyrukUc" }),
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  kanatKatlanir: false,
  bacakGenligi: 0.3,
  ziplama: 0.05,
  kanatGenligi: 0.34,
  kanatSikligi: 2.3,
  binis: [0, 0.86, 0.75],
  yaricap: 1.5,
  boy: 1.13,
};

// ---------------------------------------------------------------------------
// Ebrukanat: kanatları ebru desenli dev pervane.
// ---------------------------------------------------------------------------
/** Pervane kanadı: dipten kenara açılan, dalgalı kenarlı, damarlı zar. */
function pervaneKanadi(kok: Uclu, uclar: Uclu[], renk: string, uc: string, ucEklemi: EklemAdi): Parca {
  const satir = (t: number): Uclu[] => uclar.map((u, i) => [kok[0] + (u[0] - kok[0]) * t, kok[1] + (u[1] - kok[1]) * t + Math.sin(t * Math.PI) * 0.1, kok[2] + (u[2] - kok[2]) * t + (t === 1 && i % 2 ? 0.06 : 0)] as const);
  return zar(renk, [0.04, 0.35, 0.65, 0.88, 1].map(satir), { ucRengi: uc, eklem: "kanatSag", ucEklemi, ucSiniri: 0.55, kemik: true, doku: "tuy" });
}
/** Kanattaki göz beneği: iç içe daireler. */
function gozBenegi(x: number, y: number, z: number, r: number, eklem: EklemAdi): Parca[] {
  return ([["benek", 1], ["kanatUcu", 0.74], ["benek", 0.5], ["isik", 0.26]] as const).map(([renk, s], i) =>
    diken(renk, [[x, y + 0.012 + i * 0.006, z, r * s], [x, y + 0.016 + i * 0.006, z, r * s * 0.98], [x, y + 0.02 + i * 0.006, z, 0.001]], { eklem, kenar: 16, doku: "tuy", sabit: true, isiyan: renk === "isik" }),
  );
}
const ebruSag: Parca[] = [
  pervaneKanadi([0.22, 1.35, 0.25], [[1.1, 1.72, 1.35], [2.0, 1.85, 1.25], [2.65, 1.9, 0.85], [2.55, 1.8, 0.2], [2.1, 1.7, -0.25], [1.2, 1.5, -0.3], [0.35, 1.35, -0.25]], "kanat", "kanatUcu", "kanatSagUc"),
  pervaneKanadi([0.2, 1.28, -0.15], [[1.3, 1.45, -0.1], [2.0, 1.42, -0.55], [2.05, 1.36, -1.15], [1.55, 1.3, -1.6], [0.85, 1.26, -1.5], [0.3, 1.24, -0.9]], "kanatAlt", "kanatUcu", "kanatSagUc"),
];
export const EBRUKANAT_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.46, 0.34, 0.22], tuy: [0.9, 0.82, 0.64], kanat: [0.24, 0.47, 0.25], kanatAlt: [0.42, 0.55, 0.28], kanatUcu: [0.84, 0.6, 0.22], benek: [0.1, 0.13, 0.24], isik: [0.62, 1, 0.7], anten: [0.88, 0.7, 0.36], goz: [0.2, 0.5, 0.4], bacak: [0.32, 0.24, 0.16] },
  eklemler: { govde: [0, 1.2, 0], bas: [0, 1.32, 0.62], kuyruk: [0, 1.15, -0.35], kuyrukUc: [0, 1.0, -1.0], kanatSag: [0.2, 1.32, 0.1], kanatSol: [-0.2, 1.32, 0.1], kanatSagUc: [1.45, 1.62, 0.2], kanatSolUc: [-1.45, 1.62, 0.2], arkaSag: [0.22, 0.98, 0.1], arkaSol: [-0.22, 0.98, 0.1] },
  doku: "kurk",
  kurkBoyu: 0.07,
  parcalar: [
    boru("tuy", [[0, 1.18, -0.3, 0.27], [0, 1.22, 0.1, 0.34], [0, 1.28, 0.48, 0.25]]),
    // Baş: iri petek gözler, tüylü yaka
    top("govde", [0, 1.36, 0.74], [0.42, 0.38, 0.36], { eklem: "bas" }),
    ...iki(
      goz("goz", [0.17, 1.42, 0.85], 0.115, [0.7, 0.2, 0.7], { eklem: "bas", irisBoyu: 1.75, beyaz: [0.12, 0.3, 0.24] }),
      boru("anten", [[0.09, 1.52, 0.82, 0.024], [0.28, 1.82, 1.0, 0.02], [0.56, 1.98, 1.02, 0.014]], { eklem: "bas", kaynas: 0.02 }),
      ...Array.from({ length: 11 }, (_, i) => {
        const t = 0.25 + i * 0.075;
        const [x, y, z] = [0.09 + t * 0.47, 1.52 + Math.sin(t * 1.5) * 0.46, 0.82 + t * 0.2];
        const u = 0.17 * Math.sin((0.15 + t * 0.85) * Math.PI);
        return tuy("anten", [x, y, z], [x + 0.03, y - 0.02, z + u], 0.03, { eklem: "bas" });
      }),
      ...Array.from({ length: 11 }, (_, i) => {
        const t = 0.25 + i * 0.075;
        const [x, y, z] = [0.09 + t * 0.47, 1.52 + Math.sin(t * 1.5) * 0.46, 0.82 + t * 0.2];
        const u = 0.17 * Math.sin((0.15 + t * 0.85) * Math.PI);
        return tuy("anten", [x, y, z], [x + 0.03, y - 0.02, z - u], 0.03, { eklem: "bas" });
      }),
      ...ebruSag,
      ...gozBenegi(1.95, 1.86, 0.62, 0.22, "kanatSagUc"),
      ...gozBenegi(1.5, 1.45, -0.85, 0.2, "kanatSagUc"),
      ...gozBenegi(1.15, 1.71, 0.75, 0.11, "kanatSag"),
      // İnce, eklemli bacaklar
      ...[0.32, 0.05, -0.2].map((z, i) => boru("bacak", [[0.14, 1.02, z, 0.05], [0.44 + i * 0.05, 0.72, z + 0.12 - i * 0.15, 0.036], [0.52 + i * 0.05, 0.3, z + 0.1 - i * 0.2, 0.028], [0.6 + i * 0.05, 0.03, z + 0.2 - i * 0.25, 0.026]], { eklem: "arkaSag", doku: "boynuz", kaynas: 0.03 })),
    ),
    // Göğüsteki tüy yakası
    ...Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return tuy("tuy", [Math.sin(a) * 0.17, 1.3 + Math.cos(a) * 0.17, 0.58], [Math.sin(a) * 0.4, 1.27 + Math.cos(a) * 0.36, 0.42 + 0.03 * sapma(i)], 0.13, { ust: [Math.sin(a), Math.cos(a), 0.4], ucRengi: "tuy" });
    }),
    // Halkalı karın
    boru("govde", [[0, 1.14, -0.3, 0.26], [0, 1.08, -0.7, 0.23], [0, 0.98, -1.05, 0.18]], { eklem: "kuyruk" }),
    boru("govde", [[0, 0.98, -1.05, 0.18], [0, 0.86, -1.35, 0.11], [0, 0.8, -1.52, 0.05]], { eklem: "kuyrukUc" }),
    ...[0, 1, 2, 3].map((i) => boya("tuy", [0, 1.13 - i * 0.05, -0.42 - i * 0.18], [0.7, 0.7, 0.07], { eklem: "kuyruk", yumusak: 0.02, donus: [0.2, 0, 0] })),
    ...[0, 1].map((i) => boya("tuy", [0, 0.92 - i * 0.08, -1.18 - i * 0.16], [0.6, 0.6, 0.06], { eklem: "kuyrukUc", yumusak: 0.02, donus: [0.35, 0, 0] })),
  ],
  kanatKatlanir: false,
  bacakGenligi: 0.25,
  ziplama: 0.13,
  kanatGenligi: 0.6,
  kanatSikligi: 3.6,
  binis: [0, 1.58, 0.05],
  yaricap: 0.95,
  boy: 2.05,
};

// ---------------------------------------------------------------------------
// Ayazkuş: tüylerinin ucu buz tutmuş iri yırtıcı.
// ---------------------------------------------------------------------------
const ayazKanat = tuyKanadi({ omuz: [0.34, 1.35, 0.25], acik: 2.6, en: 0.95, kol: "govde", ortu: "sirt", tel: "tuy", uc: "buz", r: 0.15, tel1: 11, tel2: 9 });
const ayazBacak = kusBacagi({ x: 0.24, kalca: [0.85, -0.12], diz: [0.5, 0.02], bilek: [0.12, -0.05], r: [0.22, 0.12, 0.07], but: "govde", incik: "pence", tirnak: "tirnak", parmak: 0.27 });
export const AYAZKUS_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.88, 0.91, 0.95], sirt: [0.42, 0.53, 0.68], tuy: [0.28, 0.37, 0.53], buz: [0.74, 0.95, 1], benek: [0.45, 0.54, 0.68], gaga: [0.2, 0.22, 0.28], pence: [0.78, 0.68, 0.38], tirnak: [0.12, 0.13, 0.16], goz: [1, 0.72, 0.15] },
  eklemler: { govde: [0, 1.1, 0], boyun: [0, 1.4, 0.4], bas: [0, 1.75, 0.55], cene: [0, 1.7, 0.75], kuyruk: [0, 1.0, -0.65], ozel: [0, 1.98, 0.48], ...ayazKanat.eklemler, ...ayazBacak.eklemler },
  doku: "tuy",
  parcalar: [
    boru("govde", [[0, 0.98, -0.62, 0.2], [0, 1.02, -0.2, 0.37], [0, 1.18, 0.2, 0.42], [0, 1.42, 0.42, 0.3]]),
    boru("govde", [[0, 1.4, 0.38, 0.29], [0, 1.68, 0.52, 0.24]], { eklem: "boyun" }),
    ...zirh({ yol: [[0, 1.5, 0.3, 0.26], [0, 1.22, 0.02, 0.4], [0, 1.03, -0.4, 0.3], [0, 1.0, -0.7, 0.18]], sira: 9, adet: 9, aci: 1.45, boy: 0.32, en: 0.2, renk: "sirt", ucRengi: "tuy", kalkik: 0.08, doku: "tuy" }),
    // Göğüsteki koyu çentikler
    ...Array.from({ length: 30 }, (_, i) => {
      const a = sapma(i, 1) * 1.0;
      const y = 0.88 + (i / 30) * 0.62;
      const z = 0.16 + (y - 0.88) * 0.5;
      return boya("benek", [Math.sin(a) * 0.4, y, z + Math.cos(a) * 0.4], [0.075, 0.09, 0.2], { yumusak: 0.015 });
    }),
    // Baş: çatık kaşlı, kancalı gaga
    top("govde", [0, 1.82, 0.62], [0.46, 0.42, 0.5], { eklem: "bas" }),
    boya("sirt", [0, 2.02, 0.5], [0.42, 0.24, 0.6], { eklem: "bas", yumusak: 0.04 }),
    boya("tuy", [0, 1.82, 0.84], [0.62, 0.12, 0.2], { eklem: "bas", yumusak: 0.03 }),
    boru("sirt", [[-0.2, 1.93, 0.76, 0.035], [-0.07, 1.89, 0.87, 0.045], [0.07, 1.89, 0.87, 0.045], [0.2, 1.93, 0.76, 0.035]], { eklem: "bas", kaynas: 0.03 }),
    diken("gaga", [[0, 1.79, 0.82, 0.095], [0, 1.79, 0.98, 0.075], [0, 1.72, 1.09, 0.045], [0, 1.59, 1.1, 0.004]], { eklem: "bas", sabit: true, kenar: 12, basik: [0.75, 1] }),
    diken("gaga", [[0, 1.71, 0.8, 0.065], [0, 1.68, 0.94, 0.04], [0, 1.66, 1.02, 0.005]], { eklem: "cene", sabit: true, kenar: 10, basik: [0.9, 0.6] }),
    ...iki(goz("goz", [0.135, 1.84, 0.805], 0.056, [0.66, 0.02, 0.75], { eklem: "bas", kapak: "sirt", irisBoyu: 1.05, kizgin: 0.75, kapali: 0.34 })),
    // Buzdan sorguç
    ...[-0.32, -0.12, 0.12, 0.32].map((a, i) => kristal("buz", [a * 0.35, 1.96, 0.5], [a * 0.95, 2.28 - Math.abs(a) * 0.35, 0.18 - (i % 2) * 0.05], 0.042, { eklem: "ozel", ucRengi: "buz" })),
    ...ayazKanat.parcalar,
    boru("govde", [[0, 0.99, -0.6, 0.2], [0, 0.95, -0.85, 0.1]], { eklem: "kuyruk" }),
    ...kuyrukYelpazesi({ kok: [0, 0.96, -0.78], adet: 11, aci: 0.62, boy: 0.98, en: 0.21, renk: "tuy", uc: "buz", eklem: "kuyruk" }),
    ...ayazBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.4,
  ziplama: 0.06,
  kanatGenligi: 0.5,
  kanatSikligi: 4.6,
  binis: [0, 1.62, 0.02],
  yaricap: 0.8,
  boy: 2.26,
};

// ---------------------------------------------------------------------------
// Közanka: yanardağın ağzında yuva yapan, uzun kuyruklu kor kuşu.
// ---------------------------------------------------------------------------
const kozKanat = tuyKanadi({ omuz: [0.36, 1.72, 0.28], acik: 3.1, en: 1.2, kol: "govde", ortu: "govde", tel: "kanat", uc: "kor", r: 0.17, tel1: 12, tel2: 10, isiyanUc: true });
const kozBacak = kusBacagi({ x: 0.26, kalca: [1.12, -0.1], diz: [0.68, 0.06], bilek: [0.14, -0.06], r: [0.25, 0.12, 0.066], but: "govde", incik: "ayak", tirnak: "tirnak", parmak: 0.3 });
export const KOZANKA_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.7, 0.17, 0.09], gogus: [0.96, 0.56, 0.16], kanat: [0.84, 0.28, 0.09], koyu: [0.34, 0.07, 0.06], kor: [1, 0.72, 0.22], gaga: [0.88, 0.7, 0.32], goz: [1, 0.82, 0.3], ayak: [0.3, 0.2, 0.17], tirnak: [0.1, 0.07, 0.07] },
  eklemler: { govde: [0, 1.42, 0], boyun: [0, 1.75, 0.45], bas: [0, 2.45, 0.85], cene: [0, 2.42, 1.02], kuyruk: [0, 1.32, -0.7], kuyrukUc: [0, 1.2, -1.9], ...kozKanat.eklemler, ...kozBacak.eklemler },
  doku: "tuy",
  parcalar: [
    boru("govde", [[0, 1.3, -0.68, 0.2], [0, 1.34, -0.2, 0.38], [0, 1.5, 0.22, 0.43], [0, 1.75, 0.46, 0.28]]),
    boya("gogus", [0, 1.42, 0.55], [0.62, 0.95, 0.6], { yumusak: 0.08 }),
    boru("govde", [[0, 1.72, 0.42, 0.28], [0, 2.0, 0.66, 0.19], [0, 2.28, 0.7, 0.15], [0, 2.46, 0.83, 0.15]], { eklem: "boyun" }),
    boya("gogus", [0, 1.98, 0.85], [0.24, 0.7, 0.28], { eklem: "boyun", yumusak: 0.05 }),
    ...zirh({ yol: [[0, 1.84, 0.34, 0.24], [0, 1.52, 0.02, 0.41], [0, 1.34, -0.4, 0.3], [0, 1.3, -0.75, 0.17]], sira: 9, adet: 9, aci: 1.4, boy: 0.36, en: 0.21, renk: "govde", ucRengi: "koyu", kalkik: 0.1, doku: "tuy" }),
    ...zirh({ yol: [[0, 2.42, 0.76, 0.14], [0, 2.15, 0.62, 0.17], [0, 1.85, 0.45, 0.24]], sira: 7, adet: 7, aci: 1.9, boy: 0.24, en: 0.13, renk: "govde", ucRengi: "kanat", kalkik: 0.14, eklem: "boyun", doku: "tuy" }),
    // Baş
    top("govde", [0, 2.52, 0.92], [0.34, 0.32, 0.42], { eklem: "bas" }),
    boya("koyu", [0, 2.54, 1.08], [0.5, 0.1, 0.2], { eklem: "bas", yumusak: 0.02 }),
    diken("gaga", [[0, 2.52, 1.08, 0.075], [0, 2.51, 1.27, 0.052], [0, 2.42, 1.42, 0.005]], { eklem: "bas", sabit: true, kenar: 12, basik: [0.75, 1] }),
    diken("gaga", [[0, 2.45, 1.06, 0.05], [0, 2.43, 1.22, 0.032], [0, 2.41, 1.33, 0.004]], { eklem: "cene", sabit: true, basik: [0.9, 0.6] }),
    ...iki(goz("goz", [0.115, 2.56, 1.05], 0.042, [0.76, 0.05, 0.62], { eklem: "bas", kapak: "koyu", irisBoyu: 1.05, kizgin: 0.5, kapali: 0.32 })),
    // Alev sorguç
    ...[-2, -1, 0, 1, 2].map((i) => tuy("kanat", [i * 0.028, 2.65, 0.88], [i * 0.11, 3.02 - Math.abs(i) * 0.07, 0.42 + Math.abs(i) * 0.05], 0.1, { ucRengi: "kor", eklem: "bas", bicim: "yaprak", isiyan: Math.abs(i) !== 1, kivrim: 0.16 })),
    ...kozKanat.parcalar,
    // Uzun kuyruk telekleri: ucunda göz gibi yanan kor
    boru("govde", [[0, 1.31, -0.66, 0.2], [0, 1.26, -0.95, 0.1]], { eklem: "kuyruk" }),
    ...[-3, -2, -1, 0, 1, 2, 3].flatMap((i) => {
      const a = i * 0.16;
      const u = 2.9 - Math.abs(i) * 0.38;
      const orta: Uclu = [Math.sin(a) * u * 0.45, 1.25 - 0.05, -0.85 - Math.cos(a) * u * 0.45];
      const uc: Uclu = [Math.sin(a) * u, 0.78 + Math.abs(i) * 0.04, -0.85 - Math.cos(a) * u];
      return [
        tuy("kanat", [0, 1.27, -0.82], orta, 0.2, { ucRengi: "kanat", eklem: "kuyruk" }),
        tuy("kanat", orta, uc, 0.24, { ucRengi: "kor", eklem: "kuyrukUc", sarkik: true, kivrim: 0.04 }),
        tuy("kor", [orta[0] + (uc[0] - orta[0]) * 0.8, orta[1] + (uc[1] - orta[1]) * 0.8 + 0.03, orta[2] + (uc[2] - orta[2]) * 0.8], [uc[0] * 1.06, uc[1] - 0.02, uc[2] - 0.12], 0.17, { eklem: "kuyrukUc", isiyan: true, bicim: "yaprak" }),
      ];
    }),
    ...kuyrukYelpazesi({ kok: [0, 1.29, -0.72], adet: 9, aci: 0.6, boy: 0.85, en: 0.2, renk: "govde", uc: "koyu", eklem: "kuyruk" }),
    ...kozBacak.parcalar,
  ],
  bacakGenligi: 0.4,
  ziplama: 0.08,
  kanatGenligi: 0.52,
  kanatSikligi: 4.2,
  binis: [0, 1.96, 0.05],
  yaricap: 0.95,
  boy: 2.98,
};

// ---------------------------------------------------------------------------
// Gökbal: bulutların içinde yüzen dev gök balinası.
// ---------------------------------------------------------------------------
export const GOKBAL_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.42, 0.48, 0.7], sirt: [0.24, 0.29, 0.52], karin: [0.88, 0.9, 0.95], oluk: [0.62, 0.66, 0.8], yuzgec: [0.2, 0.23, 0.45], bulut: [0.97, 0.98, 1], isik: [1, 0.93, 0.55], goz: [0.85, 0.65, 0.3] },
  eklemler: { govde: [0, 1.7, 0], bas: [0, 1.7, 1.9], cene: [0, 1.35, 2.0], kuyruk: [0, 1.75, -2.2], kuyrukUc: [0, 1.8, -4.0], ozel: [0, 3.05, -0.6], kanatSag: [1.15, 1.15, 0.95], kanatSol: [-1.15, 1.15, 0.95], kanatSagUc: [2.4, 0.85, 0.4], kanatSolUc: [-2.4, 0.85, 0.4] },
  doku: "islak",
  parcalar: [
    boru("govde", [[0, 1.75, -2.4, 0.72], [0, 1.72, -1.0, 1.25], [0, 1.7, 0.5, 1.45], [0, 1.7, 1.9, 1.25]], { basik: [1.02, 0.98, 1] }),
    boya("sirt", [0, 3.0, -0.6], [2.5, 1.9, 9.5], { yumusak: 0.25 }),
    boya("karin", [0, 0.55, 0.9], [2.6, 1.65, 6.4], { yumusak: 0.1 }),
    ...[-0.9, -0.65, -0.4, -0.15, 0.15, 0.4, 0.65, 0.9].map((x) => oyuk([x, 0.36 + x * x * 0.42, 1.2], [0.075, 0.26, 4.0], { renk: "oluk" })),
    // Baş: geniş alın, uzun gülümseyen ağız
    top("govde", [0, 1.8, 2.7], [2.3, 1.95, 2.9], { eklem: "bas" }),
    boya("sirt", [0, 2.9, 2.6], [1.8, 1.3, 3.2], { eklem: "bas", yumusak: 0.2 }),
    boru("karin", [[0, 1.2, 1.7, 1.0], [0, 1.12, 2.9, 0.82], [0, 1.28, 3.75, 0.45]], { eklem: "cene", basik: [1.12, 0.75, 1], kaynas: 0.05 }),
    ...[-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((x) => oyuk([x, 0.46 + x * x * 0.4, 2.6], [0.07, 0.24, 2.3], { renk: "oluk" })),
    ...Array.from({ length: 14 }, (_, i) => top("oluk", [sapma(i) * 0.75, 2.45 + 0.25 * sapma(i, 2), 3.55 + 0.25 * sapma(i, 3)], [0.16, 0.14, 0.16], { eklem: "bas", kaynas: 0.05 })),
    ...iki(
      goz("goz", [1.13, 1.6, 2.75], 0.15, [0.93, 0.05, 0.36], { eklem: "bas", kapak: "govde", irisBoyu: 1.1, kapali: 0.4 }),
      boru("yuzgec", [[1.0, 1.15, 1.0, 0.34], [1.75, 0.98, 0.8, 0.3], [2.4, 0.85, 0.45, 0.24]], { eklem: "kanatSag", basik: [1, 0.4, 1.5] }),
      boru("yuzgec", [[2.35, 0.86, 0.48, 0.24], [3.1, 0.75, -0.2, 0.18], [3.7, 0.7, -1.0, 0.07]], { eklem: "kanatSagUc", basik: [1, 0.4, 1.5] }),
      ...Array.from({ length: 11 }, (_, i) => boya("isik", [1.36 - Math.max(0, i - 6) * 0.1, 1.95 + 0.18 * Math.sin(i * 0.9), 1.5 - i * 0.36], [0.4, 0.12 + 0.04 * sapma(i), 0.12 + 0.04 * sapma(i)], { yumusak: 0.02, isiyan: true })),
      zar("yuzgec", [[[0, 1.8, -4.1], [0, 1.8, -4.5], [0, 1.8, -4.8]], [[0.75, 1.85, -4.5], [0.8, 1.85, -4.85], [0.65, 1.85, -5.05]], [[1.8, 1.8, -5.35], [1.7, 1.8, -5.45], [1.5, 1.8, -5.55]]], { eklem: "kuyrukUc", ucRengi: "govde", doku: "islak" }),
      top("yuzgec", [0.42, 1.8, -4.55], [1.15, 0.18, 0.6], { eklem: "kuyrukUc", donus: [0, 0.55, 0], kaynas: 0.14 }),
    ),
    boru("govde", [[0, 2.85, -1.7, 0.2], [0, 3.05, -2.05, 0.13], [0, 3.1, -2.4, 0.05]], { basik: [0.6, 1, 1.4], kaynas: 0.2 }),
    // Sırtındaki bulut
    ...([[0, 3.2, -0.7, 0.75], [0.5, 3.15, -0.45, 0.55], [-0.5, 3.15, -0.9, 0.58], [0.15, 3.42, -0.95, 0.52], [-0.25, 3.38, -0.35, 0.5], [0.42, 3.12, -1.25, 0.46], [-0.6, 3.05, -0.35, 0.42]] as const).map(([x, y, z, r]) => top("bulut", [x, y, z], [r * 1.6, r * 1.25, r * 1.6], { eklem: "ozel", doku: "deri", kaynas: 0.3 })),
    boru("govde", [[0, 1.75, -2.2, 0.76], [0, 1.78, -3.2, 0.42], [0, 1.8, -4.0, 0.24]], { eklem: "kuyruk" }),
    boru("yuzgec", [[0, 1.8, -4.0, 0.24], [0, 1.8, -4.6, 0.12]], { eklem: "kuyrukUc" }),
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  kuyrukDikey: true,
  kanatKatlanir: false,
  bacakGenligi: 0.2,
  ziplama: 0.09,
  kanatGenligi: 0.34,
  kanatSikligi: 1.9,
  binis: [0, 3.1, 0.75],
  yaricap: 1.75,
  boy: 3.78,
};
