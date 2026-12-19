import type { DokuOrnekleyici, Renk, RenkSecici } from "../cekirdek/modelVerisi";
import type { BitkiTuru } from "../dunya/yerlesim";

/**
 * Hazır çevre modelleri. Hepsi Kenney'nin CC0 lisanslı paketlerinden gelir:
 * "doga" Nature Kit, "kasaba" Fantasy Town Kit (ayrıntılar LISANSLAR.md'de).
 */
export type ModelPaketi = "doga" | "kasaba";

export interface ModelTanimi {
  paket: ModelPaketi;
  /** `public/modeller` altındaki yol. */
  dosya: string;
  /** Dosyadaki boyuta uygulanan çarpan; model bununla metreye çevrilir. */
  olcek: number;
  /** Gölge düşürür mü? Otlar, çiçekler gibi küçük şeyler düşürmez. */
  golge: boolean;
  /**
   * Yapı parçası mı? Yapı parçaları (duvar, çatı, çit) dosyadaki yerinde
   * bırakılır: bir birimlik karenin kenarında dururlar ve yan yana gelince
   * birbirine oturur. Öbür modeller ayağının ortasına ve yere çekilir.
   */
  yapi?: boolean;
}

function doga(ad: string, olcek: number, golge = true): ModelTanimi {
  return { paket: "doga", dosya: `doga/${ad}.glb`, olcek, golge };
}

function kasaba(ad: string, olcek: number, golge = true): ModelTanimi {
  return { paket: "kasaba", dosya: `kasaba/${ad}.glb`, olcek, golge };
}

/** Yapı parçalarının bir birimlik karesinin kenarı (metre). */
export const YAPI_BIRIMI = 2.8;

function yapi(ad: string, olcek = YAPI_BIRIMI): ModelTanimi {
  return { paket: "kasaba", dosya: `kasaba/${ad}.glb`, olcek, golge: true, yapi: true };
}

export const MODELLER = {
  // Yapı parçaları: evlerin duvarı, çatısı, bacası; arenaların çiti, direği, flaması
  duvar: yapi("wall"),
  duvarKapi: yapi("wall-door"),
  duvarPencere: yapi("wall-window-shutters"),
  ahsapDuvar: yapi("wall-wood"),
  ahsapKapi: yapi("wall-wood-door"),
  ahsapPencere: yapi("wall-wood-window-shutters"),
  catiBesik: yapi("roof-gable"),
  baca: yapi("chimney"),
  citParca: yapi("fence"),
  tasDirek: yapi("pillar-stone"),
  flamaYesil: yapi("banner-green"),
  flamaKirmizi: yapi("banner-red"),


  // Çamlar
  camInceA: doga("tree_pineTallA", 3.4),
  camInceB: doga("tree_pineTallC", 3.4),
  camYuvarlakA: doga("tree_pineRoundA", 3.4),
  camYuvarlakB: doga("tree_pineRoundC", 3.4),
  camSikA: doga("tree_pineDefaultA", 3.4),
  camSikB: doga("tree_pineDefaultB", 3.4),
  camUlu: kasaba("tree-high", 2.0),

  // Yapraklı ağaçlar
  meseA: doga("tree_oak", 3.6),
  meseB: doga("tree_default", 3.6),
  meseC: doga("tree_detailed", 3.6),
  meseD: doga("tree_fat", 3.6),
  meseE: doga("tree_plateau", 3.6),
  meseF: doga("tree_thin", 3.6),
  meseUlu: kasaba("tree", 2.0),
  meseEgri: kasaba("tree-crooked", 2.0),

  // Kayalar
  kayaA: doga("stone_largeA", 2.0),
  kayaB: doga("stone_largeB", 2.0),
  kayaC: doga("stone_largeC", 2.0),
  kayaD: doga("stone_largeD", 2.0),
  kayaE: doga("stone_largeE", 2.0),
  kayaF: doga("stone_largeF", 2.0),
  kayaSivriA: doga("stone_tallA", 1.8),
  kayaSivriB: doga("stone_tallB", 1.8),
  kayaIri: kasaba("rock-large", 1.15),
  kayaGenis: kasaba("rock-wide", 1.15),

  // Çalılar
  caliA: doga("plant_bush", 2.6),
  caliB: doga("plant_bushDetailed", 2.6),
  caliC: doga("plant_bushLarge", 2.6),
  caliD: doga("plant_bushTriangle", 2.6),

  // Çiçekler: sıra önemli, her renkten üç biçim art arda durur.
  cicekKirmiziA: doga("flower_redA", 1.9, false),
  cicekKirmiziB: doga("flower_redB", 1.9, false),
  cicekKirmiziC: doga("flower_redC", 1.9, false),
  cicekSariA: doga("flower_yellowA", 1.9, false),
  cicekSariB: doga("flower_yellowB", 1.9, false),
  cicekSariC: doga("flower_yellowC", 1.9, false),
  cicekMorA: doga("flower_purpleA", 1.9, false),
  cicekMorB: doga("flower_purpleB", 1.9, false),
  cicekMorC: doga("flower_purpleC", 1.9, false),

  // Otlar, mantarlar, kütükler, nilüferler
  otA: doga("grass", 2.4, false),
  otB: doga("grass_large", 2.4, false),
  otC: doga("grass_leafs", 2.4, false),
  otD: doga("grass_leafsLarge", 2.4, false),
  mantarKirmizi: doga("mushroom_red", 1.7, false),
  mantarKirmiziObek: doga("mushroom_redGroup", 1.7, false),
  mantarBej: doga("mushroom_tan", 1.7, false),
  mantarBejObek: doga("mushroom_tanGroup", 1.7, false),
  kutukA: doga("stump_old", 2.4),
  kutukB: doga("stump_round", 2.4),
  kutukC: doga("stump_roundDetailed", 2.4),
  niluferBuyuk: doga("lily_large", 3.0, false),
  niluferKucuk: doga("lily_small", 3.0, false),

  // Usta Ocağı'nın avlusu
  fener: kasaba("lantern", 1.6),
  cesme: kasaba("fountain-round", 1.6),
  bank: kasaba("stall-bench", 2.0),
  elArabasi: kasaba("cart", 1.9),
  tabela: doga("sign", 4.0),

  // Bostan
  cit: doga("fence_simple", 2.2),
  tarh: doga("crops_dirtRow", 1.8, false),
  balkabagi: doga("crop_pumpkin", 1.7),
  havuc: doga("crop_carrot", 1.3, false),
  salgam: doga("crop_turnip", 1.3, false),
  misir: doga("crops_cornStageD", 1.5),
  fide: doga("crops_leafsStageB", 1.3, false),

  // Göl kampı
  cadir: doga("tent_detailedOpen", 3.4),
  ocakTaslari: doga("campfire_stones", 2.6, false),
  ocakOdunlari: doga("campfire_logs", 2.6, false),
  tomruk: doga("log", 2.4),
  iriTomruk: doga("log_large", 2.0),
  odunYigini: doga("log_stack", 2.4),
  kano: doga("canoe", 3.2),

  // Eski taşlar
  dikilitas: doga("statue_obelisk", 3.6),
  sutun: doga("statue_column", 3.2),
  tasHalka: doga("statue_ring", 3.4),

  // Gezgin tezgâhı
  tezgahYesil: kasaba("stall-green", 2.2),
  tezgahKirmizi: kasaba("stall-red", 2.2),
  yukluAraba: kasaba("cart-high", 1.9),
} satisfies Record<string, ModelTanimi>;

export type ModelKimligi = keyof typeof MODELLER;

export const MODEL_KIMLIKLERI = Object.keys(MODELLER) as ModelKimligi[];

/** Fantasy Town Kit modellerinin renklerini aldığı ortak doku. */
export const KASABA_DOKUSU = "kasaba/colormap.png";

/** Araziye serpilen her türün kullanabileceği modeller. */
export const BITKI_MODELLERI: Record<BitkiTuru, readonly ModelKimligi[]> = {
  cam: ["camInceA", "camInceB", "camYuvarlakA", "camYuvarlakB", "camSikA", "camSikB", "camUlu"],
  mese: ["meseA", "meseB", "meseC", "meseD", "meseE", "meseF", "meseUlu", "meseEgri"],
  kaya: ["kayaA", "kayaB", "kayaC", "kayaD", "kayaE", "kayaF", "kayaSivriA", "kayaSivriB", "kayaIri", "kayaGenis"],
  cali: ["caliA", "caliB", "caliC", "caliD"],
  cicek: [
    "cicekKirmiziA",
    "cicekKirmiziB",
    "cicekKirmiziC",
    "cicekSariA",
    "cicekSariB",
    "cicekSariC",
    "cicekMorA",
    "cicekMorB",
    "cicekMorC",
  ],
  ot: ["otA", "otB", "otC", "otD"],
  mantar: ["mantarKirmizi", "mantarKirmiziObek", "mantarBej", "mantarBejObek"],
  kutuk: ["kutukA", "kutukB", "kutukC"],
  nilufer: ["niluferBuyuk", "niluferKucuk"],
};

/** Bir yerleşimin 0 ile 1 arasındaki çeşit sayısından, türünün modellerinden birini seçer. */
export function bitkiModeli(tur: BitkiTuru, cesit: number): ModelKimligi {
  const modeller = BITKI_MODELLERI[tur];
  return modeller[Math.min(modeller.length - 1, Math.max(0, Math.floor(cesit * modeller.length)))]!;
}

interface Boya {
  renk: Renk;
  /** Tabandan tepeye parlaklık farkı; yapraklara derinlik verir. */
  gecis?: number;
}

/**
 * Modellerin dosyadaki malzeme adlarına karşılık oyunun renkleri. Paketlerin
 * kendi renkleri (nane yeşili yapraklar, turuncu ağaç kabuğu) arazinin doğal
 * tonlarıyla uyuşmadığı için her malzeme buradaki renge boyanır.
 */
const PALET: Record<string, Boya> = {
  leafsDark: { renk: [0.17, 0.43, 0.28], gecis: 0.3 },
  leafsGreen: { renk: [0.31, 0.58, 0.25], gecis: 0.3 },
  leafsFall: { renk: [0.88, 0.5, 0.18] },
  grass: { renk: [0.33, 0.6, 0.26], gecis: 0.25 },
  woodBark: { renk: [0.45, 0.31, 0.2] },
  woodBarkDark: { renk: [0.37, 0.26, 0.18] },
  wood: { renk: [0.62, 0.44, 0.27] },
  woodDark: { renk: [0.46, 0.32, 0.2] },
  woodInner: { renk: [0.83, 0.7, 0.5] },
  woodBirch: { renk: [0.88, 0.85, 0.77] },
  stone: { renk: [0.6, 0.59, 0.56] },
  stoneDark: { renk: [0.45, 0.44, 0.43] },
  dirt: { renk: [0.56, 0.44, 0.3] },
  dirtDark: { renk: [0.43, 0.33, 0.23] },
  corn: { renk: [0.93, 0.77, 0.34] },
  colorRed: { renk: [0.83, 0.26, 0.23] },
  colorRedDark: { renk: [0.65, 0.2, 0.19] },
  colorYellow: { renk: [0.96, 0.77, 0.24] },
  colorPurple: { renk: [0.62, 0.47, 0.87] },
  colorWhite: { renk: [0.96, 0.95, 0.9] },
  colorTan: { renk: [0.84, 0.66, 0.45] },
  _defaultMat: { renk: [0.9, 0.88, 0.82] },
  Water: { renk: [0.27, 0.58, 0.76] },
};

function rgbdenHsv([r, g, b]: Renk): [number, number, number] {
  const enCok = Math.max(r, g, b);
  const fark = enCok - Math.min(r, g, b);
  let ton = 0;
  if (fark > 0) {
    if (enCok === r) ton = ((g - b) / fark) % 6;
    else if (enCok === g) ton = (b - r) / fark + 2;
    else ton = (r - g) / fark + 4;
    ton *= 60;
    if (ton < 0) ton += 360;
  }
  return [ton, enCok > 0 ? fark / enCok : 0, enCok];
}

function hsvdenRgb(ton: number, doygunluk: number, parlaklik: number): Renk {
  const bilesen = (kayma: number): number => {
    const k = (kayma + ton / 60) % 6;
    return parlaklik - parlaklik * doygunluk * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [bilesen(5), bilesen(3), bilesen(1)];
}

/**
 * Fantasy Town Kit'in dokusundan okunan rengi oyunun doğal tonlarına çeker:
 * nane yeşili yapraklar orman yeşiline, somon rengi ahşap kahverengiye,
 * mavimsi taş yansız griye döner. Tente, kumaş gibi öteki renklere dokunmaz.
 */
export function kasabaRenginiUyarla(renk: Renk): Renk {
  const [ton, doygunluk, parlaklik] = rgbdenHsv(renk);
  if (ton >= 135 && ton < 160 && doygunluk > 0.3) return hsvdenRgb(122, doygunluk * 0.95, parlaklik * 0.78);
  if (ton >= 8 && ton < 30 && doygunluk >= 0.5) return hsvdenRgb(26, doygunluk * 0.85, parlaklik * 0.7);
  if (ton >= 200 && ton < 260 && doygunluk < 0.35) return hsvdenRgb(ton, doygunluk * 0.3, parlaklik * 0.82);
  return renk;
}

/**
 * Bir modelin üçgenlerini boyayacak işlevi verir. Dokulu parçalar rengini
 * ortak dokudan (doğal tonlara çekilerek), ötekiler malzeme adına göre paletten alır. Paletinde
 * olmayan bir malzemeyle karşılaşınca hata verir; böylece yeni eklenen bir
 * model yanlış renkte görünmek yerine sınamada yakalanır.
 */
export function renkSeciciOlustur(tanim: ModelTanimi, doku: DokuOrnekleyici | null): RenkSecici {
  return (soru) => {
    if (soru.dokulu) {
      if (!doku) throw new Error(`${tanim.dosya}: renk dokusu yüklenmemiş`);
      return kasabaRenginiUyarla(doku(soru.u, soru.v));
    }
    const boya = PALET[soru.malzeme];
    if (!boya) throw new Error(`${tanim.dosya}: "${soru.malzeme}" malzemesinin rengi tanımlı değil`);
    const ton = 1 + (boya.gecis ?? 0) * (soru.yOrani - 0.5);
    return [boya.renk[0] * ton, boya.renk[1] * ton, boya.renk[2] * ton];
  };
}
