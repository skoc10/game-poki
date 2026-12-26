import { bacaklar, cift, kanatlar, yarim, type Parca, type YarenGorunumu, type YarenTuru } from "./yarenTuru";

// ===========================================================================
// Uzak adaların yarenleri: Köz Adası, Kırağı Adası, Koru Adası, Boran Kayalıkları.
// ===========================================================================

const SOL_SAG = [-1, 1] as const;

/** Lavhan'ın sırtındaki volkan bacaları: koyu kaya, ağzında kor. */
function bacalar(): Parca[] {
  return (
    [
      [0, 0.55, 1.15, 1.0],
      [0.55, -0.25, 0.8, 0.72],
      [-0.55, -0.35, 0.85, 0.72],
      [0, -1.05, 0.7, 0.66],
    ] as const
  ).flatMap(([x, z, boy, en]): Parca[] => [
    { sekil: "koni", kenar: 7, boyut: [en, boy, en], konum: [x, 0.72 + boy * 0.35, z], renk: "kabuk" },
    { sekil: "kure", boyut: [en * 0.42, 0.2, en * 0.42], konum: [x, 0.72 + boy * 0.72, z], renk: "kor", isiyan: true },
  ]);
}

const LAVHAN: YarenTuru = {
  kimlik: "lavhan",
  ad: "Lavhan",
  element: "kor",
  tanim: "Sırtında dört küçük baca taşıyan ateş devi. Uyuyunca kabuğu soğur, uyanınca çatlaklarından kor sızar.",
  huy: "Ağır kızar ama kızdı mı bacaları tüter.",
  mizac: "dev",
  dolasma: "tekil",
  temel: { can: 215, saldiri: 17, savunma: 14, hiz: 4 },
  guc: {
    ad: "Lav Gülü",
    guc: 25,
    bekleme: 8,
    menzil: 13,
    efekt: { bicim: "top", renk: [1, 0.38, 0.08], iz: [1, 0.75, 0.25] },
  },
  gorunum: {
    renkler: {
      kabuk: [0.24, 0.2, 0.21],
      govde: [0.38, 0.29, 0.27],
      karin: [0.62, 0.4, 0.28],
      kor: [1, 0.46, 0.1],
      boynuz: [0.85, 0.78, 0.66],
      goz: [1, 0.9, 0.4],
    },
    eklemler: {
      govde: [0, 1.6, 0],
      bas: [0, -0.15, 1.75],
      kuyruk: [0, -0.2, -1.6],
      onSol: [-0.88, -0.5, 1.0],
      onSag: [0.88, -0.5, 1.0],
      arkaSol: [-0.88, -0.5, -1.0],
      arkaSag: [0.88, -0.5, -1.0],
    },
    parcalar: [
      { sekil: "kure", boyut: [2.5, 1.5, 3.4], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [2.7, 1.5, 3.3], konum: [0, 0.35, -0.1], renk: "kabuk" },
      { sekil: "kure", boyut: [1.9, 0.9, 2.9], konum: [0, -0.42, 0.1], renk: "karin" },
      ...bacalar(),
      // Kabuğun çatlaklarından sızan kor
      ...SOL_SAG.flatMap((yan): Parca[] =>
        [-0.9, -0.1, 0.75].map((z, i) => ({
          sekil: "kutu",
          boyut: [0.07, 0.62, 0.12],
          konum: [yan * (1.24 - Math.abs(z) * 0.12), 0.3, z],
          donus: [i % 2 === 0 ? 0.4 : -0.5, 0, yan * 0.35],
          renk: "kor",
          isiyan: true,
        })),
      ),
      // Baş: kalın çene, burnunda tek boynuz, alnında iki boynuz
      { sekil: "kure", boyut: [1.35, 1.1, 1.6], konum: [0, 0.12, 0.3], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [1.15, 0.5, 1.4], konum: [0, -0.4, 0.4], renk: "karin", eklem: "bas" },
      { sekil: "kutu", boyut: [0.86, 0.08, 1.0], konum: [0, -0.24, 0.5], renk: "kor", eklem: "bas", isiyan: true },
      { sekil: "koni", kenar: 6, boyut: [0.32, 0.7, 0.32], konum: [0, 0.72, 0.78], donus: [0.45, 0, 0], renk: "boynuz", eklem: "bas" },
      ...cift({ sekil: "koni", kenar: 6, boyut: [0.28, 0.9, 0.28], konum: [0.52, 0.66, 0.0], donus: [-0.5, 0, -0.5], renk: "boynuz", eklem: "bas" }),
      ...cift({ sekil: "kutu", boyut: [0.06, 0.13, 0.22], konum: [0.58, 0.22, 0.62], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "kutu", boyut: [0.14, 0.1, 0.4], konum: [0.56, 0.36, 0.6], renk: "kabuk", eklem: "bas" }),
      // Kuyruk: boğumlu, ucu korlu
      { sekil: "koni", kenar: 7, boyut: [1.0, 1.8, 0.85], konum: [0, 0, -0.6], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "koni", kenar: 5, boyut: [0.4, 0.55, 0.4], konum: [0, 0.36, -0.4], donus: [-0.5, 0, 0], renk: "kabuk", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.36, 0.36, 0.5], konum: [0, 0, -1.5], renk: "kor", eklem: "kuyruk", isiyan: true },
      ...bacaklar([
        { sekil: "kure", boyut: [1.0, 1.1, 1.1], konum: [0, 0.05, 0], renk: "govde" },
        { sekil: "silindir", kenar: 7, boyut: [0.72, 1.0, 0.72], konum: [0, -0.5, 0], renk: "govde" },
        { sekil: "silindir", kenar: 7, boyut: [0.86, 0.26, 0.9], konum: [0, -0.97, 0.05], renk: "kabuk" },
      ]),
    ],
    adimSikligi: 1.9,
    bacakGenligi: 0.34,
    ziplama: 0.07,
    yaricap: 1.45,
    boy: 3.2,
    binis: [0, 1.08, 1.15],
  },
};

/** Uzun kuyruk tüyü: ucuna doğru parlayan dar bir yaprak. */
function kuyrukTuyu(x: number, sapma: number, boy: number): Parca[] {
  return [
    { sekil: "kure", boyut: [0.3, 0.06, boy], konum: [x + sapma * boy * 0.45, 0, -boy * 0.5], donus: [0, -sapma, 0], renk: "kuyrukTuyu", eklem: "kuyruk" },
    { sekil: "kure", boyut: [0.42, 0.1, 0.55], konum: [x + sapma * boy * 0.95, 0.02, -boy * 0.98], donus: [0, -sapma, 0], renk: "kor", eklem: "kuyruk", isiyan: true },
  ];
}

const KOZANKA: YarenTuru = {
  kimlik: "kozanka",
  ad: "Közanka",
  element: "kor",
  tanim: "Yanardağın ağzında yuva yapan ulu kuş. Dökülen her tüyü yere değmeden kül olur, sabaha yenisi çıkar.",
  huy: "Gururlu ve yalnız; sırtına ancak onu yenen binebilir.",
  mizac: "dev",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 9,
  temel: { can: 185, saldiri: 18, savunma: 12, hiz: 13 },
  guc: {
    ad: "Kor Tüyü",
    guc: 24,
    bekleme: 7,
    menzil: 15,
    efekt: { bicim: "hilal", renk: [1, 0.45, 0.1], iz: [1, 0.85, 0.35] },
  },
  gorunum: {
    renkler: {
      govde: [0.82, 0.24, 0.14],
      gogus: [0.98, 0.72, 0.28],
      kanat: [0.72, 0.18, 0.14],
      kanatOrta: [0.95, 0.46, 0.14],
      kor: [1, 0.78, 0.26],
      kuyrukTuyu: [0.9, 0.34, 0.14],
      gaga: [0.95, 0.82, 0.42],
      goz: [0.12, 0.08, 0.06],
      ayak: [0.35, 0.24, 0.2],
    },
    eklemler: {
      govde: [0, 1.35, 0],
      bas: [0, 0.75, 1.15],
      kuyruk: [0, 0.05, -1.05],
      kanatSol: [-0.42, 0.28, 0.2],
      kanatSag: [0.42, 0.28, 0.2],
      arkaSol: [-0.28, -0.5, -0.1],
      arkaSag: [0.28, -0.5, -0.1],
    },
    parcalar: [
      { sekil: "kure", boyut: [1.15, 1.1, 2.3], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.95, 0.95, 1.5], konum: [0, -0.1, 0.42], renk: "gogus" },
      // Kıvrık boyun
      { sekil: "silindir", kenar: 8, boyut: [0.5, 1.0, 0.5], konum: [0, 0.45, 0.92], donus: [0.45, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.62, 0.56, 0.76], konum: [0, 0.05, 0.12], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 5, boyut: [0.26, 0.6, 0.26], konum: [0, -0.04, 0.68], donus: [yarim + 0.2, 0, 0], renk: "gaga", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.06, 0.13, 0.13], konum: [0.27, 0.12, 0.3], renk: "goz", eklem: "bas" }),
      // Alev sorguç
      ...[0, 1, 2].map(
        (i): Parca => ({
          sekil: "kure",
          boyut: [0.12, 0.7 - i * 0.12, 0.16],
          konum: [0, 0.48 - i * 0.05, -0.02 - i * 0.2],
          donus: [-0.45 - i * 0.35, 0, 0],
          renk: i === 1 ? "kor" : "kanatOrta",
          eklem: "bas",
          isiyan: i === 1,
        }),
      ),
      // Kanatlar: üç sıra tüy; en dıştaki sıra kor gibi parlar
      ...kanatlar([
        { sekil: "kure", boyut: [2.1, 0.16, 1.25], konum: [1.0, 0, 0.05], donus: [0, 0.1, 0], renk: "kanat" },
        { sekil: "kure", boyut: [2.2, 0.1, 1.15], konum: [2.1, 0.02, -0.18], donus: [0, 0.28, 0], renk: "kanat" },
        { sekil: "kure", boyut: [2.6, 0.08, 0.8], konum: [1.5, -0.03, -0.6], donus: [0, 0.16, 0], renk: "kanatOrta" },
        { sekil: "kure", boyut: [1.5, 0.07, 0.34], konum: [3.1, 0.02, -0.25], donus: [0, 0.35, 0], renk: "kor", isiyan: true },
        { sekil: "kure", boyut: [1.4, 0.07, 0.32], konum: [2.85, 0.02, -0.72], donus: [0, 0.6, 0], renk: "kor", isiyan: true },
        { sekil: "kure", boyut: [1.2, 0.07, 0.3], konum: [2.3, 0, -1.05], donus: [0, 0.85, 0], renk: "kor", isiyan: true },
      ]),
      ...kuyrukTuyu(0, 0, 2.6),
      ...kuyrukTuyu(0.12, 0.22, 2.2),
      ...kuyrukTuyu(-0.12, -0.22, 2.2),
      ...cift({ sekil: "silindir", kenar: 5, boyut: [0.13, 0.6, 0.13], konum: [0, -0.28, 0], renk: "ayak", eklem: "arkaSag" }).map(
        (parca, i): Parca => ({ ...parca, eklem: i === 0 ? "arkaSag" : "arkaSol" }),
      ),
      ...(["arkaSol", "arkaSag"] as const).map(
        (eklem): Parca => ({ sekil: "kutu", boyut: [0.3, 0.09, 0.46], konum: [0, -0.6, 0.1], renk: "ayak", eklem }),
      ),
    ],
    adimSikligi: 3,
    bacakGenligi: 0.4,
    ziplama: 0.1,
    kanatGenligi: 0.55,
    kanatSikligi: 4.6,
    yaricap: 1.15,
    boy: 2.5,
  },
};

/** Hortumun boğumları: başın önünden aşağı kıvrılır. */
function hortum(): Parca[] {
  return [0, 1, 2, 3].map((i) => ({
    sekil: "silindir" as const,
    kenar: 7,
    boyut: [0.4 - i * 0.055, 0.56, 0.4 - i * 0.055] as const,
    konum: [0, -0.28 - i * 0.42, 0.78 + Math.sin(i * 0.75) * 0.24] as const,
    donus: [-0.45 + i * 0.32, 0, 0] as const,
    renk: "govde",
    eklem: "bas" as const,
  }));
}

const KIRMAMUT: YarenTuru = {
  kimlik: "kirmamut",
  ad: "Kırmamut",
  element: "ayaz",
  tanim: "Uzun tüylü, buz dişli bir buzul devi. Yürüdüğü yerde kar erimez, izinde kırağı biter.",
  huy: "Sürüsünü yitirdiğinden beri yalnız gezer; dostunu hiç unutmaz.",
  mizac: "dev",
  dolasma: "tekil",
  temel: { can: 230, saldiri: 16, savunma: 15, hiz: 5 },
  guc: {
    ad: "Buz Dişi",
    guc: 24,
    bekleme: 7.5,
    menzil: 13,
    efekt: { bicim: "diken", renk: [0.6, 0.86, 1], iz: [0.95, 0.99, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.52, 0.42, 0.4],
      tuy: [0.38, 0.3, 0.31],
      kar: [0.94, 0.97, 1],
      dis: [0.66, 0.9, 1],
      taban: [0.3, 0.25, 0.26],
      goz: [0.55, 0.92, 1],
    },
    eklemler: {
      govde: [0, 1.95, 0],
      bas: [0, 0.35, 1.6],
      kuyruk: [0, 0.1, -1.6],
      onSol: [-0.68, -0.65, 0.95],
      onSag: [0.68, -0.65, 0.95],
      arkaSol: [-0.68, -0.65, -0.95],
      arkaSag: [0.68, -0.65, -0.95],
    },
    parcalar: [
      { sekil: "kure", boyut: [2.1, 1.9, 3.3], konum: [0, 0, 0], renk: "govde" },
      // Omuz hörgücü ve sırttaki kar
      { sekil: "kure", boyut: [1.7, 1.3, 1.6], konum: [0, 0.6, 0.65], renk: "tuy" },
      { sekil: "kure", boyut: [1.35, 0.55, 1.4], konum: [0, 1.06, 0.55], renk: "kar" },
      { sekil: "kure", boyut: [1.3, 0.5, 1.5], konum: [0, 0.78, -0.75], renk: "kar" },
      // Karnından sarkan tüyler
      ...SOL_SAG.flatMap((yan): Parca[] =>
        [-1.1, -0.55, 0, 0.55, 1.1].map((z, i) => ({
          sekil: "koni",
          kenar: 4,
          boyut: [0.5, 0.95 + (i % 2) * 0.2, 0.62],
          konum: [yan * 0.86, -0.75, z],
          donus: [Math.PI, 0, 0],
          renk: "tuy",
        })),
      ),
      // Baş
      { sekil: "kure", boyut: [1.35, 1.45, 1.3], konum: [0, 0.1, 0.25], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [1.0, 0.75, 0.9], konum: [0, 0.68, 0.12], renk: "tuy", eklem: "bas" },
      { sekil: "kure", boyut: [0.7, 0.3, 0.6], konum: [0, 1.0, 0.1], renk: "kar", eklem: "bas" },
      ...hortum(),
      ...cift({ sekil: "kure", boyut: [0.2, 0.95, 0.8], konum: [0.78, 0.05, -0.05], donus: [0, 0.3, 0.2], renk: "tuy", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.1, 0.16, 0.14], konum: [0.52, 0.22, 0.72], renk: "goz", eklem: "bas", isiyan: true }),
      // Buz dişler: aşağı çıkıp öne ve yukarı kıvrılır
      ...cift({ sekil: "silindir", kenar: 6, boyut: [0.24, 0.8, 0.24], konum: [0.44, -0.53, 1.07], donus: [2.2, 0, 0], renk: "dis", eklem: "bas" }),
      ...cift({ sekil: "silindir", kenar: 6, boyut: [0.21, 0.76, 0.21], konum: [0.48, -0.73, 1.72], donus: [1.45, 0, 0], renk: "dis", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 6, boyut: [0.21, 0.85, 0.21], konum: [0.46, -0.42, 2.3], donus: [0.7, 0, 0], renk: "dis", eklem: "bas", isiyan: true }),
      { sekil: "koni", kenar: 5, boyut: [0.22, 0.9, 0.22], konum: [0, -0.35, -0.15], donus: [Math.PI - 0.3, 0, 0], renk: "tuy", eklem: "kuyruk" },
      ...bacaklar([
        { sekil: "silindir", kenar: 7, boyut: [0.74, 1.15, 0.74], konum: [0, -0.55, 0], renk: "govde" },
        { sekil: "koni", kenar: 6, boyut: [1.0, 0.95, 1.0], konum: [0, -0.35, 0], renk: "tuy" },
        { sekil: "silindir", kenar: 7, boyut: [0.84, 0.24, 0.84], konum: [0, -1.18, 0.03], renk: "taban" },
      ]),
    ],
    adimSikligi: 1.8,
    bacakGenligi: 0.36,
    ziplama: 0.08,
    yaricap: 1.35,
    boy: 3.4,
    binis: [0, 1.3, 0.45],
  },
};

/** Bir yanın boynuzu: ana dal ve üç çatal; uçlarında yaprak. */
function dalBoynuz(yan: number): Parca[] {
  const dal = (x: number, y: number, z: number, boy: number, egimX: number, egimZ: number, en = 0.09): Parca => ({
    sekil: "silindir",
    kenar: 5,
    boyut: [en, boy, en],
    konum: [yan * x, y, z],
    donus: [egimX, 0, -yan * egimZ],
    renk: "dal",
    eklem: "bas",
  });
  const yaprak = (x: number, y: number, z: number, boy: number): Parca => ({
    sekil: "kure",
    boyut: [boy, boy * 0.8, boy],
    konum: [yan * x, y, z],
    renk: "yaprak",
    eklem: "bas",
  });
  return [
    dal(0.28, 0.6, -0.08, 0.7, -0.25, 0.55, 0.12),
    dal(0.56, 1.0, -0.2, 0.55, -0.1, 0.35),
    dal(0.36, 0.88, 0.1, 0.45, 0.6, 0.1),
    dal(0.72, 0.86, -0.12, 0.4, 0.1, 1.15),
    yaprak(0.66, 1.3, -0.22, 0.34),
    yaprak(0.4, 1.12, 0.24, 0.26),
    yaprak(0.94, 0.96, -0.1, 0.28),
  ];
}

const DALGEYIK: YarenTuru = {
  kimlik: "dalgeyik",
  ad: "Dalgeyik",
  element: "filiz",
  tanim: "Boynuzları her bahar yapraklanan iri bir geyik. Eskiden izciler obadan obaya onun sırtında giderdi.",
  huy: "Uysal ve nazik; güvendiğini sırtında taşır.",
  mizac: "uysal",
  dolasma: "suru",
  temel: { can: 82, saldiri: 10, savunma: 9, hiz: 14 },
  guc: {
    ad: "Dal Boynuzu",
    guc: 16,
    bekleme: 5,
    menzil: 11,
    efekt: { bicim: "diken", renk: [0.5, 0.36, 0.2], iz: [0.66, 0.9, 0.4] },
  },
  gorunum: {
    renkler: {
      govde: [0.68, 0.47, 0.29],
      karin: [0.93, 0.85, 0.7],
      dal: [0.42, 0.3, 0.19],
      yaprak: [0.42, 0.7, 0.28],
      toynak: [0.25, 0.18, 0.14],
      goz: [0.1, 0.08, 0.07],
      cicek: [1, 0.86, 0.5],
    },
    eklemler: {
      govde: [0, 1.28, 0],
      bas: [0, 0.68, 0.98],
      kuyruk: [0, 0.2, -0.85],
      onSol: [-0.27, -0.25, 0.56],
      onSag: [0.27, -0.25, 0.56],
      arkaSol: [-0.27, -0.25, -0.56],
      arkaSag: [0.27, -0.25, -0.56],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.86, 0.84, 1.8], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.7, 0.6, 1.5], konum: [0, -0.18, 0.02], renk: "karin" },
      { sekil: "kure", boyut: [0.72, 0.84, 0.72], konum: [0, 0.08, 0.6], renk: "govde" },
      // Sırttaki benekler
      ...cift({ sekil: "kure", boyut: [0.14, 0.08, 0.14], konum: [0.24, 0.35, -0.15], renk: "karin" }),
      ...cift({ sekil: "kure", boyut: [0.12, 0.08, 0.12], konum: [0.2, 0.34, -0.48], renk: "karin" }),
      // Boyun: yaprak yeleli
      { sekil: "silindir", kenar: 7, boyut: [0.42, 0.9, 0.46], konum: [0, 0.42, 0.78], donus: [0.42, 0, 0], renk: "govde" },
      ...[0, 1, 2].map(
        (i): Parca => ({ sekil: "kure", boyut: [0.3, 0.3, 0.26], konum: [0, 0.32 + i * 0.22, 0.46 + i * 0.12], renk: "yaprak" }),
      ),
      { sekil: "kure", boyut: [0.44, 0.44, 0.6], konum: [0, 0.12, 0.1], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.28, 0.26, 0.42], konum: [0, 0.02, 0.4], renk: "karin", eklem: "bas" },
      { sekil: "kure", boyut: [0.12, 0.09, 0.08], konum: [0, 0.06, 0.6], renk: "goz", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.06, 0.12, 0.1], konum: [0.2, 0.18, 0.24], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.34, 0.1, 0.16], konum: [0.32, 0.22, -0.06], donus: [0, 0.3, 0.3], renk: "govde", eklem: "bas" }),
      ...dalBoynuz(1),
      ...dalBoynuz(-1),
      { sekil: "kure", boyut: [0.13, 0.13, 0.1], konum: [0, 0.36, 0.22], renk: "cicek", eklem: "bas", isiyan: true },
      { sekil: "kure", boyut: [0.22, 0.4, 0.18], konum: [0, 0.02, -0.1], donus: [0.5, 0, 0], renk: "karin", eklem: "kuyruk" },
      ...bacaklar([
        { sekil: "silindir", kenar: 6, boyut: [0.22, 0.6, 0.24], konum: [0, -0.22, 0], renk: "govde" },
        { sekil: "silindir", kenar: 6, boyut: [0.14, 0.52, 0.14], konum: [0, -0.7, 0], renk: "karin" },
        { sekil: "kutu", boyut: [0.16, 0.12, 0.2], konum: [0, -0.97, 0.02], renk: "toynak" },
      ]),
    ],
    adimSikligi: 3.2,
    bacakGenligi: 0.6,
    ziplama: 0.09,
    yaricap: 0.74,
    boy: 2.5,
    binis: [0, 0.42, -0.05],
  },
};

const GOKBAL: YarenTuru = {
  kimlik: "gokbal",
  ad: "Gökbal",
  element: "firtina",
  tanim: "Bulutların içinde yüzen gök balinası. Şarkısı uzaktan gök gürültüsü gibi duyulur; sırtında küçük bir bulut taşır.",
  huy: "Yavaş, dalgın ve çok yaşlı; kimseden korkmaz.",
  mizac: "dev",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 11,
  temel: { can: 270, saldiri: 16, savunma: 14, hiz: 8 },
  guc: {
    ad: "Gök Türküsü",
    guc: 25,
    bekleme: 8,
    menzil: 15,
    efekt: { bicim: "hilal", renk: [0.7, 0.66, 1], iz: [0.95, 0.93, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.3, 0.34, 0.6],
      karin: [0.86, 0.88, 0.98],
      yuzgec: [0.24, 0.27, 0.5],
      bulut: [0.97, 0.98, 1],
      isik: [0.98, 0.95, 0.6],
      goz: [1, 0.97, 0.75],
    },
    eklemler: {
      govde: [0, 1.7, 0],
      bas: [0, 0, 1.7],
      kuyruk: [0, 0.1, -2.1],
      ozel: [0, 1.25, -0.5],
      kanatSol: [-1.05, -0.35, 0.7],
      kanatSag: [1.05, -0.35, 0.7],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      { sekil: "kure", boyut: [2.6, 2.2, 5.2], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [2.3, 1.7, 4.8], konum: [0, -0.36, 0.15], renk: "karin" },
      // Karnındaki oluklar
      ...[-0.6, -0.3, 0, 0.3, 0.6].map(
        (x): Parca => ({ sekil: "kutu", boyut: [0.05, 0.05, 2.4], konum: [x, -1.18 + Math.abs(x) * 0.18, 0.7], renk: "yuzgec" }),
      ),
      // Yanlardaki ışık benekleri
      ...[-1.4, -0.7, 0, 0.7].flatMap((z) =>
        cift({ sekil: "kure", boyut: [0.1, 0.18, 0.18], konum: [1.27 - Math.abs(z + 0.2) * 0.11, 0.18, z], renk: "isik", isiyan: true }),
      ),
      // Baş: geniş alın, iki yanda küçük gözler
      { sekil: "kure", boyut: [2.2, 1.8, 2.0], konum: [0, 0.02, 0.2], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [2.06, 1.1, 1.95], konum: [0, -0.42, 0.26], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.12, 0.24, 0.26], konum: [1.02, -0.05, 0.5], renk: "goz", eklem: "bas", isiyan: true }),
      // Sırtındaki bulut
      { sekil: "kure", boyut: [1.5, 0.75, 1.5], konum: [0, 0, 0], renk: "bulut", eklem: "ozel" },
      { sekil: "kure", boyut: [1.0, 0.65, 1.0], konum: [0.5, 0.16, -0.55], renk: "bulut", eklem: "ozel" },
      { sekil: "kure", boyut: [0.95, 0.6, 1.0], konum: [-0.5, 0.1, -0.35], renk: "bulut", eklem: "ozel" },
      ...kanatlar([
        { sekil: "kure", boyut: [2.0, 0.2, 1.0], konum: [0.9, 0, -0.1], donus: [0, 0.35, 0], renk: "yuzgec" },
        { sekil: "kure", boyut: [1.3, 0.14, 0.62], konum: [2.0, 0, -0.55], donus: [0, 0.7, 0], renk: "govde" },
      ]),
      // Kuyruk: yatay, geniş yüzgeç
      { sekil: "koni", kenar: 8, boyut: [1.5, 2.2, 1.2], konum: [0, 0, -0.6], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      ...cift({ sekil: "kure", boyut: [1.7, 0.14, 0.8], konum: [0.72, 0, -1.75], donus: [0, 0.45, 0], renk: "yuzgec", eklem: "kuyruk" }),
    ],
    adimSikligi: 2,
    bacakGenligi: 0.2,
    ziplama: 0.1,
    kanatGenligi: 0.34,
    kanatSikligi: 2.1,
    yaricap: 1.7,
    boy: 3.4,
    binis: [0, 1.0, 0.75],
  },
};

const KILICAY: YarenTuru = {
  kimlik: "kilicay",
  ad: "Kılıçay",
  element: "dalga",
  tanim: "Burnu hilal gibi parlayan hızlı bir açık deniz avcısı. Dalgadan dalgaya atlar, suyu ıslık çalarak yarar.",
  huy: "Yarışmayı sever; peşine düşeni önce yorar, sonra tartar.",
  mizac: "inatci",
  dolasma: "suru",
  yasam: "su",
  temel: { can: 88, saldiri: 13, savunma: 9, hiz: 17 },
  guc: {
    ad: "Kılıç Suyu",
    guc: 18,
    bekleme: 5,
    menzil: 13,
    efekt: { bicim: "hilal", renk: [0.35, 0.72, 0.98], iz: [0.86, 0.96, 1] },
  },
  gorunum: {
    renkler: {
      govde: [0.16, 0.34, 0.6],
      karin: [0.86, 0.93, 0.98],
      yuzgec: [0.12, 0.24, 0.46],
      kilic: [0.82, 0.92, 1],
      serit: [0.4, 0.82, 0.95],
      goz: [1, 0.9, 0.5],
    },
    eklemler: {
      govde: [0, 0.72, 0],
      bas: [0, 0, 1.0],
      kuyruk: [0, 0, -1.05],
      kanatSol: [-0.38, -0.18, 0.35],
      kanatSag: [0.38, -0.18, 0.35],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.95, 0.95, 2.7], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.8, 0.7, 2.5], konum: [0, -0.16, 0.04], renk: "karin" },
      ...cift({ sekil: "kure", boyut: [0.06, 0.12, 1.8], konum: [0.46, 0.08, 0], renk: "serit", isiyan: true }),
      // Yelken gibi sırt yüzgeci
      { sekil: "koni", kenar: 4, boyut: [0.12, 0.95, 0.85], konum: [0, 0.75, -0.42], donus: [-0.4, 0, 0], renk: "yuzgec" },
      { sekil: "kure", boyut: [0.72, 0.68, 0.9], konum: [0, 0.02, 0.2], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.24, 1.5, 0.1], konum: [0, 0.06, 1.2], donus: [yarim, 0, 0], renk: "kilic", eklem: "bas", isiyan: true },
      ...cift({ sekil: "kure", boyut: [0.08, 0.15, 0.15], konum: [0.32, 0.1, 0.38], renk: "goz", eklem: "bas", isiyan: true }),
      ...kanatlar([{ sekil: "kure", boyut: [0.95, 0.08, 0.4], konum: [0.42, 0, -0.12], donus: [0, 0.5, 0], renk: "yuzgec" }]),
      // Kuyruk: dik hilal
      { sekil: "koni", kenar: 7, boyut: [0.6, 1.0, 0.55], konum: [0, 0, -0.3], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.09, 0.95, 0.36], konum: [0, 0.42, -0.92], donus: [-0.55, 0, 0], renk: "yuzgec", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.09, 0.8, 0.32], konum: [0, -0.32, -0.9], donus: [0.55, 0, 0], renk: "yuzgec", eklem: "kuyruk" },
    ],
    adimSikligi: 3,
    bacakGenligi: 0.3,
    ziplama: 0.08,
    kanatGenligi: 0.25,
    kanatSikligi: 4,
    yaricap: 0.78,
    boy: 1.7,
    binis: [0, 0.44, 0.35],
  },
};

// --- Pırtık → Ayazejder (Ayaz) ------------------------------------------------

/** Sırt boyunca küçülen buz dikenleri. */
function buzYele(): Parca[] {
  return [1.1, 0.55, 0, -0.55, -1.1].map((z, i) => ({
    sekil: "koni" as const,
    kenar: 4,
    boyut: [0.24, 0.75 - Math.abs(i - 1) * 0.1, 0.34] as const,
    konum: [0, 0.68 - i * 0.03, z] as const,
    donus: [-0.45, 0, 0] as const,
    renk: "buz",
    isiyan: true,
  }));
}

const AYAZEJDER: YarenGorunumu = {
  renkler: {
    govde: [0.36, 0.58, 0.78],
    karin: [0.92, 0.97, 1],
    zar: [0.6, 0.84, 0.96],
    buz: [0.76, 0.95, 1],
    boynuz: [0.9, 0.96, 1],
    pence: [0.2, 0.28, 0.4],
    goz: [1, 0.96, 0.6],
  },
  eklemler: {
    govde: [0, 1.5, 0],
    bas: [0, 0.95, 1.85],
    kuyruk: [0, 0, -1.5],
    kanatSol: [-0.5, 0.45, 0.45],
    kanatSag: [0.5, 0.45, 0.45],
    onSol: [-0.45, -0.35, 0.85],
    onSag: [0.45, -0.35, 0.85],
    arkaSol: [-0.5, -0.35, -0.8],
    arkaSag: [0.5, -0.35, -0.8],
  },
  parcalar: [
    { sekil: "kure", boyut: [1.25, 1.25, 3.1], konum: [0, 0, 0], renk: "govde" },
    { sekil: "kure", boyut: [1.0, 0.95, 2.7], konum: [0, -0.2, 0.08], renk: "karin" },
    ...buzYele(),
    // Uzun boyun
    { sekil: "silindir", kenar: 8, boyut: [0.62, 0.9, 0.62], konum: [0, 0.35, 1.35], donus: [0.75, 0, 0], renk: "govde" },
    { sekil: "silindir", kenar: 8, boyut: [0.5, 0.75, 0.5], konum: [0, 0.76, 1.7], donus: [0.4, 0, 0], renk: "govde" },
    // Baş: uzun çene, geriye yatık taç boynuzlar
    { sekil: "kure", boyut: [0.66, 0.56, 0.8], konum: [0, 0.12, 0.1], renk: "govde", eklem: "bas" },
    { sekil: "kutu", boyut: [0.42, 0.24, 0.7], konum: [0, 0.08, 0.62], renk: "govde", eklem: "bas" },
    { sekil: "kutu", boyut: [0.36, 0.12, 0.6], konum: [0, -0.14, 0.56], donus: [0.14, 0, 0], renk: "karin", eklem: "bas" },
    ...cift({ sekil: "koni", kenar: 5, boyut: [0.17, 0.95, 0.17], konum: [0.24, 0.45, -0.36], donus: [-1.05, 0, -0.25], renk: "boynuz", eklem: "bas", isiyan: true }),
    ...cift({ sekil: "koni", kenar: 4, boyut: [0.12, 0.45, 0.12], konum: [0.36, 0.14, -0.22], donus: [-1.3, 0, -0.75], renk: "buz", eklem: "bas" }),
    ...cift({ sekil: "kure", boyut: [0.08, 0.11, 0.16], konum: [0.28, 0.24, 0.32], renk: "goz", eklem: "bas", isiyan: true }),
    // Kanatlar: buz kemikli, yarı saydam görünen zar
    ...kanatlar([
      { sekil: "silindir", kenar: 5, boyut: [0.16, 2.2, 0.16], konum: [1.05, 0.05, 0.28], donus: [0, 0, yarim], renk: "govde" },
      { sekil: "kure", boyut: [2.4, 0.07, 1.6], konum: [1.15, 0, -0.42], donus: [0, 0.08, 0], renk: "zar" },
      { sekil: "kure", boyut: [2.3, 0.06, 1.25], konum: [2.5, 0.02, -0.5], donus: [0, 0.34, 0], renk: "zar" },
      { sekil: "koni", kenar: 4, boyut: [0.14, 1.9, 0.12], konum: [2.9, 0.05, -0.1], donus: [yarim, -1.95, 0], renk: "buz", isiyan: true },
      { sekil: "koni", kenar: 4, boyut: [0.14, 0.5, 0.14], konum: [2.1, 0.18, 0.5], donus: [0.9, 0, 0], renk: "buz", isiyan: true },
    ]),
    // Kuyruk: uzun, ucunda buz kristali
    { sekil: "koni", kenar: 7, boyut: [0.9, 2.6, 0.8], konum: [0, 0, -1.0], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
    { sekil: "koni", kenar: 4, boyut: [0.5, 0.9, 0.2], konum: [0, 0, -2.4], donus: [-yarim, 0, 0], renk: "buz", eklem: "kuyruk", isiyan: true },
    ...bacaklar([
      { sekil: "kure", boyut: [0.42, 0.85, 0.5], konum: [0, -0.28, 0], renk: "govde" },
      { sekil: "silindir", kenar: 6, boyut: [0.26, 0.6, 0.26], konum: [0, -0.75, 0.04], renk: "govde" },
      { sekil: "kutu", boyut: [0.36, 0.14, 0.5], konum: [0, -1.06, 0.12], renk: "pence" },
    ]),
  ],
  adimSikligi: 2.6,
  bacakGenligi: 0.4,
  ziplama: 0.08,
  kanatGenligi: 0.6,
  kanatSikligi: 4.2,
  yaricap: 1.25,
  boy: 2.9,
  binis: [0, 0.58, 0.3],
};

const PIRTIK: YarenTuru = {
  kimlik: "pirtik",
  ad: "Pırtık",
  element: "ayaz",
  tanim: "Kanatları kendine büyük gelen, üşüdükçe hapşıran minik bir sürüngen. Alnındaki yıldız kar gibi ışır.",
  huy: "Sakar ve cesur; tehlikede buz kanatlı bir ejdere dönüşür.",
  mizac: "inatci",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 1.4,
  temel: { can: 76, saldiri: 11, savunma: 10, hiz: 10 },
  guc: {
    ad: "Ayaz Nefesi",
    guc: 20,
    bekleme: 5,
    menzil: 13,
    efekt: { bicim: "top", renk: [0.62, 0.9, 1], iz: [0.96, 1, 1] },
  },
  alfa: {
    ad: "Ayazejder",
    tanim: "Pırtık'ın dönüşmüş hali: buz yeleli, kocaman kanatlı bir ejder. Soluğu değdiği dalgayı havada dondurur.",
    saldiri: 1.5,
    savunma: 1.4,
    gorunum: AYAZEJDER,
  },
  gorunum: {
    renkler: {
      govde: [0.46, 0.7, 0.88],
      karin: [0.94, 0.98, 1],
      zar: [0.66, 0.88, 0.98],
      buz: [0.8, 0.96, 1],
      goz: [0.1, 0.12, 0.2],
      alfa: [1, 0.84, 0.3],
    },
    eklemler: {
      govde: [0, 0.28, 0],
      bas: [0, 0.14, 0.18],
      kuyruk: [0, -0.02, -0.18],
      kanatSol: [-0.12, 0.08, 0],
      kanatSag: [0.12, 0.08, 0],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.34, 0.34, 0.46], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.27, 0.26, 0.36], konum: [0, -0.05, 0.05], renk: "karin" },
      { sekil: "kure", boyut: [0.32, 0.29, 0.3], konum: [0, 0.03, 0.03], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.18, 0.12, 0.14], konum: [0, -0.03, 0.16], renk: "karin", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.07, 0.1, 0.05], konum: [0.09, 0.06, 0.15], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.06, 0.14, 0.06], konum: [0.1, 0.18, -0.05], donus: [-0.5, 0, -0.35], renk: "buz", eklem: "bas" }),
      { sekil: "koni", kenar: 4, boyut: [0.045, 0.06, 0.022], konum: [0, 0.15, 0.13], renk: "alfa", eklem: "bas", isiyan: true },
      { sekil: "koni", kenar: 4, boyut: [0.045, 0.06, 0.022], konum: [0, 0.15, 0.13], donus: [0, 0, Math.PI], renk: "alfa", eklem: "bas", isiyan: true },
      ...kanatlar([
        { sekil: "kure", boyut: [0.42, 0.03, 0.3], konum: [0.22, 0, -0.03], renk: "zar" },
        { sekil: "koni", kenar: 4, boyut: [0.05, 0.12, 0.05], konum: [0.4, 0, 0.1], donus: [0.9, 0, 0], renk: "buz" },
      ]),
      { sekil: "koni", kenar: 5, boyut: [0.16, 0.36, 0.14], konum: [0, 0, -0.14], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "koni", kenar: 4, boyut: [0.1, 0.13, 0.05], konum: [0, 0, -0.34], donus: [-yarim, 0, 0], renk: "buz", eklem: "kuyruk", isiyan: true },
    ],
    adimSikligi: 8,
    bacakGenligi: 0.4,
    ziplama: 0.05,
    kanatGenligi: 0.7,
    kanatSikligi: 17,
    yaricap: 0.24,
    boy: 0.6,
  },
};

/** Uzak adaların ve açık denizin yarenleri. */
export const ADA_YARENLERI = {
  lavhan: LAVHAN,
  kozanka: KOZANKA,
  kirmamut: KIRMAMUT,
  dalgeyik: DALGEYIK,
  gokbal: GOKBAL,
  kilicay: KILICAY,
  pirtik: PIRTIK,
} as const;
