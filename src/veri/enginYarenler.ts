import { bacaklar, cift, ikiBacak, kanatlar, yarim, type Parca, type YarenTuru } from "./yarenTuru";

// ===========================================================================
// Gökyüzünün ve açık denizin iri yarenleri.
// ===========================================================================

/** Kanadın üstündeki göz biçimli, ışıyan benek. */
function kanatBenegi(x: number, z: number, boy: number): Array<Omit<Parca, "eklem">> {
  return [
    { sekil: "kure", boyut: [boy, 0.05, boy], konum: [x, 0.03, z], renk: "benek" },
    { sekil: "kure", boyut: [boy * 0.5, 0.06, boy * 0.5], konum: [x, 0.05, z], renk: "isik", isiyan: true },
  ];
}

const EBRUKANAT: YarenTuru = {
  kimlik: "ebrukanat",
  ad: "Ebrukanat",
  element: "filiz",
  tanim: "Kanatları ebru gibi desenli dev bir pervane. Ormanın üstünde ağır ağır süzülür; kanat çırptığında ışıyan toz dökülür.",
  huy: "Sakin ve meraklıdır; ışığa gelir, ama kanadına dokunanı tozuyla sersemletir.",
  mizac: "dev",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 6,
  temel: { can: 180, saldiri: 14, savunma: 11, hiz: 8 },
  guc: {
    ad: "Ebru Tozu",
    guc: 23,
    bekleme: 7.5,
    menzil: 15,
    efekt: { bicim: "top", renk: [0.62, 0.9, 0.4], iz: [1, 0.86, 0.5] },
  },
  gorunum: {
    renkler: {
      govde: [0.42, 0.32, 0.22],
      tuy: [0.9, 0.86, 0.72],
      kanat: [0.36, 0.62, 0.34],
      kanatUcu: [0.86, 0.7, 0.3],
      benek: [0.18, 0.22, 0.34],
      isik: [0.7, 1, 0.75],
      anten: [0.95, 0.8, 0.45],
      goz: [0.1, 0.1, 0.14],
    },
    eklemler: {
      govde: [0, 1.0, 0],
      bas: [0, 0.2, 1.0],
      kuyruk: [0, -0.05, -0.8],
      kanatSol: [-0.35, 0.3, 0.1],
      kanatSag: [0.35, 0.3, 0.1],
      arkaSol: [-0.3, -0.35, 0.3],
      arkaSag: [0.3, -0.35, 0.3],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.9, 0.85, 1.7], konum: [0, 0, 0], renk: "govde" },
      // Göğüsteki tüy yakası
      { sekil: "kure", boyut: [1.15, 1.0, 0.9], konum: [0, 0.1, 0.55], renk: "tuy" },
      // Baş: iri gözler, tüy gibi iki anten
      { sekil: "kure", boyut: [0.62, 0.56, 0.6], konum: [0, 0, 0.1], renk: "govde", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.26, 0.28, 0.2], konum: [0.24, 0.06, 0.3], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.3, 1.1, 0.08], konum: [0.3, 0.6, 0.1], donus: [0.35, 0, -0.5], renk: "anten", eklem: "bas" }),
      // Karın: arkaya doğru incelen halkalı gövde
      { sekil: "koni", kenar: 7, boyut: [0.75, 1.9, 0.7], konum: [0, 0, -0.8], donus: [-yarim, 0, 0], renk: "tuy", eklem: "kuyruk" },
      { sekil: "silindir", kenar: 7, boyut: [0.66, 0.16, 0.62], konum: [0, 0, -0.45], donus: [yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "silindir", kenar: 7, boyut: [0.46, 0.16, 0.44], konum: [0, 0, -1.0], donus: [yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      // Kanatlar: geniş ön kanat, yuvarlak arka kanat, göz benekleri
      ...kanatlar([
        { sekil: "kure", boyut: [3.0, 0.07, 2.0], konum: [1.7, 0, 0.55], donus: [0, -0.3, 0], renk: "kanat" },
        { sekil: "kure", boyut: [1.5, 0.08, 1.1], konum: [2.7, 0.01, 0.9], donus: [0, -0.3, 0], renk: "kanatUcu" },
        { sekil: "kure", boyut: [2.0, 0.06, 1.8], konum: [1.2, -0.02, -0.75], donus: [0, 0.35, 0], renk: "kanatUcu" },
        ...kanatBenegi(1.9, 0.6, 0.8),
        ...kanatBenegi(1.3, -0.85, 0.6),
      ]),
      // İnce bacaklar
      ...ikiBacak([{ sekil: "silindir", kenar: 5, boyut: [0.09, 0.7, 0.09], konum: [0, -0.3, 0], renk: "govde" }]),
    ],
    adimSikligi: 3,
    bacakGenligi: 0.3,
    ziplama: 0.14,
    kanatGenligi: 0.6,
    kanatSikligi: 3.6,
    yaricap: 1.0,
    boy: 1.9,
  },
};

const AYAZKUS: YarenTuru = {
  kimlik: "ayazkus",
  ad: "Ayazkuş",
  element: "ayaz",
  tanim: "Yaylanın üstünde dönen iri bir yırtıcı. Tüylerinin ucu buz tutmuştur; süzüldüğü yerde hava bir anda soğur.",
  huy: "Sessiz ve sabırlıdır; yükseklerden izler, avını gördüğünde kar gibi sessizce iner.",
  mizac: "yirtici",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 7,
  temel: { can: 145, saldiri: 17, savunma: 11, hiz: 12 },
  guc: {
    ad: "Ayaz Kanadı",
    guc: 24,
    bekleme: 6.5,
    menzil: 16,
    efekt: { bicim: "hilal", renk: [0.72, 0.92, 1], iz: [1, 1, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.9, 0.93, 0.97],
      sirt: [0.5, 0.62, 0.76],
      tuy: [0.36, 0.46, 0.62],
      buz: [0.7, 0.95, 1],
      gaga: [0.3, 0.32, 0.4],
      pence: [0.26, 0.28, 0.34],
      goz: [1, 0.86, 0.3],
    },
    eklemler: {
      govde: [0, 1.2, 0],
      bas: [0, 0.62, 0.72],
      kuyruk: [0, -0.05, -0.85],
      ozel: [0, 0.3, -0.1],
      kanatSol: [-0.5, 0.35, 0.1],
      kanatSag: [0.5, 0.35, 0.1],
      arkaSol: [-0.32, -0.5, -0.05],
      arkaSag: [0.32, -0.5, -0.05],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [1.2, 1.3, 1.9], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [1.05, 0.7, 1.7], konum: [0, 0.36, -0.1], renk: "sirt" },
      // Baş: yuvarlak, yüz diski açık renk, kancalı gaga, buzdan sorguç
      { sekil: "kure", boyut: [0.86, 0.8, 0.8], konum: [0, 0, 0], renk: "sirt", eklem: "bas" },
      { sekil: "kure", boyut: [0.7, 0.62, 0.3], konum: [0, -0.02, 0.3], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.2, 0.36, 0.2], konum: [0, -0.12, 0.5], donus: [2.5, 0, 0], renk: "gaga", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.17, 0.17, 0.08], konum: [0.2, 0.06, 0.42], renk: "goz", eklem: "bas", isiyan: true }),
      { sekil: "koni", kenar: 4, boyut: [0.14, 0.6, 0.14], konum: [0, 0.3, -0.05], donus: [-0.5, 0, 0], renk: "buz", eklem: "ozel", isiyan: true },
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.11, 0.46, 0.11], konum: [0.2, 0.22, -0.02], donus: [-0.5, 0, -0.5], renk: "buz", eklem: "ozel", isiyan: true }),
      // Kanatlar: üç kat tüy, uçları buz
      ...kanatlar([
        { sekil: "kure", boyut: [2.2, 0.12, 1.3], konum: [1.1, 0, 0.1], renk: "sirt" },
        { sekil: "kure", boyut: [2.3, 0.08, 1.2], konum: [1.9, -0.02, -0.25], donus: [0, 0.2, 0], renk: "tuy" },
        { sekil: "kutu", boyut: [0.9, 0.05, 0.3], konum: [2.9, -0.02, 0.15], donus: [0, -0.15, 0], renk: "buz", isiyan: true },
        { sekil: "kutu", boyut: [0.8, 0.05, 0.28], konum: [2.85, -0.02, -0.2], donus: [0, 0.1, 0], renk: "buz", isiyan: true },
        { sekil: "kutu", boyut: [0.7, 0.05, 0.26], konum: [2.7, -0.02, -0.55], donus: [0, 0.35, 0], renk: "buz", isiyan: true },
      ]),
      // Yelpaze kuyruk
      { sekil: "kure", boyut: [0.5, 0.08, 1.3], konum: [0, 0, -0.6], renk: "tuy", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [0.42, 0.07, 1.2], konum: [0.36, 0, -0.5], donus: [0, 0.4, 0], renk: "sirt", eklem: "kuyruk" }),
      // Tüylü bacaklar, pençeler
      ...ikiBacak([
        { sekil: "kure", boyut: [0.4, 0.6, 0.4], konum: [0, -0.2, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.34, 0.12, 0.5], konum: [0, -0.62, 0.1], renk: "pence" },
      ]),
    ],
    adimSikligi: 3,
    bacakGenligi: 0.4,
    ziplama: 0.08,
    kanatGenligi: 0.5,
    kanatSikligi: 5.2,
    yaricap: 1.0,
    boy: 2.5,
  },
};

/** Kabuğun üstündeki küçük ada: kayalar, yosun ve tek bir ağaç. */
function kabukAdasi(): Parca[] {
  return [
    { sekil: "kure", boyut: [2.2, 0.36, 2.6], konum: [0, 0.78, -0.1], renk: "yosun" },
    { sekil: "koni", kenar: 5, boyut: [0.7, 0.8, 0.7], konum: [-0.75, 0.95, 0.7], donus: [0.1, 0.4, 0.15], renk: "kaya" },
    { sekil: "koni", kenar: 5, boyut: [0.5, 0.55, 0.5], konum: [0.8, 0.9, -0.9], donus: [-0.1, 1.1, -0.1], renk: "kaya" },
    // Ağaç
    { sekil: "silindir", kenar: 6, boyut: [0.2, 0.9, 0.2], konum: [0.25, 1.3, -0.1], renk: "kutuk" },
    { sekil: "koni", kenar: 6, boyut: [1.1, 1.0, 1.1], konum: [0.25, 2.0, -0.1], renk: "yaprak" },
    { sekil: "koni", kenar: 6, boyut: [0.8, 0.8, 0.8], konum: [0.25, 2.55, -0.1], renk: "yaprak" },
  ];
}

const ADABAGA: YarenTuru = {
  kimlik: "adabaga",
  ad: "Adabağa",
  element: "kaya",
  tanim: "Sırtında küçük bir ada taşıyan dev deniz kaplumbağası. Açık denizde öyle ağır yüzer ki kuşlar kabuğuna yuva yapar.",
  huy: "Yüzyıllık bir sabrı vardır; kimseye aldırmaz, ama kabuğuna çıkanı silkeleyip atar.",
  mizac: "dev",
  dolasma: "tekil",
  yasam: "su",
  temel: { can: 260, saldiri: 15, savunma: 16, hiz: 4 },
  guc: {
    ad: "Kabuk Çarkı",
    guc: 26,
    bekleme: 8.5,
    menzil: 14,
    efekt: { bicim: "cark", renk: [0.6, 0.52, 0.4], iz: [0.8, 0.95, 0.9] },
  },
  gorunum: {
    renkler: {
      kabuk: [0.4, 0.36, 0.28],
      kabukKenari: [0.56, 0.5, 0.36],
      deri: [0.36, 0.56, 0.5],
      karin: [0.86, 0.82, 0.62],
      yosun: [0.36, 0.6, 0.3],
      kaya: [0.56, 0.54, 0.5],
      kutuk: [0.42, 0.3, 0.2],
      yaprak: [0.26, 0.56, 0.28],
      gaga: [0.3, 0.3, 0.26],
      goz: [0.08, 0.08, 0.1],
    },
    eklemler: {
      govde: [0, 1.25, 0],
      bas: [0, -0.1, 2.3],
      kuyruk: [0, -0.3, -2.1],
      onSol: [-1.6, -0.45, 1.2],
      onSag: [1.6, -0.45, 1.2],
      arkaSol: [-1.4, -0.45, -1.4],
      arkaSag: [1.4, -0.45, -1.4],
    },
    parcalar: [
      { sekil: "kure", boyut: [3.6, 1.9, 4.4], konum: [0, 0, 0], renk: "kabuk" },
      { sekil: "kure", boyut: [3.9, 0.7, 4.7], konum: [0, -0.35, 0], renk: "kabukKenari" },
      { sekil: "kure", boyut: [3.2, 0.9, 4.0], konum: [0, -0.6, 0], renk: "karin" },
      ...kabukAdasi(),
      // Boyun ve baş
      { sekil: "silindir", kenar: 7, boyut: [0.8, 1.2, 0.8], konum: [0, -0.15, 1.9], donus: [yarim, 0, 0], renk: "deri" },
      { sekil: "kure", boyut: [1.1, 0.95, 1.3], konum: [0, 0, 0.3], renk: "deri", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.6, 0.5, 0.5], konum: [0, -0.1, 0.95], donus: [yarim + 0.2, 0, 0], renk: "gaga", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.2, 0.2, 0.14], konum: [0.42, 0.14, 0.62], renk: "goz", eklem: "bas" }),
      // Kürek ayaklar ve kısa kuyruk
      ...bacaklar([{ sekil: "kure", boyut: [1.0, 0.3, 1.9], konum: [0, -0.2, 0.3], renk: "deri" }]),
      { sekil: "koni", kenar: 5, boyut: [0.5, 0.9, 0.4], konum: [0, 0, -0.3], donus: [-yarim, 0, 0], renk: "deri", eklem: "kuyruk" },
    ],
    adimSikligi: 1.4,
    bacakGenligi: 0.45,
    ziplama: 0.06,
    yaricap: 1.9,
    boy: 3.1,
  },
};

/** Sudan çıkıp giren gövde kamburları ve sırt yüzgeçleri. */
function yilanKamburlari(): Parca[] {
  const parcalar: Parca[] = [];
  const kamburlar = [
    [0.9, 0.25, 1.5],
    [-0.9, 0.45, 1.7],
    [-2.7, 0.2, 1.5],
    [-4.3, -0.05, 1.2],
  ] as const;
  for (const [z, y, boy] of kamburlar) {
    parcalar.push({ sekil: "kure", boyut: [0.95, boy, 2.2], konum: [0, y, z], renk: "govde" });
    parcalar.push({ sekil: "kure", boyut: [0.7, boy * 0.7, 2.0], konum: [0, y - 0.3, z], renk: "karin" });
    parcalar.push({
      sekil: "koni",
      kenar: 4,
      boyut: [0.12, 0.8, 0.9],
      konum: [0, y + boy * 0.5 + 0.2, z],
      donus: [-0.35, 0, 0],
      renk: "yuzgec",
      isiyan: true,
    });
  }
  return parcalar;
}

const SUYILAN: YarenTuru = {
  kimlik: "suyilan",
  ad: "Suyılan",
  element: "dalga",
  tanim: "Açık denizin uzun gövdeli avcısı. Yüzerken sırtı sudan kambur kambur çıkar; sırt yüzgeçleri karanlıkta ışır.",
  huy: "Hırçındır; suyunu bulandıranı kovalar, kıyıya kadar peşini bırakmaz.",
  mizac: "yirtici",
  dolasma: "tekil",
  yasam: "su",
  temel: { can: 165, saldiri: 18, savunma: 11, hiz: 10 },
  guc: {
    ad: "Akıntı Hilali",
    guc: 25,
    bekleme: 6.5,
    menzil: 16,
    efekt: { bicim: "hilal", renk: [0.2, 0.7, 0.86], iz: [0.8, 1, 0.95] },
  },
  gorunum: {
    renkler: {
      govde: [0.12, 0.42, 0.46],
      karin: [0.86, 0.9, 0.7],
      yuzgec: [0.4, 1, 0.82],
      boynuz: [0.9, 0.88, 0.76],
      goz: [1, 0.8, 0.3],
      dis: [0.96, 0.95, 0.9],
    },
    eklemler: {
      govde: [0, 1.0, 1.2],
      bas: [0, 1.0, 2.2],
      kuyruk: [0, -0.2, -5.2],
    },
    parcalar: [
      ...yilanKamburlari(),
      // Yükselen boyun
      { sekil: "silindir", kenar: 7, boyut: [0.8, 1.7, 0.8], konum: [0, 0.6, 1.8], donus: [0.5, 0, 0], renk: "govde" },
      { sekil: "silindir", kenar: 7, boyut: [0.56, 1.5, 0.4], konum: [0, 0.5, 2.05], donus: [0.5, 0, 0], renk: "karin" },
      // Baş: uzun çene, geriye yatık iki boynuz, yanak yüzgeçleri
      { sekil: "kure", boyut: [0.9, 0.7, 1.3], konum: [0, 0, 0.3], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.74, 0.34, 1.1], konum: [0, -0.26, 0.4], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.16, 0.14, 0.08], konum: [0.32, 0.12, 0.66], donus: [0, 0, 0.3], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.1, 0.24, 0.1], konum: [0.2, -0.3, 0.86], donus: [Math.PI, 0, 0], renk: "dis", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 5, boyut: [0.16, 0.9, 0.16], konum: [0.28, 0.4, -0.3], donus: [-1.0, 0, -0.25], renk: "boynuz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.08, 0.7, 0.6], konum: [0.5, 0, -0.1], donus: [0, 0, -0.5], renk: "yuzgec", eklem: "bas", isiyan: true }),
      // Kuyruk yüzgeci
      { sekil: "koni", kenar: 6, boyut: [0.7, 1.6, 0.6], konum: [0, 0, -0.4], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.1, 1.5, 1.0], konum: [0, 0.1, -1.4], renk: "yuzgec", eklem: "kuyruk", isiyan: true },
    ],
    adimSikligi: 1.6,
    bacakGenligi: 0.3,
    ziplama: 0.12,
    yaricap: 1.3,
    boy: 2.6,
  },
};

/** Gökyüzünün ve açık denizin iri türleri. */
export const ENGIN_YARENLER = {
  ebrukanat: EBRUKANAT,
  ayazkus: AYAZKUS,
  adabaga: ADABAGA,
  suyilan: SUYILAN,
} as const;
