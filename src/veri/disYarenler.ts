import type { YarenTuru } from "./yarenTuru";
import {
  GURBUZ_GORUNUMU,
  KARLAN_GORUNUMU,
  ULUKOK_GORUNUMU,
  DAGBAS_GORUNUMU,
} from "./gorunumler/karaDevleri";
import {
  BUZGAN_GORUNUMU,
  DERINBEY_GORUNUMU,
  KITIR_GORUNUMU,
  YUNSU_GORUNUMU,
} from "./gorunumler/denizYarenleri";
import {
  BULUTAY_GORUNUMU,
  KORKANAT_GORUNUMU,
  CIRPI_GORUNUMU,
} from "./gorunumler/gokYarenleri";

// ===========================================================================
// Dış Yaban'ın devleri: insandan iri, canı çok, darbesi ağır kara yarenleri.
// ===========================================================================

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
  gorunum: DAGBAS_GORUNUMU,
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
  gorunum: ULUKOK_GORUNUMU,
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
  gorunum: GURBUZ_GORUNUMU,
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
  gorunum: KARLAN_GORUNUMU,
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
  gorunum: YUNSU_GORUNUMU,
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
  gorunum: KITIR_GORUNUMU,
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
  gorunum: BUZGAN_GORUNUMU,
};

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
  gorunum: DERINBEY_GORUNUMU,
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
  gorunum: CIRPI_GORUNUMU,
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
  gorunum: KORKANAT_GORUNUMU,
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
  gorunum: BULUTAY_GORUNUMU,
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
