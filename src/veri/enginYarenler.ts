import type { YarenTuru } from "./yarenTuru";
import {
  AYAZKUS_GORUNUMU,
  EBRUKANAT_GORUNUMU,
} from "./gorunumler/gokYarenleri";
import {
  SUYILAN_GORUNUMU,
  ADABAGA_GORUNUMU,
} from "./gorunumler/denizYarenleri";

// ===========================================================================
// Gökyüzünün ve açık denizin iri yarenleri.
// ===========================================================================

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
  gorunum: EBRUKANAT_GORUNUMU,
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
  gorunum: AYAZKUS_GORUNUMU,
};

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
  gorunum: ADABAGA_GORUNUMU,
};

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
  gorunum: SUYILAN_GORUNUMU,
};

/** Gökyüzünün ve açık denizin iri türleri. */
export const ENGIN_YARENLER = {
  ebrukanat: EBRUKANAT,
  ayazkus: AYAZKUS,
  adabaga: ADABAGA,
  suyilan: SUYILAN,
} as const;
