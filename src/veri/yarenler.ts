import type { ElementKimligi } from "./elementler";

export type Sekil = "kure" | "kutu" | "silindir" | "koni";

/** Yarenin hareket eden bölümleri. Bacaklar ve kuyruk gövdeye bağlıdır. */
export type EklemAdi = "govde" | "bas" | "kuyruk" | "onSol" | "onSag" | "arkaSol" | "arkaSag" | "ozel";

type Uclu = readonly [number, number, number];

/** Yarenin modelini oluşturan tek bir geometrik parça. */
export interface Parca {
  sekil: Sekil;
  /** X, Y, Z boyutları (metre). Silindir ve koninin ekseni Y'dir; koninin ucu +Y'ye bakar. */
  boyut: Uclu;
  /** Bağlı olduğu ekleme göre konumu. */
  konum: Uclu;
  /** X, Y, Z eksenleri çevresinde dönüş (radyan). */
  donus?: Uclu;
  /** Yarenin renk listesindeki ad. */
  renk: string;
  /** Bağlı olduğu eklem; verilmezse gövde. */
  eklem?: EklemAdi;
  /** Kendi ışığını verir mi (kor, parlayan göz). */
  isiyan?: boolean;
  /** Silindir ve koninin kenar sayısı. */
  kenar?: number;
}

/** Bir yaren türünün kodla kurulan görünümü. Model +Z yönüne bakar, ayakları yerdedir. */
export interface YarenGorunumu {
  renkler: Record<string, Uclu>;
  /** Eklemlerin konumu. Gövde köke göre, diğerleri gövdeye göre verilir. */
  eklemler: Partial<Record<EklemAdi, Uclu>> & { govde: Uclu };
  parcalar: Parca[];
  /** "ozel" ekleminin kendine özgü hareketi: dönen çark, nabız gibi atan tomurcuk. */
  ozel?: { hareket: "don" | "nabiz"; eksen: "x" | "y" | "z"; ebeveyn?: EklemAdi };
  /** Yürürken metre başına adım fazı (radyan); büyüdükçe adımlar sıklaşır. */
  adimSikligi: number;
  /** Bacakların en fazla açılma açısı (radyan). */
  bacakGenligi: number;
  /** Yürürken gövdenin yükselip alçalma miktarı (metre). */
  ziplama: number;
  /** Çarpışma yarıçapı (metre). */
  yaricap: number;
  /** Yerden tepesine yüksekliği (metre). */
  boy: number;
}

export type YarenKimligi = "korpul" | "carkil" | "tomur";

export interface YarenTuru {
  kimlik: YarenKimligi;
  ad: string;
  element: ElementKimligi;
  /** Tanışma kartında gösterilen kısa tanıtım. */
  tanim: string;
  /** Huyu; tanışma kartında gösterilir. */
  huy: string;
  /** İmza gücünün adı; güç sistemi geldiğinde kullanılacak. */
  imzaGucu: string;
  gorunum: YarenGorunumu;
}

const yarim = Math.PI / 2;

/** Dört bacak için aynı parçaları üretir; `parcalar` bacağın eklemine göre verilir. */
function bacaklar(parcalar: Array<Omit<Parca, "eklem">>): Parca[] {
  const eklemler: EklemAdi[] = ["onSol", "onSag", "arkaSol", "arkaSag"];
  return eklemler.flatMap((eklem) => parcalar.map((parca) => ({ ...parca, eklem })));
}

/** Sağda ve solda birer tane olan parçaları üretir; soldaki X ekseninde aynalanır. */
function cift(parca: Parca): Parca[] {
  const [x, y, z] = parca.konum;
  const donus = parca.donus;
  return [
    parca,
    { ...parca, konum: [-x, y, z], donus: donus ? [donus[0], -donus[1], -donus[2]] : undefined },
  ];
}

// ---------------------------------------------------------------------------
// Korpul: sırtı kor pullarla kaplı, yere yakın, sivri burunlu bir Kor yareni.
// ---------------------------------------------------------------------------
const KORPUL: YarenTuru = {
  kimlik: "korpul",
  ad: "Korpul",
  element: "kor",
  tanim: "Sırtındaki pullar kor gibi yanar. Tehlike sezince top olup yuvarlanır.",
  huy: "İnatçı ama bir kez güvendi mi yanından ayrılmaz.",
  imzaGucu: "Kor Yuvarlağı",
  gorunum: {
    renkler: {
      govde: [0.3, 0.22, 0.2],
      karin: [0.58, 0.44, 0.35],
      pul: [0.93, 0.42, 0.13],
      pulUcu: [1, 0.74, 0.22],
      goz: [1, 0.88, 0.45],
      burun: [0.14, 0.1, 0.1],
    },
    eklemler: {
      govde: [0, 0.3, 0],
      bas: [0, 0.03, 0.38],
      kuyruk: [0, -0.02, -0.34],
      onSol: [-0.17, -0.1, 0.2],
      onSag: [0.17, -0.1, 0.2],
      arkaSol: [-0.17, -0.1, -0.2],
      arkaSag: [0.17, -0.1, -0.2],
    },
    parcalar: [
      { sekil: "kure", boyut: [0.46, 0.38, 0.8], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.36, 0.26, 0.62], konum: [0, -0.08, 0.02], renk: "karin" },
      // Sırt pulları: geriye yatık dört piramit; ortadaki kor gibi parlar.
      { sekil: "koni", kenar: 4, boyut: [0.36, 0.2, 0.3], konum: [0, 0.2, 0.24], donus: [-0.75, 0, 0], renk: "pul" },
      { sekil: "koni", kenar: 4, boyut: [0.4, 0.24, 0.32], konum: [0, 0.24, 0.06], donus: [-0.75, 0, 0], renk: "pulUcu", isiyan: true },
      { sekil: "koni", kenar: 4, boyut: [0.38, 0.22, 0.3], konum: [0, 0.23, -0.12], donus: [-0.75, 0, 0], renk: "pul" },
      { sekil: "koni", kenar: 4, boyut: [0.3, 0.18, 0.26], konum: [0, 0.18, -0.28], donus: [-0.75, 0, 0], renk: "pul" },
      // Baş
      { sekil: "kure", boyut: [0.28, 0.24, 0.3], konum: [0, 0, 0.05], renk: "govde", eklem: "bas" },
      { sekil: "koni", kenar: 6, boyut: [0.17, 0.22, 0.14], konum: [0, -0.03, 0.24], donus: [yarim, 0, 0], renk: "karin", eklem: "bas" },
      { sekil: "kure", boyut: [0.055, 0.05, 0.05], konum: [0, -0.03, 0.35], renk: "burun", eklem: "bas" },
      { sekil: "koni", kenar: 4, boyut: [0.22, 0.13, 0.2], konum: [0, 0.13, 0.0], donus: [-0.6, 0, 0], renk: "pul", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.06, 0.07, 0.035], konum: [0.09, 0.04, 0.17], renk: "goz", eklem: "bas", isiyan: true }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.07, 0.1, 0.05], konum: [0.12, 0.11, -0.02], donus: [0, 0, -0.4], renk: "govde", eklem: "bas" }),
      // Kuyruk: geriye uzanan kalın koni, ucunda kor
      { sekil: "koni", kenar: 6, boyut: [0.26, 0.52, 0.2], konum: [0, 0, -0.2], donus: [-yarim, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "koni", kenar: 4, boyut: [0.2, 0.14, 0.2], konum: [0, 0.09, -0.1], donus: [-0.75, 0, 0], renk: "pul", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.11, 0.11, 0.11], konum: [0, 0, -0.47], renk: "pulUcu", eklem: "kuyruk", isiyan: true },
      // Bacaklar
      ...bacaklar([
        { sekil: "kutu", boyut: [0.12, 0.2, 0.13], konum: [0, -0.1, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.13, 0.05, 0.09], konum: [0, -0.175, 0.06], renk: "karin" },
      ]),
    ],
    adimSikligi: 9,
    bacakGenligi: 0.6,
    ziplama: 0.025,
    yaricap: 0.3,
    boy: 0.62,
  },
};

// ---------------------------------------------------------------------------
// Çarkıl: kuyruğunun ucunda dönen bir su çarkı taşıyan tombul bir Dalga yareni.
// ---------------------------------------------------------------------------

/** Çarkın çevresine dizilen kanatlar. */
function carkKanatlari(adet: number, yaricap: number): Parca[] {
  return Array.from({ length: adet }, (_, i) => {
    const aci = (i / adet) * Math.PI * 2;
    return {
      sekil: "kutu" as const,
      boyut: [0.17, 0.1, 0.035] as const,
      konum: [0, Math.cos(aci) * yaricap, Math.sin(aci) * yaricap] as const,
      donus: [aci, 0, 0] as const,
      renk: "kanat",
      eklem: "ozel" as const,
    };
  });
}

const CARKIL: YarenTuru = {
  kimlik: "carkil",
  ad: "Çarkıl",
  element: "dalga",
  tanim: "Kuyruğundaki çarkı döndürerek suyu yönlendirir. Çark ne kadar hızlı dönerse o kadar keyiflidir.",
  huy: "Meraklı ve oyuncu; durduğu yerde duramaz.",
  imzaGucu: "Su Çarkı",
  gorunum: {
    renkler: {
      govde: [0.24, 0.56, 0.86],
      karin: [0.88, 0.94, 0.96],
      cark: [0.13, 0.34, 0.64],
      kanat: [0.93, 0.97, 0.99],
      goz: [0.08, 0.1, 0.18],
      yanak: [0.98, 0.62, 0.55],
      perde: [0.98, 0.72, 0.3],
    },
    eklemler: {
      govde: [0, 0.3, 0],
      bas: [0, 0.17, 0.2],
      kuyruk: [0, 0.04, -0.26],
      ozel: [0, 0.22, -0.49],
      onSol: [-0.15, -0.14, 0.14],
      onSag: [0.15, -0.14, 0.14],
      arkaSol: [-0.16, -0.14, -0.14],
      arkaSag: [0.16, -0.14, -0.14],
    },
    ozel: { hareket: "don", eksen: "x", ebeveyn: "kuyruk" },
    parcalar: [
      { sekil: "kure", boyut: [0.5, 0.46, 0.6], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.38, 0.34, 0.44], konum: [0, -0.06, 0.08], renk: "karin" },
      // Baş
      { sekil: "kure", boyut: [0.42, 0.36, 0.38], konum: [0, 0.05, 0.05], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.25, 0.17, 0.16], konum: [0, -0.03, 0.2], renk: "karin", eklem: "bas" },
      { sekil: "kure", boyut: [0.065, 0.045, 0.04], konum: [0, 0.02, 0.28], renk: "goz", eklem: "bas" },
      { sekil: "koni", kenar: 5, boyut: [0.1, 0.17, 0.1], konum: [0, 0.27, 0.0], donus: [-0.35, 0, 0], renk: "cark", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.065, 0.08, 0.035], konum: [0.11, 0.1, 0.2], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.075, 0.05, 0.03], konum: [0.165, 0.0, 0.17], renk: "yanak", eklem: "bas" }),
      ...cift({ sekil: "koni", kenar: 4, boyut: [0.11, 0.17, 0.04], konum: [0.2, 0.17, -0.02], donus: [0, 0, -0.7], renk: "cark", eklem: "bas" }),
      // Kuyruk sapı ve ucundaki çark (çark X ekseni çevresinde döner)
      { sekil: "silindir", kenar: 6, boyut: [0.1, 0.3, 0.1], konum: [0, 0.08, -0.12], donus: [-0.9, 0, 0], renk: "govde", eklem: "kuyruk" },
      { sekil: "silindir", kenar: 10, boyut: [0.27, 0.13, 0.27], konum: [0, 0, 0], donus: [0, 0, yarim], renk: "cark", eklem: "ozel" },
      { sekil: "silindir", kenar: 10, boyut: [0.12, 0.2, 0.12], konum: [0, 0, 0], donus: [0, 0, yarim], renk: "perde", eklem: "ozel" },
      ...carkKanatlari(6, 0.17),
      // Bacaklar: kısa, perdeli ayaklı
      ...bacaklar([
        { sekil: "silindir", kenar: 6, boyut: [0.12, 0.16, 0.12], konum: [0, -0.06, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.16, 0.04, 0.2], konum: [0, -0.14, 0.05], renk: "perde" },
      ]),
    ],
    adimSikligi: 11,
    bacakGenligi: 0.55,
    ziplama: 0.04,
    yaricap: 0.28,
    boy: 0.75,
  },
};

// ---------------------------------------------------------------------------
// Tomur: sırtında büyük bir tomurcuk taşıyan, yaprak kulaklı bir Filiz yareni.
// ---------------------------------------------------------------------------
const TOMUR: YarenTuru = {
  kimlik: "tomur",
  ad: "Tomur",
  element: "filiz",
  tanim: "Sırtındaki tomurcuk güneşte büyür, gece kapanır. Tehlikede kökleriyle yere tutunur.",
  huy: "Sakin ve sabırlı; acele etmez ama geri de adım atmaz.",
  imzaGucu: "Filiz Kamçısı",
  gorunum: {
    renkler: {
      govde: [0.85, 0.7, 0.46],
      karin: [0.97, 0.91, 0.75],
      cizgi: [0.6, 0.45, 0.28],
      tomurcuk: [0.45, 0.73, 0.3],
      yaprak: [0.29, 0.59, 0.25],
      uc: [0.96, 0.6, 0.72],
      goz: [0.14, 0.1, 0.08],
    },
    eklemler: {
      govde: [0, 0.28, 0],
      bas: [0, 0.14, 0.22],
      kuyruk: [0, 0.0, -0.26],
      ozel: [0, 0.2, -0.05],
      onSol: [-0.13, -0.13, 0.15],
      onSag: [0.13, -0.13, 0.15],
      arkaSol: [-0.14, -0.13, -0.15],
      arkaSag: [0.14, -0.13, -0.15],
    },
    ozel: { hareket: "nabiz", eksen: "y" },
    parcalar: [
      { sekil: "kure", boyut: [0.42, 0.4, 0.58], konum: [0, 0, 0], renk: "govde" },
      { sekil: "kure", boyut: [0.3, 0.3, 0.42], konum: [0, -0.05, 0.08], renk: "karin" },
      ...cift({ sekil: "kutu", boyut: [0.05, 0.03, 0.26], konum: [0.1, 0.17, -0.02], donus: [0, 0, -0.5], renk: "cizgi" }),
      // Baş: tombul yanaklar, yaprak kulaklar
      { sekil: "kure", boyut: [0.36, 0.32, 0.34], konum: [0, 0.05, 0.05], renk: "govde", eklem: "bas" },
      { sekil: "kure", boyut: [0.055, 0.045, 0.04], konum: [0, 0.02, 0.22], renk: "goz", eklem: "bas" },
      ...cift({ sekil: "kure", boyut: [0.15, 0.13, 0.13], konum: [0.12, -0.03, 0.14], renk: "karin", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.06, 0.08, 0.035], konum: [0.09, 0.1, 0.19], renk: "goz", eklem: "bas" }),
      ...cift({ sekil: "kure", boyut: [0.13, 0.24, 0.04], konum: [0.14, 0.24, -0.02], donus: [0, 0, -0.5], renk: "yaprak", eklem: "bas" }),
      // Sırttaki tomurcuk: yeşil gövde, pembe uç, iki çanak yaprak
      { sekil: "kure", boyut: [0.28, 0.32, 0.28], konum: [0, 0.1, 0], renk: "tomurcuk", eklem: "ozel" },
      { sekil: "koni", kenar: 6, boyut: [0.16, 0.16, 0.16], konum: [0, 0.29, 0], renk: "uc", eklem: "ozel" },
      ...cift({ sekil: "kure", boyut: [0.18, 0.2, 0.05], konum: [0.13, 0.02, 0], donus: [0, 0, -0.95], renk: "yaprak", eklem: "ozel" }),
      // Kuyruk: sapın ucunda geniş bir yaprak
      { sekil: "silindir", kenar: 5, boyut: [0.05, 0.16, 0.05], konum: [0, 0.05, -0.03], donus: [-0.7, 0, 0], renk: "cizgi", eklem: "kuyruk" },
      { sekil: "kure", boyut: [0.22, 0.36, 0.07], konum: [0, 0.24, -0.14], donus: [-0.45, 0, 0], renk: "yaprak", eklem: "kuyruk" },
      // Bacaklar
      ...bacaklar([
        { sekil: "silindir", kenar: 6, boyut: [0.1, 0.16, 0.1], konum: [0, -0.06, 0], renk: "govde" },
        { sekil: "kutu", boyut: [0.11, 0.04, 0.15], konum: [0, -0.13, 0.03], renk: "karin" },
      ]),
    ],
    adimSikligi: 10,
    bacakGenligi: 0.5,
    ziplama: 0.05,
    yaricap: 0.26,
    boy: 0.85,
  },
};

export const YAREN_TURLERI: Record<YarenKimligi, YarenTuru> = {
  korpul: KORPUL,
  carkil: CARKIL,
  tomur: TOMUR,
};

/** Usta Ocağı'nda oyuncuyu bekleyen üç yaren; minderlerdeki sırayla. */
export const BASLANGIC_YARENLERI: ReadonlyArray<YarenTuru> = [KORPUL, CARKIL, TOMUR];
