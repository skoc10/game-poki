import { bacak, boru, boya, diken, goz, iki, kristal, top, topla, tuy, type EklemAdi, type Parca, type YarenGorunumu, type Yol } from "../yarenTuru";
import { kayaYigini, sapma, yolda } from "./anatomi";

/** Küçük çam: ince gövde ve üst üste üç dal katı. */
function fidan(x: number, y: number, z: number, h: number, i: number): Parca[] {
  const e = sapma(i, 9) * 0.06;
  return [
    diken("kutuk", [[x, y - 0.1, z, h * 0.06], [x + e * h, y + h * 0.5, z, h * 0.04], [x + e * h * 1.6, y + h, z, h * 0.01]], { doku: "agac", kenar: 6, sabit: true }),
    ...[0.22, 0.44, 0.66].flatMap((t, k) =>
      Array.from({ length: 8 }, (_, j) => {
        const a = (j / 8) * Math.PI * 2 + k * 0.4;
        const u = h * (0.34 - k * 0.085);
        const cx = x + e * h * t * 1.5;
        return tuy("fidan", [cx, y + h * (t + 0.18), z], [cx + Math.sin(a) * u, y + h * (t - 0.04), z + Math.cos(a) * u], u * 0.75, { ucRengi: "yosun", doku: "yaprak", bicim: "yaprak", kubbe: 0.3 });
      }),
    ),
    diken("fidan", [[x + e * h, y + h * 0.75, z, h * 0.1], [x + e * h * 1.6, y + h * 1.12, z, 0.004]], { doku: "yaprak", kenar: 7, sabit: true }),
  ];
}

// ---------------------------------------------------------------------------
// Dağbaş: sırtında karlı bir tepe taşıyan taş devi.
// ---------------------------------------------------------------------------
const dagbasBacak = topla(
  bacak("on", { x: 0.82, ayakX: 0.95, kalca: [1.35, 0.95], diz: [0.82, 1.02], bilek: [0.3, 1.0], r: [0.5, 0.36, 0.34], renk: "govde", altRenk: "koyu", ayak: { tur: "sutun", renk: "acik", boy: 0.7 } }),
  bacak("arka", { x: 0.8, ayakX: 0.9, kalca: [1.3, -1.0], diz: [0.8, -0.85], bilek: [0.3, -1.0], r: [0.52, 0.36, 0.34], renk: "govde", altRenk: "koyu", ayak: { tur: "sutun", renk: "acik", boy: 0.7 } }),
);
export const DAGBAS_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.5, 0.45, 0.4],
    koyu: [0.34, 0.31, 0.29],
    acik: [0.68, 0.63, 0.55],
    yosun: [0.32, 0.47, 0.19],
    kar: [0.93, 0.95, 0.98],
    fidan: [0.13, 0.3, 0.14],
    kutuk: [0.3, 0.2, 0.13],
    boynuz: [0.84, 0.78, 0.64],
    kristal: [0.16, 0.62, 0.52],
    kristalUcu: [0.55, 1, 0.86],
    goz: [1, 0.74, 0.26],
  },
  eklemler: { govde: [0, 1.6, 0], bas: [0, 1.6, 1.45], cene: [0, 1.3, 1.62], kuyruk: [0, 1.4, -1.5], ozel: [0, 2.02, 1.95], ...dagbasBacak.eklemler },
  doku: "kaya",
  puruz: 0.05,
  parcalar: [
    boru("govde", [[0, 1.45, -1.15, 0.85], [0, 1.6, -0.1, 1.08], [0, 1.62, 0.95, 0.86]], { basik: [1.1, 0.86, 1] }),
    // Omuz ve sağrı kütleleri
    ...kayaYigini({ yer: [0, 2.0, 0.1], boy: [2.3, 0.85, 2.7], adet: 11, renkler: ["govde", "koyu", "acik", "govde"], tohum: 3 }),
    // Sırttaki dağ: sivrilen üç tepe
    ...([[0, -0.25, 1.55, 0.85], [0.55, 0.35, 0.95, 0.6], [-0.55, -0.75, 0.9, 0.62], [-0.35, 0.55, 0.7, 0.5]] as const).flatMap(([x, z, h, r]) => [
      boru("koyu", [[x, 2.1, z, r], [x * 0.96, 2.1 + h * 0.5, z - 0.06, r * 0.6], [x * 0.9, 2.1 + h * 0.92, z - 0.04, r * 0.14]], { kaynas: 0.14 }),
    ]),
    boya("kar", [0, 3.55, -0.3], [1.2, 1.1, 1.2], { yumusak: 0.09 }),
    boya("kar", [0.53, 3.02, 0.3], [0.6, 0.5, 0.6], { yumusak: 0.06 }),
    boya("kar", [-0.52, 2.98, -0.78], [0.6, 0.5, 0.6], { yumusak: 0.06 }),
    boya("yosun", [0.85, 2.3, 0.75], [0.8, 0.6, 1.0], { yumusak: 0.07 }),
    boya("yosun", [-0.85, 2.25, 0.4], [0.8, 0.5, 1.2], { yumusak: 0.07 }),
    boya("yosun", [0.75, 2.2, -0.95], [0.9, 0.5, 0.8], { yumusak: 0.07 }),
    ...fidan(0.88, 2.4, -0.35, 0.62, 1),
    ...fidan(-0.88, 2.35, 0.05, 0.55, 2),
    ...fidan(0.72, 2.35, 0.95, 0.42, 3),
    // Baş: geniş alın, kaş çıkıntısı, alında kristal
    top("govde", [0, 1.62, 1.75], [1.22, 1.02, 1.0], { eklem: "bas" }),
    boru("govde", [[0, 1.56, 1.9, 0.44], [0, 1.44, 2.3, 0.31]], { eklem: "bas", basik: [1.25, 0.85, 1] }),
    boru("koyu", [[-0.52, 1.86, 1.95, 0.14], [0, 1.9, 2.17, 0.17], [0.52, 1.86, 1.95, 0.14]], { eklem: "bas", kaynas: 0.08 }),
    top("koyu", [0, 1.52, 2.58], [0.34, 0.2, 0.16], { eklem: "bas", kaynas: 0.03 }),
    boru("acik", [[0, 1.24, 1.8, 0.36], [0, 1.16, 2.32, 0.24]], { eklem: "cene", basik: [1.4, 0.6, 1], kaynas: 0.07 }),
    ...iki(
      goz("goz", [0.4, 1.7, 2.08], 0.105, [0.6, 0.02, 0.8], { eklem: "bas", kapak: "koyu", irisBoyu: 0.95, kizgin: 0.35, isiyan: true, kapali: 0.4 }),
      diken("boynuz", [[0.45, 1.98, 1.75, 0.15], [0.85, 2.18, 1.9, 0.115], [1.02, 2.5, 2.2, 0.012]], { eklem: "bas", yiv: 7 }),
      diken("boynuz", [[0.24, 1.26, 2.42, 0.06], [0.28, 1.42, 2.53, 0.04], [0.27, 1.56, 2.54, 0.004]], { eklem: "cene" }),
    ),
    kristal("kristal", [0, 2.0, 1.95], [0, 2.42, 2.18], 0.12, { ucRengi: "kristalUcu", eklem: "ozel", isiyan: true }),
    kristal("kristal", [0.13, 1.98, 1.95], [0.27, 2.2, 2.14], 0.075, { ucRengi: "kristalUcu", eklem: "ozel", isiyan: true }),
    kristal("kristal", [-0.12, 1.98, 1.95], [-0.25, 2.16, 2.1], 0.07, { ucRengi: "kristalUcu", eklem: "ozel", isiyan: true }),
    // Kuyruk: ucu taş topuz
    boru("govde", [[0, 1.4, -1.5, 0.42], [0, 1.1, -2.05, 0.26], [0, 0.85, -2.5, 0.2]], { eklem: "kuyruk" }),
    ...kayaYigini({ yer: [0, 0.8, -2.65], boy: [0.8, 0.75, 0.7], adet: 4, renkler: ["koyu", "acik"], tohum: 8, eklem: "kuyruk" }),
    ...dagbasBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.27,
  ziplama: 0.05,
  binis: [0, 2.75, 0.75],
  yaricap: 1.5,
  boy: 3.6,
};

// ---------------------------------------------------------------------------
// Ulukök: yürüyen ulu ağaç. İki kök bacak, dal kollar, yapraklı taç.
// ---------------------------------------------------------------------------
function dal(eklem: EklemAdi, yol: Yol): Parca {
  return boru("govde", yol, { eklem, kaynas: 0.12 });
}
function tacYapraklari(): Parca[] {
  const kumeler = [[0, 4.75, -0.05, 1.05], [0.95, 4.45, 0.1, 0.72], [-0.95, 4.4, -0.05, 0.75], [0.35, 4.4, 0.8, 0.62], [-0.45, 4.5, -0.8, 0.7], [0.2, 5.15, -0.1, 0.7]] as const;
  return kumeler.flatMap(([x, y, z, r], k) => [
    top("yaprakKoyu", [x, y, z], [r * 1.7, r * 1.25, r * 1.7], { eklem: "ozel", doku: "yaprak", kaynas: 0.1 }),
    ...Array.from({ length: Math.round(46 * r + 14) }, (_, i) => {
      // Yapraklar kümenin yüzüne eşit dağılır, uçları aşağı sarkar.
      const h = 1 - (2 * (i + 0.5)) / Math.round(46 * r + 14);
      const a = i * 2.39996 + k;
      const c = Math.sqrt(1 - h * h);
      const n = [Math.sin(a) * c, h, Math.cos(a) * c] as const;
      const p = [x + n[0] * r * 0.8, y + n[1] * r * 0.6, z + n[2] * r * 0.8] as const;
      const u = 0.42 + 0.1 * sapma(i, k);
      return tuy(i % 3 === 0 ? "yaprakAcik" : "yaprak", p, [p[0] + n[0] * u, p[1] + n[1] * u * 0.5 - 0.2 * u, p[2] + n[2] * u], 0.32, { ucRengi: "yaprakAcik", eklem: "ozel", doku: "yaprak", bicim: "yaprak", ust: [n[0] * 0.4, 1, n[2] * 0.4], kubbe: 0.2 });
    }),
  ]);
}
const ulukokKokler = iki(
  ...Array.from({ length: 5 }, (_, i) => {
    const a = -0.9 + i * 0.75;
    const u = 0.62 + 0.12 * sapma(i, 5);
    const x = 0.55;
    return boru("koyu", [[x, 0.42, 0, 0.16], [x + Math.sin(a) * u * 0.55, 0.17, Math.cos(a) * u * 0.55, 0.11], [x + Math.sin(a) * u, 0.05, Math.cos(a) * u, 0.05]], { eklem: "arkaSagAlt", kaynas: 0.06 });
  }),
);
export const ULUKOK_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.4, 0.29, 0.19],
    koyu: [0.28, 0.2, 0.13],
    acik: [0.58, 0.45, 0.3],
    yosun: [0.34, 0.46, 0.18],
    yaprak: [0.2, 0.43, 0.14],
    yaprakKoyu: [0.12, 0.27, 0.1],
    yaprakAcik: [0.45, 0.64, 0.2],
    meyve: [0.95, 0.55, 0.14],
    kovuk: [0.09, 0.06, 0.04],
    goz: [0.62, 1, 0.4],
  },
  eklemler: {
    govde: [0, 1.5, 0],
    bas: [0, 2.7, 0.1],
    cene: [0, 2.55, 0.35],
    ozel: [0, 3.9, 0],
    onSag: [0.75, 3.0, 0.05],
    onSol: [-0.75, 3.0, 0.05],
    onSagAlt: [1.45, 2.35, 0.3],
    onSolAlt: [-1.45, 2.35, 0.3],
    arkaSag: [0.42, 1.35, 0],
    arkaSol: [-0.42, 1.35, 0],
    arkaSagAlt: [0.55, 0.78, 0.06],
    arkaSolAlt: [-0.55, 0.78, 0.06],
  },
  doku: "agac",
  puruz: 0.035,
  parcalar: [
    boru("govde", [[0, 1.25, 0, 0.62], [0, 1.8, 0.02, 0.56], [0, 2.5, 0.04, 0.6], [0, 3.2, 0, 0.5], [0, 3.8, -0.05, 0.38]], { basik: [1.08, 1, 0.95] }),
    // Gövdeyi saran damar damar kabuk
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      const s = (h: number, r: number, d: number): [number, number, number, number] => [Math.sin(a + d) * r, h, Math.cos(a + d) * r, 0.085];
      return boru(i % 2 ? "koyu" : "govde", [s(1.1, 0.62, 0), s(1.9, 0.55, 0.12), s(2.6, 0.58, 0.2), s(3.4, 0.45, 0.3)], { kaynas: 0.05 });
    }),
    boya("yosun", [-0.5, 1.9, -0.35], [0.7, 1.4, 0.8], { yumusak: 0.09 }),
    boya("yosun", [0.45, 3.3, -0.25], [0.6, 0.8, 0.7], { yumusak: 0.08 }),
    // Yüz: kaş dalları, kovuk ağız, parlayan gözler
    boru("koyu", [[-0.46, 3.04, 0.42, 0.07], [-0.2, 3.0, 0.62, 0.09], [0, 2.92, 0.66, 0.08], [0.2, 3.0, 0.62, 0.09], [0.46, 3.04, 0.42, 0.07]], { eklem: "bas", kaynas: 0.05 }),
    boru("govde", [[0, 2.94, 0.6, 0.085], [0, 2.72, 0.76, 0.1], [0, 2.63, 0.72, 0.07]], { eklem: "bas", kaynas: 0.05 }),
    top("kovuk", [0, 2.42, 0.6], [0.5, 0.17, 0.2], { eklem: "bas", kaynas: 0.02 }),
    boru("koyu", [[-0.34, 2.36, 0.5, 0.06], [0, 2.28, 0.68, 0.085], [0.34, 2.36, 0.5, 0.06]], { eklem: "cene", kaynas: 0.03 }),
    ...iki(goz("goz", [0.235, 2.83, 0.6], 0.085, [0.3, 0, 1], { eklem: "bas", kapak: "koyu", irisBoyu: 1.05, isiyan: true, kapali: 0.36 })),
    ...iki(
      // Dal kollar ve parmak dallar
      boru("govde", [[0.4, 3.1, 0, 0.26], [0.85, 2.95, 0.06, 0.2], [1.2, 2.6, 0.16, 0.15], [1.45, 2.35, 0.3, 0.13]], { eklem: "onSag", kaynas: 0.14 }),
      boru("govde", [[1.45, 2.35, 0.3, 0.13], [1.55, 1.95, 0.5, 0.115], [1.55, 1.62, 0.68, 0.11]], { eklem: "onSagAlt", kaynas: 0.05 }),
      ...[-0.55, -0.15, 0.25, 0.7].map((a) => boru("koyu", [[1.55, 1.62, 0.68, 0.07], [1.55 + Math.sin(a) * 0.2, 1.38, 0.78 + Math.cos(a) * 0.12, 0.055], [1.55 + Math.sin(a) * 0.3, 1.12, 0.8 + Math.cos(a) * 0.2, 0.034]], { eklem: "onSagAlt", kaynas: 0.03 })),
      tuy("yaprak", [0.95, 2.95, 0.1], [1.3, 3.3, 0.15], 0.2, { eklem: "onSag", doku: "yaprak", bicim: "yaprak", ucRengi: "yaprakAcik" }),
      tuy("yaprakAcik", [1.1, 2.8, 0.1], [1.55, 2.95, -0.05], 0.18, { eklem: "onSag", doku: "yaprak", bicim: "yaprak" }),
      // Bacaklar: iki kalın kök
      boru("govde", [[0.32, 1.4, 0, 0.42], [0.46, 1.1, 0.03, 0.33], [0.55, 0.78, 0.06, 0.28]], { eklem: "arkaSag" }),
      boru("govde", [[0.55, 0.78, 0.06, 0.28], [0.55, 0.4, 0, 0.27], [0.55, 0.16, 0.02, 0.24]], { eklem: "arkaSagAlt" }),
      // Taca çıkan dallar
      dal("govde", [[0.2, 3.5, 0, 0.24], [0.6, 4.0, 0.05, 0.15], [0.95, 4.35, 0.1, 0.09]]),
    ),
    ...ulukokKokler,
    ...tacYapraklari(),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4;
      return top("meyve", [Math.sin(a) * 1.05, 4.02 + sapma(i, 2) * 0.22, Math.cos(a) * 0.95], [0.17, 0.2, 0.17], { eklem: "ozel", doku: "islak", kaynas: 0.01 });
    }),
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  bacakGenligi: 0.3,
  ziplama: 0.05,
  binis: [0, 3.55, -0.42],
  yaricap: 1.05,
  boy: 5.6,
};

// ---------------------------------------------------------------------------
// Gürbuz: boynuzları arasında şimşek çakan, kambur bozkır yabanı.
// ---------------------------------------------------------------------------
const gurbuzBacak = topla(
  bacak("on", { x: 0.33, ayakX: 0.34, kalca: [1.0, 0.62], diz: [0.58, 0.6], bilek: [0.17, 0.6], r: [0.28, 0.14, 0.085], renk: "govde", altRenk: "koyu", ayak: { tur: "toynak", renk: "toynak", boy: 0.24 } }),
  bacak("arka", { x: 0.3, ayakX: 0.32, kalca: [1.05, -0.68], diz: [0.68, -0.5], bilek: [0.19, -0.78], r: [0.32, 0.15, 0.085], renk: "govde", altRenk: "koyu", ayak: { tur: "toynak", renk: "toynak", boy: 0.24 } }),
);
export const GURBUZ_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.38, 0.32, 0.47],
    koyu: [0.2, 0.17, 0.27],
    yele: [0.25, 0.21, 0.36],
    acik: [0.5, 0.44, 0.62],
    boynuz: [0.62, 0.58, 0.5],
    simsek: [1, 0.93, 0.45],
    toynak: [0.1, 0.09, 0.12],
    burun: [0.07, 0.06, 0.09],
    goz: [1, 0.85, 0.3],
  },
  eklemler: { govde: [0, 1.2, 0], boyun: [0, 1.3, 0.75], bas: [0, 1.2, 1.05], cene: [0, 1.02, 1.2], kuyruk: [0, 1.4, -0.95], ozel: [0, 1.62, 1.22], ...gurbuzBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.06,
  parcalar: [
    boru("govde", [[0, 1.2, -0.8, 0.38], [0, 1.18, -0.3, 0.44], [0, 1.3, 0.25, 0.52], [0, 1.28, 0.65, 0.44]], { basik: [0.88, 1, 1] }),
    top("yele", [0, 1.62, 0.36], [0.66, 0.86, 1.0]),
    boru("yele", [[0, 1.42, 0.6, 0.42], [0, 1.28, 0.95, 0.32]], { eklem: "boyun" }),
    boya("acik", [0, 1.6, -0.75], [0.5, 0.5, 0.9], { yumusak: 0.14 }),
    boya("yele", [0, 1.35, 0.62], [1.3, 1.5, 0.95], { yumusak: 0.12 }),
    // Göğüs ve ön bacaklardan sarkan gür tüyler
    ...Array.from({ length: 26 }, (_, i) => {
      const a = (i / 25 - 0.5) * 2.4;
      const y = 0.98 + 0.12 * sapma(i, 1);
      return tuy("yele", [Math.sin(a) * 0.36, y, 0.68 + Math.cos(a) * 0.26], [Math.sin(a) * 0.42, y - 0.42 - 0.08 * sapma(i, 2), 0.68 + Math.cos(a) * 0.33], 0.17, { doku: "kurk", ust: [Math.sin(a), 0, Math.cos(a)], ucRengi: "koyu", kubbe: 0.2 });
    }),
    // Baş: aşağı eğik, geniş alınlı
    top("yele", [0, 1.3, 1.18], [0.54, 0.54, 0.5], { eklem: "bas" }),
    boru("koyu", [[0, 1.2, 1.28, 0.2], [0, 1.02, 1.5, 0.15], [0, 0.93, 1.6, 0.125]], { eklem: "bas" }),
    top("burun", [0, 0.94, 1.69], [0.22, 0.13, 0.09], { eklem: "bas", doku: "islak", kaynas: 0.02 }),
    boru("koyu", [[0, 1.02, 1.28, 0.12], [0, 0.88, 1.54, 0.085]], { eklem: "cene", kaynas: 0.03 }),
    ...Array.from({ length: 7 }, (_, i) => tuy("yele", [(i - 3) * 0.035, 0.94, 1.36 + 0.02 * sapma(i)], [(i - 3) * 0.045, 0.6 + Math.abs(i - 3) * 0.05, 1.38], 0.1, { eklem: "cene", doku: "kurk", ust: [0, 0, 1], ucRengi: "koyu" })),
    ...iki(
      goz("goz", [0.195, 1.24, 1.375], 0.042, [0.86, 0.05, 0.5], { eklem: "bas", kapak: "koyu", irisBoyu: 1.0, kizgin: 0.5, isiyan: true, kapali: 0.36 }),
      tuy("koyu", [0.24, 1.36, 1.1], [0.5, 1.28, 0.98], 0.15, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0, 0.4, 1], kubbe: 0.35 }),
      // Boynuz: yana çıkıp yukarı ve içe kıvrılır, ucu şimşek rengi
      diken("boynuz", [[0.2, 1.46, 1.15, 0.095], [0.46, 1.5, 1.17, 0.085], [0.62, 1.68, 1.2, 0.062], [0.56, 1.95, 1.23, 0.012]], { eklem: "bas", ucRengi: "simsek", yiv: 6, kenar: 10 }),
      diken("simsek", [[0.6, 1.76, 1.21, 0.056], [0.6, 1.86, 1.22, 0.036], [0.55, 1.98, 1.235, 0.008]], { eklem: "bas", isiyan: true }),
    ),
    // Boynuzların arasındaki şimşek topu
    kristal("simsek", [0, 1.56, 1.2], [0, 1.86, 1.24], 0.045, { eklem: "ozel", isiyan: true, ucRengi: "simsek" }),
    // Kuyruk: ucu püsküllü
    boru("govde", [[0, 1.42, -0.98, 0.07], [0, 1.2, -1.2, 0.04], [0, 0.92, -1.27, 0.03]], { eklem: "kuyruk" }),
    ...Array.from({ length: 7 }, (_, i) => tuy("koyu", [0, 0.96, -1.27], [Math.sin(i) * 0.06, 0.58, -1.27 + Math.cos(i * 2) * 0.05], 0.09, { eklem: "kuyruk", doku: "kurk", ust: [Math.sin(i * 0.9), 0, Math.cos(i * 0.9)] })),
    ...gurbuzBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  bacakGenligi: 0.42,
  ziplama: 0.06,
  yaricap: 0.8,
  boy: 2.05,
};

// ---------------------------------------------------------------------------
// Karlan: kalın postlu, buz dişli yayla devi; ayı gövdeli, mors yüzlü.
// ---------------------------------------------------------------------------
const karlanBacak = topla(
  bacak("on", { x: 0.72, ayakX: 0.8, kalca: [1.5, 0.95], diz: [0.85, 0.92], bilek: [0.26, 0.98], r: [0.5, 0.33, 0.27], renk: "post", altRenk: "golge", ayak: { tur: "pati", renk: "golge", boy: 0.68, tirnak: "buz" } }),
  bacak("arka", { x: 0.68, ayakX: 0.76, kalca: [1.4, -0.95], diz: [0.85, -0.7], bilek: [0.26, -0.95], r: [0.58, 0.36, 0.27], renk: "post", altRenk: "golge", ayak: { tur: "pati", renk: "golge", boy: 0.7, tirnak: "buz" } }),
);
const karlanSirt: Yol = [[0, 2.45, 0.75, 0.1], [0, 2.55, 0.1, 0.1], [0, 2.4, -0.6, 0.1], [0, 2.15, -1.15, 0.1]];
export const KARLAN_GORUNUMU: YarenGorunumu = {
  renkler: {
    post: [0.86, 0.89, 0.93],
    golge: [0.62, 0.7, 0.8],
    deri: [0.36, 0.42, 0.53],
    buz: [0.36, 0.7, 0.88],
    buzUcu: [0.86, 0.98, 1],
    goz: [0.28, 0.55, 0.85],
    burun: [0.13, 0.15, 0.21],
  },
  eklemler: { govde: [0, 1.7, 0], boyun: [0, 1.95, 0.95], bas: [0, 2.1, 1.45], cene: [0, 1.9, 1.65], kuyruk: [0, 1.75, -1.4], ozel: [0, 2.45, -0.1], ...karlanBacak.eklemler },
  doku: "kurk",
  kurkBoyu: 0.11,
  parcalar: [
    boru("post", [[0, 1.6, -1.05, 0.72], [0, 1.68, -0.2, 0.88], [0, 1.82, 0.65, 0.82]], { basik: [0.96, 1, 1] }),
    boru("post", [[0, 1.9, 0.75, 0.72], [0, 2.05, 1.3, 0.52]], { eklem: "boyun" }),
    boya("golge", [0, 0.95, 0], [1.7, 0.75, 3], { yumusak: 0.15 }),
    // Karnından sarkan uzun tüyler
    ...iki(
      ...Array.from({ length: 13 }, (_, i) => {
        const z = 0.9 - i * 0.15;
        return tuy("post", [0.62, 1.28 + 0.06 * sapma(i), z], [0.68, 0.72 + 0.1 * sapma(i, 3), z - 0.06], 0.3, { doku: "kurk", ust: [1, 0.1, 0], ucRengi: "golge", kubbe: 0.22 });
      }),
    ),
    // Baş: kısa burun, sarkık kulaklar
    top("post", [0, 2.15, 1.62], [0.98, 0.86, 0.86], { eklem: "bas" }),
    ...iki(top("post", [0.17, 1.98, 2.02], [0.4, 0.36, 0.36], { eklem: "bas", kaynas: 0.08 })),
    boru("post", [[0, 2.14, 1.85, 0.2], [0, 2.1, 2.1, 0.13]], { eklem: "bas" }),
    top("burun", [0, 2.12, 2.23], [0.25, 0.16, 0.12], { eklem: "bas", doku: "islak", kaynas: 0.02 }),
    boru("golge", [[0, 1.86, 1.72, 0.2], [0, 1.8, 2.02, 0.13]], { eklem: "cene", kaynas: 0.05 }),
    ...iki(
      goz("goz", [0.3, 2.28, 1.96], 0.068, [0.6, 0.08, 0.8], { eklem: "bas", kapak: "golge", irisBoyu: 1.05, kizgin: 0.3, kapali: 0.32 }),
      tuy("golge", [0.4, 2.42, 1.55], [0.68, 2.0, 1.5], 0.34, { eklem: "bas", bicim: "yaprak", doku: "kurk", ust: [0.9, 0.3, 0.3], kubbe: 0.3 }),
      // Buz dişler
      diken("buz", [[0.17, 1.9, 2.08, 0.075], [0.21, 1.55, 2.2, 0.06], [0.2, 1.22, 2.18, 0.008]], { eklem: "bas", ucRengi: "buzUcu", doku: "buz" }),
      ...[-1, 0, 1].map((i) => diken("post", [[0.24, 1.98 + i * 0.04, 2.14, 0.008], [0.46, 1.96 + i * 0.08, 2.18, 0.006], [0.64, 1.86 + i * 0.12, 2.1, 0.001]], { eklem: "bas", kenar: 4, sabit: true })),
    ),
    // Sırttaki buz dikitleri
    ...Array.from({ length: 13 }, (_, i) => {
      const [, y, z] = yolda(karlanSirt, i / 12);
      const x = sapma(i, 4) * 0.36;
      const h = 0.72 * (0.55 + 0.45 * Math.sin((i / 12) * Math.PI)) * (0.75 + 0.35 * Math.abs(sapma(i, 6)));
      return kristal("buz", [x, y - 0.12 - Math.abs(x) * 0.3, z], [x * 1.7, y + h, z - 0.18 * h - 0.05], 0.105 + 0.03 * sapma(i, 7), { ucRengi: "buzUcu", eklem: "ozel" });
    }),
    top("post", [0, 1.78, -1.62], [0.42, 0.4, 0.44], { eklem: "kuyruk" }),
    ...karlanBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  bacakGenligi: 0.3,
  ziplama: 0.06,
  binis: [0, 2.55, 0.85],
  yaricap: 1.3,
  boy: 3.2,
};
