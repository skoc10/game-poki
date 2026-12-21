import { bacaklar, cift, ikiBacak, kanatlar, yarim, type Parca, type YarenTuru } from "./yarenTuru";

// ===========================================================================
// Dış Yaban'ın devleri: insandan iri, canı çok, darbesi ağır kara yarenleri.
// ===========================================================================

/** Sırt boyunca dizilen, arkaya doğru küçülen sivri kayalar. */
function sirtKayalari(renk: string, ucRengi: string): Parca[] {
  const kayalar: Parca[] = [];
  const dizi = [
    [0.75, 0.95, 0.9],
    [0.2, 1.25, 1.1],
    [-0.4, 1.05, 0.95],
    [-0.95, 0.7, 0.75],
  ] as const;
  dizi.forEach(([z, boy, en], sira) => {
    kayalar.push({
      sekil: "koni",
      kenar: 5,
      boyut: [en, boy, en],
      konum: [sira % 2 === 0 ? 0.12 : -0.12, 0.75 + boy * 0.4, z],
      donus: [-0.25, sira * 0.9, 0],
      renk: sira === 1 ? ucRengi : renk,
    });
  });
  return kayalar;
}

const DAGBAS: YarenTuru = {
  kimlik: "dagbas",
  ad: "Dağbaş",
  element: "kaya",
  tanim: "Sırtında küçük bir dağ taşır; üstünde yosun ve fidan biter. Yürüdüğünde yer titrer.",
  huy: "Ağırbaşlı bir dev; kendisine dokunulmadıkça kimseye bakmaz bile.",
  mizac: "dev",
  dolasma: "tekil",
  temel: { can: 190, saldiri: 16, savunma: 14, hiz: 4 },
  guc: {
    ad: "Heyelan",
    guc: 24,
    bekleme: 8,
    menzil: 13,
    efekt: { bicim: "top", renk: [0.55, 0.5, 0.44], iz: [0.84, 0.78, 0.66] },
  },
  gorunum: {
    renkler: {
      govde: [0.52, 0.48, 0.43],
      koyu: [0.36, 0.33, 0.31],
      acik: [0.72, 0.68, 0.6],
      yosun: [0.38, 0.56, 0.28],
      fidan: [0.26, 0.47, 0.24],
      boynuz: [0.9, 0.86, 0.74],
      kristal: [0.5, 0.95, 0.8],
      goz: [1, 0.84, 0.42],
    },
    eklemler: {
      govde: [0, 1.75, 0],
      bas: [0, -0.2, 1.55],
      kuyruk: [0, -0.1, -1.5],
      ozel: [0, 0.38, 0.42],
      onSol: [-0.75, -0.55, 0.9],
      onSag: [0.75, -0.55, 0.9],
      arkaSol: [-0.75, -0.55, -0.9],
      arkaSag: [0.75, -0.55, -0.9],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kutu", boyut: [2.2, 1.5, 2.9], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kutu", boyut: [1.9, 1.2, 2.2], konum: [0, 0.35, -0.1], donus: [0, 0.5, 0], renk: "koyu" },
      { sekil: "kure", boyut: [1.7, 0.5, 2.2], konum: [0, 0.78, 0], renk: "yosun" },
      { sekil: "kure", boyut: [1.6, 0.9, 2.3], konum: [0, -0.5, 0], renk: "acik" },
      ...sirtKayalari("koyu", "acik"),
      // Sırttaki iki fidan
      { sekil: "silindir", kenar: 5, boyut: [0.09, 0.5, 0.09], konum: [0.62, 1.15, 0.3], renk: "koyu" },
      { sekil: "koni", kenar: 6, boyut: [0.5, 0.8, 0.5], konum: [0.62, 1.7, 0.3], renk: "fidan" },
      { sekil: "koni", kenar: 6, boyut: [0.36, 0.6, 0.36], konum: [-0.6, 1.3, -0.7], renk: "fidan" },
      // Baş: geniş alın, kaş çıkıntısı, iki kısa boynuz, alında parlayan kristal
      { sekil: "kutu", boyut: [1.3, 1.05, 1.1], konum: [0, 0, 0.2], renk: "govde", eklem: "bas" },
      { sekil: "kutu", boyut: [1.42, 0.24, 0.5], konum: [0, 0.36, 0.52], renk: "koyu", eklem: "bas" },
      { sekil: "kutu", boyut: [1.05, 0.34, 0.6], konum: [0, -0.42, 0.42], renk: "acik", eklem: "bas" },
      ...cift({ sekil: "kutu", boyut: [0.22, 0.14, 0.06], konum: [0.34, 0.1, 0.77], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "koni", kenar: 5, boyut: [0.3, 0.75, 0.3], konum: [0.62, 0.6, 0.1], donus: [0.3, 0, -0.55], renk: "boynuz", eklem: "bas" }),
      { sekil: "koni", kenar: 4, boyut: [0.3, 0.5, 0.3], konum: [0, 0.2, 0], renk: "kristal", eklem: "ozel", isiyan: true },
      // Kuyruk: topuz gibi bir kaya
      { sekil: "kutu", boyut: [0.5, 0.45, 0.8], konum: [0, 0, -0.3], renk: "koyu", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.7, 0.65, 0.7], konum: [0, 0, -0.85], renk: "govde", eklem: "kuyruk" },
      ...bacaklar([
        { sekil: "kutu", boyut: [0.72, 1.0, 0.78], konum: [0, -0.5, 0], renk: "koyu" },
        { sekil: "kutu", boyut: [0.84, 0.3, 0.95], konum: [0, -1.05, 0.06], renk: "acik" },
      ]),
    ],
    adimSikligi: 1.9,
    bacakGenligi: 0.36,
    ziplama: 0.07,
    yaricap: 1.35,
    boy: 3.1,
  },
};

const ULUKOK: YarenTuru = {
  kimlik: "ulukok",
  ad: "Ulukök",
  element: "filiz",
  tanim: "Yürüyen bir ulu ağaç. Durduğunda ormandaki öbür ağaçlardan ayırt edilmez; dallarına kuşlar konar.",
  huy: "Sabırlı bir dev; ormanını korur, baltayla gelene köklerini gösterir.",
  mizac: "dev",
  dolasma: "tekil",
  temel: { can: 210, saldiri: 15, savunma: 12, hiz: 4 },
  guc: {
    ad: "Kök Mızrağı",
    guc: 23,
    bekleme: 7.5,
    menzil: 14,
    efekt: { bicim: "diken", renk: [0.45, 0.33, 0.2], iz: [0.62, 0.86, 0.38] },
  },
  gorunum: {
    renkler: {
      govde: [0.43, 0.31, 0.2],
      koyu: [0.3, 0.21, 0.14],
      acik: [0.62, 0.49, 0.33],
      yaprak: [0.3, 0.55, 0.24],
      yaprakAcik: [0.5, 0.72, 0.3],
      meyve: [0.98, 0.72, 0.28],
      goz: [0.75, 1, 0.5],
    },
    eklemler: {
      govde: [0, 1.5, 0],
      bas: [0, 1.25, 0.1],
      ozel: [0, 2.35, 0],
      onSol: [-0.5, -0.45, 0.42],
      onSag: [0.5, -0.45, 0.42],
      arkaSol: [-0.5, -0.45, -0.42],
      arkaSag: [0.5, -0.45, -0.42],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      // Gövde: kalın bir kütük, belinde kabuk kuşağı
      { sekil: "silindir", kenar: 8, boyut: [1.25, 2.2, 1.25], konum: [0, 0.3, 0], renk: "govde" },
      { sekil: "silindir", kenar: 8, boyut: [1.4, 0.45, 1.4], konum: [0, -0.55, 0], renk: "koyu" },
      { sekil: "kure", boyut: [0.7, 1.3, 0.3], konum: [0, 0.2, 0.52], renk: "acik" },
      // Dal kollar
      ...cift({ sekil: "silindir", kenar: 6, boyut: [0.32, 1.5, 0.32], konum: [0.95, 0.55, 0.1], donus: [0.25, 0, -1.0], renk: "govde" }),
      ...cift({ sekil: "kure", boyut: [0.85, 0.7, 0.85], konum: [1.62, 0.98, 0.3], renk: "yaprak" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.16, 0.5, 0.16], konum: [1.5, 0.35, 0.42], donus: [Math.PI * 0.8, 0, 0], renk: "koyu" }),
      // Yüz: kovuk gibi ağız, parlayan gözler, kaş dalları
      { sekil: "silindir", kenar: 8, boyut: [1.05, 0.7, 1.05], konum: [0, 0, 0], renk: "govde", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.2, 0.26, 0.08], konum: [0.25, 0.04, 0.5], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "kutu", boyut: [0.4, 0.1, 0.14], konum: [0.26, 0.26, 0.5], donus: [0, 0, 0.3], renk: "koyu", eklem: "bas" }),
      { sekil: "kure", boyut: [0.34, 0.2, 0.1], konum: [0, -0.22, 0.52], renk: "koyu", eklem: "bas" },
      // Taç: nabız gibi atan yapraklı tepe ve meyveler
      { sekil: "kure", boyut: [2.5, 1.6, 2.5], konum: [0, 0.35, 0], renk: "yaprak", eklem: "ozel" },
      { sekil: "kure", boyut: [1.7, 1.3, 1.7], konum: [0.35, 1.0, 0.2], renk: "yaprakAcik", eklem: "ozel" },
      { sekil: "kure", boyut: [1.3, 1.0, 1.3], konum: [-0.7, 0.55, -0.4], renk: "yaprakAcik", eklem: "ozel" },
      { sekil: "kure", boyut: [0.26, 0.26, 0.26], konum: [0.75, -0.1, 0.9], renk: "meyve", eklem: "ozel", isiyan: true },
      { sekil: "kure", boyut: [0.22, 0.22, 0.22], konum: [-0.85, 0.05, 0.7], renk: "meyve", eklem: "ozel", isiyan: true },
      // Kök bacaklar
      ...bacaklar([
        { sekil: "silindir", kenar: 6, boyut: [0.48, 0.9, 0.48], konum: [0, -0.45, 0], renk: "koyu" },
        { sekil: "koni", kenar: 5, boyut: [0.62, 0.5, 0.9], konum: [0, -0.86, 0.22], donus: [yarim * 0.8, 0, 0], renk: "govde" },
      ]),
    ],
    adimSikligi: 1.8,
    bacakGenligi: 0.3,
    ziplama: 0.06,
    yaricap: 1.05,
    boy: 4.6,
  },
};

const GURBUZ: YarenTuru = {
  kimlik: "gurbuz",
  ad: "Gürbuz",
  element: "firtina",
  tanim: "Boynuzları arasında şimşek çakar. Sürüsü koşmaya başladığında ova gök gürültüsüyle dolar.",
  huy: "Yırtıcı ve öfkeli; otlağına gireni sürüce kovalar.",
  mizac: "yirtici",
  dolasma: "suru",
  temel: { can: 124, saldiri: 15, savunma: 11, hiz: 9 },
  guc: {
    ad: "Gök Gürlemesi",
    guc: 20,
    bekleme: 6.5,
    menzil: 12,
    efekt: { bicim: "hilal", renk: [0.72, 0.6, 1], iz: [1, 0.98, 0.7] },
  },
  gorunum: {
    renkler: {
      govde: [0.3, 0.27, 0.4],
      yele: [0.5, 0.44, 0.68],
      karin: [0.68, 0.64, 0.8],
      boynuz: [1, 0.95, 0.6],
      toynak: [0.16, 0.14, 0.2],
      goz: [1, 0.96, 0.55],
    },
    eklemler: {
      govde: [0, 1.25, 0],
      bas: [0, 0.05, 1.05],
      kuyruk: [0, 0.2, -1.05],
      ozel: [0, 0.55, 0.15],
      onSol: [-0.42, -0.45, 0.6],
      onSag: [0.42, -0.45, 0.6],
      arkaSol: [-0.38, -0.45, -0.65],
      arkaSag: [0.38, -0.45, -0.65],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [1.25, 1.2, 2.1], konum: [0, 0, 0], renk: "govde" },
      // Kambur ve yele
      { sekil: "kure", boyut: [1.2, 1.3, 1.15], konum: [0, 0.42, 0.5], renk: "yele" },
      { sekil: "kure", boyut: [0.9, 0.7, 1.5], konum: [0, -0.3, 0], renk: "karin" },
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.26, 0.5, 0.26], konum: [0.22, 1.05, 0.5], donus: [-0.4, 0, -0.3], renk: "yele" }),
      // Baş: aşağı eğik, geniş alınlı, ışıyan iki kavisli boynuz
      { sekil: "kutu", boyut: [0.7, 0.72, 0.8], konum: [0, -0.1, 0.25], donus: [0.35, 0, 0], renk: "govde", eklem: "bas" },
      { sekil: "kutu", boyut: [0.5, 0.34, 0.34], konum: [0, -0.42, 0.56], donus: [0.35, 0, 0], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.12, 0.1, 0.06], konum: [0.24, 0.02, 0.6], renk: "goz", eklem: "bas", isiyan: true }),
      { sekil: "kure", boyut: [0.8, 0.5, 0.5], konum: [0, 0.3, 0.05], renk: "yele", eklem: "bas" },
      ...cift({ sekil: "silindir", kenar: 5, boyut: [0.16, 0.6, 0.16], konum: [0.62, 0.38, 0.1], donus: [0, 0, -1.2], renk: "boynuz", eklem: "ozel", isiyan: true }),
      ...cift({ sekil: "koni", kenar: 5, boyut: [0.16, 0.6, 0.16], konum: [0.95, 0.72, 0.1], donus: [0, 0, 0.15], renk: "boynuz", eklem: "ozel", isiyan: true }),
      // Kuyruk: ucu püsküllü
      { sekil: "silindir", kenar: 5, boyut: [0.1, 0.8, 0.1], konum: [0, -0.3, -0.12], donus: [0.3, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.26, 0.36, 0.26], konum: [0, -0.74, -0.26], renk: "yele", eklem: "kuyruk" },
      ...bacaklar([
        { sekil: "silindir", kenar: 6, boyut: [0.3, 0.75, 0.3], konum: [0, -0.35, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.3, 0.16, 0.36], konum: [0, -0.74, 0.03], renk: "toynak" },
      ]),
    ],
    adimSikligi: 3.2,
    bacakGenligi: 0.6,
    ziplama: 0.1,
    yaricap: 0.85,
    boy: 2.3,
  },
};

const KARLAN: YarenTuru = {
  kimlik: "karlan",
  ad: "Karlan",
  element: "ayaz",
  tanim: "Yaylanın karlı doruklarında yaşar. Kalın postunun altında buzdan dişler ve sırtında buz dikitleri taşır.",
  huy: "Yalnız bir dev; tipide yolunu şaşıranı sırtında köye indirdiği anlatılır.",
  mizac: "dev",
  dolasma: "tekil",
  temel: { can: 200, saldiri: 15, savunma: 13, hiz: 4 },
  guc: {
    ad: "Çığ Topu",
    guc: 24,
    bekleme: 8,
    menzil: 13,
    efekt: { bicim: "top", renk: [0.86, 0.94, 1], iz: [0.6, 0.86, 1] },
  },
  gorunum: {
    renkler: {
      post: [0.92, 0.94, 0.97],
      golge: [0.72, 0.79, 0.88],
      deri: [0.42, 0.5, 0.62],
      buz: [0.6, 0.9, 1],
      goz: [0.14, 0.18, 0.3],
      burun: [0.24, 0.28, 0.4],
    },
    eklemler: {
      govde: [0, 1.7, 0],
      bas: [0, 0.2, 1.35],
      kuyruk: [0, 0.1, -1.4],
      ozel: [0, 0.95, -0.2],
      onSol: [-0.68, -0.6, 0.8],
      onSag: [0.68, -0.6, 0.8],
      arkaSol: [-0.68, -0.6, -0.85],
      arkaSag: [0.68, -0.6, -0.85],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      { sekil: "kure", boyut: [2.3, 2.0, 3.1], konum: [0, 0, 0], renk: "post" },
      { sekil: "kure", boyut: [2.1, 1.7, 1.9], konum: [0, 0.3, 0.7], renk: "post" },
      { sekil: "kure", boyut: [1.9, 1.0, 2.6], konum: [0, -0.62, 0], renk: "golge" },
      // Baş: kısa burun, sarkık kulaklar, iki buz diş
      { sekil: "kure", boyut: [1.3, 1.25, 1.2], konum: [0, 0, 0.25], renk: "post", eklem: "bas" },
      { sekil: "kutu", boyut: [0.7, 0.5, 0.55], konum: [0, -0.28, 0.82], renk: "deri", eklem: "bas" },
      { sekil: "kure", boyut: [0.3, 0.2, 0.16], konum: [0, -0.14, 1.1], renk: "burun", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.16, 0.18, 0.08], konum: [0.36, 0.14, 0.74], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.2, 0.7, 0.5], konum: [0.68, -0.1, 0.1], donus: [0, 0, 0.3], renk: "golge", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 5, boyut: [0.22, 1.0, 0.22], konum: [0.34, -0.62, 1.0], donus: [Math.PI * 0.72, 0, 0], renk: "buz", eklem: "bas", isiyan: true }),
      // Sırttaki buz dikitleri
      { sekil: "koni", kenar: 4, boyut: [0.46, 1.05, 0.46], konum: [0, 0.4, 0.2], renk: "buz", eklem: "ozel", isiyan: true },
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.32, 0.7, 0.32], konum: [0.42, 0.22, -0.3], donus: [0, 0, -0.4], renk: "buz", eklem: "ozel", isiyan: true }),
      { sekil: "koni", kenar: 4, boyut: [0.3, 0.6, 0.3], konum: [0, 0.2, -0.75], donus: [-0.4, 0, 0], renk: "buz", eklem: "ozel", isiyan: true },
      { sekil: "kure", boyut: [0.5, 0.5, 0.6], konum: [0, 0, -0.15], renk: "post", eklem: "kuyruk" },
      ...bacaklar([
        { sekil: "silindir", kenar: 7, boyut: [0.7, 1.05, 0.7], konum: [0, -0.5, 0], renk: "post" },
        { sekil: "kutu", boyut: [0.74, 0.24, 0.84], konum: [0, -1.0, 0.06], renk: "deri" },
      ]),
    ],
    adimSikligi: 1.9,
    bacakGenligi: 0.34,
    ziplama: 0.08,
    yaricap: 1.3,
    boy: 3.2,
  },
};

// ===========================================================================
// Deniz yarenleri: suda yüzer, kıyıya çıkıp karada da dövüşür.
// ===========================================================================

const YUNSU: YarenTuru = {
  kimlik: "yunsu",
  ad: "Yunsu",
  element: "dalga",
  tanim: "Koyun sığ sularında sürü halinde oynar. Dalgaların üstünden atlar, kayıkların peşine takılır.",
  huy: "Uysal ve oyuncu; kıyıdaki herkesi yüzmeye çağırır.",
  mizac: "uysal",
  dolasma: "suru",
  yasam: "su",
  temel: { can: 62, saldiri: 10, savunma: 9, hiz: 12 },
  guc: {
    ad: "Köpük Topu",
    guc: 14,
    bekleme: 4.5,
    menzil: 12,
    efekt: { bicim: "top", renk: [0.45, 0.8, 0.95], iz: [0.92, 0.98, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.3, 0.62, 0.82],
      karin: [0.93, 0.97, 0.98],
      yuzgec: [0.2, 0.44, 0.7],
      ibik: [1, 0.8, 0.5],
      goz: [0.08, 0.1, 0.2],
    },
    eklemler: {
      govde: [0, 0.34, 0],
      bas: [0, 0.04, 0.36],
      kuyruk: [0, 0, -0.44],
      ozel: [0, 0.2, 0.02],
      onSol: [-0.2, -0.1, 0.16],
      onSag: [0.2, -0.1, 0.16],
      arkaSol: [-0.14, -0.1, -0.24],
      arkaSag: [0.14, -0.1, -0.24],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [0.44, 0.44, 0.95], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.36, 0.3, 0.8], konum: [0, -0.09, 0.02], renk: "karin" },
      { sekil: "koni", kenar: 4, boyut: [0.06, 0.26, 0.3], konum: [0, 0.26, -0.08], donus: [-0.5, 0, 0], renk: "yuzgec" },
      // Baş: kısa gaga burun, iri gözler, alnında kıvrık ibik
      { sekil: "kure", boyut: [0.36, 0.34, 0.36], konum: [0, 0, 0.05], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.2, 0.14, 0.26], konum: [0, -0.07, 0.23], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.08, 0.09, 0.04], konum: [0.13, 0.04, 0.17], renk: "goz", eklem: "bas" }),
      { sekil: "koni", kenar: 5, boyut: [0.1, 0.2, 0.1], konum: [0, 0.08, 0], donus: [-0.5, 0, 0], renk: "ibik", eklem: "ozel", isiyan: true },
      // Kuyruk: yatay iki loplu
      { sekil: "koni", kenar: 6, boyut: [0.2, 0.34, 0.16], konum: [0, 0, -0.12], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [0.3, 0.05, 0.2], konum: [0.13, 0, -0.34], donus: [0, 0.5, 0], renk: "yuzgec", eklem: "kuyruk" }),
      // Yüzgeç ayaklar
      ...bacaklar([{ sekil: "kure", boyut: [0.14, 0.2, 0.24], konum: [0, -0.1, 0.03], renk: "yuzgec" }]),
    ],
    adimSikligi: 9,
    bacakGenligi: 0.7,
    ziplama: 0.06,
    yaricap: 0.3,
    boy: 0.66,
  },
};

const KITIR: YarenTuru = {
  kimlik: "kitir",
  ad: "Kıtır",
  element: "kaya",
  tanim: "Kabuğu kıyı kayalarından ayırt edilmez. Gelgitte kumsala çıkar, kıskaçlarıyla çakıl kırar.",
  huy: "İnatçı; yan yan yürür ama hiç geri adım atmaz.",
  mizac: "inatci",
  dolasma: "tekil",
  yasam: "su",
  temel: { can: 86, saldiri: 12, savunma: 16, hiz: 6 },
  guc: {
    ad: "Kıskaç Makası",
    guc: 17,
    bekleme: 6,
    menzil: 9,
    efekt: { bicim: "hilal", renk: [0.9, 0.55, 0.4], iz: [1, 0.86, 0.7] },
  },
  gorunum: {
    renkler: {
      kabuk: [0.78, 0.4, 0.3],
      koyu: [0.56, 0.26, 0.22],
      karin: [0.96, 0.86, 0.72],
      midye: [0.58, 0.62, 0.6],
      goz: [0.1, 0.08, 0.1],
      sap: [0.9, 0.6, 0.45],
    },
    eklemler: {
      govde: [0, 0.3, 0],
      bas: [0, 0.12, 0.26],
      ozel: [0, 0.2, -0.05],
      onSol: [-0.4, -0.08, 0.14],
      onSag: [0.4, -0.08, 0.14],
      arkaSol: [-0.4, -0.08, -0.14],
      arkaSag: [0.4, -0.08, -0.14],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      { sekil: "kure", boyut: [0.95, 0.42, 0.7], konum: [0, 0, 0], renk: "kabuk" },
      { sekil: "kure", boyut: [0.8, 0.26, 0.56], konum: [0, -0.1, 0.02], renk: "karin" },
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.16, 0.2, 0.16], konum: [0.34, 0.16, -0.12], donus: [0, 0, -0.5], renk: "koyu" }),
      // Kıskaçlar: önde iki iri pens
      ...cift({ sekil: "silindir", kenar: 5, boyut: [0.14, 0.34, 0.14], konum: [0.42, 0.02, 0.34], donus: [yarim, 0, -0.5], renk: "koyu" }),
      ...cift({ sekil: "kure", boyut: [0.3, 0.26, 0.4], konum: [0.5, 0.06, 0.62], renk: "kabuk" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.12, 0.26, 0.1], konum: [0.44, 0.1, 0.86], donus: [yarim, 0, 0], renk: "karin" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.1, 0.22, 0.08], konum: [0.58, 0, 0.84], donus: [yarim, 0, 0], renk: "karin" }),
      // Saplı gözler
      ...cift({ sekil: "silindir", kenar: 5, boyut: [0.05, 0.2, 0.05], konum: [0.12, 0.08, 0.02], renk: "sap", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.11, 0.11, 0.11], konum: [0.12, 0.21, 0.03], renk: "goz", eklem: "bas" }),
      // Kabuğa yapışmış midyeler
      { sekil: "koni", kenar: 5, boyut: [0.2, 0.16, 0.2], konum: [0.1, 0.02, 0], renk: "midye", eklem: "ozel" },
      { sekil: "koni", kenar: 5, boyut: [0.14, 0.12, 0.14], konum: [-0.16, 0, 0.1], renk: "midye", eklem: "ozel" },
      ...bacaklar([
        { sekil: "silindir", kenar: 4, boyut: [0.08, 0.3, 0.08], konum: [0, -0.1, 0], renk: "koyu" },
      ]),
    ],
    adimSikligi: 12,
    bacakGenligi: 0.5,
    ziplama: 0.02,
    yaricap: 0.48,
    boy: 0.62,
  },
};

const BUZGAN: YarenTuru = {
  kimlik: "buzgan",
  ad: "Buzgan",
  element: "ayaz",
  tanim: "Kuzeyin soğuk kıyılarında yaşar. Alnındaki buz boynuzuyla denizin yüzünü dondurup üstünde güneşlenir.",
  huy: "Ürkek ama meraklı; uzaktan izler, yaklaşınca suya dalar.",
  mizac: "urkek",
  dolasma: "suru",
  yasam: "su",
  temel: { can: 80, saldiri: 11, savunma: 11, hiz: 9 },
  guc: {
    ad: "Buz Dikeni",
    guc: 15,
    bekleme: 5,
    menzil: 12,
    efekt: { bicim: "diken", renk: [0.62, 0.88, 1], iz: [0.94, 0.98, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.84, 0.9, 0.96],
      benek: [0.56, 0.68, 0.82],
      karin: [0.98, 0.99, 1],
      buz: [0.55, 0.9, 1],
      goz: [0.08, 0.1, 0.18],
      burun: [0.2, 0.22, 0.3],
    },
    eklemler: {
      govde: [0, 0.4, 0],
      bas: [0, 0.14, 0.5],
      kuyruk: [0, -0.08, -0.6],
      ozel: [0, 0.26, 0.14],
      onSol: [-0.3, -0.18, 0.22],
      onSag: [0.3, -0.18, 0.22],
      arkaSol: [-0.2, -0.18, -0.4],
      arkaSag: [0.2, -0.18, -0.4],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [0.72, 0.68, 1.3], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.6, 0.46, 1.1], konum: [0, -0.14, 0.02], renk: "karin" },
      { sekil: "kure", boyut: [0.3, 0.1, 0.4], konum: [0.1, 0.3, -0.1], renk: "benek" },
      { sekil: "kure", boyut: [0.2, 0.08, 0.26], konum: [-0.14, 0.28, 0.24], renk: "benek" },
      // Baş: tombul yanaklar, bıyık yerine iki küçük buz, alında boynuz
      { sekil: "kure", boyut: [0.5, 0.46, 0.48], konum: [0, 0, 0.06], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.34, 0.22, 0.24], konum: [0, -0.1, 0.24], renk: "karin", eklem: "bas" },
      { sekil: "kure", boyut: [0.09, 0.07, 0.06], konum: [0, -0.04, 0.36], renk: "burun", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.09, 0.1, 0.05], konum: [0.16, 0.06, 0.22], renk: "goz", eklem: "bas" }),
      { sekil: "koni", kenar: 5, boyut: [0.14, 0.4, 0.14], konum: [0, 0.14, 0], donus: [0.5, 0, 0], renk: "buz", eklem: "ozel", isiyan: true },
      { sekil: "koni", kenar: 6, boyut: [0.3, 0.4, 0.2], konum: [0, 0, -0.12], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [0.3, 0.06, 0.24], konum: [0.14, 0, -0.36], donus: [0, 0.5, 0], renk: "benek", eklem: "kuyruk" }),
      ...bacaklar([{ sekil: "kure", boyut: [0.2, 0.26, 0.36], konum: [0, -0.12, 0.05], renk: "benek" }]),
    ],
    adimSikligi: 7,
    bacakGenligi: 0.6,
    ziplama: 0.07,
    yaricap: 0.44,
    boy: 0.86,
  },
};

/** Devin sırtı boyunca dizilen yelken yüzgeçler. */
function sirtYelkenleri(): Parca[] {
  return [1.3, 0.5, -0.4, -1.3].map((z, sira) => ({
    sekil: "koni" as const,
    kenar: 4,
    boyut: [0.14, 0.9 - sira * 0.12, 0.8] as const,
    konum: [0, 1.15 - sira * 0.08, z] as const,
    donus: [-0.45, 0, 0] as const,
    renk: "yelken",
  }));
}

const DERINBEY: YarenTuru = {
  kimlik: "derinbey",
  ad: "Derinbey",
  element: "dalga",
  tanim: "Koyun en derin yerinde yaşayan dev. Alnındaki fener karanlık suyu aydınlatır; soluk aldığında deniz kabarır.",
  huy: "Denizin beyi; koyuna giren tekneyi sessizce izler, kıyıya vuranı geri iter.",
  mizac: "dev",
  dolasma: "tekil",
  yasam: "su",
  temel: { can: 240, saldiri: 17, savunma: 12, hiz: 6 },
  guc: {
    ad: "Girdap Çarkı",
    guc: 26,
    bekleme: 8,
    menzil: 15,
    efekt: { bicim: "cark", renk: [0.16, 0.46, 0.8], iz: [0.72, 0.94, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.14, 0.26, 0.46],
      karin: [0.82, 0.9, 0.93],
      yelken: [0.2, 0.52, 0.7],
      yuzgec: [0.1, 0.2, 0.36],
      fener: [0.6, 1, 0.9],
      goz: [0.75, 1, 0.9],
      dis: [0.96, 0.95, 0.88],
    },
    eklemler: {
      govde: [0, 1.25, 0],
      bas: [0, 0.05, 2.1],
      kuyruk: [0, 0, -2.4],
      ozel: [0, 1.25, 0.75],
      onSol: [-1.0, -0.55, 1.0],
      onSag: [1.0, -0.55, 1.0],
      arkaSol: [-0.8, -0.55, -1.3],
      arkaSag: [0.8, -0.55, -1.3],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [2.3, 2.3, 5.4], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [2.0, 1.6, 4.8], konum: [0, -0.45, 0.1], renk: "karin" },
      ...sirtYelkenleri(),
      // Baş: geniş çene, alt dişler, parlayan gözler, alında fener sapı
      { sekil: "kure", boyut: [2.0, 1.8, 2.2], konum: [0, 0, 0.3], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [1.8, 0.9, 2.0], konum: [0, -0.55, 0.42], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.3, 0.24, 0.12], konum: [0.7, 0.22, 1.0], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.16, 0.34, 0.16], konum: [0.36, -0.28, 1.28], renk: "dis", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.14, 0.28, 0.14], konum: [0.72, -0.26, 1.02], renk: "dis", eklem: "bas" }),
      { sekil: "silindir", kenar: 5, boyut: [0.1, 0.9, 0.1], konum: [0, -0.4, -0.18], donus: [0.6, 0, 0], renk: "yuzgec", eklem: "ozel" },
      { sekil: "kure", boyut: [0.42, 0.42, 0.42], konum: [0, 0.1, 0.12], renk: "fener", eklem: "ozel", isiyan: true },
      // Kuyruk: gövdeden incelen sap, ucunda geniş yatay yüzgeç
      { sekil: "koni", kenar: 7, boyut: [1.3, 2.2, 1.2], konum: [0, 0, -0.8], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [1.7, 0.2, 1.1], konum: [0.75, 0, -2.0], donus: [0, 0.55, 0], renk: "yuzgec", eklem: "kuyruk" }),
      // Kürek yüzgeçler
      ...bacaklar([{ sekil: "kure", boyut: [0.6, 0.9, 1.4], konum: [0, -0.4, 0.2], renk: "yuzgec" }]),
    ],
    adimSikligi: 1.6,
    bacakGenligi: 0.5,
    ziplama: 0.1,
    yaricap: 1.5,
    boy: 2.9,
  },
};

// ===========================================================================
// Uçan yarenler: havada süzülür, dövüşürken alçalır.
// ===========================================================================

const CIRPI: YarenTuru = {
  kimlik: "cirpi",
  ad: "Çırpı",
  element: "firtina",
  tanim: "Avuç içi kadar bir fırtına kuşu. Sürüsü havada döndükçe küçük hortumlar oluşur.",
  huy: "Ürkek ve gürültücü; biri havalanınca hepsi havalanır.",
  mizac: "urkek",
  dolasma: "suru",
  yasam: "hava",
  ucus: 2.3,
  temel: { can: 44, saldiri: 9, savunma: 6, hiz: 14 },
  guc: {
    ad: "Yel Kırbacı",
    guc: 12,
    bekleme: 4,
    menzil: 12,
    efekt: { bicim: "hilal", renk: [0.7, 0.9, 1], iz: [0.96, 1, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.52, 0.72, 0.9],
      karin: [0.97, 0.98, 1],
      kanat: [0.3, 0.46, 0.76],
      uc: [1, 0.9, 0.5],
      gaga: [1, 0.72, 0.3],
      goz: [0.08, 0.1, 0.2],
    },
    eklemler: {
      govde: [0, 0.26, 0],
      bas: [0, 0.14, 0.14],
      kuyruk: [0, 0.02, -0.18],
      kanatSol: [-0.13, 0.08, 0],
      kanatSag: [0.13, 0.08, 0],
      arkaSol: [-0.07, -0.14, 0],
      arkaSag: [0.07, -0.14, 0],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.3, 0.3, 0.38], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.24, 0.22, 0.3], konum: [0, -0.05, 0.04], renk: "karin" },
      { sekil: "kure", boyut: [0.24, 0.22, 0.22], konum: [0, 0.02, 0.03], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.08, 0.12, 0.07], konum: [0, -0.01, 0.16], donus: [yarim, 0, 0], renk: "gaga", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.055, 0.06, 0.03], konum: [0.08, 0.04, 0.1], renk: "goz", eklem: "bas" }),
      { sekil: "koni", kenar: 4, boyut: [0.06, 0.16, 0.08], konum: [0, 0.14, -0.04], donus: [-0.6, 0, 0], renk: "uc", eklem: "bas" },
      ...kanatlar([
        { sekil: "kure", boyut: [0.42, 0.04, 0.24], konum: [0.2, 0, 0], renk: "kanat" },
        { sekil: "kure", boyut: [0.2, 0.035, 0.16], konum: [0.42, 0, -0.03], renk: "uc" },
      ]),
      { sekil: "kure", boyut: [0.12, 0.03, 0.3], konum: [0, 0, -0.14], renk: "kanat", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [0.08, 0.03, 0.24], konum: [0.07, 0, -0.12], donus: [0, 0.4, 0], renk: "uc", eklem: "kuyruk" }),
      ...ikiBacak([{ sekil: "silindir", kenar: 4, boyut: [0.03, 0.12, 0.03], konum: [0, -0.05, 0], renk: "gaga" }]),
    ],
    adimSikligi: 12,
    bacakGenligi: 0.3,
    ziplama: 0.03,
    kanatGenligi: 0.75,
    kanatSikligi: 17,
    yaricap: 0.22,
    boy: 0.5,
  },
};

const KORKANAT: YarenTuru = {
  kimlik: "korkanat",
  ad: "Korkanat",
  element: "kor",
  tanim: "Kömür karası gövdesi, kor gibi yanan kanat zarları vardır. Yüksek kayalıklarda yuva yapar; kanat çırpınca kıvılcım yağar.",
  huy: "Gururlu bir yırtıcı; göğü kendinin sayar, yuvasına yaklaşana pike yapar.",
  mizac: "yirtici",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 5,
  temel: { can: 150, saldiri: 18, savunma: 12, hiz: 11 },
  guc: {
    ad: "Kor Seli",
    guc: 25,
    bekleme: 7,
    menzil: 16,
    efekt: { bicim: "top", renk: [1, 0.42, 0.1], iz: [1, 0.82, 0.3] },
  },
  gorunum: {
    renkler: {
      govde: [0.17, 0.15, 0.18],
      pul: [0.3, 0.24, 0.27],
      karin: [0.5, 0.2, 0.16],
      zar: [0.95, 0.4, 0.1],
      zarUcu: [1, 0.78, 0.25],
      ibik: [1, 0.6, 0.16],
      gaga: [0.86, 0.8, 0.68],
      goz: [1, 0.9, 0.4],
    },
    eklemler: {
      govde: [0, 1.25, 0],
      bas: [0, 1.0, 1.0],
      kuyruk: [0, 0.05, -1.1],
      ozel: [0, 0.4, -0.15],
      kanatSol: [-0.5, 0.42, 0.15],
      kanatSag: [0.5, 0.42, 0.15],
      arkaSol: [-0.36, -0.5, -0.1],
      arkaSag: [0.36, -0.5, -0.1],
    },
    ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
    parcalar: [
      { sekil: "kure", boyut: [1.15, 1.2, 2.3], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.85, 0.8, 1.7], konum: [0, -0.3, 0.1], renk: "karin" },
      // Sırt boyunca kor pulları
      { sekil: "koni", kenar: 4, boyut: [0.3, 0.4, 0.4], konum: [0, 0.66, 0.4], donus: [-0.5, 0, 0], renk: "ibik", isiyan: true },
      { sekil: "koni", kenar: 4, boyut: [0.3, 0.44, 0.4], konum: [0, 0.68, -0.15], donus: [-0.5, 0, 0], renk: "ibik", isiyan: true },
      { sekil: "koni", kenar: 4, boyut: [0.26, 0.36, 0.36], konum: [0, 0.58, -0.65], donus: [-0.5, 0, 0], renk: "ibik", isiyan: true },
      // Uzun boyun
      { sekil: "silindir", kenar: 7, boyut: [0.52, 1.3, 0.52], konum: [0, 0.55, 0.78], donus: [0.75, 0, 0], renk: "govde" },
      { sekil: "silindir", kenar: 7, boyut: [0.4, 1.1, 0.3], konum: [0, 0.44, 0.92], donus: [0.75, 0, 0], renk: "karin" },
      // Baş: gagamsı burun, geriye uzanan üçlü kor ibik
      { sekil: "kure", boyut: [0.6, 0.56, 0.74], konum: [0, 0, 0.12], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.36, 0.62, 0.3], konum: [0, -0.06, 0.66], donus: [yarim + 0.15, 0, 0], renk: "gaga", eklem: "bas" },
      { sekil: "kutu", boyut: [0.3, 0.1, 0.4], konum: [0, -0.22, 0.4], renk: "pul", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.13, 0.1, 0.06], konum: [0.24, 0.1, 0.34], donus: [0, 0, 0.3], renk: "goz", eklem: "bas", isiyan: true }),
      { sekil: "koni", kenar: 4, boyut: [0.16, 0.8, 0.22], konum: [0, 0.26, -0.3], donus: [-1.15, 0, 0], renk: "ibik", eklem: "ozel", isiyan: true },
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.12, 0.6, 0.18], konum: [0.2, 0.16, -0.24], donus: [-1.15, 0, -0.35], renk: "zarUcu", eklem: "ozel", isiyan: true }),
      // Kanatlar: koyu kemik, kor rengi zar, ışıyan uçlar
      ...kanatlar([
        { sekil: "kutu", boyut: [2.3, 0.16, 0.2], konum: [1.15, 0.03, 0.42], donus: [0, -0.16, 0], renk: "govde" },
        { sekil: "kure", boyut: [2.2, 0.07, 1.45], konum: [1.15, 0, -0.18], renk: "zar" },
        { sekil: "kure", boyut: [1.2, 0.06, 1.05], konum: [2.15, 0, -0.34], renk: "zarUcu", isiyan: true },
        { sekil: "koni", kenar: 4, boyut: [0.14, 0.4, 0.14], konum: [2.36, 0.03, 0.5], donus: [yarim, 0, 0], renk: "gaga" },
      ]),
      // Kuyruk: uzun sap, ucunda üç tüylük kor yelpaze
      { sekil: "koni", kenar: 6, boyut: [0.5, 1.7, 0.44], konum: [0, 0, -0.8], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.3, 0.06, 1.0], konum: [0, 0, -1.9], renk: "zar", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [0.26, 0.06, 0.9], konum: [0.32, 0, -1.8], donus: [0, 0.4, 0], renk: "zarUcu", eklem: "kuyruk", isiyan: true }),
      // İki güçlü bacak, pençeli
      ...ikiBacak([
        { sekil: "silindir", kenar: 6, boyut: [0.3, 0.75, 0.3], konum: [0, -0.3, 0], renk: "pul" },
        { sekil: "kutu", boyut: [0.36, 0.14, 0.56], konum: [0, -0.68, 0.12], renk: "gaga" },
      ]),
    ],
    adimSikligi: 3,
    bacakGenligi: 0.4,
    ziplama: 0.08,
    kanatGenligi: 0.55,
    kanatSikligi: 6.5,
    yaricap: 1.0,
    boy: 2.7,
  },
};

const BULUTAY: YarenTuru = {
  kimlik: "bulutay",
  ad: "Bulutay",
  element: "firtina",
  tanim: "Denizin üstünde bulut gibi süzülen dev. Karnı gök kadar soluk olduğundan aşağıdan bakan onu görmez.",
  huy: "Sakin bir dev; fırtınadan önce alçalır, balıkçılara havayı haber verir.",
  mizac: "dev",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 7,
  temel: { can: 175, saldiri: 14, savunma: 11, hiz: 9 },
  guc: {
    ad: "Bulut Hilali",
    guc: 22,
    bekleme: 7,
    menzil: 15,
    efekt: { bicim: "hilal", renk: [0.78, 0.86, 1], iz: [1, 1, 1] },
  },
  gorunum: {
    renkler: {
      sirt: [0.4, 0.58, 0.86],
      karin: [0.95, 0.97, 1],
      kenar: [0.26, 0.4, 0.7],
      benek: [0.75, 0.95, 1],
      goz: [0.08, 0.1, 0.22],
    },
    eklemler: {
      govde: [0, 0.5, 0],
      bas: [0, 0, 1.0],
      kuyruk: [0, 0, -1.2],
      ozel: [0, 0.26, 0],
      kanatSol: [-0.8, 0, 0],
      kanatSag: [0.8, 0, 0],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      { sekil: "kure", boyut: [2.0, 0.62, 2.8], konum: [0, 0, 0], renk: "sirt" },
      { sekil: "kure", boyut: [1.8, 0.46, 2.6], konum: [0, -0.12, 0], renk: "karin" },
      // Baş: iki yana açılan boynuz yüzgeçler, yanlarda gözler
      { sekil: "kure", boyut: [1.2, 0.5, 0.9], konum: [0, 0, 0.1], renk: "sirt", eklem: "bas" },
      ...cift({ sekil: "koni", kenar: 5, boyut: [0.26, 0.7, 0.2], konum: [0.44, -0.04, 0.6], donus: [yarim, 0, -0.2], renk: "kenar", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.14, 0.14, 0.1], konum: [0.56, 0.08, 0.26], renk: "goz", eklem: "bas" }),
      // Sırttaki ışıyan benekler
      { sekil: "kure", boyut: [0.34, 0.1, 0.34], konum: [0, 0.06, 0.5], renk: "benek", eklem: "ozel", isiyan: true },
      ...cift({ sekil: "kure", boyut: [0.26, 0.08, 0.26], konum: [0.5, 0.02, -0.1], renk: "benek", eklem: "ozel", isiyan: true }),
      { sekil: "kure", boyut: [0.24, 0.08, 0.24], konum: [0, 0.04, -0.7], renk: "benek", eklem: "ozel", isiyan: true },
      // Geniş, üçgen kanatlar
      ...kanatlar([
        { sekil: "kure", boyut: [2.6, 0.2, 2.3], konum: [1.0, 0, -0.1], renk: "sirt" },
        { sekil: "kure", boyut: [2.4, 0.14, 2.1], konum: [1.0, -0.06, -0.1], renk: "karin" },
        { sekil: "kure", boyut: [1.3, 0.12, 1.0], konum: [2.1, 0, -0.5], renk: "kenar" },
      ]),
      // İnce, uzun kuyruk
      { sekil: "koni", kenar: 5, boyut: [0.24, 3.0, 0.2], konum: [0, 0, -1.5], donus: [-yarim, 0, 0], renk: "kenar", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.5, 0.08, 0.6], konum: [0, 0, -2.9], renk: "benek", eklem: "kuyruk", isiyan: true },
    ],
    adimSikligi: 2,
    bacakGenligi: 0,
    ziplama: 0.04,
    kanatGenligi: 0.32,
    kanatSikligi: 2.6,
    yaricap: 1.5,
    boy: 1.0,
  },
};

/** Çayırova'nın dışında yaşayan türler: devler, deniz yarenleri, uçanlar. */
export const DIS_YARENLER = {
  dagbas: DAGBAS,
  ulukok: ULUKOK,
  gurbuz: GURBUZ,
  karlan: KARLAN,
  yunsu: YUNSU,
  kitir: KITIR,
  buzgan: BUZGAN,
  derinbey: DERINBEY,
  cirpi: CIRPI,
  korkanat: KORKANAT,
  bulutay: BULUTAY,
} as const;
