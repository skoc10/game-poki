import { BASLANGIC } from "./arazi";
import type { DaireEngel, KutuEngel } from "./carpisma";

/**
 * Usta Ocağı: oyunun başladığı tek odalı ev. Buradaki ölçüler hem görünen
 * yapıyı hem de çarpışma engellerini belirler. Kapı güney duvarının
 * ortasındadır (−Z yönü).
 */
export const ODA = {
  x: BASLANGIC.x,
  z: BASLANGIC.z,
  /** İç yarı genişlik (X ekseni). */
  yariEn: 5,
  /** İç yarı derinlik (Z ekseni). */
  yariBoy: 4,
  duvarYuksekligi: 2.8,
  duvarKalinligi: 0.3,
  kapiYariGenisligi: 0.9,
  kapiYuksekligi: 2.2,
} as const;

/** Eğitmenin oyuna başladığı nokta: odanın içinde, kapıya yakın. */
export const EGITMEN_BASLANGIC = { x: ODA.x, z: ODA.z - 1.9 };

/** Başlangıç yarenlerinin üstünde beklediği minderler. */
export const MINDERLER: ReadonlyArray<{ x: number; z: number }> = [
  { x: ODA.x - 2.4, z: ODA.z + 1.2 },
  { x: ODA.x, z: ODA.z + 1.7 },
  { x: ODA.x + 2.4, z: ODA.z + 1.2 },
];
export const MINDER_YUKSEKLIGI = 0.28;
export const MINDER_YARICAPI = 0.55;

/** Kuzey duvarına yaslı ocak. */
export const OCAK: KutuEngel = { x: ODA.x, z: ODA.z + ODA.yariBoy - 0.45, yariEn: 0.95, yariBoy: 0.45 };

/** Odadaki eşyalar; hepsi duvar diplerindedir. */
export const ESYALAR = {
  buyukSandik: { x: ODA.x - 4.4, z: ODA.z - 3.3, yariEn: 0.45, yariBoy: 0.45 },
  kucukSandik: { x: ODA.x - 4.45, z: ODA.z - 2.35, yariEn: 0.38, yariBoy: 0.38 },
  masa: { x: ODA.x + 4.2, z: ODA.z + 0.3, yariEn: 0.6, yariBoy: 1.0 },
  raf: { x: ODA.x - 4.72, z: ODA.z + 1.6, yariEn: 0.26, yariBoy: 1.1 },
  fici: { x: ODA.x + 4.35, z: ODA.z - 3.3, r: 0.42 },
} as const;

const DIS_YARI_EN = ODA.yariEn + ODA.duvarKalinligi;
const DIS_YARI_BOY = ODA.yariBoy + ODA.duvarKalinligi;
const YARI_KALINLIK = ODA.duvarKalinligi / 2;

export type DuvarYonu = "kuzey" | "guney" | "dogu" | "bati";

/**
 * Dört duvarın kapladığı alan ve dışa bakan yönü. Güney duvarınınki kapı
 * boşluğunu da içerir; çarpışma için `odaEngelleri` kullanılır.
 */
export const DUVARLAR: Record<DuvarYonu, { kutu: KutuEngel; normalX: number; normalZ: number }> = {
  kuzey: {
    kutu: { x: ODA.x, z: ODA.z + ODA.yariBoy + YARI_KALINLIK, yariEn: DIS_YARI_EN, yariBoy: YARI_KALINLIK },
    normalX: 0,
    normalZ: 1,
  },
  guney: {
    kutu: { x: ODA.x, z: ODA.z - ODA.yariBoy - YARI_KALINLIK, yariEn: DIS_YARI_EN, yariBoy: YARI_KALINLIK },
    normalX: 0,
    normalZ: -1,
  },
  dogu: {
    kutu: { x: ODA.x + ODA.yariEn + YARI_KALINLIK, z: ODA.z, yariEn: YARI_KALINLIK, yariBoy: DIS_YARI_BOY },
    normalX: 1,
    normalZ: 0,
  },
  bati: {
    kutu: { x: ODA.x - ODA.yariEn - YARI_KALINLIK, z: ODA.z, yariEn: YARI_KALINLIK, yariBoy: DIS_YARI_BOY },
    normalX: -1,
    normalZ: 0,
  },
};

/** Çatının saçaklarıyla birlikte örttüğü alan. */
export const SACAK = 0.5;
export const CATI_ALANI: KutuEngel = {
  x: ODA.x,
  z: ODA.z,
  yariEn: DIS_YARI_EN + SACAK,
  yariBoy: DIS_YARI_BOY + SACAK,
};

/** Nokta odanın içinde mi (duvarların iç yüzleri arasında). */
export function odaninIcindeMi(x: number, z: number): boolean {
  return Math.abs(x - ODA.x) < ODA.yariEn && Math.abs(z - ODA.z) < ODA.yariBoy;
}

/** Odanın çarpışma engelleri: duvarlar (kapı boşluğu hariç), ocak, eşyalar, minderler. */
export function odaEngelleri(): { kutular: KutuEngel[]; daireler: DaireEngel[] } {
  const kapiYaniYariEn = (DIS_YARI_EN - ODA.kapiYariGenisligi) / 2;
  const kapiYaniMerkez = ODA.kapiYariGenisligi + kapiYaniYariEn;
  const guney = DUVARLAR.guney.kutu;

  const kutular: KutuEngel[] = [
    DUVARLAR.kuzey.kutu,
    // Güney duvarı: kapının iki yanı
    { ...guney, x: ODA.x - kapiYaniMerkez, yariEn: kapiYaniYariEn },
    { ...guney, x: ODA.x + kapiYaniMerkez, yariEn: kapiYaniYariEn },
    DUVARLAR.dogu.kutu,
    DUVARLAR.bati.kutu,
    OCAK,
    ESYALAR.buyukSandik,
    ESYALAR.kucukSandik,
    ESYALAR.masa,
    ESYALAR.raf,
  ];

  const daireler: DaireEngel[] = [
    ESYALAR.fici,
    ...MINDERLER.map((minder) => ({ x: minder.x, z: minder.z, r: MINDER_YARICAPI })),
  ];

  return { kutular, daireler };
}
