import { boru, boya, diken, goz, iki, kristal, kutu, oyuk, top, tuy, zar, type Parca, type YarenGorunumu, type Yol } from "../yarenTuru";
import { sapma } from "./anatomi";

// ---------------------------------------------------------------------------
// Yunsu: yüzgeç ayaklı, güler yüzlü küçük kıyı yunusu.
// ---------------------------------------------------------------------------
export const YUNSU_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.36, 0.64, 0.8], sirt: [0.17, 0.38, 0.58], karin: [0.93, 0.95, 0.95], yuzgec: [0.14, 0.34, 0.54], ibik: [0.98, 0.66, 0.34], goz: [0.3, 0.2, 0.12], agiz: [0.5, 0.25, 0.28] },
  eklemler: {
    govde: [0, 0.26, 0],
    bas: [0, 0.3, 0.26],
    cene: [0, 0.27, 0.36],
    kuyruk: [0, 0.25, -0.24],
    kuyrukUc: [0, 0.22, -0.46],
    ozel: [0, 0.4, 0.27],
    onSag: [0.13, 0.2, 0.13],
    onSol: [-0.13, 0.2, 0.13],
    arkaSag: [0.09, 0.17, -0.2],
    arkaSol: [-0.09, 0.17, -0.2],
  },
  doku: "islak",
  parcalar: [
    boru("govde", [[0, 0.245, -0.24, 0.098], [0, 0.26, -0.05, 0.15], [0, 0.275, 0.13, 0.148], [0, 0.295, 0.26, 0.118]]),
    boya("sirt", [0, 0.44, 0], [0.27, 0.26, 1.2], { yumusak: 0.03 }),
    boya("karin", [0, 0.13, 0.05], [0.28, 0.2, 0.9], { yumusak: 0.02 }),
    // Baş: alnı yüksek, kısa gagalı, ağzı gülümser
    top("govde", [0, 0.315, 0.31], [0.235, 0.215, 0.23], { eklem: "bas" }),
    boru("govde", [[0, 0.29, 0.38, 0.062], [0, 0.275, 0.5, 0.036]], { eklem: "bas", basik: [1.25, 0.8, 1], kaynas: 0.02 }),
    boru("karin", [[0, 0.25, 0.36, 0.05], [0, 0.247, 0.485, 0.028]], { eklem: "cene", basik: [1.3, 0.75, 1], kaynas: 0.008 }),
    boya("sirt", [0, 0.44, 0.34], [0.19, 0.2, 0.4], { eklem: "bas", yumusak: 0.03 }),
    ...iki(
      boya("agiz", [0.068, 0.263, 0.4], [0.05, 0.012, 0.13], { eklem: "bas", yumusak: 0.004, donus: [0, -0.35, 0] }),
      goz("goz", [0.096, 0.325, 0.372], 0.021, [0.86, 0.1, 0.5], { eklem: "bas", kapak: "sirt", irisBoyu: 1.15, kapali: 0.2 }),
      // Yüzgeç ayaklar
      boru("yuzgec", [[0.11, 0.21, 0.13, 0.045], [0.2, 0.1, 0.11, 0.04], [0.3, 0.022, 0.05, 0.02]], { eklem: "onSag", basik: [1, 0.5, 1.7] }),
      boru("yuzgec", [[0.08, 0.18, -0.2, 0.035], [0.14, 0.08, -0.24, 0.03], [0.2, 0.02, -0.31, 0.014]], { eklem: "arkaSag", basik: [1, 0.55, 1.6] }),
      // Kuyruğun yatay lobu
      zar("yuzgec", [[[0, 0.215, -0.56], [0, 0.215, -0.62], [0, 0.215, -0.66]], [[0.08, 0.218, -0.6], [0.09, 0.218, -0.66], [0.07, 0.218, -0.7]], [[0.19, 0.215, -0.72], [0.19, 0.215, -0.745], [0.17, 0.215, -0.76]]], { eklem: "kuyrukUc", doku: "islak" }),
      top("yuzgec", [0.05, 0.215, -0.62], [0.12, 0.024, 0.09], { eklem: "kuyrukUc", kaynas: 0.02, donus: [0, 0.5, 0] }),
    ),
    // Sırt yüzgeci
    boru("yuzgec", [[0, 0.39, 0.03, 0.05], [0, 0.46, -0.02, 0.03], [0, 0.515, -0.1, 0.01]], { basik: [0.4, 1, 1.2], kaynas: 0.03 }),
    // Alnındaki kıvrık ibik
    boru("ibik", [[0, 0.4, 0.29, 0.02], [0, 0.45, 0.25, 0.016], [0, 0.475, 0.19, 0.012], [0, 0.455, 0.15, 0.01]], { eklem: "ozel", kaynas: 0.01 }),
    boru("govde", [[0, 0.245, -0.22, 0.098], [0, 0.23, -0.36, 0.062], [0, 0.22, -0.47, 0.04]], { eklem: "kuyruk" }),
    boru("yuzgec", [[0, 0.22, -0.46, 0.04], [0, 0.215, -0.58, 0.024]], { eklem: "kuyrukUc" }),
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  kuyrukDikey: true,
  bacakGenligi: 0.5,
  ziplama: 0.03,
  yaricap: 0.27,
  boy: 0.51,
};

// ---------------------------------------------------------------------------
// Kıtır: kabuğu midye tutmuş kıyı yengeci.
// ---------------------------------------------------------------------------
function yengecBacaklari(): Parca[] {
  return [0.16, 0.02, -0.12, -0.24].flatMap((z, i) => {
    const yay = (0.55 - i * 0.42) * 0.5;
    const d = (u: number, y: number, r: number): [number, number, number, number] => [0.24 + Math.cos(yay) * u, y, z * 0.75 + Math.sin(yay) * u, r];
    return iki(
      boru("kabuk", [d(0, 0.25, 0.042), d(0.13, 0.33, 0.036), d(0.19, 0.31, 0.03)], { eklem: "arkaSag", kaynas: 0.012 }),
      diken("koyu", [d(0.17, 0.33, 0.032), d(0.27, 0.17, 0.022), d(0.33, 0, 0.004)], { eklem: "arkaSag", doku: "boynuz", ucRengi: "karin", kenar: 7, sabit: true }),
    );
  });
}
export const KITIR_GORUNUMU: YarenGorunumu = {
  renkler: { kabuk: [0.72, 0.32, 0.2], koyu: [0.46, 0.17, 0.13], karin: [0.93, 0.78, 0.6], midye: [0.62, 0.66, 0.63], midyeUcu: [0.86, 0.88, 0.84], goz: [0.32, 0.2, 0.1], sap: [0.85, 0.5, 0.34], yosun: [0.34, 0.45, 0.2] },
  eklemler: { govde: [0, 0.27, 0], bas: [0, 0.32, 0.22], ozel: [0, 0.4, -0.05], onSag: [0.25, 0.26, 0.16], onSol: [-0.25, 0.26, 0.16], onSagAlt: [0.42, 0.27, 0.32], onSolAlt: [-0.42, 0.27, 0.32], arkaSag: [0.24, 0.24, 0], arkaSol: [-0.24, 0.24, 0] },
  doku: "boynuz",
  parcalar: [
    // Kabuk: geniş, kenarları dişli, üstü boğumlu
    top("kabuk", [0, 0.3, -0.02], [0.66, 0.24, 0.5]),
    top("kabuk", [0, 0.36, -0.04], [0.44, 0.17, 0.36]),
    top("karin", [0, 0.22, 0], [0.52, 0.16, 0.4]),
    ...[[0.1, 0.42, 0.04], [-0.1, 0.42, 0.04], [0, 0.44, -0.08], [0.17, 0.4, -0.1], [-0.17, 0.4, -0.1]].map(([x, y, z]) => top("koyu", [x!, y!, z!], [0.12, 0.06, 0.11], { kaynas: 0.03 })),
    boya("koyu", [0, 0.42, -0.24], [0.5, 0.16, 0.16], { yumusak: 0.03 }),
    boya("yosun", [-0.17, 0.4, -0.12], [0.18, 0.12, 0.16], { yumusak: 0.02 }),
    ...iki(
      ...Array.from({ length: 6 }, (_, i) => {
        const a = 0.95 - i * 0.34;
        const [x, z] = [Math.cos(a) * 0.31, -0.02 + Math.sin(a) * 0.235];
        return diken("koyu", [[x, 0.3, z, 0.026], [x + Math.cos(a) * 0.05, 0.31, z + Math.sin(a) * 0.05, 0.003]], { ucRengi: "karin", kenar: 6 });
      }),
      // Saplı gözler
      boru("sap", [[0.075, 0.33, 0.21, 0.02], [0.09, 0.41, 0.25, 0.017], [0.092, 0.455, 0.26, 0.018]], { eklem: "bas", kaynas: 0.012 }),
      goz("goz", [0.093, 0.482, 0.264], 0.031, [0.25, 0.1, 1], { eklem: "bas", kapak: "kabuk", irisBoyu: 1.05, kapali: 0.26, kizgin: 0.2 }),
      // Duyargalar
      diken("sap", [[0.035, 0.33, 0.235, 0.007], [0.06, 0.41, 0.36, 0.005], [0.13, 0.42, 0.47, 0.001]], { eklem: "bas", kenar: 5, sabit: true }),
      // Kıskaç kolu
      boru("kabuk", [[0.22, 0.26, 0.15, 0.05], [0.36, 0.25, 0.2, 0.048], [0.42, 0.27, 0.31, 0.05]], { eklem: "onSag", kaynas: 0.014 }),
      top("kabuk", [0.41, 0.29, 0.42], [0.19, 0.2, 0.25], { eklem: "onSagAlt", donus: [-0.15, -0.25, 0] }),
      boya("karin", [0.36, 0.25, 0.46], [0.2, 0.13, 0.3], { eklem: "onSagAlt", yumusak: 0.025 }),
      diken("kabuk", [[0.43, 0.345, 0.48, 0.062], [0.4, 0.375, 0.6, 0.045], [0.33, 0.33, 0.7, 0.006]], { eklem: "onSagAlt", ucRengi: "koyu", kenar: 9, basik: [0.8, 1.1] }),
      diken("koyu", [[0.4, 0.25, 0.5, 0.052], [0.37, 0.23, 0.6, 0.035], [0.32, 0.27, 0.68, 0.005]], { eklem: "onSagAlt", ucRengi: "karin", kenar: 9 }),
    ),
    ...[-0.045, -0.015, 0.015, 0.045].map((x) => boru("karin", [[x, 0.27, 0.225, 0.017], [x * 1.1, 0.215, 0.24, 0.011]], { eklem: "bas", kaynas: 0.006 })),
    // Kabuğa yapışmış midyeler
    ...([[0.02, 0.43, -0.05, 0.075], [0.11, 0.42, -0.13, 0.055], [-0.07, 0.42, -0.15, 0.06], [-0.13, 0.41, 0.0, 0.045], [0.14, 0.41, 0.03, 0.04]] as const).map(([x, y, z, r]) =>
      diken("midye", [[x, y - 0.02, z, r], [x * 1.1, y + r * 0.7, z, r * 0.62], [x * 1.15, y + r * 1.15, z - 0.01, r * 0.34]], { eklem: "ozel", ucRengi: "midyeUcu", yiv: 3, kenar: 9, doku: "kaya", sabit: true }),
    ),
    ...yengecBacaklari(),
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  bacakGenligi: 0.4,
  ziplama: 0.012,
  yaricap: 0.42,
  boy: 0.52,
};

// ---------------------------------------------------------------------------
// Buzgan: alnında buz boynuzu olan, tombul ve benekli kuzey foku.
// ---------------------------------------------------------------------------
export const BUZGAN_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.7, 0.76, 0.83], sirt: [0.44, 0.52, 0.63], benek: [0.32, 0.4, 0.52], karin: [0.95, 0.96, 0.97], buz: [0.36, 0.72, 0.9], buzUcu: [0.88, 0.99, 1], goz: [0.16, 0.13, 0.12], burun: [0.1, 0.11, 0.15], tirnak: [0.2, 0.23, 0.3] },
  eklemler: { govde: [0, 0.3, 0], boyun: [0, 0.4, 0.26], bas: [0, 0.6, 0.4], cene: [0, 0.55, 0.48], kuyruk: [0, 0.2, -0.42], ozel: [0, 0.74, 0.44], onSag: [0.22, 0.24, 0.2], onSol: [-0.22, 0.24, 0.2] },
  doku: "kurk",
  kurkBoyu: 0.012,
  parcalar: [
    boru("govde", [[0, 0.17, -0.44, 0.12], [0, 0.24, -0.2, 0.215], [0, 0.3, 0.08, 0.25], [0, 0.39, 0.27, 0.19]]),
    boru("govde", [[0, 0.41, 0.25, 0.18], [0, 0.54, 0.36, 0.14]], { eklem: "boyun" }),
    boya("sirt", [0, 0.55, -0.12], [0.4, 0.4, 1.0], { yumusak: 0.06 }),
    boya("karin", [0, 0.2, 0.25], [0.36, 0.34, 0.6], { yumusak: 0.05 }),
    ...Array.from({ length: 26 }, (_, i) => {
      const z = 0.2 - (i / 26) * 0.6;
      const a = sapma(i, 3) * 1.4;
      const r = 0.235 - Math.max(0, -z - 0.05) * 0.4;
      return boya("benek", [Math.sin(a) * r, 0.28 + z * 0.12 + Math.cos(a) * r, z], [0.05 + 0.02 * sapma(i, 5), 0.05, 0.065 + 0.02 * sapma(i, 6)], { yumusak: 0.01 });
    }),
    // Baş
    top("govde", [0, 0.635, 0.43], [0.3, 0.27, 0.28], { eklem: "bas" }),
    ...iki(top("karin", [0.052, 0.585, 0.555], [0.125, 0.105, 0.11], { eklem: "bas", kaynas: 0.022 })),
    top("burun", [0, 0.625, 0.605], [0.066, 0.044, 0.034], { eklem: "bas", doku: "islak", kaynas: 0.006 }),
    top("karin", [0, 0.54, 0.525], [0.11, 0.055, 0.11], { eklem: "cene", kaynas: 0.012 }),
    ...iki(
      goz("goz", [0.092, 0.665, 0.532], 0.034, [0.6, 0.12, 0.8], { eklem: "bas", kapak: "sirt", irisBoyu: 1.25, kapali: 0.18 }),
      ...[-1, 0, 1].map((i) => diken("karin", [[0.085, 0.585 + i * 0.016, 0.59, 0.0032], [0.17, 0.58 + i * 0.036, 0.6, 0.0022], [0.235, 0.555 + i * 0.05, 0.565, 0.0005]], { eklem: "bas", kenar: 4, sabit: true })),
      diken("buz", [[0.03, 0.553, 0.585, 0.013], [0.032, 0.515, 0.595, 0.009], [0.03, 0.478, 0.588, 0.001]], { eklem: "bas", ucRengi: "buzUcu", doku: "buz" }),
      // Ön yüzgeç kollar
      boru("sirt", [[0.18, 0.25, 0.2, 0.07], [0.29, 0.12, 0.21, 0.055], [0.38, 0.03, 0.24, 0.035]], { eklem: "onSag", basik: [1, 0.6, 1.4], doku: "islak" }),
      ...[-1, 0, 1, 2].map((i) => diken("tirnak", [[0.39, 0.035, 0.235 + i * 0.022, 0.009], [0.44, 0.005, 0.245 + i * 0.028, 0.001]], { eklem: "onSag", kenar: 5, sabit: true })),
      // Arka yüzgeçler
      boru("sirt", [[0.04, 0.15, -0.5, 0.05], [0.12, 0.09, -0.63, 0.045], [0.19, 0.06, -0.74, 0.024]], { eklem: "kuyruk", basik: [1.2, 0.45, 1], doku: "islak" }),
    ),
    kristal("buz", [0, 0.735, 0.45], [0, 0.97, 0.56], 0.04, { eklem: "ozel", ucRengi: "buzUcu" }),
    kristal("buz", [0.04, 0.73, 0.43], [0.075, 0.83, 0.47], 0.022, { eklem: "ozel", ucRengi: "buzUcu" }),
    kristal("buz", [-0.04, 0.73, 0.43], [-0.075, 0.84, 0.46], 0.022, { eklem: "ozel", ucRengi: "buzUcu" }),
    boru("govde", [[0, 0.17, -0.42, 0.12], [0, 0.13, -0.54, 0.07]], { eklem: "kuyruk" }),
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.45,
  ziplama: 0.04,
  yaricap: 0.4,
  boy: 0.96,
};

// ---------------------------------------------------------------------------
// Derinbey: alnında feneri, geniş ağzı olan derin deniz devi.
// ---------------------------------------------------------------------------
export const DERINBEY_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.2, 0.33, 0.5], sirt: [0.1, 0.18, 0.31], karin: [0.72, 0.8, 0.82], yelken: [0.14, 0.4, 0.54], yelkenUcu: [0.36, 0.86, 0.9], yuzgec: [0.09, 0.17, 0.3], fener: [0.5, 1, 0.86], goz: [0.6, 1, 0.84], dis: [0.92, 0.9, 0.8], agiz: [0.2, 0.09, 0.13] },
  eklemler: {
    govde: [0, 1.7, 0],
    bas: [0, 1.75, 1.5],
    cene: [0, 1.35, 1.7],
    kuyruk: [0, 1.65, -1.7],
    kuyrukUc: [0, 1.6, -3.3],
    ozel: [0, 2.95, 2.05],
    onSag: [1.25, 1.1, 0.7],
    onSol: [-1.25, 1.1, 0.7],
    arkaSag: [0.8, 1.05, -1.6],
    arkaSol: [-0.8, 1.05, -1.6],
  },
  doku: "islak",
  parcalar: [
    boru("govde", [[0, 1.65, -1.75, 0.8], [0, 1.68, -0.5, 1.28], [0, 1.7, 0.7, 1.38], [0, 1.75, 1.6, 1.18]], { basik: [1.06, 0.98, 1] }),
    boya("sirt", [0, 2.95, -0.3], [2.4, 1.9, 7.4], { yumusak: 0.22 }),
    boya("karin", [0, 0.55, 0.2], [2.3, 1.5, 5.4], { yumusak: 0.16 }),
    // Boğazdaki oluklar
    ...[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((x) => oyuk([x, 0.42 + Math.abs(x) * 0.34, 0.75], [0.07, 0.24, 2.6], { renk: "yuzgec" })),
    // Baş: öne taşan alt çene
    top("govde", [0, 1.86, 1.95], [2.2, 1.75, 1.85], { eklem: "bas" }),
    top("agiz", [0, 1.42, 2.45], [1.75, 0.3, 1.0], { eklem: "bas", kaynas: 0.06 }),
    boru("govde", [[-0.92, 1.32, 1.7, 0.24], [-0.72, 1.12, 2.6, 0.27], [0, 1.08, 3.0, 0.3], [0.72, 1.12, 2.6, 0.27], [0.92, 1.32, 1.7, 0.24]], { eklem: "cene", kaynas: 0.1 }),
    top("karin", [0, 0.98, 2.2], [1.6, 0.6, 1.6], { eklem: "cene", kaynas: 0.2 }),
    ...iki(
      ...Array.from({ length: 6 }, (_, i) => {
        const a = 0.12 + i * 0.24;
        const [x, z] = [Math.sin(a) * 0.86, 2.02 + Math.cos(a) * 0.98];
        const h = 0.46 - i * 0.035 + 0.08 * sapma(i, 2);
        return diken("dis", [[x, 1.26, z, 0.075], [x * 0.98, 1.26 + h * 0.55, z + 0.05, 0.05], [x * 0.94, 1.26 + h, z - 0.02, 0.005]], { eklem: "cene", kenar: 7 });
      }),
      ...Array.from({ length: 5 }, (_, i) => {
        const a = 0.2 + i * 0.26;
        const [x, z] = [Math.sin(a) * 0.84, 1.95 + Math.cos(a) * 0.92];
        return diken("dis", [[x, 1.58, z, 0.055], [x * 0.99, 1.42, z + 0.03, 0.038], [x * 0.97, 1.3 + 0.05 * sapma(i), z, 0.004]], { eklem: "bas", kenar: 7 });
      }),
      goz("goz", [0.96, 2.06, 2.36], 0.2, [0.86, 0.12, 0.5], { eklem: "bas", kapak: "sirt", irisBoyu: 1.05, isiyan: true, kizgin: 0.4, kapali: 0.38 }),
      // Kürek yüzgeçler
      boru("yuzgec", [[1.0, 1.15, 0.75, 0.3], [1.75, 0.75, 0.45, 0.26], [2.4, 0.5, -0.15, 0.1]], { eklem: "onSag", basik: [1, 0.36, 1.7] }),
      zar("yelken", [[[1.35, 1.0, 0.2], [1.8, 0.75, 0.0], [2.25, 0.55, -0.25]], [[1.3, 0.92, -0.2], [1.75, 0.68, -0.4], [2.3, 0.45, -0.6]], [[1.35, 0.8, -0.55], [1.85, 0.55, -0.8], [2.45, 0.3, -0.85]]], { eklem: "onSag", ucRengi: "yelkenUcu", kemik: true }),
      boru("yuzgec", [[0.6, 1.1, -1.55, 0.2], [1.05, 0.8, -1.8, 0.16], [1.4, 0.6, -2.2, 0.06]], { eklem: "arkaSag", basik: [1, 0.4, 1.6] }),
      // Yanlardaki ışık noktaları
      ...Array.from({ length: 7 }, (_, i) => boya("fener", [1.33 - Math.abs(i - 2) * 0.05 - Math.max(0, i - 4) * 0.16, 1.62 + 0.07 * sapma(i), 1.0 - i * 0.52], [0.2, 0.1, 0.13], { yumusak: 0.02, isiyan: true })),
      // Kuyruk lobu
      zar("yuzgec", [[[0, 1.6, -3.7], [0, 1.6, -4.0], [0, 1.6, -4.3]], [[0.6, 1.62, -4.0], [0.65, 1.62, -4.3], [0.55, 1.62, -4.55]], [[1.45, 1.55, -4.75], [1.4, 1.55, -4.85], [1.25, 1.55, -4.95]]], { eklem: "kuyrukUc", ucRengi: "yelken", doku: "islak" }),
      top("yuzgec", [0.36, 1.6, -4.05], [0.95, 0.16, 0.55], { eklem: "kuyrukUc", donus: [0, 0.55, 0], kaynas: 0.12 }),
    ),
    // Fener: alnından çıkan kıvrık sap, ucunda ışık
    boru("sirt", [[0, 2.6, 1.75, 0.16], [0, 3.15, 1.95, 0.075], [0, 3.35, 2.4, 0.055], [0, 3.18, 2.8, 0.06]], { eklem: "ozel", kaynas: 0.06 }),
    top("fener", [0, 3.02, 2.92], [0.3, 0.36, 0.3], { eklem: "ozel", isiyan: true, kaynas: 0.03 }),
    // Sırt yelkeni
    zar("yelken", [[[0, 2.95, 0.7], [0, 2.96, 0.1], [0, 2.92, -0.5], [0, 2.8, -1.1], [0, 2.5, -1.8]], [[0, 3.4, 0.45], [0, 3.55, -0.2], [0, 3.5, -0.8], [0, 3.25, -1.4], [0, 2.8, -2.0]], [[0, 3.65, 0.2], [0, 3.95, -0.5], [0, 3.85, -1.15], [0, 3.5, -1.75], [0, 2.95, -2.3]]], { ucRengi: "yelkenUcu", kemik: true, doku: "islak" }),
    boru("govde", [[0, 1.65, -1.65, 0.82], [0, 1.62, -2.6, 0.48], [0, 1.6, -3.35, 0.26]], { eklem: "kuyruk" }),
    boru("yuzgec", [[0, 1.6, -3.3, 0.26], [0, 1.6, -4.1, 0.13]], { eklem: "kuyrukUc" }),
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  kuyrukDikey: true,
  bacakGenligi: 0.28,
  ziplama: 0.07,
  binis: [0, 2.96, 1.05],
  yaricap: 1.7,
  boy: 3.95,
};

// ---------------------------------------------------------------------------
// Adabağa: sırtında küçük bir ada taşıyan dev deniz kaplumbağası.
// ---------------------------------------------------------------------------
function kabukPlakalari(): Parca[] {
  const parcalar: Parca[] = [];
  const ekle = (x: number, z: number, w: number, d: number): void => {
    const u = Math.min(0.97, Math.hypot(x / 1.95, z / 2.35));
    const y = 1.3 + 1.05 * Math.sqrt(1 - u * u);
    parcalar.push(kutu("kabuk", [x, y - 0.08, z], [w, 0.3, d], { donus: [(z / 2.35) * 0.75, 0, -(x / 1.95) * 0.75], yuvar: 0.5, kaynas: 0.05, doku: "kaya" }));
  };
  for (const z of [-1.6, -0.8, 0, 0.8, 1.6]) ekle(0, z, 0.86, 0.72);
  for (const z of [-1.25, -0.42, 0.42, 1.25]) for (const x of [-0.92, 0.92]) ekle(x, z, 0.86, 0.76);
  return parcalar;
}
export const ADABAGA_GORUNUMU: YarenGorunumu = {
  renkler: { kabuk: [0.4, 0.35, 0.25], kabukKenari: [0.56, 0.48, 0.32], deri: [0.28, 0.42, 0.37], benek: [0.5, 0.6, 0.45], karin: [0.84, 0.78, 0.56], yosun: [0.28, 0.47, 0.17], kaya: [0.52, 0.5, 0.46], kutuk: [0.44, 0.32, 0.21], yaprak: [0.22, 0.5, 0.18], yaprakUcu: [0.5, 0.7, 0.25], gaga: [0.24, 0.22, 0.18], goz: [0.85, 0.6, 0.2] },
  eklemler: {
    govde: [0, 1.25, 0],
    boyun: [0, 1.25, 1.95],
    bas: [0, 1.5, 2.75],
    cene: [0, 1.33, 2.95],
    kuyruk: [0, 1.0, -2.2],
    onSag: [1.45, 1.05, 1.3],
    onSol: [-1.45, 1.05, 1.3],
    arkaSag: [1.2, 0.95, -1.6],
    arkaSol: [-1.2, 0.95, -1.6],
  },
  doku: "pul",
  puruz: 0.03,
  parcalar: [
    top("kabuk", [0, 1.3, 0], [3.9, 2.1, 4.7], { doku: "kaya" }),
    top("kabukKenari", [0, 1.18, 0], [4.3, 0.5, 5.05], { doku: "kaya", kaynas: 0.12 }),
    top("karin", [0, 0.92, 0], [3.3, 0.85, 4.2], { doku: "boynuz" }),
    ...kabukPlakalari(),
    // Ada: toprak, yosun, kayalar ve eğik bir palmiye
    top("yosun", [0, 2.35, -0.2], [2.1, 0.5, 2.4], { doku: "yaprak", kaynas: 0.2 }),
    boya("yosun", [0.9, 1.95, 0.9], [1.1, 1.0, 1.0], { yumusak: 0.12, doku: "yaprak" }),
    boya("yosun", [-0.95, 1.95, -0.6], [1.1, 1.1, 1.5], { yumusak: 0.12, doku: "yaprak" }),
    ...([[0.65, 2.55, -0.7, 0.55], [0.35, 2.58, -1.0, 0.4], [-0.7, 2.5, 0.35, 0.45], [-0.55, 2.5, 0.7, 0.28]] as const).map(([x, y, z, s], i) => kutu("kaya", [x, y, z], [s, s * 1.05, s * 0.9], { donus: [0.3 * i, i, 0.25], yuvar: 0.3, kaynas: 0.06, doku: "kaya" })),
    diken("kutuk", [[-0.1, 2.4, -0.35, 0.12], [0.06, 2.95, -0.3, 0.095], [0.34, 3.5, -0.2, 0.08]], { doku: "agac", yiv: 9, kenar: 9, sabit: true }),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      const u = 0.85 + 0.1 * sapma(i);
      return tuy("yaprak", [0.34, 3.55, -0.2], [0.34 + Math.sin(a) * u, 3.45 + 0.08 * sapma(i, 2), -0.2 + Math.cos(a) * u], 0.24, { ucRengi: "yaprakUcu", doku: "yaprak", bicim: "yaprak", kivrim: 0.22, kubbe: 0.25 });
    }),
    ...Array.from({ length: 16 }, (_, i) => {
      const a = i * 2.4;
      const r = 0.35 + (i % 5) * 0.15;
      const [x, z] = [Math.sin(a) * r, -0.2 + Math.cos(a) * r * 1.1];
      return tuy("yaprak", [x, 2.55, z], [x + 0.1 * sapma(i), 2.86 + 0.08 * sapma(i, 1), z + 0.1 * sapma(i, 2)], 0.07, { ucRengi: "yaprakUcu", doku: "yaprak", ust: [Math.sin(a), 0.2, Math.cos(a)] });
    }),
    // Boyun ve gagalı baş
    boru("deri", [[0, 1.15, 1.75, 0.52], [0, 1.25, 2.3, 0.4], [0, 1.45, 2.75, 0.36]], { eklem: "boyun" }),
    top("deri", [0, 1.55, 3.0], [0.88, 0.82, 1.05], { eklem: "bas" }),
    boya("benek", [0, 1.98, 2.95], [0.5, 0.35, 0.8], { eklem: "bas", yumusak: 0.05 }),
    diken("gaga", [[0, 1.56, 3.3, 0.27], [0, 1.5, 3.55, 0.18], [0, 1.3, 3.72, 0.02]], { eklem: "bas", kenar: 12, basik: [1.05, 0.85], sabit: true }),
    boru("deri", [[0, 1.27, 2.95, 0.26], [0, 1.24, 3.4, 0.16]], { eklem: "cene", basik: [1.25, 0.65, 1], kaynas: 0.05 }),
    ...iki(
      goz("goz", [0.33, 1.68, 3.28], 0.082, [0.8, 0.1, 0.6], { eklem: "bas", kapak: "deri", irisBoyu: 1.05, kapali: 0.42 }),
      // Kürek ayaklar
      boru("deri", [[1.2, 1.1, 1.25, 0.42], [2.1, 0.75, 1.55, 0.34], [2.85, 0.35, 1.05, 0.2], [3.2, 0.2, 0.55, 0.08]], { eklem: "onSag", basik: [1, 0.42, 1.35] }),
      boru("deri", [[1.0, 0.98, -1.55, 0.36], [1.6, 0.6, -1.95, 0.28], [2.0, 0.3, -2.45, 0.12]], { eklem: "arkaSag", basik: [1, 0.45, 1.3] }),
      ...Array.from({ length: 7 }, (_, i) => boya("benek", [1.55 + i * 0.22, 0.98 - i * 0.12, 1.5 - Math.max(0, i - 2) * 0.12 + 0.12 * sapma(i)], [0.17, 0.3, 0.2], { eklem: "onSag", yumusak: 0.025 })),
    ),
    boru("deri", [[0, 1.0, -2.1, 0.28], [0, 0.8, -2.75, 0.1]], { eklem: "kuyruk" }),
  ],
  bacakGenligi: 0.3,
  ziplama: 0.04,
  binis: [0, 2.35, 1.35],
  yaricap: 2.1,
  boy: 3.75,
};

// ---------------------------------------------------------------------------
// Suyılan: sırtı kambur kambur sudan çıkan uzun deniz yılanı.
// ---------------------------------------------------------------------------
const suyilanGovde: Yol = [[0, 0.62, -1.7, 0.5], [0, 1.15, -0.9, 0.55], [0, 1.0, 0, 0.6], [0, 0.72, 0.9, 0.6]];
const suyilanBoyun: Yol = [[0, 0.75, 0.85, 0.58], [0, 1.15, 1.7, 0.52], [0, 2.0, 2.15, 0.42], [0, 2.75, 2.2, 0.36]];
const suyilanKuyruk: Yol = [[0, 0.62, -1.65, 0.5], [0, 0.5, -2.5, 0.42], [0, 0.95, -3.3, 0.36], [0, 0.72, -4.1, 0.28]];
const suyilanUc: Yol = [[0, 0.72, -4.1, 0.28], [0, 0.45, -4.9, 0.18], [0, 0.55, -5.7, 0.07]];
export const SUYILAN_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.14, 0.46, 0.48], sirt: [0.06, 0.25, 0.3], karin: [0.8, 0.82, 0.58], cizgi: [0.16, 0.52, 0.5], yuzgec: [0.13, 0.55, 0.5], yuzgecUcu: [0.45, 1, 0.8], boynuz: [0.82, 0.78, 0.62], goz: [1, 0.72, 0.18], dis: [0.94, 0.92, 0.84] },
  eklemler: { govde: [0, 0.9, 0], boyun: [0, 0.95, 1.35], bas: [0, 2.8, 2.25], cene: [0, 2.68, 2.5], kuyruk: [0, 0.62, -1.7], kuyrukUc: [0, 0.72, -4.1] },
  doku: "pul",
  parcalar: [
    boru("govde", suyilanGovde),
    boru("govde", suyilanBoyun, { eklem: "boyun" }),
    boru("govde", suyilanKuyruk, { eklem: "kuyruk" }),
    boru("govde", suyilanUc, { eklem: "kuyrukUc" }),
    // Karın boydan boya açık, enine plakalı
    ...[suyilanGovde, suyilanKuyruk].flatMap((yol, k) => yol.map(([, y, z, r]) => boya("karin", [0, y - r * 0.95, z], [r * 1.25, r * 0.9, 1.3], { eklem: k ? "kuyruk" : "govde", yumusak: 0.05, doku: "boynuz" }))),
    ...([[0.6, 1.32, 0.5], [0.95, 1.95, 0.55], [1.5, 2.52, 0.42], [2.1, 2.62, 0.36], [2.6, 2.55, 0.34]] as const).map(([y, z, r]) => boya("karin", [0, y, z], [r * 1.35, 0.9, r * 1.25], { eklem: "boyun", yumusak: 0.05, doku: "boynuz" })),
    ...[suyilanGovde, suyilanKuyruk].flatMap((yol, k) => yol.map(([, y, z, r]) => boya("sirt", [0, y + r * 1.05, z], [r * 1.3, r * 0.9, 1.2], { eklem: k ? "kuyruk" : "govde", yumusak: 0.07 }))),
    // Baş: uzun çene, geriye yatık boynuzlar
    top("govde", [0, 2.9, 2.42], [0.72, 0.62, 0.85], { eklem: "bas" }),
    boru("govde", [[0, 2.86, 2.6, 0.29], [0, 2.78, 3.05, 0.21], [0, 2.75, 3.4, 0.14]], { eklem: "bas", basik: [1.15, 0.8, 1] }),
    boru("karin", [[0, 2.62, 2.5, 0.24], [0, 2.56, 3.0, 0.16], [0, 2.56, 3.32, 0.1]], { eklem: "cene", basik: [1.2, 0.65, 1], kaynas: 0.04 }),
    boya("sirt", [0, 3.2, 2.6], [0.4, 0.45, 1.6], { eklem: "bas", yumusak: 0.06 }),
    ...iki(
      goz("goz", [0.27, 2.99, 2.72], 0.078, [0.78, 0.15, 0.6], { eklem: "bas", kapak: "sirt", bebek: "yarik", irisBoyu: 1.05, kizgin: 0.55, kapali: 0.34 }),
      diken("boynuz", [[0.2, 3.12, 2.35, 0.095], [0.34, 3.4, 1.95, 0.07], [0.36, 3.5, 1.45, 0.008]], { eklem: "bas", yiv: 9 }),
      ...[0, 1, 2, 3].map((i) => diken("dis", [[0.17 - i * 0.012, 2.72, 2.95 + i * 0.12, 0.028], [0.175 - i * 0.012, 2.64, 2.97 + i * 0.12, 0.018], [0.17 - i * 0.012, 2.55 - (i === 3 ? 0.06 : 0), 2.95 + i * 0.12, 0.002]], { eklem: "bas", kenar: 6 })),
      // Yanak yüzgeci
      zar("yuzgec", [[[0.3, 3.0, 2.3], [0.33, 2.85, 2.28], [0.3, 2.68, 2.3]], [[0.55, 3.15, 2.05], [0.6, 2.85, 2.0], [0.55, 2.6, 2.05]], [[0.8, 3.35, 1.78], [0.86, 2.85, 1.68], [0.78, 2.45, 1.8]]], { eklem: "bas", ucRengi: "yuzgecUcu", kemik: true, doku: "islak" }),
      // Bıyık
      diken("yuzgecUcu", [[0.13, 2.76, 3.38, 0.022], [0.45, 2.6, 3.5, 0.015], [0.72, 2.75, 3.25, 0.003]], { eklem: "bas", kenar: 5, sabit: true }),
    ),
    // Sırt yüzgeci: baştan kuyruğa, ucu ışır
    ...([["govde", suyilanGovde], ["kuyruk", suyilanKuyruk], ["kuyrukUc", suyilanUc]] as const).map(([eklem, yol]) => {
      const sirt = (pay: number): Array<readonly [number, number, number]> => yol.map(([, y, z, r]) => [0, y + r * 0.92 + pay * (r + 0.2), z - pay * 0.25] as const);
      return zar("yuzgec", [sirt(0), sirt(0.55), sirt(1)], { eklem, ucRengi: "yuzgecUcu", kemik: true, doku: "islak" });
    }),
    zar("yuzgec", [[[0, 1.2, 1.25], [0, 1.85, 1.75], [0, 2.75, 1.86]], [[0, 1.45, 0.95], [0, 2.1, 1.42], [0, 2.95, 1.6]], [[0, 1.6, 0.65], [0, 2.3, 1.1], [0, 3.05, 1.35]]], { eklem: "boyun", ucRengi: "yuzgecUcu", kemik: true, doku: "islak" }),
    ...iki(zar("yuzgec", [[[0, 0.52, -5.3], [0, 0.55, -5.6], [0, 0.56, -5.8]], [[0.3, 0.55, -5.75], [0.3, 0.55, -5.95], [0.22, 0.55, -6.1]], [[0.62, 0.55, -6.3], [0.6, 0.55, -6.4], [0.5, 0.55, -6.5]]], { eklem: "kuyrukUc", ucRengi: "yuzgecUcu", doku: "islak" })),
  ],
  bacakGenligi: 0.3,
  ziplama: 0.08,
  binis: [0, 1.5, 0.55],
  yaricap: 1.35,
  boy: 3.5,
};

// ---------------------------------------------------------------------------
// Kılıçay: burnu hilal gibi parlayan hızlı açık deniz avcısı.
// ---------------------------------------------------------------------------
export const KILICAY_GORUNUMU: YarenGorunumu = {
  renkler: { govde: [0.24, 0.45, 0.7], sirt: [0.09, 0.2, 0.42], karin: [0.86, 0.9, 0.93], yuzgec: [0.08, 0.18, 0.38], serit: [0.35, 0.74, 0.92], kilic: [0.62, 0.8, 0.94], kilicUcu: [0.92, 0.98, 1], goz: [0.95, 0.75, 0.25] },
  eklemler: { govde: [0, 0.8, 0], bas: [0, 0.82, 0.95], cene: [0, 0.72, 1.12], kuyruk: [0, 0.8, -0.95], kuyrukUc: [0, 0.8, -1.7], kanatSag: [0.33, 0.62, 0.45], kanatSol: [-0.33, 0.62, 0.45] },
  doku: "islak",
  parcalar: [
    boru("govde", [[0, 0.8, -1.0, 0.27], [0, 0.8, -0.25, 0.46], [0, 0.8, 0.45, 0.48], [0, 0.82, 1.0, 0.33]], { basik: [0.78, 1.05, 1] }),
    boya("sirt", [0, 1.28, 0], [0.75, 0.85, 4.2], { yumusak: 0.07 }),
    boya("karin", [0, 0.36, 0.2], [0.7, 0.62, 3.6], { yumusak: 0.05 }),
    ...iki(...Array.from({ length: 9 }, (_, i) => boya("serit", [0.34, 0.92, 0.75 - i * 0.2], [0.3, 0.42 - Math.abs(i - 4) * 0.03, 0.05], { yumusak: 0.018, donus: [0.18, 0, 0] }))),
    top("govde", [0, 0.84, 1.15], [0.5, 0.56, 0.75], { eklem: "bas" }),
    boya("sirt", [0, 1.12, 1.25], [0.42, 0.42, 1.0], { eklem: "bas", yumusak: 0.05 }),
    // Kılıç: yukarı kıvrılan hilal burun
    diken("kilic", [[0, 0.84, 1.42, 0.12], [0, 0.85, 1.85, 0.07], [0, 1.0, 2.35, 0.04], [0, 1.28, 2.75, 0.006]], { eklem: "bas", ucRengi: "kilicUcu", doku: "buz", basik: [0.55, 1.1], kenar: 10 }),
    boru("karin", [[0, 0.68, 1.12, 0.13], [0, 0.71, 1.5, 0.045]], { eklem: "cene", basik: [1, 0.7, 1], kaynas: 0.025 }),
    ...iki(
      goz("goz", [0.2, 0.92, 1.33], 0.068, [0.94, 0.08, 0.3], { eklem: "bas", kapak: "sirt", irisBoyu: 1.05, kizgin: 0.4, kapali: 0.28 }),
      // Göğüs yüzgeci
      zar("yuzgec", [[[0.3, 0.62, 0.62], [0.32, 0.6, 0.48], [0.3, 0.58, 0.35]], [[0.6, 0.48, 0.42], [0.6, 0.46, 0.3], [0.56, 0.46, 0.18]], [[0.98, 0.32, 0.0], [0.94, 0.32, -0.06], [0.88, 0.32, -0.12]]], { eklem: "kanatSag", ucRengi: "serit", doku: "islak", kemik: true }),
      ...[0, 1, 2].map((i) => oyuk([0.3, 0.8, 0.88 - i * 0.1], [0.16, 0.36, 0.05], { donus: [0.2, 0, 0], renk: "sirt" })),
      zar("yuzgec", [[[0.08, 0.46, -0.45], [0.08, 0.46, -0.55], [0.08, 0.47, -0.65]], [[0.2, 0.3, -0.62], [0.2, 0.3, -0.7], [0.19, 0.32, -0.78]], [[0.3, 0.16, -0.85], [0.29, 0.17, -0.88], [0.28, 0.18, -0.92]]], { doku: "islak" }),
    ),
    // Yelken gibi sırt yüzgeci
    zar("yuzgec", [[[0, 1.2, 0.75], [0, 1.27, 0.45], [0, 1.27, 0.1], [0, 1.22, -0.3], [0, 1.1, -0.7]], [[0, 1.5, 0.62], [0, 1.6, 0.25], [0, 1.5, -0.12], [0, 1.38, -0.5], [0, 1.2, -0.85]], [[0, 1.78, 0.42], [0, 1.88, 0.0], [0, 1.68, -0.35], [0, 1.48, -0.7], [0, 1.25, -0.98]]], { ucRengi: "serit", kemik: true, doku: "islak" }),
    boru("govde", [[0, 0.8, -0.95, 0.28], [0, 0.8, -1.4, 0.15], [0, 0.8, -1.72, 0.085]], { eklem: "kuyruk", basik: [0.8, 1.05, 1] }),
    // Dik hilal kuyruk
    zar("yuzgec", [[[0, 0.72, -1.66], [0, 0.8, -1.64], [0, 0.88, -1.66]], [[0, 0.42, -1.88], [0, 0.8, -1.82], [0, 1.18, -1.88]], [[0, 0.02, -2.32], [0, 0.8, -1.94], [0, 1.58, -2.32]]], { eklem: "kuyrukUc", ucRengi: "serit", kemik: true, doku: "islak" }),
    boru("yuzgec", [[0, 0.16, -2.18, 0.02], [0, 0.55, -1.84, 0.05], [0, 0.8, -1.72, 0.075], [0, 1.05, -1.84, 0.05], [0, 1.44, -2.18, 0.02]], { eklem: "kuyrukUc", basik: [0.6, 1, 1] }),
  ],
  kanatKatlanir: false,
  bacakGenligi: 0.3,
  ziplama: 0.05,
  kanatGenligi: 0.25,
  kanatSikligi: 4,
  binis: [0, 1.3, 0.72],
  yaricap: 0.8,
  boy: 1.88,
};
