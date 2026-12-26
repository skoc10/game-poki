import type { YarenTuru } from "./yarenTuru";
import {
  DAGKOC_GORUNUMU,
  GOKGURLER_GORUNUMU,
  KABARAN_GORUNUMU,
  KABARCIK_GORUNUMU,
  KIVILCA_GORUNUMU,
  BIDIK_GORUNUMU,
} from "./gorunumler/alfaYarenleri";

// ===========================================================================
// Alfa yarenler: küçük ve zararsız görünür, dövüşe girince bambaşka ve iri
// bir biçime dönüşürler. Dövüş bitince yeniden küçülürler.
// ===========================================================================

// --- Bıdık → Dağkoç (Kaya) --------------------------------------------------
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
    gorunum: DAGKOC_GORUNUMU,
  },
  gorunum: BIDIK_GORUNUMU,
};

// --- Kabarcık → Kabaran (Dalga) ---------------------------------------------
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
    gorunum: KABARAN_GORUNUMU,
  },
  gorunum: KABARCIK_GORUNUMU,
};

// --- Kıvılca → Gökgürler (Fırtına) -------------------------------------------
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
    gorunum: GOKGURLER_GORUNUMU,
  },
  gorunum: KIVILCA_GORUNUMU,
};

/** Alfa türler: küçük görünür, dövüşte dönüşür. */
export const ALFA_YARENLER = {
  bidik: BIDIK,
  kabarcik: KABARCIK,
  kivilca: KIVILCA,
} as const;
