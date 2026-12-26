import { DUNYA_YARICAPI, SU_SEVIYESI, type Arazi } from "./arazi";
import type { EngelIzgarasi } from "./carpisma";

/** Bir varlığın arazide nereye kadar gidebileceğini belirleyen sınırlar. */
export interface HareketSiniri {
  /** Girebileceği en derin su (metre). */
  azamiSuDerinligi: number;
  /** Tırmanabileceği en dik eğim: yatayda 1 metrede kaç metre. */
  azamiTirmanma: number;
  /** Altında en az bu kadar su olmalı; yalnızca yüzen araçlar için (metre). */
  enAzSuDerinligi?: number;
}

/** Yürüyen bir insanın sınırları. */
export const YAYA_SINIRI: HareketSiniri = {
  azamiSuDerinligi: 0.45,
  azamiTirmanma: 1.1,
};

/** Karada yaşayan yarenler: bata çıka yürür, kısa bir suyu yüzerek geçer. */
export const KARA_SINIRI: HareketSiniri = {
  azamiSuDerinligi: 1.6,
  azamiTirmanma: 1.3,
};

/** Deniz yarenleri: her derinlikte yüzer, karaya da çıkar. */
export const SU_SINIRI: HareketSiniri = {
  azamiSuDerinligi: Infinity,
  azamiTirmanma: 1.3,
};

/** Uçan yarenler: suyun ve yamaçların üstünden geçer. */
export const HAVA_SINIRI: HareketSiniri = {
  azamiSuDerinligi: Infinity,
  azamiTirmanma: Infinity,
};

/** (x0, z0) noktasından (x1, z1) noktasına adım atılabilir mi? */
export function gecilebilir(
  arazi: Arazi,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  sinir: HareketSiniri,
): boolean {
  // Dünyanın dışına çıkılmaz; dışarıda kalan ise içeri doğru dönebilir.
  const yeniUzaklik = Math.hypot(x1, z1);
  if (yeniUzaklik > DUNYA_YARICAPI && yeniUzaklik >= Math.hypot(x0, z0)) return false;

  const y0 = arazi.yukseklik(x0, z0);
  const y1 = arazi.yukseklik(x1, z1);

  // Derin suya girilmez; derinde kalan ise sığa doğru çıkabilir.
  if (SU_SEVIYESI - y1 > sinir.azamiSuDerinligi && y1 <= y0) return false;

  // Sal karaya çıkmaz; sığda kalan ise derine doğru kurtulabilir.
  if (sinir.enAzSuDerinligi !== undefined && SU_SEVIYESI - y1 < sinir.enAzSuDerinligi && y1 >= y0) return false;

  const mesafe = Math.hypot(x1 - x0, z1 - z0);
  if (mesafe > 1e-5 && (y1 - y0) / mesafe > sinir.azamiTirmanma) return false;

  return true;
}

/**
 * r yarıçaplı bir varlığı (x0, z0) noktasından (x1, z1) noktasına taşımayı
 * dener. Engellere takılırsa kenarından kayar; araziden geçemezse tek
 * eksende ilerlemeyi dener. Varılan konumu döndürür.
 */
export function hareketCozumle(
  arazi: Arazi,
  engeller: EngelIzgarasi,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  r: number,
  sinir: HareketSiniri = YAYA_SINIRI,
): { x: number; z: number } {
  const dene = (hx: number, hz: number): { x: number; z: number } | null => {
    const cozum = engeller.cozumle(hx, hz, r);
    return gecilebilir(arazi, x0, z0, cozum.x, cozum.z, sinir) ? cozum : null;
  };

  return dene(x1, z1) ?? dene(x1, z0) ?? dene(x0, z1) ?? { x: x0, z: z0 };
}
