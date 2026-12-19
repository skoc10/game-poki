import { bacaklar, cift, yarim, type Parca, type YarenTuru } from "./yarenTuru";

// ---------------------------------------------------------------------------
// Pıtrak: sırtı yumuşak dikenlerle kaplı, başında filiz taşıyan ufak bir
// Filiz yareni. Çayırlarda sürü halinde otlar.
// ---------------------------------------------------------------------------

/** Sırta üç sıra halinde dizilen, dışa yatık dikenler. */
function sirtDikenleri(): Parca[] {
  const dikenler: Parca[] = [];
  const siralar = [0.15, 0.02, -0.12];
  siralar.forEach((z, sira) => {
    for (const x of [-0.11, 0, 0.11]) {
      dikenler.push({
        sekil: "koni",
        kenar: 5,
        boyut: [0.13, x === 0 ? 0.2 : 0.16, 0.13],
        konum: [x, x === 0 ? 0.17 : 0.12, z],
        donus: [-0.45, 0, -x * 6],
        renk: x === 0 && sira === 1 ? "dikenUcu" : "diken",
      });
    }
  });
  return dikenler;
}

const PITRAK: YarenTuru = {
  kimlik: "pitrak",
  ad: "Pıtrak",
  element: "filiz",
  tanim: "Sırtındaki yumuşak dikenlere tohumlar takılır; gezdiği çayırı farkında olmadan eker.",
  huy: "Uysal ve obur; sürüsünden ayrılmayı sevmez.",
  mizac: "uysal",
  dolasma: "suru",
  temel: { can: 52, saldiri: 8, savunma: 9, hiz: 8 },
  guc: {
    ad: "Diken Atışı",
    guc: 13,
    bekleme: 5.5,
    menzil: 9,
    efekt: { bicim: "diken", renk: [0.45, 0.7, 0.3], iz: [0.75, 0.9, 0.5] },
  },
  gorunum: {
    renkler: {
      govde: [0.64, 0.51, 0.33],
      karin: [0.94, 0.87, 0.69],
      diken: [0.36, 0.6, 0.26],
      dikenUcu: [0.8, 0.87, 0.36],
      burun: [0.9, 0.5, 0.5],
      goz: [0.1, 0.08, 0.08],
    },
    eklemler: {
      govde: [0, 0.22, 0],
      bas: [0, 0.02, 0.24],
      kuyruk: [0, 0, -0.24],
      ozel: [0, 0.15, 0.26],
      onSol: [-0.11, -0.1, 0.12],
      onSag: [0.11, -0.1, 0.12],
      arkaSol: [-0.11, -0.1, -0.12],
      arkaSag: [0.11, -0.1, -0.12],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [0.4, 0.34, 0.5], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.3, 0.22, 0.38], konum: [0, -0.07, 0.03], renk: "karin" },
      ...sirtDikenleri(),
      // Baş: sivri burun, yuvarlak kulaklar
      { sekil: "kure", boyut: [0.26, 0.22, 0.24], konum: [0, 0, 0.04], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 6, boyut: [0.13, 0.14, 0.1], konum: [0, -0.03, 0.17], donus: [yarim, 0, 0], renk: "karin", eklem: "bas" },
      { sekil: "kure", boyut: [0.05, 0.045, 0.045], konum: [0, -0.03, 0.25], renk: "burun", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.05, 0.06, 0.03], konum: [0.075, 0.035, 0.135], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.08, 0.08, 0.03], konum: [0.1, 0.1, 0.0], renk: "govde", eklem: "bas" }),
      // Başındaki filiz: ince sap, iki yaprak
      { sekil: "silindir", kenar: 5, boyut: [0.022, 0.09, 0.022], konum: [0, 0.03, 0], renk: "diken", eklem: "ozel" },
      ...cift({ sekil: "kure", boyut: [0.1, 0.025, 0.06], konum: [0.045, 0.085, 0], donus: [0, 0, 0.5], renk: "dikenUcu", eklem: "ozel" }),
      // Kuyruk: küçük bir diken
      { sekil: "koni", kenar: 5, boyut: [0.09, 0.11, 0.09], konum: [0, 0.02, -0.03], donus: [-yarim, 0, 0], renk: "diken", eklem: "kuyruk" },
      ...bacaklar([
        { sekil: "silindir", kenar: 6, boyut: [0.08, 0.12, 0.08], konum: [0, -0.05, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.09, 0.035, 0.11], konum: [0, -0.1, 0.02], renk: "karin" },
      ]),
    ],
    adimSikligi: 14,
    bacakGenligi: 0.6,
    ziplama: 0.03,
    yaricap: 0.22,
    boy: 0.5,
  },
};

// ---------------------------------------------------------------------------
// Yelpir: uzun bacaklı, yelpaze kulaklı, tüy kuyruklu bir Fırtına yareni.
// Rüzgârlı sırtlarda sürü halinde gezer; ürkektir.
// ---------------------------------------------------------------------------
const YELPIR: YarenTuru = {
  kimlik: "yelpir",
  ad: "Yelpir",
  element: "firtina",
  tanim: "Yelpaze kulaklarıyla rüzgârı dinler; fırtınayı saatler öncesinden haber verir.",
  huy: "Ürkek ve çevik; koşarak gelenden kaçar, yavaş yaklaşana alışır.",
  mizac: "urkek",
  dolasma: "suru",
  temel: { can: 48, saldiri: 9, savunma: 7, hiz: 13 },
  guc: {
    ad: "Esinti Kanadı",
    guc: 13,
    bekleme: 5,
    menzil: 12,
    efekt: { bicim: "hilal", renk: [0.8, 0.72, 1], iz: [0.95, 0.92, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.78, 0.72, 0.92],
      karin: [0.97, 0.96, 1],
      kanat: [0.55, 0.45, 0.82],
      uc: [0.99, 0.86, 0.4],
      goz: [0.12, 0.1, 0.2],
      gaga: [0.98, 0.7, 0.3],
    },
    eklemler: {
      govde: [0, 0.42, 0],
      bas: [0, 0.22, 0.22],
      kuyruk: [0, 0.08, -0.24],
      onSol: [-0.1, -0.12, 0.14],
      onSag: [0.1, -0.12, 0.14],
      arkaSol: [-0.11, -0.12, -0.14],
      arkaSag: [0.11, -0.12, -0.14],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.3, 0.3, 0.52], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.22, 0.22, 0.3], konum: [0, -0.05, 0.1], renk: "karin" },
      { sekil: "silindir", kenar: 6, boyut: [0.12, 0.22, 0.12], konum: [0, 0.12, 0.17], donus: [0.5, 0, 0], renk: "govde" },
      // Katlanmış kanatçıklar
      ...cift({ sekil: "kure", boyut: [0.04, 0.15, 0.32], konum: [0.15, 0.04, -0.03], renk: "kanat" }),
      // Baş: kısa gaga, yelpaze kulaklar
      { sekil: "kure", boyut: [0.24, 0.22, 0.26], konum: [0, 0.04, 0.04], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.09, 0.12, 0.07], konum: [0, 0.0, 0.2], donus: [yarim, 0, 0], renk: "gaga", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.05, 0.065, 0.03], konum: [0.085, 0.07, 0.13], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.2, 0.3, 0.03], konum: [0.15, 0.2, -0.04], donus: [-0.3, 0, -0.65], renk: "kanat", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.09, 0.11, 0.035], konum: [0.235, 0.31, -0.07], donus: [-0.3, 0, -0.65], renk: "uc", eklem: "bas" }),
      // Kuyruk: üç tüylük yelpaze
      { sekil: "kure", boyut: [0.08, 0.36, 0.03], konum: [0, 0.14, -0.1], donus: [-0.9, 0, 0], renk: "kanat", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [0.07, 0.3, 0.03], konum: [0.09, 0.12, -0.09], donus: [-0.9, 0, -0.4], renk: "uc", eklem: "kuyruk" }),
      // Bacaklar: ince ve uzun
      ...bacaklar([
        { sekil: "silindir", kenar: 5, boyut: [0.055, 0.28, 0.055], konum: [0, -0.13, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.07, 0.03, 0.11], konum: [0, -0.285, 0.025], renk: "gaga" },
      ]),
    ],
    adimSikligi: 8,
    bacakGenligi: 0.7,
    ziplama: 0.07,
    yaricap: 0.24,
    boy: 0.98,
  },
};

// ---------------------------------------------------------------------------
// Tıkır: sırtında kehribar kristaller büyüyen, kaya gövdeli bir Kaya yareni.
// Tek başına gezer; inatçıdır, kimseden kaçmaz.
// ---------------------------------------------------------------------------
const TIKIR: YarenTuru = {
  kimlik: "tikir",
  ad: "Tıkır",
  element: "kaya",
  tanim: "Yürürken taşları birbirine vurur gibi tıkırdar. Sırtındaki kristaller yaşlandıkça büyür.",
  huy: "İnatçı; yolundan çekilmez, gözünü de kaçırmaz.",
  mizac: "inatci",
  dolasma: "tekil",
  temel: { can: 72, saldiri: 9, savunma: 13, hiz: 5 },
  guc: {
    ad: "Taş Yuvarlağı",
    guc: 16,
    bekleme: 7,
    menzil: 9,
    efekt: { bicim: "top", renk: [0.6, 0.56, 0.5], iz: [0.82, 0.76, 0.64] },
  },
  gorunum: {
    renkler: {
      govde: [0.56, 0.52, 0.47],
      koyu: [0.4, 0.37, 0.34],
      acik: [0.74, 0.7, 0.62],
      yosun: [0.42, 0.58, 0.3],
      kristal: [0.98, 0.76, 0.32],
      goz: [1, 0.82, 0.4],
    },
    eklemler: {
      govde: [0, 0.34, 0],
      bas: [0, 0.02, 0.32],
      kuyruk: [0, -0.04, -0.32],
      ozel: [0, 0.3, -0.06],
      onSol: [-0.2, -0.12, 0.18],
      onSag: [0.2, -0.12, 0.18],
      arkaSol: [-0.2, -0.12, -0.18],
      arkaSag: [0.2, -0.12, -0.18],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      { sekil: "kutu", boyut: [0.6, 0.44, 0.66], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kutu", boyut: [0.5, 0.36, 0.5], konum: [0, 0.1, -0.02], donus: [0, 0.6, 0], renk: "koyu" },
      { sekil: "kure", boyut: [0.32, 0.08, 0.28], konum: [-0.1, 0.25, 0.12], renk: "yosun" },
      // Baş: kaş çıkıntısı, geniş çene, parlayan gözler
      { sekil: "kutu", boyut: [0.38, 0.3, 0.3], konum: [0, 0, 0.06], renk: "govde", eklem: "bas" },
      { sekil: "kutu", boyut: [0.42, 0.08, 0.12], konum: [0, 0.11, 0.16], renk: "koyu", eklem: "bas" },
      { sekil: "kutu", boyut: [0.3, 0.1, 0.14], konum: [0, -0.12, 0.12], renk: "acik", eklem: "bas" },
      ...cift({ sekil: "kutu", boyut: [0.07, 0.05, 0.03], konum: [0.1, 0.03, 0.215], renk: "goz", eklem: "bas", isiyan: true }),
      // Sırttaki kristaller
      { sekil: "koni", kenar: 4, boyut: [0.13, 0.28, 0.13], konum: [0, 0.1, 0], renk: "kristal", eklem: "ozel", isiyan: true },
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.09, 0.18, 0.09], konum: [0.13, 0.05, -0.03], donus: [0, 0, -0.5], renk: "kristal", eklem: "ozel", isiyan: true }),
      { sekil: "kutu", boyut: [0.16, 0.14, 0.2], konum: [0, 0, -0.06], renk: "koyu", eklem: "kuyruk" },
      ...bacaklar([{ sekil: "kutu", boyut: [0.18, 0.24, 0.2], konum: [0, -0.1, 0], renk: "koyu" }]),
    ],
    adimSikligi: 7,
    bacakGenligi: 0.4,
    ziplama: 0.02,
    yaricap: 0.38,
    boy: 0.82,
  },
};

// ---------------------------------------------------------------------------
// Çıngı: kuyruğunun ucunda alaz taşıyan, ince yapılı bir Kor yareni.
// Tek başına avlanır; yırtıcıdır, yaklaşana saldırır.
// ---------------------------------------------------------------------------
const CINGI: YarenTuru = {
  kimlik: "cingi",
  ad: "Çıngı",
  element: "kor",
  tanim: "Kuyruğundaki alaz hiç sönmez. Kuru yamaçlarda tek başına dolaşır, gece gözleri parlar.",
  huy: "Yırtıcı; yaklaşana meydan okur, yuvaya kolay girmez.",
  mizac: "yirtici",
  dolasma: "tekil",
  temel: { can: 58, saldiri: 12, savunma: 8, hiz: 11 },
  guc: {
    ad: "Alaz Dişi",
    guc: 16,
    bekleme: 5,
    menzil: 10,
    efekt: { bicim: "top", renk: [1, 0.45, 0.1], iz: [1, 0.8, 0.3] },
  },
  gorunum: {
    renkler: {
      govde: [0.21, 0.18, 0.2],
      karin: [0.44, 0.31, 0.27],
      alaz: [0.96, 0.45, 0.12],
      kivilcim: [1, 0.8, 0.3],
      goz: [1, 0.62, 0.2],
      dis: [0.95, 0.93, 0.85],
    },
    eklemler: {
      govde: [0, 0.4, 0],
      bas: [0, 0.1, 0.32],
      kuyruk: [0, 0.05, -0.3],
      ozel: [0, 0.27, -0.68],
      onSol: [-0.11, -0.1, 0.2],
      onSag: [0.11, -0.1, 0.2],
      arkaSol: [-0.11, -0.1, -0.2],
      arkaSag: [0.11, -0.1, -0.2],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "kuyruk" },
    parcalar: [
      { sekil: "kure", boyut: [0.3, 0.3, 0.7], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.27, 0.32, 0.3], konum: [0, 0.01, 0.2], renk: "govde" },
      { sekil: "kure", boyut: [0.2, 0.18, 0.5], konum: [0, -0.09, 0], renk: "karin" },
      ...cift({ sekil: "kutu", boyut: [0.04, 0.03, 0.3], konum: [0.08, 0.135, -0.02], donus: [0, 0.2, 0], renk: "alaz" }),
      // Baş: uzun burun, sivri kulaklar, iki diş
      { sekil: "kure", boyut: [0.24, 0.22, 0.26], konum: [0, 0.03, 0.04], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 5, boyut: [0.15, 0.26, 0.12], konum: [0, -0.02, 0.23], donus: [yarim, 0, 0], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.05, 0.04, 0.04], konum: [0, -0.02, 0.36], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.055, 0.035, 0.03], konum: [0.08, 0.06, 0.135], donus: [0, 0, 0.35], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.1, 0.24, 0.06], konum: [0.09, 0.2, -0.02], donus: [0, 0, -0.25], renk: "govde", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.055, 0.15, 0.04], konum: [0.09, 0.19, 0.005], donus: [0, 0, -0.25], renk: "alaz", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.025, 0.06, 0.025], konum: [0.04, -0.1, 0.25], donus: [Math.PI, 0, 0], renk: "dis", eklem: "bas" }),
      // Kuyruk ve ucundaki alaz
      { sekil: "koni", kenar: 6, boyut: [0.14, 0.44, 0.14], konum: [0, 0.1, -0.17], donus: [-1.1, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.17, 0.2, 0.17], konum: [0, 0, 0], renk: "alaz", eklem: "ozel", isiyan: true },
      { sekil: "koni", kenar: 5, boyut: [0.1, 0.17, 0.1], konum: [0, 0.14, 0], renk: "kivilcim", eklem: "ozel", isiyan: true },
      ...bacaklar([
        { sekil: "silindir", kenar: 5, boyut: [0.07, 0.26, 0.07], konum: [0, -0.13, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.09, 0.04, 0.12], konum: [0, -0.28, 0.02], renk: "karin" },
      ]),
    ],
    adimSikligi: 8,
    bacakGenligi: 0.75,
    ziplama: 0.05,
    yaricap: 0.28,
    boy: 0.88,
  },
};

/** Yabanda dolaşan türler. */
export const YABANIL_YARENLER = {
  pitrak: PITRAK,
  yelpir: YELPIR,
  tikir: TIKIR,
  cingi: CINGI,
} as const;
