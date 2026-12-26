import type { YarenTuru } from "./yarenTuru";
import {
  CINGI_GORUNUMU,
  TIKIR_GORUNUMU,
  YELPIR_GORUNUMU,
  PITRAK_GORUNUMU,
} from "./gorunumler/cayir";

// ---------------------------------------------------------------------------
// Pıtrak: sırtı yumuşak dikenlerle kaplı, başında filiz taşıyan ufak bir
// Filiz yareni. Çayırlarda sürü halinde otlar.
// ---------------------------------------------------------------------------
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
  gorunum: PITRAK_GORUNUMU,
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
  gorunum: YELPIR_GORUNUMU,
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
  gorunum: TIKIR_GORUNUMU,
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
  gorunum: CINGI_GORUNUMU,
};

/** Yabanda dolaşan türler. */
export const YABANIL_YARENLER = {
  pitrak: PITRAK,
  yelpir: YELPIR,
  tikir: TIKIR,
  cingi: CINGI,
} as const;
