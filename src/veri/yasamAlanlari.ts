import type { YarenKimligi } from "./yarenler";

/**
 * Yabanıl yarenlerin doğup dolaştığı yer. Sürü halinde gezen türlerde alandaki
 * bütün yarenler tek sürüdür; tek gezenlerde her yaren kendi başınadır.
 */
export interface YasamAlani {
  kimlik: string;
  tur: YarenKimligi;
  x: number;
  z: number;
  /** Dolaşma alanının yarıçapı (metre). */
  r: number;
  /** Alanda bulunan yaren sayısı: en az ve en çok. */
  adet: readonly [number, number];
  /** Yarenlerin seviyesi: en az ve en çok. */
  seviye: readonly [number, number];
}

/** Çayırova'nın yaşam alanları. */
export const YASAM_ALANLARI: ReadonlyArray<YasamAlani> = [
  // Pıtrak sürüleri: Usta Ocağı'nın çevresindeki çayırlar
  { kimlik: "pitrak-guney", tur: "pitrak", x: -6, z: -32, r: 11, adet: [4, 6], seviye: [2, 3] },
  { kimlik: "pitrak-kuzey", tur: "pitrak", x: 14, z: 42, r: 12, adet: [4, 6], seviye: [3, 4] },
  { kimlik: "pitrak-bati", tur: "pitrak", x: -44, z: 34, r: 10, adet: [4, 5], seviye: [3, 4] },
  // Yelpir sürüleri: rüzgârlı sırtlar
  { kimlik: "yelpir-sirt", tur: "yelpir", x: 46, z: 4, r: 12, adet: [3, 5], seviye: [4, 6] },
  { kimlik: "yelpir-kuzey", tur: "yelpir", x: 34, z: 78, r: 10, adet: [3, 4], seviye: [5, 6] },
  // Tıkırlar: eski taşların ve kayalıkların çevresi
  { kimlik: "tikir-taslar", tur: "tikir", x: -32, z: 68, r: 7, adet: [1, 1], seviye: [5, 6] },
  { kimlik: "tikir-bati", tur: "tikir", x: -78, z: -8, r: 7, adet: [1, 1], seviye: [6, 7] },
  { kimlik: "tikir-guney", tur: "tikir", x: 22, z: -62, r: 7, adet: [1, 1], seviye: [6, 7] },
  // Çıngılar: göl sırtı ve kuru yamaçlar
  { kimlik: "cingi-gol", tur: "cingi", x: 68, z: -24, r: 8, adet: [1, 1], seviye: [6, 7] },
  { kimlik: "cingi-bati", tur: "cingi", x: -72, z: -38, r: 8, adet: [1, 1], seviye: [7, 8] },
  { kimlik: "cingi-guney", tur: "cingi", x: -22, z: -78, r: 8, adet: [1, 1], seviye: [7, 8] },
];
