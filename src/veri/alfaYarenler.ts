import { bacaklar, cift, kanatlar, yarim, type Parca, type YarenGorunumu, type YarenTuru } from "./yarenTuru";

// ===========================================================================
// Alfa yarenler: küçük ve zararsız görünür, dövüşe girince bambaşka ve iri
// bir biçime dönüşürler. Dövüş bitince yeniden küçülürler.
// ===========================================================================

/** Alfa yarenlerin alnındaki ışıyan yıldız; küçük biçimde onları ele veren tek işaret. */
function alfaYildizi(y: number, z: number, boy: number): Parca[] {
  return [
    { sekil: "koni", kenar: 4, boyut: [boy, boy * 1.3, boy * 0.5], konum: [0, y, z], renk: "alfa", eklem: "bas", isiyan: true },
    { sekil: "koni", kenar: 4, boyut: [boy, boy * 1.3, boy * 0.5], konum: [0, y, z], donus: [0, 0, Math.PI], renk: "alfa", eklem: "bas", isiyan: true },
  ];
}

const ALFA_RENGI = [1, 0.84, 0.3] as const;

// --- Bıdık → Dağkoç (Kaya) --------------------------------------------------

/** Kıvrık boynuz: yandan dışarı çıkıp öne dönen üç parça. */
function kivrikBoynuz(): Parca[] {
  return [
    ...cift({ sekil: "silindir", kenar: 6, boyut: [0.42, 0.8, 0.42], konum: [0.62, 0.36, -0.1], donus: [0, 0, -1.1], renk: "boynuz", eklem: "bas" }),
    ...cift({ sekil: "silindir", kenar: 6, boyut: [0.36, 0.8, 0.36], konum: [1.02, 0.14, 0.12], donus: [0.9, 0, -0.2], renk: "boynuz", eklem: "bas" }),
    ...cift({ sekil: "koni", kenar: 6, boyut: [0.3, 0.7, 0.3], konum: [0.98, -0.2, 0.56], donus: [2.0, 0, 0.2], renk: "boynuzUcu", eklem: "bas" }),
  ];
}

const DAGKOC: YarenGorunumu = {
  renkler: {
    govde: [0.46, 0.42, 0.4],
    kaya: [0.6, 0.57, 0.52],
    koyu: [0.3, 0.27, 0.27],
    boynuz: [0.82, 0.76, 0.6],
    boynuzUcu: [1, 0.86, 0.4],
    kristal: [1, 0.72, 0.2],
    goz: [1, 0.85, 0.35],
  },
  eklemler: {
    govde: [0, 1.45, 0],
    bas: [0, 0.35, 1.25],
    kuyruk: [0, 0.1, -1.3],
    ozel: [0, -0.05, 0.95],
    onSol: [-0.75, -0.45, 0.75],
    onSag: [0.75, -0.45, 0.75],
    arkaSol: [-0.7, -0.45, -0.8],
    arkaSag: [0.7, -0.45, -0.8],
  },
  ozel: { hareket: "nabiz", eksen: "y" },
  parcalar: [
    { sekil: "kutu", boyut: [1.8, 1.4, 2.5], konum: [0, 0, 0], renk: "govde" },
    // Omuz ve sırt kayaları
    ...cift({ sekil: "koni", kenar: 5, boyut: [0.9, 1.0, 0.9], konum: [0.7, 0.95, 0.7], donus: [0.1, 0.5, -0.35], renk: "kaya" }),
    { sekil: "koni", kenar: 5, boyut: [0.8, 0.9, 0.8], konum: [0, 1.0, -0.1], donus: [-0.2, 0.9, 0], renk: "kaya" },
    { sekil: "koni", kenar: 5, boyut: [0.6, 0.7, 0.6], konum: [0, 0.9, -0.85], donus: [-0.35, 0.3, 0], renk: "kaya" },
    // Göğsünde yanan kristal
    { sekil: "koni", kenar: 4, boyut: [0.5, 0.7, 0.3], konum: [0, 0.1, 0.36], renk: "kristal", eklem: "ozel", isiyan: true },
    { sekil: "koni", kenar: 4, boyut: [0.5, 0.7, 0.3], konum: [0, 0.1, 0.36], donus: [0, 0, Math.PI], renk: "kristal", eklem: "ozel", isiyan: true },
    // Baş: küt burun, kıvrık boynuzlar, yanan gözler
    { sekil: "kutu", boyut: [1.0, 0.95, 1.1], konum: [0, 0, 0.2], renk: "govde", eklem: "bas" },
    { sekil: "kutu", boyut: [0.76, 0.5, 0.5], konum: [0, -0.22, 0.86], renk: "koyu", eklem: "bas" },
    { sekil: "kutu", boyut: [1.04, 0.3, 0.5], konum: [0, 0.4, 0.4], renk: "kaya", eklem: "bas" },
    ...cift({ sekil: "kure", boyut: [0.2, 0.14, 0.08], konum: [0.3, 0.12, 0.76], donus: [0, 0, 0.35], renk: "goz", eklem: "bas", isiyan: true }),
    ...kivrikBoynuz(),
    // Ucu topuzlu kısa kuyruk
    { sekil: "silindir", kenar: 6, boyut: [0.3, 0.9, 0.3], konum: [0, 0.1, -0.35], donus: [-1.1, 0, 0], renk: "govde", eklem: "kuyruk" },
    { sekil: "kure", boyut: [0.6, 0.6, 0.6], konum: [0, 0.34, -0.8], renk: "kaya", eklem: "kuyruk" },
    // Kalın bacaklar, kaya toynaklar
    ...bacaklar([
      { sekil: "kutu", boyut: [0.6, 1.0, 0.66], konum: [0, -0.4, 0], renk: "govde" },
      { sekil: "kutu", boyut: [0.72, 0.3, 0.8], konum: [0, -0.86, 0.04], renk: "koyu" },
    ]),
  ],
  adimSikligi: 2.2,
  bacakGenligi: 0.42,
  ziplama: 0.1,
  yaricap: 1.25,
  boy: 2.9,
};

const BIDIK: YarenTuru = {
  kimlik: "bidik",
  ad: "Bıdık",
  element: "kaya",
  tanim: "Avuca sığacak kadar küçük, yuvarlak bir taş yavrusu. Alnındaki yıldız yalnızca yakından seçilir; onu küçümseyen pişman olur.",
  huy: "Yumuşak başlı görünür; sıkıştırılınca dağ gibi bir koça dönüşür.",
  mizac: "inatci",
  dolasma: "tekil",
  temel: { can: 78, saldiri: 10, savunma: 11, hiz: 6 },
  guc: {
    ad: "Çakıl Çarkı",
    guc: 20,
    bekleme: 6,
    menzil: 12,
    efekt: { bicim: "cark", renk: [0.66, 0.6, 0.5], iz: [1, 0.86, 0.4] },
  },
  alfa: {
    ad: "Dağkoç",
    tanim: "Bıdık'ın dönüşmüş hali: kaya omuzlu, kıvrık boynuzlu dev bir koç. Göğsündeki kristal dövüş boyunca yanar.",
    saldiri: 1.45,
    savunma: 1.4,
    gorunum: DAGKOC,
  },
  gorunum: {
    renkler: {
      govde: [0.62, 0.58, 0.54],
      karin: [0.82, 0.78, 0.7],
      koyu: [0.36, 0.33, 0.33],
      boynuz: [0.86, 0.8, 0.64],
      goz: [0.1, 0.1, 0.12],
      alfa: ALFA_RENGI,
    },
    eklemler: {
      govde: [0, 0.24, 0],
      bas: [0, 0.06, 0.16],
      kuyruk: [0, 0.02, -0.2],
      onSol: [-0.11, -0.12, 0.1],
      onSag: [0.11, -0.12, 0.1],
      arkaSol: [-0.11, -0.12, -0.1],
      arkaSag: [0.11, -0.12, -0.1],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.4, 0.36, 0.44], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.3, 0.2, 0.34], konum: [0, -0.1, 0.02], renk: "karin" },
      { sekil: "kure", boyut: [0.32, 0.3, 0.3], konum: [0, 0, 0.06], renk: "govde", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.08, 0.1, 0.05], konum: [0.08, 0.02, 0.2], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 5, boyut: [0.07, 0.1, 0.07], konum: [0.11, 0.15, 0.04], donus: [0, 0, -0.5], renk: "boynuz", eklem: "bas" }),
      ...alfaYildizi(0.1, 0.2, 0.05),
      { sekil: "kure", boyut: [0.1, 0.1, 0.1], konum: [0, 0.04, -0.06], renk: "koyu", eklem: "kuyruk" },
      ...bacaklar([{ sekil: "silindir", kenar: 6, boyut: [0.1, 0.12, 0.1], konum: [0, -0.06, 0], renk: "koyu" }]),
    ],
    adimSikligi: 12,
    bacakGenligi: 0.5,
    ziplama: 0.04,
    yaricap: 0.24,
    boy: 0.46,
  },
};

// --- Kabarcık → Kabaran (Dalga) ---------------------------------------------

/** Kürenin üstüne dağılmış dikenler. */
function dikenler(yaricap: number): Parca[] {
  const parcalar: Parca[] = [];
  // Enlem halkaları; önde yüz, altta karın boş kalır.
  const halkalar = [
    { egim: 0.25, adet: 5 },
    { egim: 0.75, adet: 8 },
    { egim: 1.25, adet: 9 },
  ];
  for (const { egim, adet } of halkalar) {
    for (let i = 0; i < adet; i++) {
      const aci = (i / adet) * Math.PI * 2 + egim;
      const x = Math.sin(egim) * Math.sin(aci);
      const y = Math.cos(egim);
      const z = Math.sin(egim) * Math.cos(aci);
      // Yüzün olduğu ön taraf dikensizdir.
      if (z > 0.55 && y < 0.8) continue;
      parcalar.push({
        sekil: "koni",
        kenar: 4,
        boyut: [0.26, 0.7, 0.26],
        konum: [x * (yaricap + 0.22), y * (yaricap + 0.22), z * (yaricap + 0.22)],
        // Koninin ucu (+Y) kürenin dışına bakar: önce öne yatırılır, sonra çevrilir.
        donus: [egim, aci, 0],
        renk: i % 2 === 0 ? "diken" : "dikenUcu",
        isiyan: i % 2 === 1,
      });
    }
  }
  return parcalar;
}

const KABARAN: YarenGorunumu = {
  renkler: {
    govde: [0.16, 0.36, 0.62],
    karin: [0.94, 0.9, 0.74],
    diken: [0.9, 0.86, 0.7],
    dikenUcu: [0.5, 1, 0.9],
    yuzgec: [0.3, 0.72, 0.86],
    dudak: [0.86, 0.5, 0.5],
    goz: [0.6, 1, 0.9],
    dis: [0.97, 0.96, 0.9],
  },
  eklemler: {
    govde: [0, 1.4, 0],
    bas: [0, 0, 0.9],
    kuyruk: [0, 0, -1.2],
    onSol: [-1.2, -0.2, 0.2],
    onSag: [1.2, -0.2, 0.2],
  },
  parcalar: [
    { sekil: "kure", boyut: [2.6, 2.5, 2.7], konum: [0, 0, 0], renk: "govde" },
    { sekil: "kure", boyut: [2.3, 1.5, 2.4], konum: [0, -0.6, 0.1], renk: "karin" },
    ...dikenler(1.25),
    // Yüz: geniş ağız, sivri dişler, yanan gözler
    { sekil: "kure", boyut: [1.3, 0.5, 0.6], konum: [0, -0.25, 0.36], renk: "dudak", eklem: "bas" },
    ...cift({ sekil: "koni", kenar: 4, boyut: [0.16, 0.3, 0.16], konum: [0.22, -0.1, 0.6], donus: [Math.PI, 0, 0], renk: "dis", eklem: "bas" }),
    ...cift({ sekil: "koni", kenar: 4, boyut: [0.16, 0.3, 0.16], konum: [0.44, -0.4, 0.52], renk: "dis", eklem: "bas" }),
    ...cift({ sekil: "kure", boyut: [0.4, 0.34, 0.16], konum: [0.56, 0.36, 0.26], donus: [0, 0.4, 0.3], renk: "goz", eklem: "bas", isiyan: true }),
    // Yan yüzgeçler ve kuyruk
    { sekil: "kure", boyut: [0.14, 1.0, 1.2], konum: [0, 0, 0], donus: [0, 0, 0.5], renk: "yuzgec", eklem: "onSag" },
    { sekil: "kure", boyut: [0.14, 1.0, 1.2], konum: [0, 0, 0], donus: [0, 0, -0.5], renk: "yuzgec", eklem: "onSol" },
    { sekil: "koni", kenar: 6, boyut: [0.8, 1.0, 0.8], konum: [0, 0, -0.3], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
    { sekil: "kure", boyut: [0.14, 1.7, 1.1], konum: [0, 0, -1.0], renk: "yuzgec", eklem: "kuyruk" },
  ],
  adimSikligi: 2,
  bacakGenligi: 0.5,
  ziplama: 0.12,
  yaricap: 1.4,
  boy: 2.8,
};

const KABARCIK: YarenTuru = {
  kimlik: "kabarcik",
  ad: "Kabarcık",
  element: "dalga",
  tanim: "Sığ suda oynaşan, yumruk kadar bir balık. Alnında küçük bir yıldız parlar; korkunca yanaklarını şişirir.",
  huy: "Oyuncudur; sıkıştırılınca dikenli bir deve kabarır.",
  mizac: "inatci",
  dolasma: "tekil",
  yasam: "su",
  temel: { can: 74, saldiri: 10, savunma: 10, hiz: 8 },
  guc: {
    ad: "Köpük Topu",
    guc: 20,
    bekleme: 5.5,
    menzil: 13,
    efekt: { bicim: "top", renk: [0.4, 0.78, 0.95], iz: [0.9, 1, 1] },
  },
  alfa: {
    ad: "Kabaran",
    tanim: "Kabarcık'ın dönüşmüş hali: her yanı dikenli, kayık büyüklüğünde bir dev. Diken uçları suyun altında ışır.",
    saldiri: 1.4,
    savunma: 1.45,
    gorunum: KABARAN,
  },
  gorunum: {
    renkler: {
      govde: [0.36, 0.66, 0.9],
      karin: [0.95, 0.93, 0.8],
      yuzgec: [0.2, 0.46, 0.76],
      dudak: [0.95, 0.6, 0.6],
      goz: [0.1, 0.1, 0.14],
      alfa: ALFA_RENGI,
    },
    eklemler: {
      govde: [0, 0.3, 0],
      bas: [0, 0, 0.14],
      kuyruk: [0, 0, -0.2],
      onSol: [-0.18, -0.04, 0.02],
      onSag: [0.18, -0.04, 0.02],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.4, 0.42, 0.48], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.34, 0.26, 0.42], konum: [0, -0.1, 0.02], renk: "karin" },
      { sekil: "kure", boyut: [0.05, 0.2, 0.26], konum: [0, 0.24, -0.04], renk: "yuzgec" },
      { sekil: "kure", boyut: [0.16, 0.08, 0.08], konum: [0, -0.06, 0.12], renk: "dudak", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.1, 0.12, 0.06], konum: [0.12, 0.06, 0.08], renk: "goz", eklem: "bas" }),
      ...alfaYildizi(0.17, 0.06, 0.05),
      { sekil: "kure", boyut: [0.04, 0.18, 0.2], konum: [0, 0, 0], donus: [0, 0, 0.6], renk: "yuzgec", eklem: "onSag" },
      { sekil: "kure", boyut: [0.04, 0.18, 0.2], konum: [0, 0, 0], donus: [0, 0, -0.6], renk: "yuzgec", eklem: "onSol" },
      { sekil: "kure", boyut: [0.05, 0.3, 0.24], konum: [0, 0, -0.14], renk: "yuzgec", eklem: "kuyruk" },
    ],
    adimSikligi: 8,
    bacakGenligi: 0.6,
    ziplama: 0.03,
    yaricap: 0.24,
    boy: 0.56,
  },
};

// --- Kıvılca → Gökgürler (Fırtına) -------------------------------------------

/** Zikzak çizen, ışıyan şimşek: art arda ters yöne yatan kutular. */
function simsek(x: number, y: number, z: number, boy: number, eklem: Parca["eklem"]): Parca[] {
  return [0, 1, 2].map((sira) => ({
    sekil: "kutu" as const,
    boyut: [0.12, 0.12, boy] as const,
    konum: [x + (sira % 2 === 0 ? 0.14 : -0.14), y, z - sira * boy * 0.8] as const,
    donus: [0, sira % 2 === 0 ? 0.45 : -0.45, 0] as const,
    renk: "simsek",
    eklem,
    isiyan: true,
  }));
}

const GOKGURLER: YarenGorunumu = {
  renkler: {
    govde: [0.24, 0.22, 0.4],
    karin: [0.74, 0.72, 0.9],
    kanat: [0.4, 0.34, 0.66],
    kanatUcu: [0.86, 0.8, 1],
    simsek: [1, 0.95, 0.45],
    gaga: [0.95, 0.85, 0.45],
    goz: [1, 1, 0.7],
  },
  eklemler: {
    govde: [0, 1.5, 0],
    bas: [0, 0.3, 1.9],
    kuyruk: [0, 0, -1.7],
    ozel: [0, 0.34, -0.1],
    kanatSol: [-0.4, 0.2, 0.5],
    kanatSag: [0.4, 0.2, 0.5],
  },
  ozel: { hareket: "nabiz", eksen: "y", ebeveyn: "bas" },
  parcalar: [
    // Uzun, ince gövde
    { sekil: "kure", boyut: [0.95, 0.9, 3.6], konum: [0, 0, 0], renk: "govde" },
    { sekil: "kure", boyut: [0.7, 0.6, 3.2], konum: [0, -0.22, 0.1], renk: "karin" },
    ...simsek(0, 0.5, 0.9, 0.7, "govde"),
    // Boyun ve baş: sivri gaga, şimşek sorguç
    { sekil: "silindir", kenar: 7, boyut: [0.5, 1.0, 0.5], konum: [0, 0.2, 1.7], donus: [1.2, 0, 0], renk: "govde" },
    { sekil: "kure", boyut: [0.66, 0.6, 0.9], konum: [0, 0, 0.2], renk: "govde", eklem: "bas" },
    { sekil: "koni", kenar: 4, boyut: [0.3, 0.8, 0.26], konum: [0, -0.06, 0.9], donus: [yarim, 0, 0], renk: "gaga", eklem: "bas" },
    ...cift({ sekil: "kure", boyut: [0.14, 0.1, 0.06], konum: [0.26, 0.1, 0.46], donus: [0, 0, 0.3], renk: "goz", eklem: "bas", isiyan: true }),
    ...simsek(0, 0.2, -0.1, 0.4, "ozel"),
    // İki çift kanat: geniş ön kanatlar, kısa arka kanatlar
    ...kanatlar([
      { sekil: "kure", boyut: [3.0, 0.08, 1.5], konum: [1.6, 0, 0.3], donus: [0, -0.25, 0], renk: "kanat" },
      { sekil: "kure", boyut: [1.6, 0.07, 1.0], konum: [2.8, 0, 0.6], donus: [0, -0.25, 0], renk: "kanatUcu", isiyan: true },
      { sekil: "kure", boyut: [2.0, 0.07, 1.1], konum: [1.1, -0.04, -1.5], donus: [0, 0.4, 0], renk: "kanat" },
      { sekil: "kure", boyut: [1.0, 0.06, 0.7], konum: [1.9, -0.04, -1.9], donus: [0, 0.4, 0], renk: "kanatUcu", isiyan: true },
    ]),
    // Uzun kuyruk, ucunda şimşek
    { sekil: "koni", kenar: 6, boyut: [0.6, 2.0, 0.5], konum: [0, 0, -0.9], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
    ...simsek(0, 0, -1.9, 0.6, "kuyruk"),
  ],
  adimSikligi: 3,
  bacakGenligi: 0.3,
  ziplama: 0.1,
  kanatGenligi: 0.5,
  kanatSikligi: 5.5,
  yaricap: 1.1,
  boy: 2.3,
};

const KIVILCA: YarenTuru = {
  kimlik: "kivilca",
  ad: "Kıvılca",
  element: "firtina",
  tanim: "Ateşböceği gibi vızıldayan, kıvılcım kuyruklu minik bir yaren. Alnındaki yıldız geceleri uzaktan seçilir.",
  huy: "Meraklı ve çabuktur; köşeye sıkışınca gök gürültüsüyle dev bir fırtına kuşuna dönüşür.",
  mizac: "inatci",
  dolasma: "tekil",
  yasam: "hava",
  ucus: 1.5,
  temel: { can: 70, saldiri: 11, savunma: 9, hiz: 11 },
  guc: {
    ad: "Kıvılcım Oku",
    guc: 20,
    bekleme: 5,
    menzil: 14,
    efekt: { bicim: "diken", renk: [1, 0.95, 0.45], iz: [0.8, 0.75, 1] },
  },
  alfa: {
    ad: "Gökgürler",
    tanim: "Kıvılca'nın dönüşmüş hali: dört kanatlı, şimşek kuyruklu uzun bir fırtına kuşu. Kanat çırpınca gök gürler.",
    saldiri: 1.5,
    savunma: 1.35,
    gorunum: GOKGURLER,
  },
  gorunum: {
    renkler: {
      govde: [0.46, 0.4, 0.7],
      karin: [0.9, 0.88, 1],
      kanat: [0.8, 0.86, 1],
      simsek: [1, 0.95, 0.45],
      goz: [0.1, 0.1, 0.16],
      alfa: ALFA_RENGI,
    },
    eklemler: {
      govde: [0, 0.3, 0],
      bas: [0, 0.04, 0.16],
      kuyruk: [0, 0, -0.18],
      kanatSol: [-0.1, 0.12, 0],
      kanatSag: [0.1, 0.12, 0],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.32, 0.32, 0.4], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.24, 0.2, 0.32], konum: [0, -0.08, 0.02], renk: "karin" },
      { sekil: "kure", boyut: [0.28, 0.26, 0.26], konum: [0, 0, 0.04], renk: "govde", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.08, 0.1, 0.05], konum: [0.08, 0.02, 0.15], renk: "goz", eklem: "bas" }),
      ...alfaYildizi(0.1, 0.16, 0.045),
      ...kanatlar([{ sekil: "kure", boyut: [0.4, 0.03, 0.24], konum: [0.22, 0, 0], renk: "kanat" }]),
      { sekil: "koni", kenar: 4, boyut: [0.1, 0.26, 0.1], konum: [0, 0, -0.12], donus: [-yarim, 0, 0], renk: "simsek", eklem: "kuyruk", isiyan: true },
    ],
    adimSikligi: 8,
    bacakGenligi: 0.4,
    ziplama: 0.05,
    kanatGenligi: 0.7,
    kanatSikligi: 22,
    yaricap: 0.22,
    boy: 0.5,
  },
};

/** Alfa türler: küçük görünür, dövüşte dönüşür. */
export const ALFA_YARENLER = {
  bidik: BIDIK,
  kabarcik: KABARCIK,
  kivilca: KIVILCA,
} as const;
