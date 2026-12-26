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

/** Yaşam alanları: önce Çayırova'nınkiler, sonra Dış Yaban, deniz ve gökyüzü. */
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

  // --- Çayırova'nın üstünde uçanlar ---
  { kimlik: "cirpi-gol", tur: "cirpi", x: 30, z: -48, r: 14, adet: [4, 6], seviye: [4, 6] },
  { kimlik: "cirpi-kuzey", tur: "cirpi", x: -40, z: 70, r: 14, adet: [4, 5], seviye: [5, 7] },

  // --- Dış Yaban: sırtın ötesindeki ormanlar ve ovalar ---
  { kimlik: "pitrak-dis", tur: "pitrak", x: -150, z: -60, r: 16, adet: [5, 7], seviye: [9, 11] },
  { kimlik: "pitrak-dogu", tur: "pitrak", x: 190, z: 60, r: 16, adet: [5, 7], seviye: [10, 12] },
  { kimlik: "yelpir-dis", tur: "yelpir", x: 120, z: 150, r: 16, adet: [4, 6], seviye: [10, 12] },
  { kimlik: "yelpir-bati", tur: "yelpir", x: -200, z: 40, r: 16, adet: [4, 6], seviye: [11, 13] },
  { kimlik: "tikir-dis", tur: "tikir", x: -120, z: 130, r: 10, adet: [1, 2], seviye: [10, 12] },
  { kimlik: "tikir-dogu", tur: "tikir", x: 215, z: -30, r: 10, adet: [1, 2], seviye: [11, 13] },
  { kimlik: "cingi-dis", tur: "cingi", x: -170, z: -140, r: 12, adet: [1, 2], seviye: [11, 13] },
  { kimlik: "cingi-kuzeydogu", tur: "cingi", x: 150, z: 205, r: 12, adet: [1, 2], seviye: [12, 14] },
  { kimlik: "cirpi-dis", tur: "cirpi", x: -100, z: -180, r: 18, adet: [5, 7], seviye: [10, 12] },
  { kimlik: "cirpi-dogu", tur: "cirpi", x: 230, z: 110, r: 18, adet: [5, 7], seviye: [11, 13] },
  // Gürbuz sürüleri: açık ovalar
  { kimlik: "gurbuz-bati", tur: "gurbuz", x: -175, z: -20, r: 20, adet: [3, 4], seviye: [10, 12] },
  { kimlik: "gurbuz-dogu", tur: "gurbuz", x: 165, z: 20, r: 20, adet: [3, 4], seviye: [11, 13] },
  { kimlik: "gurbuz-guney", tur: "gurbuz", x: -40, z: -195, r: 20, adet: [3, 5], seviye: [12, 14] },
  // Devler
  { kimlik: "dagbas-bati", tur: "dagbas", x: -215, z: 110, r: 18, adet: [1, 1], seviye: [12, 14] },
  { kimlik: "dagbas-dogu", tur: "dagbas", x: 205, z: -95, r: 18, adet: [1, 1], seviye: [13, 15] },
  { kimlik: "dagbas-guney", tur: "dagbas", x: 20, z: -160, r: 16, adet: [1, 1], seviye: [11, 13] },
  { kimlik: "ulukok-bati", tur: "ulukok", x: -150, z: 45, r: 18, adet: [1, 1], seviye: [12, 14] },
  { kimlik: "ulukok-dogu", tur: "ulukok", x: 140, z: 95, r: 18, adet: [1, 1], seviye: [12, 14] },
  { kimlik: "ulukok-guneybati", tur: "ulukok", x: -110, z: -120, r: 16, adet: [1, 1], seviye: [11, 13] },
  // Yayla: karlı doruklar
  { kimlik: "karlan-yayla", tur: "karlan", x: -30, z: 215, r: 22, adet: [1, 1], seviye: [14, 16] },
  { kimlik: "karlan-bati", tur: "karlan", x: -85, z: 185, r: 16, adet: [1, 1], seviye: [13, 15] },
  // Korkanatlar: yüksek kayalıkların üstü
  { kimlik: "korkanat-dogu", tur: "korkanat", x: 240, z: -10, r: 26, adet: [1, 1], seviye: [14, 16] },
  { kimlik: "korkanat-yayla", tur: "korkanat", x: 40, z: 230, r: 26, adet: [1, 1], seviye: [15, 17] },
  { kimlik: "korkanat-bati", tur: "korkanat", x: -235, z: -70, r: 26, adet: [1, 1], seviye: [14, 16] },

  // --- Deniz ---
  // Yunsu sürüleri: koyun sığ suları ve kıyılar
  { kimlik: "yunsu-koy", tur: "yunsu", x: 114, z: -134, r: 18, adet: [4, 6], seviye: [9, 11] },
  { kimlik: "yunsu-guney", tur: "yunsu", x: -61, z: -266, r: 22, adet: [4, 6], seviye: [10, 12] },
  { kimlik: "yunsu-dogu", tur: "yunsu", x: 288, z: 40, r: 22, adet: [4, 6], seviye: [10, 12] },
  // Kıtırlar: kumsallar
  { kimlik: "kitir-koy", tur: "kitir", x: 106, z: -127, r: 14, adet: [2, 3], seviye: [9, 11] },
  { kimlik: "kitir-bati", tur: "kitir", x: -264, z: -29, r: 16, adet: [2, 3], seviye: [10, 12] },
  { kimlik: "kitir-guney", tur: "kitir", x: 43, z: -270, r: 16, adet: [2, 3], seviye: [10, 12] },
  // Buzganlar: kuzeyin soğuk kıyıları
  { kimlik: "buzgan-kuzey", tur: "buzgan", x: -20, z: 286, r: 22, adet: [3, 5], seviye: [12, 14] },
  { kimlik: "buzgan-kuzeybati", tur: "buzgan", x: -170, z: 232, r: 22, adet: [3, 5], seviye: [12, 14] },
  // Derinbey: koyun derini
  { kimlik: "derinbey-koy", tur: "derinbey", x: 138, z: -158, r: 24, adet: [1, 1], seviye: [15, 17] },
  { kimlik: "derinbey-bati", tur: "derinbey", x: -300, z: 90, r: 26, adet: [1, 1], seviye: [15, 17] },
  // Bulutaylar: denizin üstü
  { kimlik: "bulutay-koy", tur: "bulutay", x: 190, z: -150, r: 32, adet: [1, 1], seviye: [14, 16] },
  { kimlik: "bulutay-kuzeydogu", tur: "bulutay", x: 235, z: 205, r: 32, adet: [1, 1], seviye: [14, 16] },
  { kimlik: "bulutay-guneybati", tur: "bulutay", x: -215, z: -200, r: 32, adet: [1, 1], seviye: [15, 17] },

  // --- Gökyüzünün irileri ---
  { kimlik: "ebrukanat-bati", tur: "ebrukanat", x: -125, z: 70, r: 28, adet: [1, 1], seviye: [13, 15] },
  { kimlik: "ebrukanat-dogu", tur: "ebrukanat", x: 175, z: 150, r: 28, adet: [1, 1], seviye: [14, 16] },
  { kimlik: "ayazkus-yayla", tur: "ayazkus", x: -65, z: 240, r: 30, adet: [1, 1], seviye: [15, 17] },
  { kimlik: "ayazkus-bati", tur: "ayazkus", x: -250, z: 150, r: 30, adet: [1, 1], seviye: [14, 16] },

  // --- Açık denizin irileri ---
  { kimlik: "adabaga-kuzeydogu", tur: "adabaga", x: 240, z: 210, r: 24, adet: [1, 1], seviye: [16, 18] },
  { kimlik: "adabaga-guneybati", tur: "adabaga", x: -220, z: -205, r: 24, adet: [1, 1], seviye: [16, 18] },
  { kimlik: "suyilan-koy", tur: "suyilan", x: 150, z: -172, r: 22, adet: [1, 1], seviye: [14, 16] },
  { kimlik: "suyilan-bati", tur: "suyilan", x: -305, z: 60, r: 22, adet: [1, 1], seviye: [15, 17] },

  // --- Alfa yarenler: küçük görünür, dövüşte dönüşür ---
  { kimlik: "bidik-cayir", tur: "bidik", x: -88, z: 30, r: 8, adet: [1, 1], seviye: [5, 7] },
  { kimlik: "bidik-kuzey", tur: "bidik", x: 60, z: 172, r: 10, adet: [1, 1], seviye: [11, 13] },
  { kimlik: "bidik-guneybati", tur: "bidik", x: -190, z: -92, r: 10, adet: [1, 1], seviye: [12, 14] },
  { kimlik: "kabarcik-koy", tur: "kabarcik", x: 120, z: -140, r: 14, adet: [1, 2], seviye: [10, 12] },
  { kimlik: "kabarcik-bati", tur: "kabarcik", x: -292, z: 100, r: 16, adet: [1, 2], seviye: [12, 14] },
  { kimlik: "kivilca-cayir", tur: "kivilca", x: 10, z: 70, r: 12, adet: [1, 1], seviye: [6, 8] },
  { kimlik: "kivilca-bati", tur: "kivilca", x: -140, z: -40, r: 14, adet: [1, 1], seviye: [12, 14] },
  { kimlik: "kivilca-dogu", tur: "kivilca", x: 212, z: 30, r: 14, adet: [1, 1], seviye: [13, 15] },

  // --- Dalgeyikler: sırtına binilen uysal sürüler; ilki Çayırova'da ---
  { kimlik: "dalgeyik-cayir", tur: "dalgeyik", x: -57, z: -65, r: 12, adet: [2, 3], seviye: [4, 6] },
  { kimlik: "dalgeyik-dis", tur: "dalgeyik", x: 150, z: 60, r: 16, adet: [3, 4], seviye: [10, 12] },
  { kimlik: "dalgeyik-koru", tur: "dalgeyik", x: -470, z: 135, r: 20, adet: [4, 5], seviye: [15, 18] },
  // --- Açık denizin hızlıları ---
  { kimlik: "kilicay-guney", tur: "kilicay", x: 95, z: -330, r: 28, adet: [3, 4], seviye: [13, 15] },
  { kimlik: "kilicay-dogu", tur: "kilicay", x: 350, z: 40, r: 28, adet: [3, 4], seviye: [14, 16] },
  { kimlik: "kilicay-kuzeybati", tur: "kilicay", x: -290, z: 290, r: 28, adet: [3, 4], seviye: [15, 17] },
  // --- Köz Adası ---
  { kimlik: "lavhan-koz", tur: "lavhan", x: 462, z: -128, r: 16, adet: [1, 1], seviye: [17, 20] },
  { kimlik: "kozanka-koz", tur: "kozanka", x: 430, z: -150, r: 34, adet: [1, 1], seviye: [18, 21] },
  { kimlik: "cingi-koz", tur: "cingi", x: 402, z: -182, r: 14, adet: [2, 3], seviye: [15, 18] },
  // --- Kırağı Adası ---
  { kimlik: "kirmamut-kiragi", tur: "kirmamut", x: 60, z: 455, r: 20, adet: [1, 1], seviye: [17, 20] },
  { kimlik: "pirtik-kiragi", tur: "pirtik", x: 92, z: 430, r: 14, adet: [1, 1], seviye: [16, 19] },
  { kimlik: "buzgan-kiragi", tur: "buzgan", x: 0, z: 415, r: 26, adet: [3, 5], seviye: [15, 17] },
  // --- Koru Adası ---
  { kimlik: "ulukok-koru", tur: "ulukok", x: -440, z: 110, r: 18, adet: [1, 1], seviye: [18, 21] },
  { kimlik: "ebrukanat-koru", tur: "ebrukanat", x: -415, z: 80, r: 28, adet: [1, 1], seviye: [17, 19] },
  // --- Boran Kayalıkları ---
  { kimlik: "gokbal-boran", tur: "gokbal", x: -170, z: -425, r: 40, adet: [1, 1], seviye: [18, 21] },
  { kimlik: "gokbal-kuzey", tur: "gokbal", x: 200, z: 330, r: 40, adet: [1, 1], seviye: [17, 19] },
  { kimlik: "kivilca-boran", tur: "kivilca", x: -150, z: -400, r: 16, adet: [1, 2], seviye: [16, 19] },
  { kimlik: "tikir-boran", tur: "tikir", x: -190, z: -445, r: 14, adet: [2, 3], seviye: [16, 18] },
];
