import { bacak, boru, boya, diken, goz, iki, kristal, top, topla, tuy, type YarenGorunumu, type Yol } from "../yarenTuru";
import { kayaYigini, sapma, yolda, zirh } from "./anatomi";

// ---------------------------------------------------------------------------
// Pıtrak: sırtı filiz uçlu dikenlerle kaplı, sivri burunlu küçük kirpi.
// ---------------------------------------------------------------------------
const pitrakSirt: Yol = [[0, 0.205, 0.135, 0.075], [0, 0.205, 0.05, 0.115], [0, 0.195, -0.05, 0.122], [0, 0.165, -0.15, 0.09]];
const pitrakBacak = topla(
  bacak("on", { x: 0.062, ayakX: 0.07, kalca: [0.11, 0.085], diz: [0.066, 0.08], bilek: [0.026, 0.092], r: [0.034, 0.022, 0.017], renk: "karin", altRenk: "deri", ayak: { tur: "pati", renk: "deri", boy: 0.055, tirnak: "tirnak" } }),
  bacak("arka", { x: 0.068, ayakX: 0.075, kalca: [0.11, -0.09], diz: [0.07, -0.06], bilek: [0.026, -0.09], r: [0.042, 0.024, 0.017], renk: "karin", altRenk: "deri", ayak: { tur: "pati", renk: "deri", boy: 0.058, tirnak: "tirnak" } }),
);
export const PITRAK_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.5, 0.37, 0.24],
    karin: [0.86, 0.74, 0.55],
    deri: [0.72, 0.5, 0.42],
    diken: [0.36, 0.25, 0.14],
    dikenUcu: [0.72, 0.84, 0.34],
    yaprak: [0.3, 0.6, 0.22],
    yaprakUcu: [0.62, 0.82, 0.32],
    burun: [0.16, 0.1, 0.1],
    tirnak: [0.36, 0.27, 0.22],
    goz: [0.42, 0.24, 0.1],
  },
  eklemler: { govde: [0, 0.16, 0], bas: [0, 0.175, 0.13], cene: [0, 0.15, 0.175], kuyruk: [0, 0.13, -0.17], ozel: [0, 0.255, 0.16], ...pitrakBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.014,
  parcalar: [
    boru("govde", [[0, 0.145, -0.13, 0.085], [0, 0.165, -0.03, 0.12], [0, 0.165, 0.07, 0.108], [0, 0.17, 0.14, 0.078]]),
    boya("karin", [0, 0.07, 0.01], [0.26, 0.15, 0.4], { yumusak: 0.02 }),
    top("karin", [0, 0.17, 0.18], [0.125, 0.115, 0.115], { eklem: "bas" }),
    boru("karin", [[0, 0.165, 0.2, 0.042], [0, 0.155, 0.25, 0.026], [0, 0.156, 0.29, 0.013]], { eklem: "bas" }),
    top("burun", [0, 0.16, 0.3], [0.03, 0.027, 0.025], { eklem: "bas", doku: "islak", kaynas: 0.003 }),
    boru("karin", [[0, 0.143, 0.19, 0.022], [0, 0.138, 0.25, 0.01]], { eklem: "cene", kaynas: 0.006 }),
    boya("govde", [0, 0.2, 0.24], [0.045, 0.06, 0.13], { eklem: "bas", yumusak: 0.01 }),
    ...iki(
      goz("goz", [0.042, 0.185, 0.224], 0.0165, [0.72, 0.14, 0.68], { eklem: "bas", kapak: "govde", irisBoyu: 1.1, kapali: 0.2 }),
      top("deri", [0.062, 0.225, 0.165], [0.045, 0.05, 0.018], { eklem: "bas", doku: "deri", donus: [0, 0.4, 0], kaynas: 0.006 }),
    ),
    // Dikenler: beş sıra değil, yüzlerce ince diken; uçları filizdir.
    ...Array.from({ length: 15 }, (_, i) => i).flatMap((i) => {
      const [, y, z, r] = yolda(pitrakSirt, i / 14);
      const adet = 15 - (i % 2);
      return Array.from({ length: adet }, (_, j) => {
        const a = ((j / (adet - 1)) * 2 - 1) * 1.72 + sapma(i * 31 + j, 1) * 0.07;
        const u = 0.072 + 0.02 * sapma(i * 17 + j, 2);
        const n = [Math.sin(a), Math.cos(a)] as const;
        const geri = 0.5 + 0.2 * sapma(i * 13 + j, 3) + (i / 14) * 0.35;
        return diken(
          "diken",
          [[n[0] * r * 0.85, y + n[1] * r * 0.85, z, 0.0062], [n[0] * (r + u * 0.55), y + n[1] * (r + u * 0.55), z - u * geri * 0.4, 0.0046], [n[0] * (r + u), y + n[1] * (r + u), z - u * geri, 0.0008]],
          { ucRengi: "dikenUcu", kenar: 4, sabit: false },
        );
      });
    }),
    // Başındaki filiz: ince sap, iki yaprak
    diken("yaprak", [[0, 0.225, 0.17, 0.006], [0.004, 0.28, 0.165, 0.005], [0, 0.315, 0.175, 0.003]], { eklem: "ozel", doku: "yaprak", kenar: 6, sabit: true }),
    ...iki(tuy("yaprak", [0, 0.308, 0.173], [0.075, 0.345, 0.185], 0.046, { ucRengi: "yaprakUcu", eklem: "ozel", doku: "yaprak", bicim: "yaprak", kubbe: 0.25 })),
    boru("govde", [[0, 0.13, -0.17, 0.03], [0, 0.12, -0.215, 0.012]], { eklem: "kuyruk" }),
    ...pitrakBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.5,
  ziplama: 0.01,
  yaricap: 0.17,
  boy: 0.4,
};

// ---------------------------------------------------------------------------
// Yelpir: uzun bacaklı, yelpaze kulaklı, gagalı ve tüylü bir bozkır koşucusu.
// ---------------------------------------------------------------------------
const yelpirBacak = topla(
  bacak("on", { x: 0.085, ayakX: 0.09, kalca: [0.52, 0.16], diz: [0.29, 0.15], bilek: [0.08, 0.16], r: [0.07, 0.034, 0.02], renk: "govde", altRenk: "incik", altDoku: "pul", ayak: { tur: "toynak", renk: "toynak", boy: 0.07 } }),
  bacak("arka", { x: 0.09, ayakX: 0.095, kalca: [0.53, -0.17], diz: [0.33, -0.1], bilek: [0.09, -0.21], r: [0.095, 0.044, 0.022], renk: "govde", altRenk: "incik", altDoku: "pul", ayak: { tur: "toynak", renk: "toynak", boy: 0.07 } }),
);
export const YELPIR_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.63, 0.56, 0.8],
    sirt: [0.42, 0.34, 0.66],
    karin: [0.93, 0.91, 0.97],
    kanat: [0.4, 0.3, 0.66],
    uc: [0.98, 0.82, 0.36],
    incik: [0.82, 0.58, 0.3],
    toynak: [0.28, 0.21, 0.24],
    gaga: [0.92, 0.62, 0.22],
    goz: [0.95, 0.66, 0.18],
  },
  eklemler: { govde: [0, 0.52, 0], boyun: [0, 0.6, 0.2], bas: [0, 0.86, 0.33], cene: [0, 0.85, 0.39], kuyruk: [0, 0.58, -0.25], ...yelpirBacak.eklemler },
  doku: "tuy",
  parcalar: [
    boru("govde", [[0, 0.56, -0.2, 0.11], [0, 0.535, -0.03, 0.125], [0, 0.56, 0.15, 0.12]]),
    boru("govde", [[0, 0.57, 0.15, 0.1], [0, 0.7, 0.25, 0.062], [0, 0.83, 0.315, 0.05]], { eklem: "boyun" }),
    boya("sirt", [0, 0.7, -0.05], [0.17, 0.2, 0.55], { yumusak: 0.03 }),
    boya("karin", [0, 0.4, 0], [0.24, 0.18, 0.5], { yumusak: 0.03 }),
    boya("karin", [0, 0.64, 0.33], [0.1, 0.34, 0.16], { yumusak: 0.02 }),
    // Gövdeyi örten yatık tüyler
    ...zirh({ yol: [[0, 0.56, 0.16, 0.115], [0, 0.54, -0.02, 0.122], [0, 0.565, -0.2, 0.105]], sira: 7, adet: 9, aci: 1.9, boy: 0.12, en: 0.075, renk: "govde", ucRengi: "sirt", kalkik: 0.1, doku: "tuy" }),
    ...zirh({ yol: [[0, 0.82, 0.29, 0.046], [0, 0.7, 0.225, 0.062], [0, 0.6, 0.14, 0.095]], sira: 6, adet: 6, aci: 1.7, boy: 0.1, en: 0.055, renk: "sirt", ucRengi: "kanat", kalkik: 0.18, eklem: "boyun", doku: "tuy" }),
    // Katlı kanatçıklar: omuzdan geriye yatan uzun tüyler
    ...iki(
      ...Array.from({ length: 6 }, (_, i) =>
        tuy("kanat", [0.115, 0.6 - i * 0.012, 0.13 - i * 0.035], [0.15 + i * 0.012, 0.575 - i * 0.02, -0.18 - i * 0.05], 0.085, { ucRengi: "uc", ust: [1, 0.35, 0], kubbe: 0.2, kivrim: 0.08 }),
      ),
    ),
    // Baş
    top("govde", [0, 0.895, 0.35], [0.12, 0.125, 0.15], { eklem: "bas" }),
    boya("karin", [0, 0.865, 0.41], [0.13, 0.09, 0.14], { eklem: "bas", yumusak: 0.012 }),
    diken("gaga", [[0, 0.888, 0.4, 0.034], [0, 0.88, 0.47, 0.021], [0, 0.852, 0.525, 0.003]], { eklem: "bas", sabit: true, basik: [0.8, 1], ucRengi: "toynak" }),
    diken("gaga", [[0, 0.865, 0.4, 0.024], [0, 0.858, 0.455, 0.014], [0, 0.85, 0.495, 0.002]], { eklem: "cene", sabit: true, basik: [0.9, 0.7] }),
    ...iki(
      goz("goz", [0.045, 0.908, 0.397], 0.0205, [0.8, 0.1, 0.58], { eklem: "bas", kapak: "sirt", irisBoyu: 1.05, kapali: 0.24 }),
      // Yelpaze kulaklar: dipten açılan beş tüy
      ...Array.from({ length: 6 }, (_, i) => {
        const a = 0.25 + i * 0.27;
        const u = 0.2 - Math.abs(i - 2) * 0.012;
        return tuy("kanat", [0.045, 0.945, 0.33], [0.045 + Math.sin(a) * u, 0.945 + Math.cos(a) * u, 0.3 - i * 0.008], 0.066, { ucRengi: "uc", eklem: "bas", ust: [0.15, 0.1, 1], kubbe: 0.2, bicim: "yelpaze" });
      }),
    ),
    // Kuyruk: yukarı açılan yelpaze
    boru("govde", [[0, 0.58, -0.22, 0.055], [0, 0.61, -0.31, 0.024]], { eklem: "kuyruk" }),
    ...Array.from({ length: 7 }, (_, i) => {
      const a = (i - 3) * 0.26;
      return tuy("kanat", [0, 0.61 - Math.abs(i - 3) * 0.004, -0.28], [Math.sin(a) * 0.4, 0.61 + 0.22 * Math.cos(a), -0.28 - Math.cos(a) * 0.32], 0.1, { ucRengi: "uc", eklem: "kuyruk", ust: [0, 0.85, 0.5], kivrim: 0.14, bicim: "yelpaze" });
    }),
    ...yelpirBacak.parcalar,
  ],
  bacakGenligi: 0.55,
  ziplama: 0.045,
  yaricap: 0.27,
  boy: 1.13,
};

// ---------------------------------------------------------------------------
// Tıkır: sırtında kehribar kristaller büyüyen, taş gövdeli porsuk.
// ---------------------------------------------------------------------------
const tikirBacak = topla(
  bacak("on", { x: 0.19, ayakX: 0.215, kalca: [0.26, 0.19], diz: [0.16, 0.2], bilek: [0.07, 0.21], r: [0.105, 0.08, 0.068], renk: "govde", altRenk: "koyu", ayak: { tur: "sutun", renk: "acik", boy: 0.15 } }),
  bacak("arka", { x: 0.19, ayakX: 0.21, kalca: [0.26, -0.23], diz: [0.16, -0.2], bilek: [0.07, -0.23], r: [0.115, 0.08, 0.068], renk: "govde", altRenk: "koyu", ayak: { tur: "sutun", renk: "acik", boy: 0.15 } }),
);
export const TIKIR_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.47, 0.44, 0.4],
    koyu: [0.31, 0.29, 0.27],
    acik: [0.68, 0.64, 0.56],
    yosun: [0.33, 0.45, 0.2],
    kristal: [0.85, 0.5, 0.12],
    kristalUcu: [1, 0.86, 0.45],
    goz: [1, 0.72, 0.2],
  },
  eklemler: { govde: [0, 0.3, 0], bas: [0, 0.32, 0.34], cene: [0, 0.27, 0.38], kuyruk: [0, 0.28, -0.36], ozel: [0, 0.44, -0.05], ...tikirBacak.eklemler },
  doku: "kaya",
  puruz: 0.011,
  parcalar: [
    boru("govde", [[0, 0.3, -0.26, 0.19], [0, 0.32, -0.02, 0.23], [0, 0.32, 0.22, 0.18]], { basik: [1.12, 0.86, 1] }),
    ...kayaYigini({ yer: [0, 0.43, -0.03], boy: [0.44, 0.17, 0.62], adet: 9, renkler: ["govde", "koyu", "acik", "govde"], tohum: 4 }),
    boya("yosun", [-0.1, 0.55, 0.12], [0.22, 0.12, 0.2], { yumusak: 0.02 }),
    boya("yosun", [0.12, 0.53, -0.24], [0.22, 0.12, 0.18], { yumusak: 0.02 }),
    // Baş: kaş çıkıntısı, geniş çene
    top("govde", [0, 0.32, 0.4], [0.27, 0.21, 0.25], { eklem: "bas" }),
    boru("acik", [[0, 0.315, 0.46, 0.085], [0, 0.295, 0.55, 0.06]], { eklem: "bas", basik: [1.25, 0.85, 1] }),
    boru("koyu", [[-0.12, 0.385, 0.45, 0.03], [0, 0.4, 0.49, 0.034], [0.12, 0.385, 0.45, 0.03]], { eklem: "bas", kaynas: 0.018 }),
    top("koyu", [0, 0.325, 0.605], [0.07, 0.045, 0.035], { eklem: "bas", doku: "islak", kaynas: 0.006 }),
    boru("govde", [[0, 0.255, 0.42, 0.07], [0, 0.243, 0.545, 0.045]], { eklem: "cene", basik: [1.35, 0.6, 1], kaynas: 0.018 }),
    ...iki(
      goz("goz", [0.092, 0.357, 0.489], 0.024, [0.62, 0.05, 0.8], { eklem: "bas", kapak: "koyu", irisBoyu: 1.0, kizgin: 0.4, isiyan: true, kapali: 0.4 }),
      diken("acik", [[0.055, 0.262, 0.565, 0.014], [0.062, 0.3, 0.585, 0.009], [0.06, 0.325, 0.582, 0.001]], { eklem: "cene", kenar: 6 }),
      top("koyu", [0.13, 0.39, 0.36], [0.075, 0.07, 0.05], { eklem: "bas", kaynas: 0.015 }),
    ),
    // Sırttaki kristal öbeği
    ...([[0, -0.06, 0.32, 0.058, 0, -0.12], [0.085, -0.02, 0.23, 0.044, 0.45, 0.1], [-0.09, -0.07, 0.25, 0.046, -0.45, -0.15], [0.04, -0.17, 0.2, 0.04, 0.2, -0.6], [-0.04, 0.07, 0.17, 0.036, -0.15, 0.5], [0.12, -0.14, 0.13, 0.03, 0.8, -0.4], [-0.13, 0.03, 0.13, 0.03, -0.8, 0.3]] as const).map(([x, z, h, r, yx, yz]) =>
      kristal("kristal", [x, 0.47, z], [x + yx * h * 0.6, 0.47 + h, z + yz * h * 0.6], r, { ucRengi: "kristalUcu", eklem: "ozel" }),
    ),
    boru("koyu", [[0, 0.29, -0.36, 0.09], [0, 0.24, -0.47, 0.05]], { eklem: "kuyruk" }),
    ...tikirBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  bacakGenligi: 0.32,
  ziplama: 0.012,
  yaricap: 0.38,
  boy: 0.79,
};

// ---------------------------------------------------------------------------
// Çıngı: kuyruğunun ucunda alaz taşıyan, ince yapılı kömür rengi tilki.
// ---------------------------------------------------------------------------
const cingiBacak = topla(
  bacak("on", { x: 0.078, ayakX: 0.08, kalca: [0.4, 0.19], diz: [0.23, 0.17], bilek: [0.065, 0.185], r: [0.07, 0.04, 0.026], renk: "govde", altRenk: "corap", ayak: { tur: "pati", renk: "corap", boy: 0.085, tirnak: "tirnak" } }),
  bacak("arka", { x: 0.08, ayakX: 0.085, kalca: [0.41, -0.2], diz: [0.25, -0.13], bilek: [0.08, -0.25], r: [0.092, 0.046, 0.026], renk: "govde", altRenk: "corap", ayak: { tur: "pati", renk: "corap", boy: 0.085, tirnak: "tirnak" } }),
);
export const CINGI_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.25, 0.19, 0.2],
    sirt: [0.13, 0.1, 0.12],
    karin: [0.72, 0.4, 0.22],
    corap: [0.1, 0.08, 0.09],
    alaz: [0.95, 0.36, 0.08],
    kivilcim: [1, 0.78, 0.26],
    goz: [1, 0.6, 0.12],
    dis: [0.94, 0.92, 0.85],
    burun: [0.05, 0.04, 0.05],
    tirnak: [0.32, 0.28, 0.27],
  },
  eklemler: { govde: [0, 0.42, 0], boyun: [0, 0.48, 0.23], bas: [0, 0.6, 0.35], cene: [0, 0.575, 0.41], kuyruk: [0, 0.46, -0.27], kuyrukUc: [0, 0.4, -0.53], ozel: [0, 0.47, -0.76], ...cingiBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.022,
  parcalar: [
    boru("govde", [[0, 0.435, -0.23, 0.098], [0, 0.425, -0.05, 0.1], [0, 0.42, 0.12, 0.122], [0, 0.45, 0.22, 0.1]], { basik: [0.88, 1, 1] }),
    boru("govde", [[0, 0.46, 0.21, 0.098], [0, 0.54, 0.29, 0.075], [0, 0.6, 0.35, 0.066]], { eklem: "boyun" }),
    boya("sirt", [0, 0.57, -0.05], [0.12, 0.2, 0.75], { yumusak: 0.03 }),
    boya("karin", [0, 0.36, 0.3], [0.15, 0.34, 0.28], { yumusak: 0.025 }),
    boya("karin", [0, 0.3, 0], [0.12, 0.1, 0.6], { yumusak: 0.02 }),
    // Baş: ince burun, iri dik kulaklar
    top("govde", [0, 0.625, 0.38], [0.165, 0.145, 0.17], { eklem: "bas" }),
    boru("govde", [[0, 0.605, 0.42, 0.055], [0, 0.585, 0.51, 0.034], [0, 0.578, 0.565, 0.022]], { eklem: "bas" }),
    ...iki(boya("karin", [0.062, 0.58, 0.44], [0.075, 0.08, 0.17], { eklem: "bas", yumusak: 0.014 })),
    top("burun", [0, 0.59, 0.585], [0.036, 0.03, 0.028], { eklem: "bas", doku: "islak", kaynas: 0.004 }),
    boru("karin", [[0, 0.57, 0.4, 0.036], [0, 0.555, 0.5, 0.02], [0, 0.553, 0.55, 0.013]], { eklem: "cene", kaynas: 0.01 }),
    ...iki(
      goz("goz", [0.055, 0.64, 0.435], 0.0205, [0.6, 0.12, 0.8], { eklem: "bas", kapak: "sirt", bebek: "yarik", irisBoyu: 1.05, kizgin: 0.55, kapali: 0.36, isiyan: true }),
      tuy("sirt", [0.052, 0.665, 0.36], [0.1, 0.83, 0.33], 0.105, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0.1, 0, -1], kubbe: 0.35, ucRengi: "corap" }),
      tuy("karin", [0.054, 0.668, 0.368], [0.095, 0.795, 0.345], 0.068, { eklem: "bas", bicim: "yaprak", doku: "deri", ust: [0.1, 0, -1], kubbe: 0.3, ucRengi: "govde" }),
      diken("dis", [[0.017, 0.572, 0.545, 0.006], [0.018, 0.553, 0.55, 0.004], [0.017, 0.538, 0.546, 0.0006]], { eklem: "bas", kenar: 6 }),
      // Yanaktan geriye akan tüy öbeği
      ...[0, 1, 2].map((i) => tuy("sirt", [0.07, 0.61 - i * 0.02, 0.385], [0.115, 0.58 - i * 0.03, 0.29 + i * 0.012], 0.04, { eklem: "bas", doku: "kurk", ust: [1, 0.2, 0.2], bicim: "yaprak" })),
    ),
    // Kuyruk: gür, ucunda dil dil alaz
    boru("govde", [[0, 0.46, -0.24, 0.045], [0, 0.43, -0.38, 0.062], [0, 0.4, -0.52, 0.078]], { eklem: "kuyruk" }),
    boru("sirt", [[0, 0.4, -0.5, 0.078], [0, 0.42, -0.64, 0.068], [0, 0.47, -0.75, 0.035]], { eklem: "kuyrukUc" }),
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 2.4;
      const r = 0.012 + (i % 4) * 0.014;
      const h = 0.2 - (i % 4) * 0.032;
      const [x, z] = [Math.sin(a) * r, -0.75 + Math.cos(a) * r];
      return diken(i % 3 === 0 ? "kivilcim" : "alaz", [[x, 0.44, z, 0.026], [x + Math.sin(a) * 0.022, 0.44 + h * 0.5, z - 0.02 + Math.cos(a) * 0.02, 0.021], [x + Math.sin(a + 1.2) * 0.02, 0.44 + h, z - 0.05, 0.0015]], { eklem: "ozel", isiyan: true, ucRengi: "kivilcim", kenar: 7 });
    }),
    ...cingiBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "kuyrukUc" },
  bacakGenligi: 0.6,
  ziplama: 0.03,
  yaricap: 0.27,
  boy: 0.83,
};
