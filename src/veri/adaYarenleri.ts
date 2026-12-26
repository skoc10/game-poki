import type { YarenTuru } from "./yarenTuru";
import {
  DALGEYIK_GORUNUMU,
  KIRMAMUT_GORUNUMU,
  LAVHAN_GORUNUMU,
} from "./gorunumler/adaYarenleri";
import {
  GOKBAL_GORUNUMU,
  KOZANKA_GORUNUMU,
} from "./gorunumler/gokYarenleri";
import {
  KILICAY_GORUNUMU,
} from "./gorunumler/denizYarenleri";
import {
  AYAZEJDER_GORUNUMU,
  PIRTIK_GORUNUMU,
} from "./gorunumler/alfaYarenleri";

// ===========================================================================
// Uzak adaların yarenleri: Köz Adası, Kırağı Adası, Koru Adası, Boran Kayalıkları.
// ===========================================================================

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
  gorunum: LAVHAN_GORUNUMU,
};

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
  gorunum: KOZANKA_GORUNUMU,
};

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
  gorunum: KIRMAMUT_GORUNUMU,
};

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
  gorunum: DALGEYIK_GORUNUMU,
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
  gorunum: GOKBAL_GORUNUMU,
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
  gorunum: KILICAY_GORUNUMU,
};

// --- Pırtık → Ayazejder (Ayaz) ------------------------------------------------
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
    gorunum: AYAZEJDER_GORUNUMU,
  },
  gorunum: PIRTIK_GORUNUMU,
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
