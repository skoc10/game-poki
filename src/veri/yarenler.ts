import type { YarenKimligi, YarenTuru } from "./yarenTuru";
import {
  CARKIL_GORUNUMU,
  TOMUR_GORUNUMU,
  KORPUL_GORUNUMU,
} from "./gorunumler/baslangic";
import { ADA_YARENLERI } from "./adaYarenleri";
import { ALFA_YARENLER } from "./alfaYarenler";
import { ENGIN_YARENLER } from "./enginYarenler";
import { DIS_YARENLER } from "./disYarenler";
import { YABANIL_YARENLER } from "./yabanilYarenler";

export type {
  Dolasma,
  EklemAdi,
  GucEfekti,
  GucTanimi,
  Mizac,
  Parca,
  TemelOzellikler,
  YarenGorunumu,
  YarenKimligi,
  YarenTuru,
  Yasam,
} from "./yarenTuru";

// ---------------------------------------------------------------------------
// Korpul: sırtı kor pullarla kaplı, yere yakın, sivri burunlu bir Kor yareni.
// ---------------------------------------------------------------------------
const KORPUL: YarenTuru = {
  kimlik: "korpul",
  ad: "Korpul",
  element: "kor",
  tanim: "Sırtındaki pullar kor gibi yanar. Tehlike sezince top olup yuvarlanır.",
  huy: "İnatçı ama bir kez güvendi mi yanından ayrılmaz.",
  mizac: "baslangic",
  dolasma: "tekil",
  temel: { can: 66, saldiri: 10, savunma: 11, hiz: 8 },
  guc: {
    ad: "Kor Yuvarlağı",
    guc: 15,
    bekleme: 5,
    menzil: 11,
    efekt: { bicim: "top", renk: [1, 0.5, 0.14], iz: [1, 0.78, 0.25] },
  },
  gorunum: KORPUL_GORUNUMU,
};

// ---------------------------------------------------------------------------
// Çarkıl: kuyruğunun ucunda dönen bir su çarkı taşıyan tombul bir Dalga yareni.
// ---------------------------------------------------------------------------
const CARKIL: YarenTuru = {
  kimlik: "carkil",
  ad: "Çarkıl",
  element: "dalga",
  tanim: "Kuyruğundaki çarkı döndürerek suyu yönlendirir. Çark ne kadar hızlı dönerse o kadar keyiflidir.",
  huy: "Meraklı ve oyuncu; durduğu yerde duramaz.",
  mizac: "baslangic",
  dolasma: "tekil",
  temel: { can: 62, saldiri: 10, savunma: 9, hiz: 10 },
  guc: {
    ad: "Su Çarkı",
    guc: 15,
    bekleme: 5,
    menzil: 12,
    efekt: { bicim: "cark", renk: [0.3, 0.66, 0.95], iz: [0.8, 0.93, 1] },
  },
  gorunum: CARKIL_GORUNUMU,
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
  mizac: "baslangic",
  dolasma: "tekil",
  temel: { can: 68, saldiri: 9, savunma: 10, hiz: 8 },
  guc: {
    ad: "Filiz Oku",
    guc: 15,
    bekleme: 5,
    menzil: 11,
    efekt: { bicim: "diken", renk: [0.42, 0.74, 0.28], iz: [0.8, 0.95, 0.5] },
  },
  gorunum: TOMUR_GORUNUMU,
};

export const YAREN_TURLERI: Record<YarenKimligi, YarenTuru> = {
  korpul: KORPUL,
  carkil: CARKIL,
  tomur: TOMUR,
  ...YABANIL_YARENLER,
  ...DIS_YARENLER,
  ...ENGIN_YARENLER,
  ...ALFA_YARENLER,
  ...ADA_YARENLERI,
};

/** Usta Ocağı'nda oyuncuyu bekleyen üç yaren; minderlerdeki sırayla. */
export const BASLANGIC_YARENLERI: ReadonlyArray<YarenTuru> = [KORPUL, CARKIL, TOMUR];
