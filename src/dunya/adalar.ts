import { yumusakAdim } from "../cekirdek/matematik";
import { gurultu2B, katmanliGurultu, rastgeleUret } from "../cekirdek/rastgele";
import type { Arazi } from "./arazi";
import type { BitkiTuru, Yerlesim } from "./yerlesim";

/**
 * Açık denizdeki dört ada. Yürüyerek ulaşılmaz: uçan ya da yüzen bir yarene
 * binmek gerekir. Her adanın kendi biçimi, örtüsü ve yarenleri vardır.
 */
export interface AdaTanimi {
  kimlik: "koz" | "kiragi" | "koru" | "boran";
  ad: string;
  /** Adaya ilk varışta gösterilen söz. */
  tanitim: string;
  x: number;
  z: number;
  /** Kıyısının merkeze ortalama uzaklığı (metre). */
  r: number;
}

export const ADALAR: readonly AdaTanimi[] = [
  { kimlik: "koz", ad: "Köz Adası", tanitim: "Sönmemiş bir yanardağ; taşların arasından kor sızıyor", x: 430, z: -150, r: 76 },
  { kimlik: "kiragi", ad: "Kırağı Adası", tanitim: "Yaz kış eriyen kar yok; tüylü devlerin izleri taze", x: 60, z: 455, r: 78 },
  { kimlik: "koru", ad: "Koru Adası", tanitim: "Balta girmemiş bir orman; dallı boynuzlar ağaçların arasında", x: -440, z: 110, r: 78 },
  { kimlik: "boran", ad: "Boran Kayalıkları", tanitim: "Rüzgârın oyduğu sivri kayalar; bulutların içinde bir şey yüzüyor", x: -170, z: -425, r: 70 },
];

const TOHUM = 88241;
/** Kıyı çizgisinin, yarıçapın bu katının dışına hiç taşmadığı sınır. */
const EN_GENIS = 1.45;

/** Noktanın adanın merkezine, o yöndeki kıyı uzaklığına oranla uzaklığı: 0 merkez, 1 kıyı. */
function adaOrani(ada: AdaTanimi, x: number, z: number): number {
  const dx = x - ada.x;
  const dz = z - ada.z;
  const uzaklik = Math.hypot(dx, dz);
  const boy = uzaklik || 1;
  const girinti = katmanliGurultu((dx / boy) * 1.4 + ada.x, (dz / boy) * 1.4 + ada.z, TOHUM, 3);
  return uzaklik / (ada.r * (1 + (girinti - 0.5) * 0.45));
}

/** Noktanın üstünde ya da yakınında bulunduğu ada; açık denizde null. */
export function adaBul(x: number, z: number): AdaTanimi | null {
  for (const ada of ADALAR) if (Math.hypot(x - ada.x, z - ada.z) < ada.r * EN_GENIS) return ada;
  return null;
}

/** Adanın deniz seviyesinden yüksekliği; `oran` kıyıya göre uzaklıktır. */
function rolyef(ada: AdaTanimi, x: number, z: number, oran: number): number {
  const genis = katmanliGurultu(x * 0.022, z * 0.022, TOHUM + 3, 3);
  switch (ada.kimlik) {
    case "koz": {
      // Koni biçimli dağ, tepesinde krater.
      const koni = 25 * (1 - yumusakAdim(0.05, 0.72, oran));
      const krater = 9 * (1 - yumusakAdim(0.06, 0.22, oran));
      return 2.2 + koni - krater + (genis - 0.4) * 4;
    }
    case "kiragi": {
      const buzul = 13 * (1 - yumusakAdim(0.1, 0.65, oran));
      return 2.4 + buzul + (genis - 0.35) * 9;
    }
    case "koru":
      return 3 + (genis - 0.35) * 10;
    case "boran": {
      // Sırt sırta vermiş kayalık tepeler.
      const sirt = 1 - Math.abs(katmanliGurultu(x * 0.028, z * 0.028, TOHUM + 9, 2) * 2 - 1);
      return 2 + sirt * sirt * 15 * (1 - yumusakAdim(0.55, 0.95, oran));
    }
  }
}

/** Açık denizin dibine adaları ekler: ada yoksa verilen dip yüksekliğini olduğu gibi döndürür. */
export function adaYuksekligi(x: number, z: number, dip: number): number {
  const ada = adaBul(x, z);
  if (!ada) return dip;
  const oran = adaOrani(ada, x, z);
  const kara = 1 - yumusakAdim(0.68, 1.2, oran);
  if (kara <= 0) return dip;
  return dip + (rolyef(ada, x, z, oran) - dip) * kara;
}

type Renk = readonly [number, number, number];

const ADA_RENKLERI: Record<AdaTanimi["kimlik"], { acik: Renk; koyu: Renk; kiyi: Renk; dik: Renk }> = {
  koz: { acik: [0.4, 0.33, 0.3], koyu: [0.24, 0.2, 0.2], kiyi: [0.3, 0.27, 0.27], dik: [0.34, 0.22, 0.18] },
  kiragi: { acik: [0.95, 0.97, 1], koyu: [0.8, 0.89, 0.96], kiyi: [0.78, 0.86, 0.92], dik: [0.6, 0.74, 0.86] },
  koru: { acik: [0.36, 0.64, 0.3], koyu: [0.2, 0.46, 0.24], kiyi: [0.86, 0.79, 0.56], dik: [0.42, 0.38, 0.3] },
  boran: { acik: [0.55, 0.53, 0.62], koyu: [0.4, 0.39, 0.48], kiyi: [0.6, 0.58, 0.6], dik: [0.34, 0.32, 0.42] },
};

/** Ada yüzeyinin rengi; deniz seviyesinin altında ve ada dışında null (genel deniz rengi kullanılır). */
export function adaRengi(x: number, z: number, y: number, normalY: number): [number, number, number] | null {
  const ada = adaBul(x, z);
  if (!ada || y < 0.05) return null;
  const { acik, koyu, kiyi, dik } = ADA_RENKLERI[ada.kimlik];
  const karistir = (a: Renk, b: Renk, t: number): [number, number, number] => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
  let renk = karistir(koyu, acik, gurultu2B(x * 0.1, z * 0.1, 311));
  renk = karistir(renk, kiyi, 1 - yumusakAdim(0.4, 1.4, y));
  renk = karistir(renk, dik, 1 - yumusakAdim(0.68, 0.84, normalY));
  if (ada.kimlik === "koz") {
    // Yamaçtaki kor damarları ve kraterin kızıllığı.
    const damar = 1 - yumusakAdim(0.02, 0.075, Math.abs(katmanliGurultu(x * 0.045, z * 0.045, 733, 2) - 0.5));
    renk = karistir(renk, [1, 0.42, 0.1], damar * yumusakAdim(5, 11, y) * 0.85);
    renk = karistir(renk, [1, 0.5, 0.14], (1 - yumusakAdim(0.1, 0.2, adaOrani(ada, x, z))) * 0.9);
  }
  return renk;
}

/** Köz Adası'nın kraterindeki lav gölünün yeri. */
export function lavGolu(arazi: Arazi): { x: number; y: number; z: number; r: number } {
  const { x, z } = ADALAR[0]!;
  return { x, y: arazi.yukseklik(x, z) + 1.6, z, r: 7 };
}

/** Bir bitkinin adadaki sıklığı: ızgara adımı (metre), çıkma olasılığı, en az yükseklik ve boy aralığı. */
interface Ortu {
  tur: BitkiTuru;
  adim: number;
  sans: number;
  enAlcak: number;
  boy: readonly [number, number];
}

const ORTULER: Record<AdaTanimi["kimlik"], readonly Ortu[]> = {
  koz: [
    { tur: "kaya", adim: 11, sans: 0.42, enAlcak: 0.6, boy: [0.8, 2.3] },
    { tur: "kutuk", adim: 20, sans: 0.3, enAlcak: 1.5, boy: [0.9, 1.4] },
  ],
  kiragi: [
    { tur: "cam", adim: 11, sans: 0.34, enAlcak: 1.6, boy: [0.9, 1.7] },
    { tur: "kaya", adim: 15, sans: 0.3, enAlcak: 0.6, boy: [0.8, 2.2] },
  ],
  koru: [
    { tur: "mese", adim: 8, sans: 0.52, enAlcak: 1.5, boy: [1.1, 2.3] },
    { tur: "cam", adim: 13, sans: 0.3, enAlcak: 2, boy: [1.1, 2] },
    { tur: "cali", adim: 9, sans: 0.4, enAlcak: 1.2, boy: [0.9, 1.7] },
    { tur: "mantar", adim: 10, sans: 0.3, enAlcak: 1.4, boy: [1, 2.2] },
  ],
  boran: [
    { tur: "kaya", adim: 9, sans: 0.5, enAlcak: 0.6, boy: [0.9, 2.9] },
    { tur: "cali", adim: 16, sans: 0.25, enAlcak: 1.2, boy: [0.7, 1.2] },
  ],
};

/** Bir adanın bitki örtüsü ve kayaları. Sonuç her çalıştırmada aynıdır. */
export function adaYerlesimUret(arazi: Arazi, ada: AdaTanimi): Yerlesim[] {
  const sonuc: Yerlesim[] = [];
  const rastgele = rastgeleUret(TOHUM + Math.round(ada.x) * 7 + Math.round(ada.z));
  const kenar = ada.r * 1.2;
  for (const { tur, adim, sans, enAlcak, boy } of ORTULER[ada.kimlik]) {
    for (let gz = -kenar; gz < kenar; gz += adim) {
      for (let gx = -kenar; gx < kenar; gx += adim) {
        const x = ada.x + gx + rastgele() * adim;
        const z = ada.z + gz + rastgele() * adim;
        const olcek = boy[0] + rastgele() * (boy[1] - boy[0]);
        const donus = rastgele() * Math.PI * 2;
        const cesit = rastgele();
        const secildi = rastgele() < sans;
        const y = arazi.yukseklik(x, z);
        const egim = arazi.egim(x, z);
        if (!secildi || y < enAlcak || egim > 0.85) continue;
        // Merkezdeki açıklıkta adanın devi dolaşır; kraterde de bir şey durmaz.
        if (adaOrani(ada, x, z) < 0.24) continue;
        sonuc.push({ tur, x, y: y - 0.08 - egim * 0.3 * olcek, z, olcek, donus, cesit });
      }
    }
  }
  return sonuc;
}
