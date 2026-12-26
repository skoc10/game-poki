import { bacak, boru, boya, diken, goz, iki, kutu, top, topla, tuy, type Parca, type YarenGorunumu, type Yol } from "../yarenTuru";
import { halka, tomurcuk, zirh } from "./anatomi";

// ---------------------------------------------------------------------------
// Korpul: sırtı kor pullarla kaplı, yere yakın, uzun burunlu pullu hayvan.
// ---------------------------------------------------------------------------
const korpulSirt: Yol = [[0, 0.3, 0.27, 0.1], [0, 0.315, 0.12, 0.15], [0, 0.315, -0.06, 0.168], [0, 0.285, -0.24, 0.138]];
const korpulKuyruk: Yol = [[0, 0.265, -0.28, 0.112], [0, 0.2, -0.44, 0.078], [0, 0.135, -0.6, 0.047], [0, 0.105, -0.76, 0.018]];
const korpulBacak = topla(
  bacak("on", { x: 0.1, ayakX: 0.118, kalca: [0.23, 0.15], diz: [0.13, 0.135], bilek: [0.05, 0.165], r: [0.062, 0.042, 0.03], renk: "karin", altRenk: "deri", ayak: { tur: "pati", renk: "deri", boy: 0.105, tirnak: "tirnak" } }),
  bacak("arka", { x: 0.1, ayakX: 0.12, kalca: [0.23, -0.17], diz: [0.14, -0.12], bilek: [0.055, -0.2], r: [0.075, 0.046, 0.031], renk: "karin", altRenk: "deri", ayak: { tur: "pati", renk: "deri", boy: 0.11, tirnak: "tirnak" } }),
);
export const KORPUL_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.33, 0.21, 0.17],
    karin: [0.62, 0.45, 0.34],
    deri: [0.42, 0.3, 0.25],
    pul: [0.42, 0.14, 0.07],
    pulUcu: [0.98, 0.5, 0.14],
    kor: [1, 0.62, 0.16],
    tirnak: [0.2, 0.15, 0.14],
    goz: [0.9, 0.5, 0.12],
    burun: [0.12, 0.08, 0.08],
  },
  eklemler: {
    govde: [0, 0.27, 0],
    bas: [0, 0.305, 0.3],
    cene: [0, 0.275, 0.35],
    kuyruk: [0, 0.27, -0.27],
    kuyrukUc: [0, 0.18, -0.49],
    ...korpulBacak.eklemler,
  },
  doku: "deri",
  parcalar: [
    boru("govde", [[0, 0.265, -0.27, 0.1], [0, 0.28, -0.1, 0.16], [0, 0.285, 0.1, 0.148], [0, 0.295, 0.27, 0.092]]),
    top("karin", [0, 0.225, 0], [0.25, 0.2, 0.46], { doku: "kurk" }),
    // Baş: uzun, aşağı kıvrılan burun
    top("deri", [0, 0.31, 0.36], [0.155, 0.145, 0.17], { eklem: "bas" }),
    boru("deri", [[0, 0.305, 0.38, 0.06], [0, 0.285, 0.47, 0.043], [0, 0.262, 0.565, 0.026]], { eklem: "bas" }),
    top("burun", [0, 0.263, 0.588], [0.042, 0.036, 0.034], { eklem: "bas", doku: "islak", kaynas: 0.006 }),
    boru("karin", [[0, 0.265, 0.36, 0.04], [0, 0.25, 0.46, 0.026], [0, 0.238, 0.545, 0.013]], { eklem: "cene", kaynas: 0.01 }),
    ...iki(
      goz("goz", [0.057, 0.325, 0.405], 0.0215, [0.85, 0.12, 0.5], { eklem: "bas", kapak: "deri", bebek: "yarik", irisBoyu: 0.95, kizgin: 0.35 }),
      tuy("deri", [0.05, 0.36, 0.32], [0.105, 0.425, 0.285], 0.06, { eklem: "bas", bicim: "yaprak", doku: "deri", ust: [0.4, 0.2, -1], kubbe: 0.3 }),
    ),
    ...zirh({ yol: [[0, 0.32, 0.435, 0.035], [0, 0.325, 0.34, 0.07]], sira: 3, adet: 3, aci: 0.8, boy: 0.075, en: 0.062, renk: "pul", ucRengi: "pulUcu", eklem: "bas", bicim: "yaprak" }),
    ...zirh({ yol: korpulSirt, sira: 8, adet: 8, aci: 1.75, boy: 0.14, en: 0.12, renk: "pul", ucRengi: "pulUcu", kalkik: 0.26, bicim: "yaprak" }),
    // Kuyruk
    boru("govde", korpulKuyruk.slice(0, 3), { eklem: "kuyruk" }),
    boru("govde", korpulKuyruk.slice(2), { eklem: "kuyrukUc" }),
    ...zirh({ yol: korpulKuyruk.slice(0, 3), sira: 5, adet: 6, aci: 1.8, boy: 0.095, en: 0.075, renk: "pul", ucRengi: "pulUcu", eklem: "kuyruk", bicim: "yaprak" }),
    ...zirh({ yol: korpulKuyruk.slice(2), sira: 4, adet: 4, aci: 1.8, boy: 0.07, en: 0.05, renk: "pulUcu", ucRengi: "kor", eklem: "kuyrukUc", bicim: "yaprak", isiyan: (i) => i > 1 }),
    ...korpulBacak.parcalar,
  ],
  bacakGenligi: 0.5,
  ziplama: 0.018,
  yaricap: 0.27,
  boy: 0.5,
};

// ---------------------------------------------------------------------------
// Çarkıl: kuyruğunun ucunda dönen bir su çarkı taşıyan tombul su samuru.
// ---------------------------------------------------------------------------
const carkilBacak = topla(
  bacak("on", { x: 0.1, ayakX: 0.115, kalca: [0.25, 0.14], diz: [0.14, 0.12], bilek: [0.05, 0.145], r: [0.068, 0.046, 0.036], renk: "govde", ayak: { tur: "perde", renk: "perde", boy: 0.135 } }),
  bacak("arka", { x: 0.105, ayakX: 0.13, kalca: [0.24, -0.15], diz: [0.15, -0.09], bilek: [0.05, -0.15], r: [0.09, 0.056, 0.038], renk: "govde", ayak: { tur: "perde", renk: "perde", boy: 0.155 } }),
);
const CARK_MERKEZI = [0, 0.5, -0.56] as const;
function cark(): Parca[] {
  const [, cy, cz] = CARK_MERKEZI;
  const parcalar: Parca[] = [
    ...[-0.052, 0.052].map((x) => halka("cark", [x, cy, cz], 0.135, 0.0125, { eklem: "ozel", doku: "agac", kaynas: 0.006 })),
    boru("cark", [[-0.075, cy, cz, 0.026], [0.075, cy, cz, 0.026]], { eklem: "ozel", doku: "agac", kaynas: 0.008 }),
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    parcalar.push(
      kutu("kanat", [0, cy + Math.sin(a) * 0.145, cz + Math.cos(a) * 0.145], [0.125, 0.018, 0.075], { eklem: "ozel", donus: [-a, 0, 0], yuvar: 0.4, kaynas: 0.004, doku: "agac" }),
    );
    if (i % 2 === 0)
      for (const x of [-0.052, 0.052])
        parcalar.push(boru("cark", [[x, cy, cz, 0.011], [x, cy + Math.sin(a) * 0.13, cz + Math.cos(a) * 0.13, 0.01]], { eklem: "ozel", doku: "agac", kaynas: 0.004 }));
  }
  return parcalar;
}
export const CARKIL_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.17, 0.42, 0.72],
    sirt: [0.1, 0.27, 0.52],
    karin: [0.9, 0.92, 0.9],
    cark: [0.42, 0.28, 0.17],
    kanat: [0.72, 0.56, 0.36],
    goz: [0.5, 0.29, 0.1],
    burun: [0.09, 0.1, 0.14],
    perde: [0.95, 0.62, 0.22],
    biyik: [0.95, 0.95, 0.95],
  },
  eklemler: {
    govde: [0, 0.28, 0],
    bas: [0, 0.4, 0.23],
    cene: [0, 0.41, 0.31],
    kuyruk: [0, 0.27, -0.25],
    ozel: CARK_MERKEZI,
    ...carkilBacak.eklemler,
  },
  doku: "kurk",
  kurkBoyu: 0.018,
  parcalar: [
    boru("govde", [[0, 0.255, -0.24, 0.115], [0, 0.275, -0.06, 0.165], [0, 0.31, 0.12, 0.14], [0, 0.38, 0.23, 0.1]]),
    boya("sirt", [0, 0.47, -0.08], [0.22, 0.3, 0.62], { yumusak: 0.04 }),
    boya("karin", [0, 0.18, 0.12], [0.22, 0.3, 0.62], { yumusak: 0.03 }),
    boya("karin", [0, 0.31, 0.3], [0.17, 0.26, 0.24], { yumusak: 0.025 }),
    // Baş: geniş yanaklar, küt burun, küçük yuvarlak kulaklar
    top("govde", [0, 0.475, 0.28], [0.25, 0.215, 0.235], { eklem: "bas" }),
    ...iki(top("karin", [0.047, 0.435, 0.375], [0.1, 0.082, 0.1], { eklem: "bas", kaynas: 0.02 })),
    top("govde", [0, 0.468, 0.37], [0.09, 0.07, 0.1], { eklem: "bas" }),
    top("burun", [0, 0.472, 0.424], [0.052, 0.036, 0.03], { eklem: "bas", doku: "islak", kaynas: 0.005 }),
    top("karin", [0, 0.395, 0.35], [0.085, 0.045, 0.09], { eklem: "cene", kaynas: 0.012 }),
    boya("karin", [0, 0.4, 0.33], [0.24, 0.12, 0.26], { eklem: "bas", yumusak: 0.02 }),
    ...iki(
      goz("goz", [0.072, 0.503, 0.366], 0.0265, [0.62, 0.1, 0.8], { eklem: "bas", kapak: "sirt", irisBoyu: 1.0, kapali: 0.26 }),
      top("sirt", [0.105, 0.555, 0.25], [0.062, 0.07, 0.03], { eklem: "bas", kaynas: 0.012 }),
      ...[-0.02, 0.0, 0.02].map((y, i) =>
        diken("biyik", [[0.075, 0.435 + y * 0.6, 0.4, 0.0022], [0.14, 0.437 + y * 1.6, 0.4 - i * 0.004, 0.0016], [0.195, 0.425 + y * 2.6, 0.375, 0.0004]], { eklem: "bas", kenar: 4, sabit: true }),
      ),
    ),
    // Kuyruk: önce geriye, sonra çarka doğru yükselir.
    boru("govde", [[0, 0.26, -0.24, 0.08], [0, 0.23, -0.38, 0.05], [0, 0.27, -0.49, 0.038], [0, 0.4, -0.555, 0.03], [0, 0.49, -0.56, 0.026]], { eklem: "kuyruk" }),
    ...cark(),
    ...carkilBacak.parcalar,
  ],
  ozel: { hareket: "don", eksen: "x", ebeveyn: "kuyruk" },
  bacakGenligi: 0.45,
  ziplama: 0.025,
  yaricap: 0.27,
  boy: 0.68,
};

// ---------------------------------------------------------------------------
// Tomur: sırtında büyük bir tomurcuk taşıyan, yaprak kulaklı yavru ceylan.
// ---------------------------------------------------------------------------
const tomurBacak = topla(
  bacak("on", { x: 0.075, ayakX: 0.08, kalca: [0.31, 0.13], diz: [0.17, 0.125], bilek: [0.06, 0.135], r: [0.058, 0.032, 0.021], renk: "govde", altRenk: "karin", ayak: { tur: "toynak", renk: "toynak", boy: 0.06 } }),
  bacak("arka", { x: 0.08, ayakX: 0.085, kalca: [0.32, -0.14], diz: [0.19, -0.09], bilek: [0.065, -0.17], r: [0.078, 0.038, 0.022], renk: "govde", altRenk: "karin", ayak: { tur: "toynak", renk: "toynak", boy: 0.06 } }),
);
export const TOMUR_GORUNUMU: YarenGorunumu = {
  renkler: {
    govde: [0.76, 0.55, 0.32],
    sirt: [0.6, 0.4, 0.22],
    karin: [0.95, 0.88, 0.74],
    benek: [0.97, 0.91, 0.78],
    tomurcuk: [0.46, 0.7, 0.28],
    yaprak: [0.24, 0.5, 0.18],
    yaprakUcu: [0.5, 0.74, 0.28],
    uc: [0.96, 0.52, 0.66],
    toynak: [0.24, 0.17, 0.13],
    burun: [0.2, 0.12, 0.11],
    goz: [0.52, 0.32, 0.12],
  },
  eklemler: {
    govde: [0, 0.32, 0],
    boyun: [0, 0.37, 0.16],
    bas: [0, 0.52, 0.25],
    cene: [0, 0.51, 0.3],
    kuyruk: [0, 0.37, -0.23],
    ozel: [0, 0.42, -0.04],
    ...tomurBacak.eklemler,
  },
  doku: "kurk",
  kurkBoyu: 0.016,
  parcalar: [
    boru("govde", [[0, 0.335, -0.18, 0.098], [0, 0.325, -0.03, 0.112], [0, 0.34, 0.13, 0.1]]),
    boru("govde", [[0, 0.345, 0.13, 0.088], [0, 0.42, 0.2, 0.062], [0, 0.51, 0.245, 0.055]], { eklem: "boyun" }),
    boya("sirt", [0, 0.47, -0.05], [0.13, 0.2, 0.5], { yumusak: 0.03 }),
    boya("karin", [0, 0.2, 0], [0.2, 0.16, 0.5], { yumusak: 0.03 }),
    boya("karin", [0, 0.4, 0.27], [0.1, 0.24, 0.14], { yumusak: 0.02 }),
    ...iki(...([[0.09, 0.37, 0.05, 0.026], [0.1, 0.34, -0.01, 0.022], [0.1, 0.385, -0.1, 0.028], [0.105, 0.34, -0.13, 0.022], [0.09, 0.395, -0.18, 0.022]] as const).map(([x, y, z, r]) => boya("benek", [x, y, z], [r * 1.6, r, r], { yumusak: 0.006 }))),
    // Baş: iri gözlü, küçük burunlu yavru yüzü
    top("govde", [0, 0.565, 0.275], [0.185, 0.175, 0.19], { eklem: "bas" }),
    boru("govde", [[0, 0.55, 0.33, 0.056], [0, 0.528, 0.395, 0.037]], { eklem: "bas" }),
    boya("karin", [0, 0.505, 0.38], [0.1, 0.075, 0.16], { eklem: "bas", yumusak: 0.015 }),
    top("burun", [0, 0.538, 0.428], [0.036, 0.026, 0.022], { eklem: "bas", doku: "islak", kaynas: 0.004 }),
    boru("karin", [[0, 0.51, 0.32, 0.032], [0, 0.5, 0.39, 0.02]], { eklem: "cene", kaynas: 0.01 }),
    ...iki(
      goz("goz", [0.066, 0.575, 0.332], 0.0275, [0.78, 0.08, 0.6], { eklem: "bas", kapak: "sirt", irisBoyu: 1.12, kapali: 0.22 }),
      // Kulaklar: uzun, damarlı iki yaprak
      tuy("yaprak", [0.055, 0.63, 0.25], [0.19, 0.76, 0.17], 0.105, { ucRengi: "yaprakUcu", eklem: "bas", bicim: "yaprak", doku: "yaprak", ust: [0.3, 0.45, 0.85], kubbe: 0.28, kivrim: 0.12 }),
      tuy("yaprak", [0.05, 0.63, 0.24], [0.15, 0.68, 0.1], 0.06, { ucRengi: "yaprakUcu", eklem: "bas", bicim: "yaprak", doku: "yaprak", ust: [0.3, 0.7, 0.4], kubbe: 0.28 }),
    ),
    ...tomurcuk({ yer: [0, 0.4, -0.04], r: 0.088, boy: 0.24, renk: "tomurcuk", yaprak: "yaprak", uc: "uc", eklem: "ozel" }),
    // Kuyruk: geniş bir yaprak
    boru("sirt", [[0, 0.375, -0.2, 0.03], [0, 0.42, -0.29, 0.014]], { eklem: "kuyruk" }),
    tuy("yaprak", [0, 0.41, -0.28], [0, 0.52, -0.46], 0.12, { ucRengi: "yaprakUcu", eklem: "kuyruk", bicim: "yaprak", doku: "yaprak", kubbe: 0.2, ust: [0, 0.8, 0.5] }),
    ...tomurBacak.parcalar,
  ],
  ozel: { hareket: "nabiz", eksen: "y" },
  bacakGenligi: 0.45,
  ziplama: 0.03,
  yaricap: 0.23,
  boy: 0.76,
};
