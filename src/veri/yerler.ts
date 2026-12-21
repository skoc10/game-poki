import type { Odul } from "../kurallar/koleksiyon";
import type { YarenKimligi } from "./yarenTuru";

/**
 * Çayırova'nın yerleşimleri: obalar (evler, ev sahipleri) ve arenalar.
 * Görüntüden bağımsız veridir; arazi düzlükleri, yapıların dizilişi ve oyun
 * kuralları buradan okur.
 */

/** Çeyrek turlarla yön: 0 kuzey (+Z), 1 doğu (+X), 2 güney (−Z), 3 batı (−X). */
export type Yon4 = 0 | 1 | 2 | 3;

/** Kişilerin kılığı. */
export type Kilik = "koylu" | "nine" | "korucu" | "bekci";

export interface EvTanimi {
  x: number;
  z: number;
  /** Kapının baktığı yön. */
  yon: Yon4;
  /** Ön cephenin kaç birim genişlikte olduğu; evin derinliği hep iki birimdir. */
  en: 2 | 3;
  /** Ahşap duvarlı mı; değilse taş duvarlıdır. */
  ahsap: boolean;
}

export interface KisiTanimi {
  ad: string;
  x: number;
  z: number;
  /** Baktığı yön (radyan); 0 kuzeydir. */
  yon: number;
  kilik: Kilik;
}

export interface ObaTanimi {
  kimlik: string;
  ad: string;
  x: number;
  z: number;
  /** Obanın düzlüğünün yarıçapı (metre). */
  r: number;
  evler: readonly EvTanimi[];
  /** Köy ateşinin yeri. */
  ocak: { x: number; z: number };
  evSahibi: KisiTanimi & {
    /** İlk karşılaşmada söylediği. */
    selam: string;
    /** Sonraki konuşmalarda verdiği öğüt. */
    ipucu: string;
    /** İlk karşılaşmada verdiği armağan. */
    hediye: Odul;
  };
}

export interface ArenaTanimi {
  kimlik: string;
  ad: string;
  x: number;
  z: number;
  /** Kapının, arenanın ortasından bakınca durduğu yön (radyan). */
  kapiYonu: number;
  /** Meydan okumak için koleksiyonda bulunması gereken yaren sayısı. */
  gerekenYaren: number;
  /** Sırayla dövüşülen yarenler. */
  kadro: ReadonlyArray<{ tur: YarenKimligi; seviye: number }>;
  /** İlk kazanışta verilen eşyalar. */
  odul: Odul;
  /** Sonraki kazanışlarda verilen eşyalar. */
  tekrarOdulu: Odul;
  bekci: { ad: string; selam: string };
}

/** Arena çitinin kaç parçadan oluştuğu; ikisi kapı için boş bırakılır. */
export const ARENA_DILIMI = 20;
/** Bir çit parçasının uzunluğu (metre); yapı biriminin kenarına eşittir. */
export const CIT_BOYU = 2.8;
/** Arenanın ortasından çitin ortasına uzaklık (metre). */
export const ARENA_YARICAPI = CIT_BOYU / 2 / Math.tan(Math.PI / ARENA_DILIMI);
/** Arenanın ortasından çit köşelerine (direklere) uzaklık (metre). */
export const ARENA_KOSE_YARICAPI = CIT_BOYU / 2 / Math.sin(Math.PI / ARENA_DILIMI);

interface ObaTaslagi extends Omit<ObaTanimi, "evler" | "ocak" | "evSahibi"> {
  /** Yerler obanın ortasına göre verilir. */
  evler: readonly EvTanimi[];
  ocak: { x: number; z: number };
  evSahibi: ObaTanimi["evSahibi"];
}

/** Obanın ortasına göre yazılmış yerleri dünya koordinatına çevirir. */
function oba(taslak: ObaTaslagi): ObaTanimi {
  const kaydir = <T extends { x: number; z: number }>(nokta: T): T => ({
    ...nokta,
    x: taslak.x + nokta.x,
    z: taslak.z + nokta.z,
  });
  return {
    ...taslak,
    evler: taslak.evler.map(kaydir),
    ocak: kaydir(taslak.ocak),
    evSahibi: kaydir(taslak.evSahibi),
  };
}

export const OBALAR: readonly ObaTanimi[] = [
  oba({
    kimlik: "sogutlu",
    ad: "Söğütlü Oba",
    x: -62,
    z: 12,
    r: 14,
    evler: [
      { x: -8, z: 0, yon: 1, en: 3, ahsap: false },
      { x: 1, z: 8.5, yon: 2, en: 2, ahsap: true },
      { x: 1, z: -8.5, yon: 0, en: 2, ahsap: false },
    ],
    ocak: { x: 1.5, z: 0 },
    evSahibi: {
      ad: "Gülsüm Nine",
      x: -0.8,
      z: 1.6,
      yon: 1.2,
      kilik: "nine",
      selam: "Hoş geldin evladım! Yolcuya armağansız olmaz; şu şifa meyvelerini heybene koy.",
      ipucu:
        "Ürkek yarenler koşana yaklaşmaz; yanlarına yürüyerek git. Yırtıcıyı ise iyice zayıflatmadan kristal atma, yarar çıkar.",
      hediye: { sifa: 2, oz: 2 },
    },
  }),
  oba({
    kimlik: "yamac",
    ad: "Yamaç Obası",
    x: 56,
    z: 54,
    r: 13,
    evler: [
      { x: 0, z: 8.5, yon: 2, en: 3, ahsap: true },
      { x: 8.5, z: -1, yon: 3, en: 2, ahsap: false },
      { x: -8.5, z: -1, yon: 1, en: 2, ahsap: true },
    ],
    ocak: { x: 0, z: -0.5 },
    evSahibi: {
      ad: "Demirci Halil",
      x: 2.2,
      z: 1.4,
      yon: 3.6,
      kilik: "koylu",
      selam: "Sırt Arenası'na mı gidiyorsun? Eli boş gitme: al sana bir Yuva Kristali, bir de şifa meyvesi.",
      ipucu:
        "Sırt Arenası'nın bekçisi dört yareni olmayanı meydana almaz. İmza gücünü rakibin elementine göre seç; etkili vuruş dövüşü yarı yarıya kısaltır.",
      hediye: { kristal: 1, sifa: 1 },
    },
  }),
  oba({
    kimlik: "korucu",
    ad: "Korucu Kulübesi",
    x: -10,
    z: -62,
    r: 8,
    evler: [{ x: 0, z: -2.2, yon: 0, en: 2, ahsap: true }],
    ocak: { x: -2.6, z: 3.6 },
    evSahibi: {
      ad: "Korucu Yaman",
      x: 0.2,
      z: 3.2,
      yon: 0.3,
      kilik: "korucu",
      selam: "Buraya pek uğrayan olmaz. Madem geldin, şu kristal sende dursun; ormanda işine yarar.",
      ipucu:
        "Güneydeki Çıngı'lar yanından geçeni kovalar. Yoldaşın yorgunsa uzaklarından dolan; ocak başında yarenler çabuk dinlenir.",
      hediye: { kristal: 1, oz: 2 },
    },
  }),
];

export const ARENALAR: readonly ArenaTanimi[] = [
  {
    kimlik: "cayir",
    ad: "Çayır Arenası",
    x: -40,
    z: -40,
    kapiYonu: Math.PI / 4,
    gerekenYaren: 2,
    kadro: [
      { tur: "pitrak", seviye: 3 },
      { tur: "yelpir", seviye: 4 },
    ],
    odul: { kristal: 3, oz: 4 },
    tekrarOdulu: { kristal: 1, oz: 1 },
    bekci: {
      ad: "Bekçi Elvan",
      selam: "Çayır Arenası'na hoş geldin. Burada yarenler sırayla, bire bir dövüşür; kazanan eşyasını alır.",
    },
  },
  {
    kimlik: "sirt",
    ad: "Sırt Arenası",
    x: 76,
    z: 6,
    kapiYonu: Math.atan2(-8, 2),
    gerekenYaren: 4,
    kadro: [
      { tur: "tikir", seviye: 6 },
      { tur: "yelpir", seviye: 6 },
      { tur: "cingi", seviye: 7 },
    ],
    odul: { kristal: 5, sifa: 2, oz: 6 },
    tekrarOdulu: { kristal: 2, sifa: 1, oz: 2 },
    bekci: {
      ad: "Bekçi Doruk",
      selam: "Sırtın rüzgârı serttir, yarenlerim de öyle. Dört yareni olan gelsin, gücünü göstersin.",
    },
  },
];

/** Arazinin düzleştirildiği yerler: obalar ve arenalar. */
export const DUZLUKLER: ReadonlyArray<{ x: number; z: number; r: number }> = [
  ...OBALAR.map(({ x, z, r }) => ({ x, z, r })),
  ...ARENALAR.map(({ x, z }) => ({ x, z, r: ARENA_KOSE_YARICAPI + 2.5 })),
];

/** Toprak zeminli meydanlar: arenaların içi ve köy ateşlerinin çevresi. */
export const MEYDANLAR: ReadonlyArray<{ x: number; z: number; r: number }> = [
  ...OBALAR.map(({ ocak }) => ({ x: ocak.x, z: ocak.z, r: 3.2 })),
  ...ARENALAR.map(({ x, z }) => ({ x, z, r: ARENA_YARICAPI - 1.6 })),
];

/** Ödülün okunur hâli: "3 Yuva Kristali, 2 şifa meyvesi". */
export function odulYazisi(odul: Odul): string {
  const parcalar: string[] = [];
  if (odul.kristal) parcalar.push(`${odul.kristal} Yuva Kristali`);
  if (odul.sifa) parcalar.push(`${odul.sifa} şifa meyvesi`);
  if (odul.oz) parcalar.push(`${odul.oz} Güç Özü`);
  return parcalar.length > 0 ? parcalar.join(", ") : "yok";
}
